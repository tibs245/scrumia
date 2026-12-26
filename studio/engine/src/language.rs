//! The languages a project is read in: `specs/languages.md`, one line each,
//! `- <code> <name>`, with `(main)` after the one the specs are written in.

use serde::Serialize;

pub const PATH: &str = "specs/languages.md";

#[derive(Clone, Debug, PartialEq, Serialize)]
pub struct Language {
    pub code: String,
    pub name: String,
    /// The one the specs are written in: the others translate it.
    pub main: bool,
}

/// `fr`, or `pt-br` where a country matters.
pub fn is_code(s: &str) -> bool {
    let letters = |x: &str, from: usize| (from..=3).contains(&x.len()) && x.chars().all(|c| c.is_ascii_lowercase());
    s.split_once('-').map_or(letters(s, 2), |(a, b)| letters(a, 2) && letters(b, 2))
}

pub fn parse(source: &str) -> (Vec<Language>, Vec<String>) {
    let (mut all, mut problems): (Vec<Language>, _) = (vec![], vec![]);
    for (n, line) in source.lines().enumerate().filter(|(_, l)| !l.trim().is_empty() && !l.starts_with("# ")) {
        match one(line) {
            Some(l) if all.iter().any(|x| x.code == l.code) => problems.push(format!("line {}: `{}` is written twice", n + 1, l.code)),
            Some(l) => all.push(l),
            None => problems.push(format!("line {}: expected `- <code> <name>`, as in `- fr Français`", n + 1)),
        }
    }
    if all.iter().filter(|l| l.main).count() != 1 {
        problems.push("one language, and only one, is followed by `(main)`: the one the specs are written in".into());
    }
    (all, problems)
}

fn one(line: &str) -> Option<Language> {
    let (code, rest) = line.strip_prefix("- ")?.trim().split_once(' ')?;
    let name = rest.trim().trim_end_matches("(main)").trim_end();
    (is_code(code) && !name.is_empty()).then(|| Language { code: code.into(), name: name.into(), main: rest.trim().ends_with("(main)") })
}
