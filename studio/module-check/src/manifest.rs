//! The manifest: the fields the plugin schema defines, and only those.

use crate::outcome::Unread;
use crate::tree::Tree;
use crate::{Flaw, SPECS};
use serde_json::{Map, Value};
use std::fs;

pub const FILE: &str = ".claude-plugin/plugin.json";
const RULE: &str = "module-anatomy/BR-13";

const ALWAYS: [&str; 3] = ["name", "version", "description"];
/// Present when the module has one to state. The set is the schema's own: to refuse a field
/// the loader reads would make a module choose between the two.
const WHEN_THERE_IS_ONE: [&str; 22] = [
    "$schema",
    "displayName",
    "author",
    "homepage",
    "repository",
    "license",
    "keywords",
    "metadata",
    "defaultEnabled",
    "skills",
    "commands",
    "agents",
    "workflows",
    "hooks",
    "mcpServers",
    "outputStyles",
    "lspServers",
    "experimental",
    "userConfig",
    "channels",
    "dependencies",
    "types",
];

pub struct Manifest(Map<String, Value>);

impl Manifest {
    pub fn read(tree: &Tree) -> Result<Self, Unread> {
        let path = tree.path(FILE);
        let text = fs::read_to_string(&path).map_err(|why| Unread::Manifest(path.clone(), why.to_string()))?;
        match serde_json::from_str(&text) {
            Ok(Value::Object(fields)) => Ok(Self(fields)),
            Ok(_) => Err(Unread::ManifestIsNoObject(path)),
            Err(why) => Err(Unread::Manifest(path, why.to_string())),
        }
    }

    /// The name it is published under, or its folder's when it states none.
    pub fn name(&self, tree: &Tree) -> String {
        self.0.get("name").filter(|name| !is_blank(name)).map_or_else(|| tree.folder_name(), said)
    }

    pub fn flaws(&self) -> Vec<Flaw> {
        if self.0.is_empty() {
            return vec![];
        }
        let known = |key: &str| ALWAYS.contains(&key) || WHEN_THERE_IS_ONE.contains(&key);
        let invented = self.0.keys().filter(|key| !known(key)).map(|key| format!("field `{key}` is not one the plugin schema defines"));
        let missing = ALWAYS
            .iter()
            .filter(|key| !self.0.contains_key(**key))
            .map(|key| format!("field `{key}` is always-present in a manifest, and this manifest omits it"));
        let blank = ["homepage", "repository"]
            .into_iter()
            .filter(|key| self.0.get(*key).is_some_and(|value| is_blank(value) || said(value).trim().is_empty()))
            .map(|key| format!("field `{key}` is blank, and a publication the module does not have carries no field"));
        let flaw = |message| Flaw::new(FILE, RULE, format!("{message} — {SPECS}/data/module-manifest.md"));
        invented.chain(missing).chain(blank).map(flaw).collect()
    }
}

/// Whether a value states nothing.
pub fn is_blank(value: &Value) -> bool {
    match value {
        Value::Null => true,
        Value::Bool(yes) => !yes,
        Value::Number(number) => number.as_f64() == Some(0.0),
        Value::String(text) => text.is_empty(),
        Value::Array(items) => items.is_empty(),
        Value::Object(fields) => fields.is_empty(),
    }
}

/// A value as one reads it: a text without its quotes.
pub fn said(value: &Value) -> String {
    value.as_str().map_or_else(|| value.to_string(), Into::into)
}
