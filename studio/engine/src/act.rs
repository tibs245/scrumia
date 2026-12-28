//! What a person or an agent does to the project: read it, let the rules work out what
//! changes, save that. The rules themselves know neither the disk nor the date.

use crate::decision::{self, Answer, Decision};
use crate::edit::Edits;
use crate::hand::{self, AreaDraft, Draft};
use crate::module::{self, Composition};
use crate::near::Written;
use crate::person::{self, Person};
use crate::project::Files;
use crate::proposal::{self, Proposal, Ticket};
use crate::submit::{self, Refused};
use crate::{brick, icon, install, maturity, setup, summary, Project};
use serde_json::{Map, Value};
use std::path::Path;

fn with_decision(root: &Path, id: &str, seen: Option<&str>) -> Result<Project, String> {
    let project = Project::open(root)?;
    if let Some(d) = project.decisions.get(id) {
        proposal::as_seen(seen, &decision::mark(d))?;
    }
    Ok(project)
}

pub fn settle(root: &Path, id: &str, answer: Answer, seen: Option<&str>) -> Result<Decision, String> {
    let d = decision::settled(&with_decision(root, id, seen)?, id, answer, &today())?;
    decision::edits(&d).save(root)?;
    Ok(d)
}

pub fn archive(root: &Path, id: &str, away: bool, seen: Option<&str>) -> Result<(), String> {
    decision::put_away(&with_decision(root, id, seen)?, id, away, &today())?.save(root)
}

pub fn delete_decision(root: &Path, id: &str, seen: Option<&str>) -> Result<(), String> {
    decision::deleted(&with_decision(root, id, seen)?, id)?.save(root)
}

/// Installed first when this machine lacks it: a line for a module that could not come would only
/// break the project of the others.
pub fn place_module(root: &Path, composition: &Composition, module: &str, folders: &[Option<String>]) -> Result<(), String> {
    let edits = setup::placed(root, module, folders)?;
    if !folders.is_empty() && !composition.modules.iter().any(|m| m.name == module) {
        install::install(root, &[module])?;
    }
    edits.save(root)
}

pub fn set_up_module(root: &Path, module: &str, folder: Option<&str>, values: &Map<String, Value>) -> Result<(), String> {
    setup::set_up(root, module, folder, values)?.save(root)
}

pub fn trust_marketplace(root: &Path, name: &str, trusted: bool) -> Result<(), String> {
    setup::trusted(root, name, trusted)?.save(root)
}

/// The whole list, as it is to be from now on.
pub fn say_who_decides(root: &Path, all: &[Person]) -> Result<(), String> {
    person::written(all)?.save(root)
}

pub fn decide(root: &Path, id: &str, state: &str, reason: &str, seen: Option<&str>) -> Result<Proposal, String> {
    let project = Project::open(root)?;
    if let Some(p) = project.proposals.get(id) {
        proposal::as_seen(seen, &proposal::mark(p))?;
    }
    let p = proposal::decided(&project, id, state, reason)?;
    proposal::edits(&p).save(root)?;
    Ok(p)
}

/// Records the wording a new proposal was written against.
pub fn stamp(root: &Path, id: &str) -> Result<Proposal, String> {
    let project = Project::open(root)?;
    let p = proposal::stamp(&project, proposal::sound(&project, id)?)?;
    proposal::edits(&p).save(root)?;
    Ok(p)
}

/// Writes the changes into the bricks, deletes the proposal, returns the tickets. Every
/// check runs before the first write.
pub fn approve(root: &Path, id: &str, seen: Option<&str>) -> Result<Vec<Ticket>, String> {
    let (tickets, edits) = proposal::approved(&Project::open(root)?, id, seen)?;
    as_ordered(root, edits).save(root)?;
    Ok(tickets)
}

/// Bricks written over their own files keep the order these had.
fn as_ordered(root: &Path, edits: Edits) -> Edits {
    let kept = |(path, text): (String, String)| match std::fs::read_to_string(root.join(&path)) {
        Ok(was) => (path, brick::in_order(&was, &text)),
        Err(_) => (path, text),
    };
    Edits { written: edits.written.into_iter().map(kept).collect(), ..edits }
}

