//! What a file of the module points at: it is there, and inside the module.

use crate::tree::{can_run, resolve, Page, Tree};
use crate::{outside, Flaw};
use std::path::PathBuf;

const RULE: &str = "module-anatomy/BR-7";
const PLUGIN_ROOT: &str = "${CLAUDE_PLUGIN_ROOT}";
const SKILL_DIR: &str = "${CLAUDE_SKILL_DIR}";

#[derive(Clone, Copy, PartialEq)]
enum Kind {
    Link,
    Script,
}

pub fn flaws(tree: &Tree, pages: &[Page]) -> Vec<Flaw> {
    pages.iter().flat_map(|page| of_page(tree, page)).collect()
}

fn of_page(tree: &Tree, page: &Page) -> Vec<Flaw> {
    // Whether an agent runs the file decides, not its name: a guide a skill leads to is run as
    // surely as the skill. Elsewhere the variable is honest prose, and only a path built on it is a flaw.
    let run_by_an_agent = ["skills/", "agents/", "commands/"].iter().any(|folder| page.file.starts_with(folder));
    let whole_file = run_by_an_agent && page.text.contains(PLUGIN_ROOT);
    let said_once = whole_file.then(|| {
        let message = format!("{PLUGIN_ROOT} is never substituted in markdown an agent reads — use {SKILL_DIR}");
        Flaw::new(&page.file, RULE, message)
    });
    let targets = links(&page.text).map(|t| (Kind::Link, t)).chain(scripts(&page.text).map(|t| (Kind::Script, t)));
    let of_targets = targets
        .filter(|(_, target)| !(whole_file && target.starts_with(PLUGIN_ROOT)))
        .filter_map(|(kind, target)| of_target(tree, page, kind, target));
    said_once.into_iter().chain(of_targets).collect()
}

fn of_target(tree: &Tree, page: &Page, kind: Kind, target: &str) -> Option<Flaw> {
    if ["http://", "https://", "mailto:"].iter().any(|elsewhere| target.starts_with(elsewhere)) {
        return None;
    }
    let flaw = |rule, message: String| Some(Flaw::new(&page.file, rule, message));
    let word = if kind == Kind::Link { "link" } else { "script" };
    if target.starts_with(PLUGIN_ROOT) {
        return flaw(
            RULE,
            format!("{word} is built from {PLUGIN_ROOT}, which nothing substitutes here, so it resolves to nothing → {target}"),
        );
    }
    let wanted = match target.strip_prefix(SKILL_DIR) {
        Some(rest) => match skill_dir(tree, page) {
            Some(folder) => folder.join(rest.strip_prefix('/').unwrap_or(rest)),
            None => return flaw(RULE, format!("uses {SKILL_DIR} outside a skill directory → {target}")),
        },
        None => tree.path(&page.file).parent().map_or_else(PathBuf::new, |folder| folder.join(target)),
    };
    let resolved = resolve(&wanted);
    if !tree.holds(&resolved) {
        flaw("modular-composition/BR-7", outside(&format!("{word} resolves"), target))
    } else if !resolved.exists() {
        flaw(RULE, format!("{word} names a missing file → {target}"))
    } else if kind == Kind::Script && !can_run(&resolved) {
        flaw(RULE, format!("invokes a script that is not executable (chmod +x) → {target}"))
    } else {
        None
    }
}

fn skill_dir(tree: &Tree, page: &Page) -> Option<PathBuf> {
    let (skill, _) = page.file.strip_prefix("skills/")?.split_once('/')?;
    Some(tree.path(&format!("skills/{skill}")))
}

/// Where each `[text](target#anchor)` leads, without its anchor.
fn links(text: &str) -> impl Iterator<Item = &str> {
    let mut rest = text;
    std::iter::from_fn(move || loop {
        let (before, after) = rest.split_once("](")?;
        rest = after;
        let is_opened = before.rfind('[').is_some_and(|open| before.rfind(']').is_none_or(|close| close < open));
        let Some(end) = after.find(|c: char| matches!(c, ')' | '#') || c.is_whitespace()) else { continue };
        let closed = match &after[end..] {
            tail if tail.starts_with(')') => Some(end),
            tail if tail.starts_with('#') => tail.find(')').map(|at| end + at),
            _ => None,
        };
        if let (true, 1.., Some(closed)) = (is_opened, end, closed) {
            rest = &after[closed + 1..];
            return Some(&after[..end]);
        }
    })
}

/// Each `${CLAUDE_SKILL_DIR}/….sh` or `.py`.
fn scripts(text: &str) -> impl Iterator<Item = &str> {
    text.match_indices(SKILL_DIR).filter_map(|(start, _)| {
        let from = &text[start..];
        let path = from[SKILL_DIR.len()..].strip_prefix('/')?;
        let length = path.find(|c: char| !(c.is_alphanumeric() || "_./-".contains(c))).unwrap_or(path.len());
        let dot = [".sh", ".py"].iter().filter_map(|end| path[..length].rfind(end)).max().filter(|dot| *dot > 0)?;
        Some(&from[..SKILL_DIR.len() + 1 + dot + 3])
    })
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn a_link_is_followed_without_its_anchor() {
        for (text, wanted) in [
            ("[a](b.md) and [c](d.md#e)", vec!["b.md", "d.md"]),
            ("[two\nlines](b.md)", vec!["b.md"]),
            ("[an anchor](#here)", vec![]),
            ("[a title](b.md \"c\")", vec![]),
            ("a](b.md)", vec![]),
            ("[a] (b.md) [c]](d.md)", vec![]),
            ("[a]( [b](c.md)", vec!["c.md"]),
            ("[never closed](b.md#c", vec![]),
            ("[never closed](b.md", vec![]),
        ] {
            assert_eq!(links(text).collect::<Vec<_>>(), wanted, "{text}");
        }
    }

    #[test]
    fn a_script_is_followed_from_the_folder_of_its_skill() {
        for (text, wanted) in [
            ("run ${CLAUDE_SKILL_DIR}/scripts/a.sh --now", vec!["${CLAUDE_SKILL_DIR}/scripts/a.sh"]),
            ("`${CLAUDE_SKILL_DIR}/a.py`, ${CLAUDE_SKILL_DIR}/b.sh.", vec!["${CLAUDE_SKILL_DIR}/a.py", "${CLAUDE_SKILL_DIR}/b.sh"]),
            ("${CLAUDE_SKILL_DIR}/guides/a.md", vec![]),
            ("${CLAUDE_SKILL_DIR}", vec![]),
        ] {
            assert_eq!(scripts(text).collect::<Vec<_>>(), wanted, "{text}");
        }
    }
}
