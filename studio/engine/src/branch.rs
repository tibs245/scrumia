//! What a branch says that everyone's does not yet, read without going to it: the rules it
//! changes, the answers it gives, what waits for a person, and what will not fit.

use crate::brick::{Brick, View as Section};
use crate::check::{self, Finding};
use crate::cross;
use crate::decision::{self, Decision};
use crate::module;
use crate::project::Project;
use crate::proposal;
use crate::workspace::{checked, unknown, Changelog, Record, Repo};
use serde::Serialize;
use std::collections::BTreeSet;
use std::path::Path;

const ADDED: &str = "added";
const CHANGED: &str = "changed";
const REMOVED: &str = "removed";

#[derive(Debug, Default, PartialEq, Serialize)]
pub struct View {
    pub name: String,
    pub against: String,
    pub bricks: Vec<BrickChange>,
    pub decisions: Vec<DecisionChange>,
    pub waiting: Vec<DecisionChange>,
    pub proposals: Vec<ProposalChange>,
    pub problems: Vec<Finding>,
    pub contradictions: Vec<String>,
    /// How many records it has that the other lacks, and the other way round.
    pub ahead: usize,
    pub behind: usize,
    pub records: Vec<Record>,
    pub changelogs: Vec<Changelog>,
}

#[derive(Debug, PartialEq, Serialize)]
pub struct BrickChange {
    pub id: String,
    pub title: String,
    pub what: &'static str,
    pub facts: Vec<FactChange>,
    pub uses: Uses,
    /// The rules it sets aside, or no longer does.
    pub overwrites: Uses,
}

#[derive(Debug, PartialEq, Serialize)]
pub struct FactChange {
    pub name: String,
    pub view: Section,
    pub what: &'static str,
    pub before: Option<String>,
    pub after: Option<String>,
}

/// A brick still included, with other values, is in both lists.
#[derive(Debug, Default, PartialEq, Serialize)]
pub struct Uses {
    pub added: Vec<String>,
    pub removed: Vec<String>,
}

#[derive(Clone, Debug, PartialEq, Serialize)]
pub struct DecisionChange {
    pub id: String,
    pub title: String,
    pub situation: String,
    pub state: decision::State,
    pub what: &'static str,
    pub answer: Option<String>,
    pub impact: decision::Impact,
    pub about: Vec<String>,
}

#[derive(Debug, PartialEq, Serialize)]
pub struct ProposalChange {
    pub id: String,
    pub title: String,
    pub state: proposal::State,
    pub what: &'static str,
}

/// Without a name, the current branch, whose files are read as they stand. Compared with everyone's, or with `against`.
pub fn read(root: &Path, name: Option<&str>, against: Option<&str>) -> Result<View, String> {
    let repo = Repo::open(root)?;
    let name = name.or(repo.branch.as_deref()).ok_or("This folder is on no branch: name one.")?;
    checked(root, name)?;
    let id = repo.seen(name).ok_or_else(|| unknown(name))?;
    let (against, shared) = repo.toward(against)?;
    let base = repo
        .base(id, shared)
        .ok_or_else(|| format!("`{name}` and `{against}` have no beginning in common, so they cannot be compared."))?;
    let current = repo.branch.as_deref() == Some(name);
    let all = Project::moments(root, &[Some(&base), Some(shared), (!current).then_some(id)])?;
    let [before, main, now] = &all[..] else { return Err("The branch could not be read.".into()) };
    let (ahead, behind) = repo.apart(id, shared)?;
    Ok(View {
        ahead,
        behind,
        records: repo.records(&base, id)?,
        changelogs: repo.changelogs(&base, (!current).then_some(id))?,
        ..compare(name, against, before, main, now)
    })
}

pub fn compare(name: &str, against: &str, before: &Project, main: &Project, now: &Project) -> View {
    let known = check::all(main);
    View {
        name: name.into(),
        against: against.into(),
        problems: check::all(now).into_iter().filter(|f| !known.contains(f)).collect(),
        contradictions: cross::cross(before, main, now).into_iter().filter(|c| c.contradiction).map(|c| c.message).collect(),
        ..changed(before, now)
    }
}

/// What one moment says that the other did not, without judging it.
pub fn changed(before: &Project, now: &Project) -> View {
    let decisions = decisions(before, now);
    View {
        bricks: bricks(before, now),
        waiting: decisions
            .iter()
            .filter(|d| d.what != REMOVED && d.state != decision::State::ByPerson && now.decisions[&d.id].archived.is_none())
            .cloned()
            .collect(),
        decisions,
        proposals: proposals(before, now),
        ..View::default()
    }
}

fn what<T: PartialEq>(old: Option<&T>, new: Option<&T>) -> Option<&'static str> {
    match (old, new) {
        (None, Some(_)) => Some(ADDED),
        (Some(_), None) => Some(REMOVED),
        (Some(o), Some(n)) if o != n => Some(CHANGED),
        _ => None,
    }
}

fn bricks(before: &Project, now: &Project) -> Vec<BrickChange> {
    let ids: BTreeSet<&String> = before.bricks.keys().chain(now.bricks.keys()).filter(|id| module::split(id).is_none()).collect();
    ids.into_iter()
        .filter_map(|id| {
            let (old, new) = (before.bricks.get(id), now.bricks.get(id));
            let what = what(old, new)?;
            Some(BrickChange {
                id: id.clone(),
                title: new.or(old)?.title.clone(),
                what,
                facts: facts(old, new),
                uses: Uses { added: lacks(new, old), removed: lacks(old, new) },
                overwrites: Uses { added: spares(new, old), removed: spares(old, new) },
            })
        })
        .collect()
}

