//! What a rule asks to change in the files of the project. Working it out touches nothing;
//! saving it is the only thing that does.

use std::path::Path;

/// Paths are relative to the root of the project.
#[derive(Clone, Debug, Default, PartialEq)]
pub struct Edits {
    pub written: Vec<(String, String)>,
    pub removed: Vec<String>,
}

impl Edits {
    pub fn one(path: String, text: String) -> Self {
        Self { written: vec![(path, text)], removed: vec![] }
    }
    pub fn save(&self, root: &Path) -> Result<(), String> {
        for (path, text) in &self.written {
            write(&root.join(path), text)?;
        }
        for path in &self.removed {
            std::fs::remove_file(root.join(path)).map_err(|e| format!("{path}: {e}"))?;
        }
        Ok(())
    }
}

pub fn write(path: &Path, text: &str) -> Result<(), String> {
    let fail = |e: std::io::Error| format!("{}: {e}", path.display());
    if let Some(dir) = path.parent() {
        std::fs::create_dir_all(dir).map_err(fail)?;
    }
    std::fs::write(path, text).map_err(fail)
}
