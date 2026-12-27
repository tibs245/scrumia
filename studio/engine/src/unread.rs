//! What a module from elsewhere tells the agents, for a person to read before they follow it.
//! `scrumia-core` says what waits and keeps the yes: the agents ask it the same thing.

use crate::module::{ask, run};
use serde::{Deserialize, Serialize};
use serde_json::Value;
use std::path::{Path, PathBuf};

#[derive(Clone, Debug, PartialEq, Serialize)]
pub struct Unread {
    /// `<source>:<module>`: what the yes is given to.
    pub key: String,
    pub module: String,
    /// It was read once, and has changed since: only what moved is here.
    pub known: bool,
    /// False when one of its files cannot be checked: nobody can say yes.
    pub sound: bool,
    /// Goes back with the yes, so that it holds for what was shown.
    pub mark: String,
    pub texts: Vec<Said>,
}

#[derive(Clone, Debug, PartialEq, Serialize)]
pub struct Said {
    pub name: String,
    pub text: String,
    /// False when it cannot be read on a screen.
    pub shown: bool,
    /// It was there before, and says something else.
    pub changed: bool,
    /// It holds characters no screen draws: an agent reads them, a person does not.
    pub hides: bool,
}

#[derive(Deserialize)]
struct Row {
    key: String,
    module: String,
    root: PathBuf,
    known: bool,
    files: Value,
    changed: Vec<Moved>,
    mark: String,
}
#[derive(Deserialize)]
struct Moved {
    path: String,
    is: String,
}

/// Left alone: the joiner and the selectors that make up a picture, and a mark that opens a file.
fn is_hidden(c: char) -> bool {
    matches!(c, '\u{ad}' | '\u{200b}' | '\u{200c}' | '\u{200e}' | '\u{200f}' | '\u{202a}'..='\u{202e}'
        | '\u{2060}'..='\u{206f}' | '\u{feff}' | '\u{e0000}'..='\u{e01ef}')
}

/// The same text with what no screen draws written out.
fn drawn(text: &str) -> String {
    let written = |c: char| if is_hidden(c) { format!("[U+{:04X}]", u32::from(c)) } else { c.into() };
    text.trim_start_matches('\u{feff}').chars().map(written).collect()
}

/// What agents are given to read comes before the rest.
fn rank(name: &str) -> bool {
    !(name.ends_with(".md") || name == "extends.json")
}

pub fn read_rows(answer: &str) -> Result<Vec<Unread>, String> {
    let rows: Vec<Row> = serde_json::from_str(answer).map_err(|e| format!("What waits to be read could not be listed: {e}"))?;
    let one = |row: Row| {
        let mut texts: Vec<Said> = row
            .changed
            .into_iter()
            .map(|m| {
                let text = std::fs::read(row.root.join(&m.path)).ok().and_then(|b| String::from_utf8(b).ok()).filter(|t| !t.contains('\0'));
                let (shown, text) = (text.is_some(), text.unwrap_or_default());
                let hides = text.trim_start_matches('\u{feff}').contains(is_hidden);
                let text = drawn(&text);
                Said { name: m.path, shown, changed: m.is == "changed", hides, text }
            })
            .collect();
        texts.sort_by(|a, b| (rank(&a.name), &a.name).cmp(&(rank(&b.name), &b.name)));
        Unread { key: row.key, module: row.module, known: row.known, sound: !row.files.is_null(), mark: row.mark, texts }
    };
    Ok(rows.into_iter().map(one).collect())
}

pub fn all(root: &Path) -> Result<Vec<Unread>, String> {
    read_rows(&ask(root, &["--unread", "--json"], &[])?)
}

/// A yes to what was shown. What moved meanwhile is refused, and asked about again.
pub fn accept(root: &Path, key: &str, mark: &str) -> Result<(), String> {
    const TOOL: &str = "scrumia-accept-module";
    let out = run(TOOL, "`scrumia-core`", root, &[key, "--seen", mark, "--said", "Read in ScrumIA Studio"], &[])?;
    if out.status.success() {
        return Ok(());
    }
    let why = String::from_utf8_lossy(&out.stderr);
    if why.contains("has changed since it was shown") {
        return Err("Nothing was kept: this module has changed since it was shown. Read it again.".into());
    }
    Err(why.trim().to_string())
}
