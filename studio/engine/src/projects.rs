//! The projects one person opened, so that a window finds them again. The list is theirs:
//! it sits beside their preferences, and no repository holds it.

use crate::{module, preferences, project, workspace};
use serde::Serialize;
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

#[derive(Clone, Debug, PartialEq, Serialize)]
pub struct Doubt {
    pub root: PathBuf,
    pub commands: Vec<String>,
}

/// What to ask before a folder is opened for the first time: whoever made it may have had git run
/// commands of theirs. One already on the list was answered for.
pub fn doubt(list: &Path, root: &Path) -> Option<Doubt> {
    if read(list).is_ok_and(|all| all.iter().any(|r| same(r, root))) {
        return None;
    }
    let commands = crate::git::commands(root);
    (!commands.is_empty()).then(|| Doubt { root: root.into(), commands })
}

/// Only takes it off the list: the folder is not touched.
pub fn forget(list: &Path, root: &Path) -> Result<(), String> {
    let mut all = read(list)?;
    all.retain(|r| !same(r, root));
    write(list, &all)
}

fn same(a: &Path, b: &Path) -> bool {
    a == b || matches!((a.canonicalize(), b.canonicalize()), (Ok(a), Ok(b)) if a == b)
}

/// As for the preferences, a list that cannot be read is said rather than written over.
fn read(list: &Path) -> Result<Vec<PathBuf>, String> {
    let at = list.display();
    match std::fs::read_to_string(list) {
        Err(e) if e.kind() == std::io::ErrorKind::NotFound => Ok(vec![]),
        Err(e) => Err(format!("{at}: {e}")),
        Ok(text) => serde_json::from_str(&text).map_err(|e| format!("{at} is not a list of folders: {e}")),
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
