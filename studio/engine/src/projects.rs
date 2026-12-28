//! The projects one person opened, so that a window finds them again. The list is theirs:
//! it sits beside their preferences, and no repository holds it.

use crate::{module, preferences, project, workspace};
use serde::{de::DeserializeOwned, Serialize};
use std::collections::BTreeMap;
use std::path::{Path, PathBuf};

#[derive(Debug, PartialEq, Serialize)]
pub struct Known {
    pub root: PathBuf,
    pub name: String,
    pub branch: Option<String>,
    /// Whether the folder still holds specs.
    pub here: bool,
    pub open: bool,
}

pub fn path() -> Result<PathBuf, String> {
    Ok(preferences::path()?.with_file_name("projects.json"))
}

/// The most recently opened first.
pub fn projects(list: &Path, open: Option<&Path>) -> Result<Vec<Known>, String> {
    let known = |root: PathBuf| Known {
        name: name(&root),
        branch: workspace::current(&root),
        here: project::is_project(&root),
        open: open.is_some_and(|o| same(o, &root)),
        root,
    };
    Ok(read(list)?.into_iter().map(known).collect())
}

pub fn opened(list: &Path, root: &Path) -> Result<(), String> {
    let mut all = read(list)?;
    all.retain(|r| !same(r, root));
    all.insert(0, root.into());
    write(list, &all)
}

/// What git would run in a folder and that nobody said yes to.
#[derive(Clone, Debug, PartialEq, Serialize)]
pub struct Doubt {
    pub root: PathBuf,
    /// Whether the person opened this folder before.
    pub known: bool,
    /// Whether it is the one on screen, which stays there meanwhile.
    pub open: bool,
    pub scripts: Vec<Moved>,
}

/// A script as it is, and as it was when the person trusted it.
#[derive(Clone, Debug, PartialEq, Serialize)]
pub struct Moved {
    pub name: String,
    pub was: Option<String>,
    pub now: String,
    /// False when it cannot be read on a screen.
    pub shown: bool,
}

type Trusted = BTreeMap<PathBuf, BTreeMap<String, String>>;

/// What to ask before anything of this folder runs: only what is new or no longer as it was trusted.
pub fn doubt(list: &Path, root: &Path) -> Option<Doubt> {
    let scripts = crate::git::scripts(root);
    if scripts.is_empty() {
        return None;
    }
    // What cannot be read was trusted by nobody.
    let kept = trusted(list).unwrap_or_default().remove(&real(root));
    let known = kept.is_some() || read(list).is_ok_and(|all| all.iter().any(|r| same(r, root)));
    let mut kept = kept.unwrap_or_default();
    let moved = scripts.into_iter().filter_map(|s| {
        let was = kept.remove(&s.name);
        (was.as_ref() != Some(&s.text)).then_some(Moved { name: s.name, was, now: s.text, shown: s.shown })
    });
    let scripts: Vec<Moved> = moved.collect();
    (!scripts.is_empty()).then(|| Doubt { root: root.into(), known, open: false, scripts })
}

/// Keeps the yes, for exactly what was shown: a script that moved since is asked about again.
pub fn trust(list: &Path, doubt: &Doubt) -> Result<(), String> {
    let mut all = trusted(list)?;
    let kept = all.entry(real(&doubt.root)).or_default();
    kept.extend(doubt.scripts.iter().map(|s| (s.name.clone(), s.now.clone())));
    keep(list, &all)
}

fn trusted(list: &Path) -> Result<Trusted, String> {
    kept(&list.with_file_name("trusted.json"), "a list of trusted scripts")
}

/// A setting may hold a key: only the person can read this file.
fn keep(list: &Path, all: &Trusted) -> Result<(), String> {
    let at = list.with_file_name("trusted.json");
    #[cfg(unix)]
    if !at.exists() {
        use std::os::unix::fs::{OpenOptionsExt, PermissionsExt};
        if let Some(dir) = at.parent() {
            std::fs::create_dir_all(dir).map_err(|e| format!("{}: {e}", dir.display()))?;
        }
        let made = std::fs::OpenOptions::new().write(true).create(true).truncate(false).mode(0o600).open(&at);
        made.and_then(|f| f.set_permissions(std::fs::Permissions::from_mode(0o600))).map_err(|e| format!("{}: {e}", at.display()))?;
    }
    let text = serde_json::to_string_pretty(all).map_err(|e| e.to_string())? + "\n";
    crate::edit::write(&at, &text)
}

