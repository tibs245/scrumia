//! Which modules a project declares, for which folders, and with which settings. Its
//! configuration is read as it is written, and changed one line at a time.

use crate::edit::Edits;
use crate::module::{Composition, Gone, CONFIG};
use crate::offer::{self, Offer, SOURCE};
use crate::word::words;
use crate::yaml::{self, At};
use serde::Serialize;
use serde_json::{Map, Value};
use std::collections::BTreeMap;
use std::path::Path;

words!(
    /// Whether what a project declares can be used on this machine.
    State { Ready = "ready", Update = "update", Absent = "absent", Withdrawn = "withdrawn", Conflict = "conflict", Unread = "unread" }
);

#[derive(Clone, Debug, PartialEq, Serialize)]
pub struct Folder {
    /// None for the whole project.
    pub name: Option<String>,
    pub path: Option<String>,
    pub modules: Vec<Declared>,
}
#[derive(Clone, Debug, PartialEq, Serialize)]
pub struct Declared {
    pub module: String,
    pub official: bool,
    pub state: State,
    /// False when an older form of the configuration declares it, which is not written here.
    pub written: bool,
    pub values: BTreeMap<String, Value>,
}

fn text(root: &Path) -> Result<String, String> {
    match std::fs::read_to_string(root.join(CONFIG)) {
        Err(e) if e.kind() == std::io::ErrorKind::NotFound => Ok(String::new()),
        other => other.map_err(|e| format!("{CONFIG}: {e}")),
    }
}
fn parsed(text: &str) -> Result<Value, String> {
    yaml::read(text).map_err(|e| format!("{CONFIG} could not be read: {e}"))
}

/// The names of its folders. A configuration that cannot be read names none, and says so elsewhere.
pub fn apps(root: &Path) -> Vec<String> {
    let config = text(root).and_then(|t| parsed(&t)).unwrap_or_default();
    config["apps"].as_array().into_iter().flatten().filter_map(|a| Some(a["name"].as_str()?.to_string())).collect()
}

/// Later than what is installed here, number by number.
fn is_later(than: &str, version: &str) -> bool {
    let numbers = |v: &str| -> Vec<u64> { v.split(['.', '-']).map_while(|n| n.parse().ok()).collect() };
    numbers(version) > numbers(than)
}

fn state(module: &str, source: &str, composition: &Composition, offer: Option<&Offer>) -> State {
    if let Some(m) = composition.modules.iter().find(|m| m.name == module) {
        let late = source == SOURCE && offer.is_some_and(|o| !m.version.is_empty() && is_later(&m.version, &o.version));
        return if late { State::Update } else { State::Ready };
    }
    match composition.missing.iter().find(|m| m.module == module).map(|m| m.why) {
        Some(Gone::Withdrawn) => State::Withdrawn,
        Some(Gone::Conflict) => State::Conflict,
        Some(Gone::Unread) => State::Unread,
        _ => State::Absent,
    }
}

/// The value at the end of `sprint.max_tickets`.
fn at<'a>(params: &'a Value, key: &str) -> Option<&'a Value> {
    key.split('.').try_fold(params, |v, k| v.get(k)).filter(|v| !v.is_null())
}

fn declared(all: &Value, composition: &Composition, offers: &[Offer]) -> Vec<Declared> {
    let one = |(key, what): (&String, &Value)| {
        let (source, module) = key.rsplit_once(':')?;
        let offer = offers.iter().find(|o| o.module == module);
        let values = offer.into_iter().flat_map(|o| &o.settings);
        let values = values.filter_map(|s| Some((s.key.clone(), at(&what["params"], &s.key).filter(|v| s.takes(v).is_ok())?.clone())));
        Some(Declared {
            module: module.into(),
            official: source == SOURCE && offer::official_one(module).is_ok(),
            state: state(module, source, composition, offer),
            written: true,
            values: values.collect(),
        })
    };
    all.as_object().into_iter().flatten().filter_map(one).collect()
}

