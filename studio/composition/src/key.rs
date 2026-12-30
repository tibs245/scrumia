//! The key a module is under, asked by the module itself, which knows only the folder it is in.

use crate::configuration::Configuration;
use crate::json::{claimed, given, object, text};
use serde_json::Value;
use std::path::Path;

impl Configuration {
    /// The key the project declares it under, since nothing in the module tells `local:`,
    /// `shared:` or the marketplace of a fork; else the one its manifest claims.
    pub fn key_of(&self, root: &Path) -> Option<String> {
        let said = object(&root.join(".claude-plugin/plugin.json")).unwrap_or_default();
        let folder = || root.file_name().map(|n| n.to_string_lossy().into_owned());
        let name = Some(text(said.get("name"), "")).filter(|n| !n.is_empty()).or_else(folder)?;
        let declared = self.project.iter().filter(|d| !d.retired && d.module == name).map(|d| &d.key).min();
        declared.cloned().or_else(|| {
            let source = given(said.get("repository")).or_else(|| given(said.get("homepage"))).and_then(Value::as_str).map(claimed)?;
            (!source.is_empty()).then(|| format!("{source}:{name}"))
        })
    }
}
