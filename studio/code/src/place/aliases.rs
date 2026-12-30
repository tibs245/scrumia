//! The `paths` of a `tsconfig.json`, and the file an import leads to through them.

use super::{imports, path, READ};
use crate::Unanswered;
use regex::Regex;
use serde::Deserialize;
use serde_json::{Map, Value};
use std::collections::BTreeSet;
use std::sync::LazyLock;

/// `~/*`, and where that leads from the top of the disk, in the order they are tried.
pub type Alias = (String, Vec<String>);

#[derive(Default, Deserialize)]
#[serde(default)]
struct Config {
    extends: Extends,
    #[serde(rename = "compilerOptions")]
    options: Options,
}

#[derive(Default, Deserialize)]
#[serde(default)]
struct Options {
    #[serde(rename = "baseUrl")]
    base: String,
    // In the order they are written, which decides between two of one length.
    paths: Option<Map<String, Value>>,
}

#[derive(Deserialize)]
#[serde(untagged)]
enum Extends {
    One(String),
    Many(Vec<String>),
}

impl Default for Extends {
    fn default() -> Self {
        Self::Many(vec![])
    }
}

static TRAILING_COMMA: LazyLock<Regex> = LazyLock::new(|| crate::pattern(r#"(?s)("(?:\\.|[^"\\])*")|,(\s*[}\]])"#));

fn config(file: &str) -> Result<Config, Unanswered> {
    let not_read = |why: String| Unanswered(format!("{file} could not be read: {why}"));
    let text = std::fs::read_to_string(file).map_err(|e| not_read(e.to_string()))?;
    let text = imports::without_comments(text.trim_start_matches('\u{feff}'));
    // A mapping first: a list would be taken for the values of its fields.
    let said: Map<String, Value> = serde_json::from_str(&TRAILING_COMMA.replace_all(&text, "$1$2")).map_err(|e| not_read(e.to_string()))?;
    serde_json::from_value(Value::Object(said)).map_err(|e| not_read(e.to_string()))
}

/// Its own, or those of the nearest it extends that has some.
pub fn of(file: &str) -> Result<Vec<Alias>, Unanswered> {
    through(file, &mut vec![])
}

fn through(file: &str, open: &mut Vec<String>) -> Result<Vec<Alias>, Unanswered> {
    if open.iter().any(|one| one == file) {
        return Err(Unanswered(format!("{file} extends itself")));
    }
    let Config { extends, options } = config(file)?;
    if let Some(paths) = options.paths {
        let base = path::join(path::folder(file), &options.base);
        let from_base = |target: String| path::join(&base, target.trim_start_matches('/'));
        let read = |(pattern, targets)| match serde_json::from_value::<Vec<String>>(targets) {
            Ok(targets) => Ok((pattern, targets.into_iter().map(from_base).collect())),
            Err(e) => Err(Unanswered(format!("{file} could not be read: the paths of `{pattern}`: {e}"))),
        };
        return paths.into_iter().map(read).collect();
    }
    open.push(file.into());
    let parents = match extends {
        Extends::One(parent) => vec![parent],
        Extends::Many(parents) => parents,
    };
    // One that is not a path is in a package, which holds no alias of this project.
    for parent in parents.iter().rev().filter(|parent| parent.starts_with('.')) {
        let end = if parent.ends_with(".json") { "" } else { ".json" };
        let paths = through(&path::join(path::folder(file), &format!("{parent}{end}")), open)?;
        if !paths.is_empty() {
            return Ok(paths);
        }
    }
    open.pop();
    Ok(vec![])
}

/// The listed file an import leads to: none for a package, or a file git ignores.
pub fn resolve<'f>(import: &str, folder: &str, aliases: &[Alias], files: &'f BTreeSet<String>) -> Option<&'f String> {
    let import = import.split('?').next().unwrap_or_default();
    let beside = matches!(import, "." | "..") || import.starts_with("./") || import.starts_with("../");
    let bases = if beside { vec![path::join(folder, import)] } else { through_an_alias(import, aliases) };
    bases.iter().flat_map(|base| candidates(base)).find_map(|file| files.get(&file))
}

fn through_an_alias(import: &str, aliases: &[Alias]) -> Vec<String> {
    let before = |pattern: &str| pattern.split('*').next().unwrap_or_default().len();
    let matching = aliases.iter().filter_map(|(pattern, targets)| Some((before(pattern), covered(import, pattern)?, targets)));
    // The longest prefix wins, as TypeScript picks it; the first written, between two.
    let best = matching.reduce(|best, next| if next.0 > best.0 { next } else { best });
    best.map(|(_, middle, targets)| targets.iter().map(|target| target.replace('*', middle)).collect()).unwrap_or_default()
}

/// What the `*` of this pattern stands for in this import.
fn covered<'i>(import: &'i str, pattern: &str) -> Option<&'i str> {
    match pattern.split_once('*') {
        None => (import == pattern).then_some(""),
        Some((head, tail)) => import.strip_prefix(head)?.strip_suffix(tail),
    }
}

/// The files `base` may stand for, in the order TypeScript tries them.
fn candidates(base: &str) -> Vec<String> {
    let (stem, end) = path::split(base);
    // `./a.js` may name `a.ts`, which it is compiled from.
    let compiled = if matches!(end, ".js" | ".jsx" | ".mjs" | ".cjs") { READ } else { &[] };
    let whole = std::iter::once(base.to_string());
    let from = compiled.iter().map(|end| format!("{stem}{end}"));
    let ended = READ.iter().map(|end| format!("{base}{end}"));
    whole.chain(from).chain(ended).chain(READ.iter().map(|end| format!("{base}/index{end}"))).collect()
}

#[cfg(test)]
mod tests {
    use super::*;

    fn led(import: &str, aliases: &[(&str, &str)]) -> Vec<String> {
        let aliases: Vec<Alias> = aliases.iter().map(|(p, t)| (p.to_string(), vec![t.to_string()])).collect();
        through_an_alias(import, &aliases)
    }

    #[test]
    fn the_longest_prefix_wins_then_the_first_written() {
        assert_eq!(led("~/ui/x", &[("~/*", "/a/*"), ("~/ui/*", "/ui/*")]), ["/ui/x"]);
        assert_eq!(led("~/x", &[("~/*", "/a/*"), ("~/*x", "/b/*")]), ["/a/x"]);
        assert_eq!(led("ui", &[("ui", "/ui/index")]), ["/ui/index"]);
        assert!(led("react", &[("~/*", "/a/*")]).is_empty());
    }
}
