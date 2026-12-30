//! The modules this machine has, wherever they are: published ones, checkouts it shares between
//! projects, and those the project keeps itself.

use crate::composition::{is_published, lacking};
use crate::configuration::Configuration;
use crate::json::{claimed, given, object, read, text};
use crate::market::publishes;
use crate::place::{physical, Place};
use crate::program;
use serde::Serialize;
use serde_json::{Map, Value};
use std::path::{Path, PathBuf};

/// The order is the rank: the narrowest first. It is the reason given for which copy runs.
#[derive(Clone, Copy, Debug, PartialEq, Eq, PartialOrd, Ord, Serialize)]
#[serde(rename_all = "lowercase")]
pub enum Location {
    Local,
    Shared,
    Marketplace,
    /// The rules the project adds without a module.
    Project,
}

impl Location {
    pub fn word(self) -> &'static str {
        match self {
            Location::Local => "local",
            Location::Shared => "shared",
            Location::Marketplace => "marketplace",
            Location::Project => "project",
        }
    }
}

/// How the rules the project adds itself are signed.
pub(crate) const THIS_PROJECT: &str = "(this project)";

#[derive(Clone, Debug, PartialEq)]
pub struct Module {
    pub name: String,
    pub root: PathBuf,
    pub location: Location,
    /// `<owner>/<repo>`, as its manifest claims; empty when it claims none.
    pub source: String,
    pub version: String,
    /// The rules it brings, by register.
    pub(crate) extends: Map<String, Value>,
    /// The registers it opens.
    pub(crate) registers: Map<String, Value>,
    /// The names it runs, `<source>:<name>`.
    pub runs: Vec<String>,
    /// The modules that come with it.
    pub brings: Vec<String>,
    /// The marketplace it was fetched from, whatever it claims.
    pub from: Option<String>,
    /// Nobody has read it yet, so nothing it says counts.
    pub unread: bool,
}

/// Every one of them, and what kept some from being read. Published ones are looked for only when
/// the project declares some: when `PATH` lacks one, that starts a program. With
/// them, whether that program could not say which are installed.
pub(crate) fn all(place: &Place, configuration: &Configuration, notes: &mut Vec<String>) -> (Vec<Module>, bool) {
    let shared = shared(place, notes).map(|f| under(place, &f)).unwrap_or_default();
    let local = under(place, &place.folder().join("modules"));
    // A name alone, as it was written before, may be answered by any of the three.
    let lacks = |published: &[PathBuf]| {
        let everywhere = [(Location::Marketplace, published), (Location::Shared, &shared), (Location::Local, &local)];
        let one = |(location, found): (Location, &[PathBuf])| -> Vec<Module> {
            found.iter().map(|root| Module::read(location, root.clone(), &mut vec![])).collect()
        };
        lacking(configuration, &everywhere.into_iter().flat_map(one).collect::<Vec<_>>())
    };
    let mut roots: Vec<(Location, PathBuf)> = vec![];
    let (published, unlisted) = match &place.checkouts {
        Some(folder) => (under(place, folder), false),
        None if configuration.declarations().any(is_published) => published(place, lacks, notes),
        None => (vec![], false),
    };
    let everywhere = [(Location::Marketplace, published), (Location::Shared, shared), (Location::Local, local)];
    for (location, found) in everywhere {
        for root in found {
            if !roots.contains(&(location, root.clone())) {
                roots.push((location, root));
            }
        }
    }
    let mut modules: Vec<Module> = roots.into_iter().map(|(location, root)| Module::read(location, root, notes)).collect();
    if place.at(&place.rules).is_file() {
        let extends = declared(&place.at(&place.rules), &place.rules, notes);
        modules.push(Module { name: THIS_PROJECT.into(), extends, ..Module::empty(Location::Project, ".".into()) });
    }
    (modules, unlisted)
}

