//! The short reading of a brick, one file per language: `specs/summaries/<language>/<kind>/<name>.md`.
//! Each line says in plain words what one or several rules say, and carries the fingerprint
//! of those it was written against: once a rule moves, its summary is known to be old.

use crate::brick::{backticked, fingerprint, is_name, Brick};
use crate::project::Project;
use crate::proposal;
use serde::Serialize;
use std::collections::{BTreeMap, BTreeSet};
use std::path::Path;

pub const FOLDER: &str = "specs/summaries/";
pub const LANGUAGES: [&str; 2] = ["en", "fr"];

#[derive(Clone, Debug, PartialEq)]
pub struct Line {
    pub facts: Vec<String>,
    pub read: Option<String>,
    pub text: String,
}

#[derive(Debug, PartialEq, Serialize)]
pub struct LineView<'a> {
    pub facts: &'a [String],
    pub text: &'a str,
    pub old: bool,
}

/// Brick, then language.
pub type Summaries = BTreeMap<String, BTreeMap<String, Vec<Line>>>;

/// `fr/feature/inbox` out of the path of a summary.
pub fn place(path: &str) -> Option<(&str, &str)> {
    path.strip_prefix(FOLDER)?.strip_suffix(".md")?.split_once('/')
}

pub fn parse(source: &str) -> (Vec<Line>, Vec<String>) {
    let (mut lines, mut problems, mut seen): (Vec<Line>, _, _) = (vec![], vec![], BTreeSet::new());
    for (n, text) in source.lines().enumerate().filter(|(_, l)| !l.trim().is_empty()) {
        match one(text) {
            Some(l) => {
                for f in l.facts.iter().filter(|f| !seen.insert((*f).clone())) {
                    problems.push(format!("line {}: `{f}` is summed up twice", n + 1));
                }
                lines.push(l);
            }
            None => problems.push(format!("line {}: expected ``- `<rule>, <rule>`: <what they say>``", n + 1)),
        }
    }
    (lines, problems)
}

fn one(line: &str) -> Option<Line> {
    let (names, rest) = backticked(line.strip_prefix("- ")?)?;
    let facts: Vec<String> = names.split(',').map(|n| n.trim().to_string()).collect();
    let (read, rest) = match rest.strip_prefix('[') {
        Some(r) => r.split_once(']').map(|(mark, rest)| (Some(mark.to_string()), rest))?,
        None => (None, rest),
    };
    let text = rest.strip_prefix(':')?.trim();
    (facts.iter().all(|f| is_name(f)) && !text.is_empty()).then(|| Line { facts, read, text: text.into() })
}

fn render(lines: &[Line]) -> String {
    let mark = |l: &Line| l.read.as_ref().map(|r| format!(" [{r}]")).unwrap_or_default();
    lines.iter().map(|l| format!("- `{}`{}: {}\n", l.facts.join(", "), mark(l), l.text)).collect()
}

/// None once one of the rules is gone.
fn wording(b: &Brick, l: &Line) -> Option<String> {
    let texts: Option<Vec<&str>> = l.facts.iter().map(|f| b.fact(f).map(|x| x.text.as_str())).collect();
    texts.map(|t| fingerprint(&t.join("\n")))
}

fn is_old(b: &Brick, l: &Line) -> bool {
    l.read.is_none() || l.read != wording(b, l)
}

pub fn of<'a>(p: &'a Project, b: &Brick) -> BTreeMap<&'a str, Vec<LineView<'a>>> {
    let view = |l: &'a Line| LineView { facts: &l.facts, text: &l.text, old: is_old(b, l) };
    p.summaries.get(&b.id).into_iter().flatten().map(|(lang, all)| (lang.as_str(), all.iter().map(view).collect())).collect()
}

/// As (is it an error, brick, message). An old summary breaks nothing, so it is a question.
pub fn findings(p: &Project) -> Vec<(bool, String, String)> {
    let mut out = vec![];
    for (id, languages) in &p.summaries {
        for (lang, lines) in languages {
            let Some(b) = p.bricks.get(id) else {
                out.push((true, id.clone(), format!("{FOLDER}{lang}/{id}.md sums up {id}, which does not exist")));
                continue;
            };
            if !p.is_reached(id) || b.module().is_some() {
                continue;
            }
            for l in lines.iter().filter(|l| is_old(b, l)) {
                let gone: Vec<_> = l.facts.iter().filter(|f| b.fact(f).is_none()).map(|f| format!("`{f}`")).collect();
                let why = if !gone.is_empty() {
                    format!("{id} has no {} any more", gone.join(", "))
                } else if l.read.is_none() {
                    "it was never compared with its rules".into()
                } else {
                    "its rules changed since".into()
                };
                out.push((false, id.clone(), format!("the {lang} summary of {id} on `{}` has to be read again: {why}. Correct it, then `scrumia-spec reread {id}`", l.facts.join(", "))));
            }
        }
    }
    out
}

/// Says that the summaries of a brick, in every language, say what its rules say today.
/// Returns the files it marked.
pub fn reread(root: &Path, p: &Project, id: &str) -> Result<Vec<String>, String> {
    let (b, languages) = p.bricks.get(id).zip(p.summaries.get(id)).ok_or_else(|| format!("{id} has no summary: write {FOLDER}<{}>/{id}.md first", LANGUAGES.join("|")))?;
    if let Some((module, _)) = crate::module::split(id) {
        return Err(format!("{id} comes with the module {module}: its summary is changed there."));
    }
    let mut out = vec![];
    for (lang, lines) in languages {
        let file = format!("{FOLDER}{lang}/{id}.md");
        if let Some((_, problem)) = p.unreadable.iter().find(|(f, _)| *f == file) {
            return Err(format!("{file} has to be repaired first: {problem}"));
        }
        let read = |l: &Line| wording(b, l).map(|w| Line { read: Some(w), ..l.clone() }).ok_or_else(|| format!("{file}: `{}` names a rule {id} does not have", l.facts.join(", ")));
        out.push((file.clone(), render(&lines.iter().map(read).collect::<Result<Vec<_>, _>>()?)));
    }
    for (file, text) in &out {
        proposal::write(&root.join(file), text)?;
    }
    Ok(out.into_iter().map(|(file, _)| file).collect())
}
