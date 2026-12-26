//! The sentences that show away from where they are written: those of the drawings, and the
//! titles of the questions and of the ideas. `specs/summaries/<language>/words.md` gives each
//! as the project writes it, then as it is said: `- <sentence>`, and under it `  - <translation>`.

use crate::project::Project;
use std::collections::{BTreeMap, BTreeSet};

pub const NAME: &str = "words";
pub type Words = BTreeMap<String, String>;

pub fn parse(source: &str) -> (Words, Vec<String>) {
    let (mut out, mut problems, mut asked): (Words, _, Option<&str>) = (Words::new(), vec![], None);
    for (n, line) in source.lines().enumerate().filter(|(_, l)| !l.trim().is_empty()) {
        let wrong = match (asked.take(), line.strip_prefix("- "), line.strip_prefix("  - ")) {
            (before, Some(s), _) => {
                asked = Some(s.trim());
                let twice = out.contains_key(s.trim()).then(|| format!("`{}` is written twice", s.trim()));
                before.map(|b| format!("`{b}` has no translation under it")).or(twice)
            }
            (Some(s), _, Some(said)) => {
                out.insert(s.into(), said.trim().into());
                None
            }
            _ => Some("expected `- <the sentence>`, then `  - <its translation>`".into()),
        };
        problems.extend(wrong.map(|w| format!("line {}: {w}", n + 1)));
    }
    problems.extend(asked.map(|s| format!("`{s}` has no translation under it")));
    (out, problems)
}

/// What a drawing says, between its marks; a sign alone is not a word.
fn drawn(html: &str) -> impl Iterator<Item = String> + '_ {
    let texts =
        html.split('<').filter(|piece| !piece.starts_with("style")).map(|piece| piece.split_once('>').map_or(piece, |(_, text)| text));
    texts.map(plain).filter(|t| says_something(t))
}
fn plain(text: &str) -> String {
    text.split_whitespace().collect::<Vec<_>>().join(" ")
}
fn says_something(text: &str) -> bool {
    // `find-spec`, an address or a path is a name, the same in every language.
    let named = !text.contains(' ') && text.contains(['-', '_', '/', ':', '.', '@']);
    !named && text.replace("&nbsp;", " ").chars().filter(|c| c.is_alphabetic()).count() > 1
}

/// Everything a translation has to say.
pub fn asked(p: &Project) -> BTreeSet<String> {
    let bricks = p.bricks.values().filter(|b| b.module().is_none()).filter_map(|b| b.sketch.as_ref());
    let open = || p.decisions.values().filter(|d| d.archived.is_none());
    let sketches: BTreeSet<&String> = bricks.chain(open().filter_map(|d| d.drawing.as_ref())).collect();
    let titles = open().map(|d| plain(&d.title)).chain(p.proposals.values().map(|x| plain(&x.title)));
    sketches.into_iter().filter_map(|s| p.sketches.get(s)).flat_map(|html| drawn(html)).chain(titles).collect()
}

/// What a language lacks, and what it says of a sentence nobody writes any more.
pub fn late(p: &Project, lang: &str) -> (Vec<String>, Vec<String>) {
    let (asked, none) = (asked(p), Words::new());
    let said = p.wordings.get(lang).unwrap_or(&none);
    let missing = asked.iter().filter(|s| !said.contains_key(*s)).cloned().collect();
    (missing, said.keys().filter(|s| !asked.contains(*s)).cloned().collect())
}

/// Warnings, as (file, message): the original is read meanwhile.
pub fn findings(p: &Project) -> Vec<(String, String)> {
    let some = |all: &[String]| {
        let shown = all.iter().take(3).map(|s| format!("`{s}`")).collect::<Vec<_>>().join(", ");
        if all.len() > 3 {
            format!("{shown} and {} more", all.len() - 3)
        } else {
            shown
        }
    };
    let mut out = vec![];
    for l in p.languages.iter().filter(|l| !l.main && p.wordings.contains_key(&l.code)) {
        let file = format!("{}{}/{NAME}.md", crate::summary::FOLDER, l.code);
        let (missing, unused) = late(p, &l.code);
        if !missing.is_empty() {
            out.push((file.clone(), format!("{file} does not translate {}", some(&missing))));
        }
        if !unused.is_empty() {
            out.push((file.clone(), format!("{file} translates what nothing says any more: {}", some(&unused))));
        }
    }
    out
}