/// The name and the `<owner>/<repo>` the module in this folder says it has, the second empty when
/// it says none.
pub fn signed(root: &Path) -> (String, String) {
    let module = Module::read(Location::Marketplace, root.into(), &mut vec![]);
    (module.name, module.source)
}

/// The modules this project holds: those it keeps for itself, then those it publishes. The second
/// may name a folder where there is none.
pub fn own(place: &Place) -> Vec<PathBuf> {
    let mut all = under(place, &place.folder().join("modules"));
    for published in publishes(&place.at(&place.project())) {
        let at = physical(&published).unwrap_or(published);
        if !all.contains(&at) {
            all.push(at);
        }
    }
    all
}

fn is_module(root: &Path) -> bool {
    root.join(".claude-plugin/plugin.json").is_file()
}

/// One folder for each module, and no deeper: what is only copied somewhere is not adopted.
fn under(place: &Place, folder: &Path) -> Vec<PathBuf> {
    let Ok(all) = std::fs::read_dir(place.at(folder)) else { return vec![] };
    let seen = |p: &PathBuf| !p.file_name().is_some_and(|n| n.to_string_lossy().starts_with('.'));
    let mut all: Vec<PathBuf> = all.flatten().map(|e| e.path()).filter(seen).filter(|p| is_module(p)).collect();
    all.sort();
    all.iter().filter_map(|p| physical(p)).collect()
}

/// A session puts the `bin/` of every module it runs on `PATH`. One alone may be there because a
/// person put it to type its commands, and none is no session: Claude Code is then asked. So it
/// is when a module the project runs is not there, whatever else is, and `true` says it gave no list.
fn published(place: &Place, lacks: impl Fn(&[PathBuf]) -> Vec<String>, notes: &mut Vec<String>) -> (Vec<PathBuf>, bool) {
    let on_path = std::env::split_paths(&place.path).filter(|p| p.ends_with("bin")).filter_map(|p| p.parent().map(Path::to_path_buf));
    let mut found: Vec<PathBuf> = vec![];
    for root in on_path.map(|p| place.at(&p)).filter(|p| is_module(p)).filter_map(|p| physical(&p)) {
        if !found.contains(&root) {
            found.push(root);
        }
    }
    let lacking = lacks(&found);
    if found.len() > 1 && lacking.is_empty() {
        return (found, false);
    }
    let listed = program::on_path("claude", &place.path)
        .and_then(|claude| program::answer(&claude, &["plugin", "list", "--json"], &place.path, &place.root))
        .and_then(|answer| serde_json::from_str::<Vec<Value>>(&answer).ok());
    let Some(listed) = listed else {
        let missing = match lacking.as_slice() {
            [] => "those of a marketplace may be".into(),
            keys => format!("{} may be", keys.iter().map(|k| format!("`{k}`")).collect::<Vec<_>>().join(", ")),
        };
        notes.push(format!("`claude plugin list --json` says which modules are installed when `PATH` does not lead to all of them, and it did not answer: {missing} missing below"));
        return (found, true);
    };
    let here = physical(&place.at(Path::new("."))).unwrap_or_default();
    let name = |root: &Path| object(&root.join(".claude-plugin/plugin.json")).map(|m| text(m.get("name"), ""));
    let listed: Vec<PathBuf> = installed(&listed, &here).into_iter().filter(|p| is_module(p)).filter_map(|p| physical(&p)).collect();
    // The copy on `PATH` is the one whose commands run.
    let known: Vec<_> = found.iter().map(|p| name(p)).collect();
    found.extend(listed.iter().filter(|p| !known.contains(&name(p))).cloned());
    // A namesake from elsewhere does not stand for the one the project runs. Each one added may
    // bring others, which are then lacking in turn.
    loop {
        let lacking = lacks(&found);
        let is_lacking = |root: &&PathBuf| {
            let (name, source) = signed(root);
            lacking.contains(&format!("{source}:{name}")) && !found.contains(root)
        };
        let more: Vec<PathBuf> = listed.iter().filter(is_lacking).cloned().collect();
        if more.is_empty() {
            break;
        }
        found.extend(more);
    }
    (found, false)
}

