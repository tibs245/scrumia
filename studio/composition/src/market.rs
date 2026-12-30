//! What each marketplace this machine knows published, as it was last fetched.

use crate::found::version_at;
use crate::json::{given, plain, read, repository, text};
use crate::place::{physical, Place};
use crate::program;
use serde_json::Value;
use std::path::{Path, PathBuf};

#[derive(Clone, Debug)]
pub(crate) struct Market {
    alias: String,
    /// `<owner>/<repo>`, empty when it is only a folder.
    source: String,
    at: Option<PathBuf>,
    /// The day it was last asked.
    looked: String,
}

#[derive(Clone, Debug, Default)]
pub(crate) struct Markets {
    all: Vec<Market>,
    /// None when nothing says where a module was fetched from.
    cache: Option<PathBuf>,
}

pub(crate) struct Offer {
    pub version: String,
    pub looked: String,
}

impl Market {
    /// Its listing; none when it cannot be read, and then nothing is claimed from it.
    fn listing(&self) -> Option<Value> {
        let at = self.at.as_ref()?;
        let file = if at.is_dir() { at.join(".claude-plugin/marketplace.json") } else { at.clone() };
        read(&file).filter(|l| l["plugins"].is_array())
    }

    fn offer(&self, module: &str, place: &Place) -> Option<Offer> {
        let listing = self.listing()?;
        let entry = listing["plugins"].as_array()?.iter().find(|p| p["name"] == module)?;
        let folder = folder(&listing, entry);
        let at = self.at.as_ref()?;
        let there = folder.as_ref().filter(|_| at.is_dir()).map(|f| version_at(&at.join(f)));
        let version = there.filter(|v| !v.is_empty()).unwrap_or_else(|| text(entry.get("version"), ""));
        // One that states none is named by the commit it was read from.
        let commit = || program::answer(&program::on_path("git", &place.path)?, &["rev-parse", "--short=12", "HEAD"], &place.path, at);
        let version = match (version.is_empty(), &folder) {
            (true, Some(_)) => commit().map(|c| c.trim().into()).unwrap_or_default(),
            _ => version,
        };
        Some(Offer { version, looked: self.looked.clone() })
    }
}

/// Where the marketplace holds this module itself; none when it takes it from elsewhere.
fn folder(listing: &Value, entry: &Value) -> Option<String> {
    let folder = entry["source"].as_str().map(|s| match text(listing["metadata"].get("pluginRoot"), "") {
        under if under.is_empty() => s.to_string(),
        under => format!("{under}/{s}"),
    });
    folder.filter(|f| !f.is_empty())
}

/// The folders of the modules a project publishes from its own files.
pub(crate) fn publishes(project: &Path) -> Vec<PathBuf> {
    let listing = read(&project.join(".claude-plugin/marketplace.json")).unwrap_or_default();
    let all = listing["plugins"].as_array().into_iter().flatten();
    all.filter_map(|entry| folder(&listing, entry)).map(|f| project.join(f)).collect()
}

impl Markets {
    pub fn known(place: &Place) -> Self {
        let Some(plugins) = place.plugins.as_ref().map(|p| place.at(p)) else { return Self::default() };
        let known = read(&plugins.join("known_marketplaces.json"));
        let one = |(alias, said): (&String, &Value)| {
            let from = &said["source"];
            Market {
                alias: alias.clone(),
                source: given(from.get("repo")).or_else(|| given(from.get("url"))).map(|s| repository(&plain(s))).unwrap_or_default(),
                at: Some(text(said.get("installLocation"), "")).filter(|at| !at.is_empty()).map(PathBuf::from),
                looked: text(said.get("lastUpdated"), "").chars().take(10).collect(),
            }
        };
        let all = known.as_ref().and_then(Value::as_object).map(|k| k.iter().map(one).collect()).unwrap_or_default();
        Self { all, cache: Some(physical(&plugins).unwrap_or(plugins).join("cache")) }
    }

    /// What a module claims of itself, unless the harness knows better: it kept the module under
    /// the marketplace it fetched it from.
    pub fn origin(&self, root: &Path, claimed: &str) -> String {
        let Some(cache) = &self.cache else { return String::new() };
        let alias = root.strip_prefix(cache).ok().and_then(|r| r.components().next()).map(|a| a.as_os_str().to_string_lossy());
        let fetched = alias.and_then(|a| self.all.iter().find(|m| m.alias == a)).map(|m| m.source.as_str()).filter(|s| !s.is_empty());
        fetched.unwrap_or(claimed).into()
    }

    /// The name of a marketplace of this source, once none of them lists the module any more.
    pub fn withdrew(&self, source: &str, module: &str) -> Option<&str> {
        let ours = self.all.iter().filter(|m| !m.source.is_empty() && m.source == source);
        let listed: Vec<(&str, Value)> = ours.filter_map(|m| Some((m.alias.as_str(), m.listing()?))).collect();
        let lists = |l: &Value| l["plugins"].as_array().is_some_and(|all| all.iter().any(|p| p["name"] == module));
        listed.first().filter(|_| !listed.iter().any(|(_, l)| lists(l))).map(|(alias, _)| *alias)
    }

    pub fn offers(&self, module: &str, source: &str, place: &Place) -> Vec<Offer> {
        self.all.iter().filter(|m| m.source == source).filter_map(|m| m.offer(module, place)).collect()
    }
}
