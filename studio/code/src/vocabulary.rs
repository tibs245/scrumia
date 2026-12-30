//! The words of one language in the rules of a module that must hold for all of them.

use crate::Unanswered;
use regex::Regex;
use serde::Serialize;
use std::path::Path;
use std::sync::LazyLock;

/// A name of type counts only where it is used as one, or a sentence on the effect of a program
/// would be refused.
const PATTERNS: &[&str] = &[
    r"\bsuspend\b",
    r"\basync\b",
    r"\bawait\b",
    r"impl[[:space:]]+Trait",
    r"\bPromise[[:space:]]*([<(.]|::)",
    r"\bEither[[:space:]]*([<(.]|::)",
    r"\bEffect[[:space:]]*([<(.]|::)",
    r"\bOption[[:space:]]*([<(.]|::)",
    r"\bIO[[:space:]]*([<(.]|::)",
    r"\btask[[:space:]]*([<(.]|::)",
    r"\bFuture[[:space:]]*([<(.]|::)",
    r"\bFutureBuilder\b",
    r"\bStream[[:space:]]*([<(.]|::)",
    r"\bChannel[[:space:]]*([<(.]|::)",
    r"\bDeferred[[:space:]]*([<(.]|::)",
];
static WORDS: LazyLock<Vec<(&str, Regex)>> = LazyLock::new(|| PATTERNS.iter().map(|text| (*text, crate::pattern(text))).collect());

#[derive(Debug, PartialEq, Eq, Serialize)]
pub struct Found {
    pub file: String,
    pub line: usize,
    pub pattern: &'static str,
    pub text: String,
}

#[derive(Debug, PartialEq, Eq, Serialize)]
pub struct Vocabulary {
    pub found: Vec<Found>,
    pub read: usize,
}

/// Every rule of the module in this folder.
pub fn check(module: &Path) -> Result<Vocabulary, Unanswered> {
    if !module.is_dir() {
        return Err(Unanswered(format!("{} is not a folder", module.display())));
    }
    let mut files = vec![];
    rules(module, "", &mut files)?;
    let mut all = Vocabulary { found: vec![], read: files.len() };
    for file in files {
        let text = std::fs::read(module.join(&file)).map_err(|e| Unanswered(format!("{file} could not be read: {e}")))?;
        all.found.extend(of_one_language(&file, &String::from_utf8_lossy(&text)));
    }
    Ok(all)
}

/// The markdown under a folder, in order and without following a link.
fn rules(module: &Path, inside: &str, files: &mut Vec<String>) -> Result<(), Unanswered> {
    let not_read = |e: std::io::Error| Unanswered(format!("{} could not be read: {e}", module.join(inside).display()));
    let mut entries = std::fs::read_dir(module.join(inside)).map_err(not_read)?.collect::<Result<Vec<_>, _>>().map_err(not_read)?;
    entries.sort_by_key(std::fs::DirEntry::file_name);
    for entry in entries {
        let kind = entry.file_type().map_err(not_read)?;
        let name = entry.file_name().to_string_lossy().into_owned();
        let path = if inside.is_empty() { name } else { format!("{inside}/{name}") };
        if kind.is_dir() {
            rules(module, &path, files)?;
        } else if kind.is_file() && is_a_rule(&path) {
            files.push(path);
        }
    }
    Ok(())
}

/// What presents the module, tells its history or leads to its rules is none of them.
fn is_a_rule(path: &str) -> bool {
    let name = path.rsplit('/').next().unwrap_or(path);
    let leads_to_rules = path.strip_prefix("skills/").is_some_and(|rest| rest.ends_with("/SKILL.md"));
    path.ends_with(".md") && !matches!(name, "README.md" | "CHANGELOG.md") && !leads_to_rules
}

fn of_one_language(file: &str, text: &str) -> Vec<Found> {
    // The languages a rule was verified in are where it comes from, not what it says.
    let said: Vec<(usize, &str)> = (1..).zip(text.lines()).filter(|(_, line)| !line.trim_start().starts_with("Verified in:")).collect();
    let mut found = vec![];
    for (pattern, word) in WORDS.iter() {
        let lines = said.iter().filter(|(_, line)| word.is_match(line));
        found.extend(lines.map(|(line, text)| Found { file: file.into(), line: *line, pattern, text: (*text).into() }));
    }
    found
}

impl Vocabulary {
    /// One line for each, then what they come to in the words of `name`; nothing when none is found.
    pub fn text(&self, name: &str) -> String {
        let one = |f: &Found| format!("{}:{}: vocabulary drift — pattern {} → {}\n", f.file, f.line, f.pattern, f.text);
        let text: String = self.found.iter().map(one).collect();
        if self.found.is_empty() {
            return text;
        }
        format!("{text}{name}: {} violation(s) — a paradigm rule that needs one language to interpret is misplaced; move the rule to that language's module.\n", self.found.len())
    }

    pub fn json(&self) -> Result<String, Unanswered> {
        crate::json(self)
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    fn lines(text: &str) -> Vec<usize> {
        of_one_language("rules/a.md", text).iter().map(|f| f.line).collect()
    }

    #[test]
    fn a_word_counts_where_it_is_code() {
        assert_eq!(lines("The Effect on the program.\nUses `Effect<Unit>`.\nAn async call."), [3, 2]);
        assert!(lines("The option of a stream, asynchronous.").is_empty());
    }

    #[test]
    fn the_line_named_is_the_one_of_the_file() {
        assert_eq!(lines("A rule.\n  Verified in: Promise.\n`Promise.resolve`"), [3]);
    }

    #[test]
    fn only_a_rule_is_read() {
        for (path, rule) in [
            ("skills/a/rules/purity.md", true),
            ("rules/SKILL.md", true),
            ("skills/a/SKILL.md", false),
            ("docs/README.md", false),
            ("CHANGELOG.md", false),
            ("rules/a.txt", false),
        ] {
            assert_eq!(is_a_rule(path), rule, "{path}");
        }
    }
}
