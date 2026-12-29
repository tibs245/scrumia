//! The settings of a module: what the project sets for everyone, then the module's own, then
//! what this machine sets, each over the one before.

use crate::configuration::{Configuration, Declaration, Unreadable};
use crate::json::{mapping, over};
use serde::Serialize;
use serde_json::{Map, Value};

/// Where a module's settings used to sit under `settings:`, and the key they are written under
/// now. The module that asks names it: nothing here knows another module's block.
#[derive(Clone, Debug, PartialEq, Eq)]
pub struct Nest {
    path: Vec<String>,
    /// Empty when what it holds goes to the top.
    key: String,
}

impl Nest {
    /// From `<path>` or `<path>=<key>`, a path being names joined by dots.
    pub fn read(text: &str) -> Option<Self> {
        let (path, key) = text.rsplit_once('=').unwrap_or((text, ""));
        (!path.is_empty() && !text.starts_with('=')).then(|| Self { path: path.split('.').map(Into::into).collect(), key: key.into() })
    }
}

impl std::fmt::Display for Nest {
    fn fmt(&self, f: &mut std::fmt::Formatter<'_>) -> std::fmt::Result {
        let path = self.path.join(".");
        if self.key.is_empty() {
            f.write_str(&path)
        } else {
            write!(f, "{path}={}", self.key)
        }
    }
}

#[derive(Clone, Debug, PartialEq, Serialize)]
pub struct Resolved {
    pub settings: Map<String, Value>,
    /// The layers that said something, in the order they were read.
    pub layers: Vec<String>,
}

impl Configuration {
    /// Without a `key`, what every module reads. `app` is empty for the project as a whole.
    pub fn settings(&self, key: &str, app: &str, nests: &[Nest]) -> Result<Resolved, Unreadable> {
        let of = |d: &&Declaration| !key.is_empty() && d.key == key;
        let mut in_app = self.apps.iter().filter(|a| !app.is_empty() && a.name == app).flat_map(|a| &a.modules);
        let own = self.local.get("modules").and_then(|m| m.get(key)).and_then(|m| m.get("params")).filter(|_| !key.is_empty());
        let (local, shared) = (self.local_file.display().to_string(), format!("`settings:` of {}", self.file.display()));
        // Each is brought to the form of today before they are joined: afterwards, the form would
        // decide in the place of the layer.
        let layers = [
            (self.whole.get("settings"), shared, "settings:".to_string()),
            (self.project.iter().find(of).map(|d| &d.params), format!("`params:` of {key}"), format!("params: of {key}")),
            (in_app.find(of).map(|d| &d.params), format!("`params:` of {key} in app {app}"), format!("params: of {key} in app {app}")),
            (self.local.get("settings"), format!("`settings:` of {local}"), local.clone()),
            (own, format!("`params:` of {key} in {local}"), local),
        ];
        let mut resolved = Resolved { settings: Map::new(), layers: vec![] };
        for (said, whose, name) in layers {
            let layer = of_today(mapping(said).ok_or(Unreadable::NotSettings(whose))?, nests);
            if layer.values().any(says_something) && !resolved.layers.contains(&name) {
                resolved.layers.push(name);
            }
            over(&mut resolved.settings, layer);
        }
        Ok(resolved)
    }
}

/// A block of empty blocks says nothing. An empty list does: it replaces the one before.
fn says_something(value: &Value) -> bool {
    match value {
        Value::Null => false,
        Value::Object(all) => all.values().any(says_something),
        _ => true,
    }
}

/// What the former nests hold, moved where it is read now, under what is already written there;
/// then the nests go, or a module would find its settings in both places.
fn of_today(mut layer: Map<String, Value>, nests: &[Nest]) -> Map<String, Value> {
    layer = without_bare_keys(layer);
    let mut moved = Map::new();
    for nest in nests {
        let mut names = nest.path.iter();
        let held = names.next().and_then(|first| layer.get(first)).and_then(|at| names.try_fold(at, |at, name| at.get(name)));
        if let Some(Value::Object(held)) = held {
            let held = held.clone();
            let held = if nest.key.is_empty() { held } else { Map::from_iter([(nest.key.clone(), Value::Object(held))]) };
            over(&mut moved, held);
        }
    }
    over(&mut moved, layer);
    for nest in nests {
        take_away(&mut moved, &nest.path);
    }
    moved
}

fn take_away(from: &mut Map<String, Value>, path: &[String]) {
    match path {
        [] => {}
        [last] => {
            from.shift_remove(last);
        }
        [first, rest @ ..] => {
            if let Some(Value::Object(next)) = from.get_mut(first) {
                take_away(next, rest);
            }
        }
    }
}

/// A key written with nothing after it is one not filled in yet, never a way to erase what the
/// layer before says.
fn without_bare_keys(all: Map<String, Value>) -> Map<String, Value> {
    fn clean(value: Value) -> Value {
        match value {
            Value::Object(all) => Value::Object(without_bare_keys(all)),
            Value::Array(all) => Value::Array(all.into_iter().map(clean).collect()),
            other => other,
        }
    }
    all.into_iter().filter(|(_, v)| !v.is_null()).map(|(k, v)| (k, clean(v))).collect()
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn a_nest_is_read_as_a_path_and_a_key() {
        assert_eq!(Nest::read("team.execution=execution").unwrap().to_string(), "team.execution=execution");
        assert_eq!(Nest::read("tracker").unwrap().to_string(), "tracker");
        assert!(Nest::read("").is_none() && Nest::read("=key").is_none());
    }

    #[test]
    fn what_a_nest_holds_goes_under_what_is_written_today() {
        let layer =
            serde_json::from_str(r#"{"team": {"execution": {"a": 1, "b": 1}, "roles": ["x"]}, "execution": {"b": 2, "c": null}}"#).unwrap();
        let read = of_today(layer, &[Nest::read("team.execution=execution").unwrap()]);
        assert_eq!(Value::Object(read), serde_json::json!({"execution": {"a": 1, "b": 2}, "team": {"roles": ["x"]}}));
    }
}