/// The whole project first, then each of its folders, as the configuration names them.
pub fn folders(root: &Path, composition: &Composition, offers: &[Offer]) -> Result<Vec<Folder>, String> {
    let config = parsed(&text(root)?)?;
    let mut whole = Folder { name: None, path: None, modules: declared(&config["modules"], composition, offers) };
    let apps: Vec<Folder> = config["apps"]
        .as_array()
        .into_iter()
        .flatten()
        .filter_map(|a| {
            Some(Folder {
                name: Some(a["name"].as_str()?.into()),
                path: a["path"].as_str().map(Into::into),
                modules: declared(&a["modules"], composition, offers),
            })
        })
        .collect();
    // What an older form of the file declares is used all the same.
    for m in &composition.modules {
        if !apps.iter().chain([&whole]).any(|f| f.modules.iter().any(|d| d.module == m.name)) {
            let offer = offers.iter().find(|o| o.module == m.name);
            whole.modules.push(Declared {
                module: m.name.clone(),
                official: offer::is_official(m),
                state: state(&m.name, &m.source, composition, offer),
                written: false,
                values: BTreeMap::new(),
            });
        }
    }
    Ok([whole].into_iter().chain(apps).collect())
}

fn step<'a>(folder: Option<&'a str>, key: &'a str) -> Vec<At<'a>> {
    let mut path = folder.map_or(vec![], |f| vec![At::Key("apps"), At::Named(f)]);
    path.extend([At::Key("modules"), At::Key(key)]);
    path
}
fn by_hand(e: String) -> String {
    format!("{CONFIG} was not changed. {e}")
}

/// The module in these folders and in no other. Only a module of ScrumIA: any other is declared by hand.
pub fn placed(root: &Path, module: &str, folders: &[Option<String>]) -> Result<Edits, String> {
    offer::official_one(module)?;
    let (before, key) = (text(root)?, format!("{SOURCE}:{module}"));
    let config = parsed(&before)?;
    let names = config["apps"].as_array().into_iter().flatten().filter_map(|a| a["name"].as_str());
    let known: Vec<Option<&str>> = std::iter::once(None).chain(names.map(Some)).collect();
    if let Some(name) = folders.iter().flatten().find(|f| !known.contains(&Some(f.as_str()))) {
        return Err(format!("`{name}` is not a folder of this project any more."));
    }
    let mut now = before.clone();
    for folder in known {
        let there = match folder {
            None => &config["modules"],
            Some(f) => config["apps"].as_array().into_iter().flatten().find(|a| a["name"] == f).map_or(&Value::Null, |a| &a["modules"]),
        };
        let (is, wanted) = (there.get(&key).is_some(), folders.iter().any(|f| f.as_deref() == folder));
        if is != wanted {
            let empty = Value::Object(Map::new());
            now = yaml::changed(&now, &step(folder, &key), wanted.then_some(&empty)).map_err(by_hand)?;
        }
    }
    Ok(if now == before { Edits::default() } else { Edits::one(CONFIG.into(), now) })
}

/// The settings of a module in one folder. A setting given nothing goes back to its usual value.
pub fn set_up(root: &Path, module: &str, folder: Option<&str>, values: &Map<String, Value>) -> Result<Edits, String> {
    let offer = offer::official_one(module)?;
    let (before, key) = (text(root)?, format!("{SOURCE}:{module}"));
    let declared = yaml::changed(&before, &step(folder, &key), None).map_err(by_hand)? != before;
    if !declared {
        return Err(format!("`{module}` is not declared there any more."));
    }
    let mut now = before.clone();
    for (name, value) in values {
        let setting = offer.settings.iter().find(|s| s.key == *name).ok_or_else(|| format!("`{module}` has no setting `{name}`."))?;
        if !value.is_null() {
            setting.takes(value)?;
        }
        let mut path = step(folder, &key);
        path.push(At::Key("params"));
        path.extend(name.split('.').map(At::Key));
        now = yaml::changed(&now, &path, Some(value).filter(|v| !v.is_null())).map_err(by_hand)?;
    }
    Ok(if now == before { Edits::default() } else { Edits::one(CONFIG.into(), now) })
}
