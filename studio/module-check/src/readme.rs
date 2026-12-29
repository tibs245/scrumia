//! The README, which addresses whoever has not adopted the module.

use crate::tree::Page;
use crate::Flaw;

const FILE: &str = "README.md";
const RULE: &str = "module-anatomy/BR-4";

const REQUIRED: [&str; 3] = ["what it answers", "what it refuses", "what it ships"];
const OPTIONAL: [&str; 4] = ["settings it reads", "what it expects to find", "decisions", "not shipped yet"];

struct Heading<'a> {
    line: usize,
    level: usize,
    title: &'a str,
}

pub fn flaws(readme: Option<&Page>, module: &str) -> Vec<Flaw> {
    let Some(readme) = readme else {
        return vec![flaw(
            "no README addressed to whoever has not adopted the module — the SKILL.md contract addresses the agent and never stands in for it",
        )];
    };
    let lines: Vec<&str> = readme.text.lines().collect();
    let headings = headings(&lines);
    [name(&lines, &headings, module), sections(&headings), empty(&lines, &headings)].into_iter().flatten().collect()
}

fn flaw(message: impl Into<String>) -> Flaw {
    Flaw::new(FILE, RULE, message)
}

fn name(lines: &[&str], headings: &[Heading], module: &str) -> Vec<Flaw> {
    let Some(first) = headings.iter().find(|h| h.level == 1) else {
        return vec![flaw("carries no `# <module name>` heading")];
    };
    let mut flaws = vec![];
    if before_the_tagline(first.title.trim_matches('`')) != module {
        flaws.push(flaw(format!("opens on `# {}`, not on the published name `{module}`", first.title)));
    }
    if !has_a_body(lines, headings, first) {
        flaws.push(flaw("the name carries no paragraph saying what the module is for"));
    }
    flaws
}

/// `scrumia-teams — the standing roles` still opens on the name.
fn before_the_tagline(title: &str) -> &str {
    let dash = title.char_indices().find(|(at, c)| {
        matches!(c, '—' | ':' | '–' | '-')
            && title[..*at].ends_with(char::is_whitespace)
            && title[at + c.len_utf8()..].starts_with(char::is_whitespace)
    });
    dash.map_or(title, |(at, _)| title[..at].trim_end())
}

fn sections(headings: &[Heading]) -> Vec<Flaw> {
    let present: Vec<&str> = headings.iter().filter(|h| h.level >= 2).filter_map(section).collect();
    let mut flaws: Vec<Flaw> = REQUIRED
        .iter()
        .filter(|section| !present.contains(section))
        .map(|section| flaw(format!("carries no \"{}\" section, which every module states", capitalised(section))))
        .collect();
    // A reader who compares four modules finds a section by its place.
    let places: Vec<usize> = present.iter().filter_map(|s| REQUIRED.iter().position(|r| r == s)).collect();
    if !places.is_sorted() {
        let quoted = |names: &[&str]| names.iter().map(|n| format!("\"{n}\"")).collect::<Vec<_>>().join(", ");
        let read: Vec<&str> = places.iter().map(|at| REQUIRED[*at]).collect();
        flaws.push(flaw(format!(
            "the required sections read {} — the order is {}, after the name and its paragraph",
            quoted(&read),
            quoted(&REQUIRED)
        )));
    }
    flaws
}

fn empty(lines: &[&str], headings: &[Heading]) -> Vec<Flaw> {
    headings
        .iter()
        .filter(|h| h.level >= 2 && section(h).is_some() && !has_a_body(lines, headings, h))
        .map(|h| {
            flaw(format!(
                "\"{}\" is a heading with nothing under it — an absent section states something, an empty one states nothing",
                h.title
            ))
        })
        .collect()
}

/// The section every module names the same, by what the heading opens with; none for the module's own.
fn section(heading: &Heading) -> Option<&'static str> {
    let letters: String = heading.title.to_lowercase().chars().filter(|c| matches!(c, 'a'..='z' | ' ')).collect();
    REQUIRED.into_iter().chain(OPTIONAL).find(|section| letters.trim().starts_with(section))
}

/// A `#` in a fenced block is a comment of the shell, not a heading.
fn headings<'a>(lines: &[&'a str]) -> Vec<Heading<'a>> {
    let mut fenced = false;
    let mut found = vec![];
    for (line, text) in lines.iter().enumerate() {
        if ["```", "~~~"].iter().any(|fence| text.trim_start().starts_with(fence)) {
            fenced = !fenced;
        } else if !fenced {
            found.extend(heading(line, text));
        }
    }
    found
}

fn heading(line: usize, text: &str) -> Option<Heading<'_>> {
    let after = text.trim_start_matches('#');
    let level = text.len() - after.len();
    let is_one = (1..=6).contains(&level) && after.starts_with(char::is_whitespace);
    is_one.then(|| Heading { line, level, title: after.trim().trim_end_matches('#').trim_end() })
}

/// A subheading counts: it carries the content itself.
fn has_a_body(lines: &[&str], headings: &[Heading], of: &Heading) -> bool {
    let end = headings.iter().find(|h| h.line > of.line && h.level <= of.level).map_or(lines.len(), |h| h.line);
    lines[of.line + 1..end].iter().any(|line| !line.trim().is_empty())
}

fn capitalised(text: &str) -> String {
    let mut letters = text.chars();
    letters.next().map(|first| first.to_uppercase().chain(letters).collect()).unwrap_or_default()
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn a_heading_is_read_as_markdown_reads_it() {
        for (text, wanted) in [
            ("# a module", Some((1, "a module"))),
            ("##  What it ships ##  ", Some((2, "What it ships"))),
            ("####### seven", None),
            ("#no-space", None),
            (" # indented", None),
        ] {
            assert_eq!(heading(0, text).map(|h| (h.level, h.title)), wanted, "{text}");
        }
    }

    #[test]
    fn a_tagline_is_apart_from_the_name() {
        for (title, name) in [("a-module — it does", "a-module"), ("a-module: it does", "a-module: it does"), ("a - b", "a"), ("a", "a")]
        {
            assert_eq!(before_the_tagline(title), name);
        }
    }
}
