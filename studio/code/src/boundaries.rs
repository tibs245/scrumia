//! The checks by Zod, and whether each is where data enters.

use crate::{files, pattern, Unanswered};
use regex::Regex;
use serde::Serialize;
use std::fmt::Write;
use std::path::Path;
use std::sync::LazyLock;

/// How many lines above a check the entry of the data is looked for.
pub const WINDOW: usize = 25;
const SKIPPED: &[&str] = &["node_modules", "dist", ".git"];
const SOURCES: &[&str] = &[".ts", ".tsx", ".js", ".jsx"];

/// What brings data in: the network, a file, a request, a queue, the environment.
static ENTRY: LazyLock<Regex> = LazyLock::new(|| {
    pattern(concat!(
        r"fetch\(|axios\.|\.request\(|http\.(get|post|request)\(|XMLHttpRequest|",
        r"readFile|readFileSync|createReadStream|",
        r"req\.body|request\.body|\.formData\(|FormData|searchParams|URLSearchParams|process\.argv|",
        r"\.subscribe\(|onMessage|consume\(|",
        r"process\.env|JSON\.parse\(",
    ))
});
static CHECK: LazyLock<Regex> = LazyLock::new(|| pattern(r"\.(safeParse|parse)\("));
static COMMENT: LazyLock<Regex> = LazyLock::new(|| pattern(r"^\s*(//|\*)"));

#[derive(Clone, Copy, Debug, PartialEq, Eq, Serialize)]
#[serde(rename_all = "kebab-case")]
pub enum Verdict {
    Boundary,
    InternalSuspect,
}

/// One check. It is read as text and not followed, so a verdict is where somebody starts reading.
#[derive(Debug, PartialEq, Eq, Serialize)]
pub struct Checked {
    pub file: String,
    pub line: usize,
    pub verdict: Verdict,
    pub heuristic: bool,
    pub code: String,
}

/// Every check in these files, and in the sources of these folders.
pub fn sorted(paths: &[String], window: usize) -> Result<Vec<Checked>, Unanswered> {
    let mut all = vec![];
    for path in paths {
        let at = Path::new(path);
        if at.is_dir() {
            // A folder that is skipped inside another is skipped too when it is the one named.
            if !SKIPPED.iter().any(|name| at.file_name().is_some_and(|own| own == *name)) {
                let sources = files::under(at, SKIPPED)?.into_iter().filter(|file| SOURCES.iter().any(|end| file.ends_with(end)));
                all.extend(sources.map(|file| files::named(path, &file)));
            }
        } else if at.is_file() {
            all.push(path.clone());
        } else {
            return Err(Unanswered(format!("no such file or directory: {path}")));
        }
    }
    all.sort_unstable();
    let read = all.into_iter().map(|file| files::text(Path::new(&file)).map(|text| within(&file, &text, window)));
    Ok(read.collect::<Result<Vec<_>, _>>()?.into_iter().flatten().collect())
}

fn within(file: &str, text: &str, window: usize) -> Vec<Checked> {
    let (mut entry, mut found) = (None, vec![]);
    for (at, line) in text.lines().enumerate() {
        if ENTRY.is_match(line) {
            entry = Some(at);
        }
        // `JSON.parse` brings data in and is no check, but a line may hold both.
        if COMMENT.is_match(line) || !CHECK.is_match(&line.replace("JSON.parse(", "")) {
            continue;
        }
        let near = entry.is_some_and(|entry| at - entry <= window);
        let verdict = if near { Verdict::Boundary } else { Verdict::InternalSuspect };
        found.push(Checked { file: file.into(), line: at + 1, verdict, heuristic: true, code: line.trim_start().into() });
    }
    found
}

pub fn any_suspect(checks: &[Checked]) -> bool {
    checks.iter().any(|c| c.verdict == Verdict::InternalSuspect)
}

pub fn text(checks: &[Checked]) -> String {
    checks.iter().fold(String::new(), |mut all, c| {
        let verdict = if c.verdict == Verdict::Boundary { "boundary" } else { "internal-suspect" };
        let _ = writeln!(all, "{}:{}\t{verdict}\t{}", c.file, c.line, c.code.replace('"', "\\\""));
        all
    })
}

/// One object on each line.
pub fn json(checks: &[Checked]) -> Result<String, Unanswered> {
    let line = |c| serde_json::to_string(c).map(|one| one + "\n").map_err(|e| Unanswered(e.to_string()));
    checks.iter().map(line).collect()
}

#[cfg(test)]
mod tests {
    use super::*;

    fn verdicts(text: &str, window: usize) -> Vec<(usize, Verdict)> {
        within("a.ts", text, window).iter().map(|c| (c.line, c.verdict)).collect()
    }

    #[test]
    fn a_check_is_at_a_boundary_when_data_enters_just_above() {
        use Verdict::{Boundary, InternalSuspect};
        for (text, window, read) in [
            ("const a = await fetch(url);\nS.parse(a)", 25, &[(2, Boundary)][..]),
            ("S.parse(JSON.parse(text))", 25, &[(1, Boundary)]),
            ("S.safeParse(a)\nfetch(url)", 25, &[(1, InternalSuspect)]),
            ("fetch(url)\n\nS.parse(a)", 1, &[(3, InternalSuspect)]),
            ("fetch(url)\n\nS.parse(a)", 2, &[(3, Boundary)]),
            ("const a = JSON.parse(text)\n// S.parse(a)\n * S.parse(a)", 25, &[]),
        ] {
            assert_eq!(verdicts(text, window), read, "{text}");
        }
    }

    #[test]
    fn what_is_written_as_json_can_be_read_again() {
        let checks = within("a.ts", "\tS.parse(\"\\d\")", WINDOW);
        let read: serde_json::Value = serde_json::from_str(&json(&checks).unwrap()).unwrap();
        assert_eq!((&read["code"], &read["verdict"]), (&"S.parse(\"\\d\")".into(), &"internal-suspect".into()));
        assert_eq!(text(&checks), "a.ts:1\tinternal-suspect\tS.parse(\\\"\\d\\\")\n");
    }
}
