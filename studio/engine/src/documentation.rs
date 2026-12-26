//! The pages a module or the project gives to read beside the specs. Markdown files already
//! on the machine, inside the folder of whoever names them, and nothing else.

use crate::search::{rank, Hit};
use serde::Serialize;
use serde_json::{Map, Value};
use std::path::Path;

/// Beyond this a folder was named by mistake, and reading it would hold the screens.
const MOST: usize = 500;

#[derive(Clone, Debug, PartialEq, Serialize)]
pub struct Page {
    /// `<module>:<path>`, or the path alone for the project's own.
    pub id: String,
    pub title: String,
    /// The name its source was given.
    pub source: String,
    pub module: Option<String>,
    pub path: String,
    /// Left out for the window, which asks for a page when it opens it.
    #[serde(skip_serializing_if = "String::is_empty")]
    pub text: String,
}

/// Reads what is named, title by title. What cannot be read is said and the rest is kept.
pub fn read(who: &str, module: Option<&str>, root: &Path, asked: &Map<String, Value>, pages: &mut Vec<Page>, problems: &mut Vec<String>) {
    for (source, named) in asked {
        let named = match named {
            Value::Null => continue,
            Value::String(n) if !n.trim().is_empty() && !source.trim().is_empty() => n,
            _ => {
                problems.push(format!("{who} names the documentation `{source}` without the path of a folder or a Markdown file."));
                continue;
            }
        };
        let mut found = vec![];
        if let Err(e) = gather(root, named, &mut found) {
            problems.push(format!("{who} names the documentation `{source}`: {e}"));
        }
        for (path, text) in found {
            let id = module.map_or(path.clone(), |m| format!("{m}:{path}"));
            // A page two sources share is one page, under the first.
            if !pages.iter().any(|p| p.id == id) {
                pages.push(Page {
                    id,
                    title: title(&path, &text),
                    source: source.trim().into(),
                    module: module.map(Into::into),
                    path,
                    text,
                });
            }
        }
    }
}

/// Keeps what it found before a fault, in the order of the paths.
fn gather(root: &Path, named: &str, found: &mut Vec<(String, String)>) -> Result<(), String> {
    let root = root.canonicalize().map_err(|e| e.to_string())?;
    let outside = |shown: &str| format!("`{shown}` leaves its folder and is not read.");
    let start = root.join(named).canonicalize().map_err(|e| format!("`{named}`: {e}"))?;
    if !start.starts_with(&root) {
        return Err(outside(named));
    }
    if start.is_file() && !is_markdown(&start) {
        return Err(format!("`{named}` is not a Markdown file."));
    }
    let mut wrong = None;
    let mut waiting = vec![start];
    while let Some(path) = waiting.pop() {
        let shown = path.strip_prefix(&root).unwrap_or(&path).to_string_lossy().replace('\\', "/");
        if path.is_symlink() {
            // A folder reached twice could loop; a file elsewhere is not the source's to show.
            let inside = path.canonicalize().is_ok_and(|real| real.starts_with(&root) && real.is_file());
            if !inside {
                wrong = wrong.or(Some(outside(&shown)));
                continue;
            }
        }
        if path.is_dir() {
            let mut inner: Vec<_> =
                std::fs::read_dir(&path).map_err(|e| format!("`{shown}`: {e}"))?.filter_map(|e| e.ok().map(|e| e.path())).collect();
            inner.retain(|p| !p.file_name().is_some_and(|n| n.to_string_lossy().starts_with('.')));
            inner.sort_by(|a, b| b.cmp(a));
            waiting.extend(inner);
        } else if is_markdown(&path) {
            if found.len() == MOST {
                return Err(format!("only the first {MOST} pages of `{named}` are shown."));
            }
            match std::fs::read_to_string(&path) {
                Ok(text) => found.push((shown, text)),
                Err(e) => wrong = wrong.or(Some(format!("`{shown}`: {e}"))),
            }
        }
    }
    wrong.map_or(Ok(()), Err)
}

fn is_markdown(path: &Path) -> bool {
    path.extension().is_some_and(|x| x == "md")
}

fn title(path: &str, text: &str) -> String {
    let mut fenced = false;
    for line in text.lines() {
        if line.trim_start().starts_with("```") {
            fenced = !fenced;
        } else if let Some(t) = line.strip_prefix("# ").filter(|t| !fenced && !t.trim().is_empty()) {
            return t.trim().replace(['`', '*'], "");
        }
    }
    // Some pages open on a bare line instead of a marked title.
    if let Some(first) = text
        .lines()
        .find(|l| !l.trim().is_empty())
        .filter(|l| l.len() <= 80 && l.starts_with(char::is_alphanumeric) && !l.ends_with(['.', ':']))
    {
        return first.trim().into();
    }
    let name = path.rsplit('/').next().unwrap_or(path);
    name.strip_suffix(".md").unwrap_or(name).to_string()
}

/// The pages that answer, each once, with the passage that does.
pub fn find(pages: &[Page], query: &str, limit: usize) -> Vec<Hit> {
    let mut passages = vec![];
    for p in pages {
        let mut now = String::new();
        let mut keep = |text: &mut String| {
            let text = std::mem::take(text);
            if !text.trim().is_empty() {
                passages.push(Hit {
                    at: p.id.clone(),
                    title: p.title.clone(),
                    text: text.split_whitespace().collect::<Vec<_>>().join(" "),
                    source: "page",
                });
            }
        };
        for line in p.text.lines() {
            if line.starts_with('#') {
                keep(&mut now);
            }
            now += line.trim_start_matches('#');
            now.push('\n');
        }
        keep(&mut now);
    }
    let mut out: Vec<Hit> = vec![];
    for hit in rank(passages, query, limit * 10) {
        if out.len() < limit && !out.iter().any(|h| h.at == hit.at) {
            out.push(hit);
        }
    }
    out
}
