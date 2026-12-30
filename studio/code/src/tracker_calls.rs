//! The files that call the audience tracker themselves, where one module should.

use crate::{files, Unanswered};
use std::path::Path;

pub const QUEUE: &str = "_paq";
const SKIPPED: &[&str] = &["node_modules", "dist", ".git"];
const SOURCES: &[&str] = &[".ts", ".tsx", ".js", ".jsx", ".astro", ".vue", ".svelte", ".html"];

/// The sources under `root` that hold the name of the queue and are not in the module that owns it.
/// It reads text: a queue called by another name is not found.
pub fn outside(module: &str, root: &str, queue: &str) -> Result<Vec<String>, Unanswered> {
    let folder = |path: &str| match Path::new(path) {
        folder if folder.is_dir() => folder.canonicalize().map_err(|e| Unanswered(format!("{path} could not be read: {e}"))),
        _ => Err(Unanswered(format!("no such directory: {path}"))),
    };
    let (module, within) = (folder(module)?, folder(root)?);
    let mut found = vec![];
    for file in files::under(&within, SKIPPED)? {
        let at = within.join(&file);
        if !at.starts_with(&module) && SOURCES.iter().any(|end| file.ends_with(end)) && files::text(&at)?.contains(queue) {
            found.push(files::named(root, &file));
        }
    }
    found.sort_unstable();
    Ok(found)
}

pub fn json(outside: &[String]) -> Result<String, Unanswered> {
    crate::json(&serde_json::json!({ "outside": outside }))
}
