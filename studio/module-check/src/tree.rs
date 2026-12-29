//! The files of one module.

use crate::outcome::Unread;
use std::ffi::OsStr;
use std::fs;
use std::path::{Component, Path, PathBuf};

pub struct Tree {
    root: PathBuf,
    /// The same once its links are followed: what must hold every reference.
    resolved: PathBuf,
}

/// One markdown file, by its path in the module.
pub struct Page {
    pub file: String,
    pub text: String,
}

impl Tree {
    pub fn at(path: &Path) -> Self {
        let plain: PathBuf = path.components().filter(|c| *c != Component::CurDir).collect();
        let root = if plain.as_os_str().is_empty() { ".".into() } else { plain };
        Self { resolved: resolve(&root), root }
    }

    pub fn root(&self) -> &Path {
        &self.root
    }

    pub fn path(&self, file: &str) -> PathBuf {
        self.root.join(file)
    }

    /// Empty for the working directory, whose name is not in what was asked.
    pub fn folder_name(&self) -> String {
        match self.root.components().next_back() {
            Some(Component::CurDir) | None => String::new(),
            Some(last) => last.as_os_str().to_string_lossy().into_owned(),
        }
    }

    pub fn pages(&self) -> Result<Vec<Page>, Unread> {
        let markdown = self.files_under("").into_iter().filter(|file| file.ends_with(".md"));
        markdown.map(|file| self.text(&file).map(|text| Page { file, text })).collect()
    }

    /// Every file below a folder, whatever its name, by its path in the module.
    pub fn files_under(&self, folder: &str) -> Vec<String> {
        let mut found = vec![];
        walk(&self.path(folder), &mut found);
        found.iter().filter_map(|path| path.strip_prefix(&self.root).ok()).map(in_the_module).collect()
    }

    /// With what is not UTF-8 replaced: a flaw is looked for in the rest.
    pub fn text(&self, file: &str) -> Result<String, Unread> {
        let path = self.path(file);
        let bytes = fs::read(&path).map_err(|why| Unread::File(path, why))?;
        Ok(String::from_utf8_lossy(&bytes).replace("\r\n", "\n").replace('\r', "\n"))
    }

    pub fn holds(&self, resolved: &Path) -> bool {
        resolved.starts_with(&self.resolved)
    }
}

fn walk(folder: &Path, found: &mut Vec<PathBuf>) {
    let Ok(entries) = fs::read_dir(folder) else { return };
    for entry in entries.flatten() {
        let path = entry.path();
        // A link to a folder is not followed: it may lead out of the module, or round.
        if entry.file_type().is_ok_and(|kind| kind.is_dir()) {
            walk(&path, found);
        } else if path.is_file() {
            found.push(path);
        }
    }
}

fn in_the_module(path: &Path) -> String {
    path.components().map(|c| c.as_os_str().to_string_lossy()).collect::<Vec<_>>().join("/")
}

/// Where a path leads once its links and its `..` are followed, whether something is there or not.
pub fn resolve(path: &Path) -> PathBuf {
    let here = std::env::current_dir().unwrap_or_default();
    follow(here, path, &mut 40) // as many links as the systems follow before they call it a loop
}

fn follow(from: PathBuf, path: &Path, links_left: &mut usize) -> PathBuf {
    path.components().fold(from, |mut at, part| {
        match part {
            Component::CurDir => {}
            Component::ParentDir => {
                at.pop();
            }
            _ => at.push(part),
        }
        match fs::read_link(&at) {
            Ok(target) if *links_left > 0 => {
                *links_left -= 1;
                at.pop();
                follow(at, &target, links_left)
            }
            _ => at,
        }
    })
}

#[cfg(unix)]
pub fn can_run(path: &Path) -> bool {
    use std::os::unix::fs::PermissionsExt;
    fs::metadata(path).is_ok_and(|file| file.permissions().mode() & 0o111 != 0)
}

/// Windows says it of the name of a file, never of the file.
#[cfg(not(unix))]
pub fn can_run(path: &Path) -> bool {
    path.exists()
}

pub fn is_hidden(name: &OsStr) -> bool {
    name.to_string_lossy().starts_with('.')
}

#[cfg(all(test, unix))]
mod tests {
    use super::*;
    use std::os::unix::fs::symlink;

    #[test]
    fn a_path_is_followed_where_its_links_lead_even_to_nothing() {
        let made = std::env::temp_dir().join(format!("module-check-{}", std::process::id()));
        fs::create_dir_all(made.join("module")).unwrap();
        let at = resolve(&made);
        for (link, target) in [("out", "../elsewhere"), ("in", "docs/gone.md"), ("round", "round")] {
            symlink(target, made.join("module").join(link)).unwrap();
        }
        for (path, wanted) in [
            ("module/out/a.md", "elsewhere/a.md"),
            ("module/in", "module/docs/gone.md"),
            ("module/missing/../a.md", "module/a.md"),
            ("module/../../x", "../x"),
            ("module/round", "module/round"),
        ] {
            let wanted = wanted.strip_prefix("../").map_or(at.join(wanted), |up| at.with_file_name(up));
            assert_eq!(resolve(&made.join(path)), wanted, "{path}");
        }
        fs::remove_dir_all(made).unwrap();
    }
}