/// What `of` includes and `other` does not, values counted.
fn lacks(of: Option<&Brick>, other: Option<&Brick>) -> Vec<String> {
    let ids: BTreeSet<&String> =
        of.iter().flat_map(|b| &b.uses).filter(|u| !other.is_some_and(|o| o.uses.contains(u))).map(|u| &u.id).collect();
    ids.into_iter().cloned().collect()
}

/// What `of` overwrites and `other` does not.
fn spares(of: Option<&Brick>, other: Option<&Brick>) -> Vec<String> {
    of.iter().flat_map(|b| &b.overwrites).filter(|x| !other.is_some_and(|o| o.overwrites.contains(x))).map(|x| x.target.clone()).collect()
}

fn facts(old: Option<&Brick>, new: Option<&Brick>) -> Vec<FactChange> {
    let gone = old.iter().flat_map(|b| &b.facts).filter(|f| new.is_none_or(|n| n.fact(&f.name).is_none()));
    let all = new.iter().flat_map(|b| &b.facts).chain(gone);
    all.filter_map(|f| {
        let (o, n) = (old.and_then(|b| b.fact(&f.name)), new.and_then(|b| b.fact(&f.name)));
        let said = |f: Option<&crate::brick::Fact>| f.map(|f| (f.view, f.case.clone(), f.text.clone()));
        let what = what(said(o).as_ref(), said(n).as_ref())?;
        Some(FactChange { name: f.name.clone(), view: f.view, what, before: o.map(|f| f.text.clone()), after: n.map(|f| f.text.clone()) })
    })
    .collect()
}

fn decisions(before: &Project, now: &Project) -> Vec<DecisionChange> {
    let gone = before.decisions.values().filter(|d| !now.decisions.contains_key(&d.id));
    let seen = |d: &Decision| {
        Some(DecisionChange {
            what: what(before.decisions.get(&d.id), now.decisions.get(&d.id))?,
            answer: d.chosen().map(|c| c.text.clone()),
            id: d.id.clone(),
            title: d.title.clone(),
            situation: d.situation.clone(),
            state: d.state,
            impact: d.impact,
            about: d.about.clone(),
        })
    };
    decision::by_priority(now).into_iter().chain(decision::archived(now)).chain(gone).filter_map(seen).collect()
}

fn proposals(before: &Project, now: &Project) -> Vec<ProposalChange> {
    let gone = before.proposals.values().filter(|p| !now.proposals.contains_key(&p.id));
    now.proposals
        .values()
        .chain(gone)
        .filter_map(|p| {
            Some(ProposalChange {
                what: what(before.proposals.get(&p.id), now.proposals.get(&p.id))?,
                id: p.id.clone(),
                title: p.title.clone(),
                state: p.state,
            })
        })
        .collect()
}

/// For agents: names only, they open what concerns them.
pub fn brief(v: &View) -> String {
    let uses = |b: &BrickChange| -> Vec<String> {
        let said = |id: &String| {
            if b.uses.removed.contains(id) {
                format!("includes {id} with other values")
            } else {
                format!("now includes {id}")
            }
        };
        b.uses
            .added
            .iter()
            .map(said)
            .chain(b.uses.removed.iter().filter(|id| !b.uses.added.contains(id)).map(|id| format!("no longer includes {id}")))
            .collect()
    };
    let brick = |b: &BrickChange| {
        let inside: Vec<String> = b
            .facts
            .iter()
            .map(|f| format!("{} {}", f.what, f.name))
            .chain(uses(b))
            .chain(b.overwrites.added.iter().map(|t| format!("overwrites {t}")))
            .chain(b.overwrites.removed.iter().filter(|t| !b.overwrites.added.contains(t)).map(|t| format!("no longer overwrites {t}")))
            .collect();
        match b.what {
            CHANGED if inside.is_empty() => format!("{}: its heading changed", b.id),
            CHANGED => format!("{}: {}", b.id, inside.join(", ")),
            other => format!("{} [{other}]", b.id),
        }
    };
    let decision = |d: &DecisionChange| {
        format!("{} [{}, {}]: {} -> {}", d.id, d.what, d.state, d.title, d.answer.as_deref().unwrap_or("no answer suggested"))
    };
    let parts: [(&str, Vec<String>); 6] = [
        ("Waiting for a person", v.waiting.iter().map(|d| d.id.clone()).collect()),
        ("Decisions (`scrumia spec decision <name>` once on the branch)", v.decisions.iter().map(decision).collect()),
        ("Rules (`--json` for both wordings)", v.bricks.iter().map(brick).collect()),
        ("Ideas, not to be built", v.proposals.iter().map(|p| format!("{} [{}, {}]", p.title, p.what, p.state)).collect()),
        ("Contradictions", v.contradictions.clone()),
        ("Problems", v.problems.iter().map(|f| format!("{}: {}", if f.error { "error" } else { "warning" }, f.message)).collect()),
    ];
    if parts.iter().all(|(_, all)| all.is_empty()) {
        return format!("The specs of `{}` say what those of `{}` say.\n", v.name, v.against);
    }
    let mut out = format!("What `{}` changes in the specs of `{}`.\n", v.name, v.against);
    for (title, all) in parts.iter().filter(|(_, all)| !all.is_empty()) {
        out += &format!("\n{title}\n");
        out.extend(all.iter().map(|l| format!("- {l}\n")));
    }
    out
}