/// Gives a brick its picture, in its own file, so that everyone sees the same.
pub fn give_icon(root: &Path, id: &str, icon: &str) -> Result<(), String> {
    as_ordered(root, icon::given(&Project::open(root)?, id, icon)?).save(root)
}

/// The project, its files, and the bricks its modules offer: one of them may be named for the first time.
fn by_hand(root: &Path) -> Result<(Project, Files), String> {
    Ok((Project::open_with(root, &module::compose(root))?, Project::files(root)?))
}

/// All or nothing: a brick just made and the one that includes it are written together.
pub fn write_bricks(root: &Path, drafts: &[Draft]) -> Result<(), String> {
    let (project, files) = by_hand(root)?;
    hand::written(&project, &files, drafts)?.save(root)
}

pub fn delete_brick(root: &Path, id: &str, seen: Option<&str>) -> Result<(), String> {
    let (project, files) = by_hand(root)?;
    hand::removed(&project, &files, id, seen)?.save(root)
}

pub fn write_area(root: &Path, area: &AreaDraft) -> Result<(), String> {
    let (project, files) = by_hand(root)?;
    hand::area(&project, &files, area)?.save(root)
}

/// Says that the summaries of a brick, in every language or in one, say what its rules say
/// today. Returns the files it marked.
pub fn reread(root: &Path, id: &str, only: Option<&str>) -> Result<Vec<String>, String> {
    let edits = summary::reread(&Project::open(root)?, id, only)?;
    edits.save(root)?;
    Ok(edits.written.into_iter().map(|(file, _)| file).collect())
}

/// Writes that a person agrees with what is assessed of a brick, and which text it was.
pub fn confirm(root: &Path, id: &str, who: &str) -> Result<Vec<String>, String> {
    let (project, _) = by_hand(root)?;
    let who = who.split_whitespace().collect::<Vec<_>>().join(" ");
    let edits = as_ordered(root, maturity::confirmed(&project, id, &who, &today())?);
    edits.save(root)?;
    Ok(edits.written.into_iter().map(|(file, _)| file).collect())
}

/// Writes a new decision or proposal, once what resembles it has been looked at.
pub fn submit(
    root: &Path,
    kind: &str,
    id: &str,
    text: &str,
    looked_at: &[&str],
    written: impl FnOnce(&Project) -> Written,
) -> Result<String, Refused> {
    let invalid = |m: String| Refused::Invalid(vec![m]);
    let (file, text) = submit::taken_in(Project::open(root).map_err(invalid)?, kind, id, text, looked_at, written)?;
    crate::edit::Edits::one(file.clone(), text).save(root).map_err(invalid)?;
    Ok(file)
}

/// Keeps another way of saying a decision or a proposal, so that it is noticed next time.
pub fn say_otherwise(root: &Path, id: &str, words: &str) -> Result<String, String> {
    let words = words.split_whitespace().collect::<Vec<_>>().join(" ");
    if words.is_empty() {
        return Err("which words? They are the way the same thing was said this time".into());
    }
    let mut project = Project::open(root)?;
    let add = |all: &mut Vec<String>| {
        if !all.contains(&words) {
            all.push(words.clone())
        }
    };
    let (d, x) = (project.decisions.remove(id), project.proposals.remove(id));
    let (file, text) = match (d, x) {
        (Some(_), Some(_)) => return Err(format!("`{id}` is a decision and a proposal: rename one of them")),
        (Some(mut d), _) => {
            add(&mut d.other_words);
            (decision::path(id), decision::render(&d))
        }
        (_, Some(mut x)) => {
            add(&mut x.other_words);
            (proposal::path(id), proposal::render(&x))
        }
        _ => return Err(format!("no decision and no proposal `{id}`")),
    };
    Edits::one(file.clone(), text).save(root)?;
    Ok(file)
}

fn today() -> String {
    let secs = std::time::SystemTime::now().duration_since(std::time::UNIX_EPOCH).map_or(0, |d| d.as_secs());
    decision::date((secs / 86_400) as i64)
}
