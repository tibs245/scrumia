//! What Claude Code says it installed, and what installs the rest.

use crate::json::read;
use crate::place::{physical, Place};
use crate::program;
use serde_json::Value;
use std::path::Path;

pub(crate) struct Installed(Vec<Value>);

impl Installed {
    /// None without Claude Code: nothing is then said of what it would have installed.
    pub fn read(place: &Place) -> Option<Self> {
        let claude = program::on_path("claude", &place.path)?;
        serde_json::from_str(&program::answer(&claude, &["plugin", "list", "--json"], &place.path, &place.root)?).ok().map(Self)
    }

    /// Whether the folder of this module is there; none when it is not installed for this project.
    pub fn of(&self, place: &Place, module: &str) -> Option<bool> {
        let here = physical(&place.at(Path::new("."))).unwrap_or_default();
        let is_it = |p: &Value| p["id"].as_str().and_then(|id| id.strip_prefix(module)).is_some_and(|rest| rest.starts_with('@'));
        let reaches =
            |p: &Value| p["scope"] == "user" || p["projectPath"].as_str().is_some_and(|at| !at.is_empty() && here.starts_with(at));
        let one = self.0.iter().find(|p| is_it(p) && p["enabled"] == true && reaches(p))?;
        Some(one["installPath"].as_str().is_some_and(|p| Path::new(p).is_dir()))
    }

    /// What puts the module of this key on this machine.
    pub fn cure(place: &Place, key: &str) -> String {
        let (source, module) = key.split_once(':').unwrap_or((key, key));
        match source {
            "local" if key.contains(':') => format!("place it at .scrumia/modules/{module}/ on this machine"),
            "shared" if key.contains(':') => format!("drop a checkout in $SCRUMIA_SHARED_DIR/{module}/"),
            _ => match alias_of(place, source) {
                Some(alias) => format!("run `claude plugin install {module}@{alias} --scope project`"),
                None => format!("register the marketplace '{source}' under extraKnownMarketplaces, then run `claude plugin install {module}@<alias> --scope project`"),
            },
        }
    }
}

/// What the project calls the marketplace of this source.
fn alias_of(place: &Place, source: &str) -> Option<String> {
    let settings = read(&place.at(&place.settings))?;
    let mut known = settings["extraKnownMarketplaces"].as_object()?.iter();
    known.find(|(_, m)| m["source"]["repo"] == source).map(|(alias, _)| alias.clone())
}