/// Where the modules enabled in this project are. The list names every project of the machine:
/// one module is there several times, and the copy meant for this project is the one it runs.
fn installed(listed: &[Value], here: &Path) -> Vec<PathBuf> {
    let mut kept: Vec<(&str, usize, PathBuf)> = vec![];
    for one in listed.iter().filter(|p| p["enabled"] == true) {
        let Some(id) = one["id"].as_str() else { continue };
        let project = one["projectPath"].as_str().map(Path::new);
        let nearness = match project {
            Some(p) if here.starts_with(physical(p).as_deref().unwrap_or(p)) => p.components().count(),
            _ if one["scope"] == "user" => 0,
            _ => continue,
        };
        let Some(root) = ["readFromFolder", "installPath"].iter().find_map(|k| one[*k].as_str()) else { continue };
        match kept.iter_mut().find(|(known, ..)| *known == id) {
            Some(known) if known.1 < nearness => *known = (id, nearness, root.into()),
            Some(_) => {}
            None => kept.push((id, nearness, root.into())),
        }
    }
    kept.into_iter().map(|(_, _, root)| root).collect()
}

/// The folder of checkouts this machine shares between projects. Its file is read as data, never
/// run, and the environment wins over it.
pub(crate) fn shared(place: &Place, notes: &mut Vec<String>) -> Option<PathBuf> {
    let file = place.folder().join(".env.local");
    let Ok(text) = std::fs::read(place.at(&file)) else { return place.shared.clone() };
    let shared = place.shared.clone().or_else(|| in_env_file(&String::from_utf8_lossy(&text)));
    match &shared {
        None => notes.push(format!(
            "{} sets no SCRUMIA_SHARED_DIR — one line, KEY=value, and nothing keyed 'shared:' resolves until it does",
            file.display()
        )),
        Some(at) if !place.at(at).is_dir() => notes.push(format!(
            "SCRUMIA_SHARED_DIR is '{}', which is not a directory on this machine — every module keyed 'shared:' is a declared absence",
            at.display()
        )),
        Some(_) => {}
    }
    shared
}

/// `export`, spaces around either half and quotes are how people write it; a path with a space
/// needs none of them.
fn in_env_file(text: &str) -> Option<PathBuf> {
    let one = |line: &str| {
        let (key, value) = line.split_once('=')?;
        let key = key.trim();
        let key = key.strip_prefix("export ").unwrap_or(key).trim_start();
        let mut value = value.trim();
        for quote in ['"', '\''] {
            value = value.strip_prefix(quote).unwrap_or(value);
            value = value.strip_suffix(quote).unwrap_or(value);
        }
        (key == "SCRUMIA_SHARED_DIR" && !value.is_empty()).then(|| value.into())
    };
    text.lines().find_map(one)
}

/// A file that is not as expected is said, never read as a module that brings nothing.
fn declared(at: &Path, named: &Path, notes: &mut Vec<String>) -> Map<String, Value> {
    if !at.is_file() {
        return Map::new();
    }
    object(at).unwrap_or_else(|| {
        notes.push(format!("{} is not a JSON object — ignored", named.display()));
        Map::new()
    })
}

impl Module {
    fn empty(location: Location, root: PathBuf) -> Self {
        Self {
            name: String::new(),
            root,
            location,
            source: String::new(),
            version: String::new(),
            extends: Map::new(),
            registers: Map::new(),
            runs: vec![],
            brings: vec![],
            from: None,
            unread: false,
        }
    }