fn real(root: &Path) -> PathBuf {
    root.canonicalize().unwrap_or_else(|_| root.into())
}

/// Only takes it off the list, with what was trusted there: the folder is not touched.
pub fn forget(list: &Path, root: &Path) -> Result<(), String> {
    let mut scripts = trusted(list)?;
    if scripts.remove(&real(root)).is_some() {
        keep(list, &scripts)?;
    }
    let mut all = read(list)?;
    all.retain(|r| !same(r, root));
    write(list, &all)
}

fn same(a: &Path, b: &Path) -> bool {
    a == b || matches!((a.canonicalize(), b.canonicalize()), (Ok(a), Ok(b)) if a == b)
}

fn read(list: &Path) -> Result<Vec<PathBuf>, String> {
    kept(list, "a list of folders")
}

/// As for the preferences, a file that cannot be read is said rather than written over.
fn kept<T: Default + DeserializeOwned>(file: &Path, what: &str) -> Result<T, String> {
    let at = file.display();
    match std::fs::read_to_string(file) {
        Err(e) if e.kind() == std::io::ErrorKind::NotFound => Ok(T::default()),
        Err(e) => Err(format!("{at}: {e}")),
        // Made, and not written yet.
        Ok(text) if text.is_empty() => Ok(T::default()),
        Ok(text) => serde_json::from_str(&text).map_err(|e| format!("{at} is not {what}: {e}")),
    }
}

fn write(list: &Path, all: &[PathBuf]) -> Result<(), String> {
    let text = serde_json::to_string_pretty(all).map_err(|e| e.to_string())? + "\n";
    crate::edit::write(list, &text)
}

/// What the project calls itself, or else its folder.
pub fn name(root: &Path) -> String {
    let own = std::fs::read_to_string(root.join(module::CONFIG)).ok().and_then(|text| project_name(&text));
    own.unwrap_or_else(|| root.file_name().map_or_else(|| root.display().to_string(), |n| n.to_string_lossy().into_owned()))
}

/// `project.name` when it is written on one line; anything cleverer is left to the folder's name.
fn project_name(yaml: &str) -> Option<String> {
    let lines = yaml.lines().filter(|l| !l.trim().is_empty() && !l.trim_start().starts_with('#'));
    let mut inside = lines
        .skip_while(|l| l.split('#').next().map(str::trim_end) != Some("project:"))
        .skip(1)
        .take_while(|l| l.starts_with(' '))
        .peekable();
    let depth = |l: &str| l.len() - l.trim_start().len();
    let first = depth(inside.peek()?);
    let value = inside.filter(|l| depth(l) == first).find_map(|l| l.trim().strip_prefix("name:"))?.trim();
    let name = match value.chars().next()? {
        q @ ('"' | '\'') => value[1..].split(q).next()?,
        '|' | '>' | '&' | '*' | '!' | '{' | '[' | '#' => return None,
        _ => value.split(" #").next()?,
    };
    Some(name.trim().to_string()).filter(|n| !n.is_empty())
}

#[cfg(test)]
mod tests {
    use super::project_name;

    #[test]
    fn a_name_is_read_when_it_is_plainly_written() {
        for (text, expected) in [
            ("project:\n  name: \"L'été # 1\" # ours\n", Some("L'été # 1")),
            ("# x\nmodules:\n  name: no\nproject: # here\n\n    repo: a\n    name: Two words # c\n", Some("Two words")),
            ("project:\n  board:\n    name: no\n", None),
            ("project:\n  name: >\n    folded\n", None),
            ("modules:\n  name: no\n", None),
        ] {
            assert_eq!(project_name(text).as_deref(), expected, "{text}");
        }
    }
}
