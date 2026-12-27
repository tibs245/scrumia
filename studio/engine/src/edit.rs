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
        // All looked at before the first is written.
        for path in self.written.iter().map(|(path, _)| path).chain(&self.removed) {
            within(root, path)?;
        }
        for (path, text) in &self.written {
            write(&root.join(path), text)?;
        }
        for path in &self.removed {
            std::fs::remove_file(root.join(path)).map_err(|e| format!("{path}: {e}"))?;
        }
        Ok(())
    }
}

/// A link in the project could have a file written anywhere on the machine.
fn within(root: &Path, path: &str) -> Result<(), String> {
    let refused = || Err(format!("Nothing was written: `{path}` goes through a link that leaves the project."));
    let plain = Path::new(path).components().all(|c| matches!(c, std::path::Component::Normal(_)));
    let target = root.join(path);
    if !plain || target.is_symlink() {
        return refused();
    }
    let real = |p: &Path| p.canonicalize().map_err(|e| format!("{}: {e}", p.display()));
    // The nearest folder that exists: those below it will be made, not followed.
    let there = target.ancestors().skip(1).find(|p| p.is_symlink() || p.exists()).unwrap_or(root);
    if real(there)?.starts_with(real(root)?) {
        Ok(())
    } else {
        refused()
    }
}

/// Written aside then put in place, so that a stop halfway never leaves half a file.
pub fn write(path: &Path, text: impl AsRef<[u8]>) -> Result<(), String> {
    let fail = |e: std::io::Error| format!("{}: {e}", path.display());
    if let Some(dir) = path.parent() {
        std::fs::create_dir_all(dir).map_err(fail)?;
    }
    // A person may keep their preferences elsewhere, behind a link: the file is replaced, not the link.
    let path = &path.canonicalize().unwrap_or_else(|_| path.into());
    let mut name = path.file_name().unwrap_or_default().to_os_string();
    name.push(format!(".{}.tmp", std::process::id()));
    let aside = path.with_file_name(name);
    let kept = std::fs::metadata(path).map(|m| m.permissions());
    let put = std::fs::write(&aside, text).and_then(|()| kept.map_or(Ok(()), |k| std::fs::set_permissions(&aside, k)));
    put.and_then(|()| std::fs::rename(&aside, path)).map_err(|e| {
        let _ = std::fs::remove_file(&aside);
        fail(e)
    })
}