    fn read(location: Location, root: PathBuf, notes: &mut Vec<String>) -> Self {
        let said = object(&root.join(".claude-plugin/plugin.json")).unwrap_or_default();
        let folder = root.file_name().map(|n| n.to_string_lossy().into_owned()).unwrap_or_default();
        let name = Some(text(said.get("name"), "")).filter(|n| !n.is_empty()).unwrap_or(folder);
        let address = given(said.get("repository")).or_else(|| given(said.get("homepage")));
        let file = |name: &str| root.join(name);
        Self {
            name,
            source: address.and_then(Value::as_str).map(claimed).unwrap_or_default(),
            version: text(said.get("version"), ""),
            extends: declared(&file("extends.json"), &file("extends.json"), notes),
            registers: declared(&file("registers.json"), &file("registers.json"), notes),
            runs: records(&file("dependencies.jsonl"), notes),
            brings: said
                .get("dependencies")
                .and_then(Value::as_array)
                .map(|all| all.iter().filter_map(brought).collect())
                .unwrap_or_default(),
            ..Self::empty(location, root)
        }
    }

    pub(crate) fn is_project(&self) -> bool {
        self.location == Location::Project
    }
}

/// One from another marketplace is named by an alias only the harness knows.
fn brought(said: &Value) -> Option<String> {
    let name = match said {
        Value::String(name) => name,
        Value::Object(all) if !all.contains_key("marketplace") => all.get("name")?.as_str()?,
        _ => return None,
    };
    (!name.contains('@')).then(|| name.into())
}

/// One record per line: a name, or a mapping whose `run` is one.
fn records(path: &Path, notes: &mut Vec<String>) -> Vec<String> {
    let Ok(text) = std::fs::read(path) else { return vec![] };
    let all: Result<Vec<Value>, _> = serde_json::Deserializer::from_slice(&text).into_iter().collect();
    let Ok(all) = all else {
        notes.push(format!("{} is not one JSON record per line — ignored", path.display()));
        return vec![];
    };
    all.iter().filter_map(|r| r.as_str().or_else(|| r.get("run")?.as_str())).map(Into::into).collect()
}

/// The version its manifest gives, for a module that is not one of those found.
pub(crate) fn version_at(root: &Path) -> String {
    read(&root.join(".claude-plugin/plugin.json")).map(|m| text(m.get("version"), "")).unwrap_or_default()
}

#[cfg(test)]
mod tests {
    use super::*;
    use serde_json::json;

    /// mechanism/find-a-module.outside-a-session
    #[test]
    fn without_a_session_the_copy_meant_for_this_project_is_the_one() {
        let listed = json!([
            {"id": "core@m", "enabled": true, "scope": "project", "projectPath": "/other", "installPath": "/cache/core/1"},
            {"id": "core@m", "enabled": true, "scope": "user", "installPath": "/cache/core/2"},
            {"id": "core@m", "enabled": true, "scope": "project", "projectPath": "/here", "installPath": "/cache/core/3"},
            {"id": "read@m", "enabled": true, "scope": "project", "projectPath": "/here", "installPath": "/cache/read/1", "readFromFolder": "/src/read"},
            {"id": "off@m", "enabled": false, "scope": "project", "projectPath": "/here", "installPath": "/cache/off/1"},
            {"id": "far@m", "enabled": true, "scope": "project", "projectPath": "/hereafter", "installPath": "/cache/far/1"}
        ]);
        let found = installed(listed.as_array().unwrap(), Path::new("/here/worktree"));
        assert_eq!(found, [PathBuf::from("/cache/core/3"), "/src/read".into()]);
    }

    #[test]
    fn the_file_of_a_machine_is_read_as_people_write_it() {
        for line in ["export SCRUMIA_SHARED_DIR=/a b", "SCRUMIA_SHARED_DIR = \"/a b\" ", "# mine\r\nSCRUMIA_SHARED_DIR='/a b'\r\n"] {
            assert_eq!(in_env_file(line), Some("/a b".into()), "{line}");
        }
        assert_eq!(in_env_file("SCRUMIA_SHRED_DIR=/x\nSCRUMIA_SHARED_DIR=\n"), None);
    }
}
