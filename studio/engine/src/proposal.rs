//! A proposal is a change to the specs that nobody has taken yet, with what was decided
//! about it. Approving one writes its changes into the bricks and deletes it.

use crate::brick::{
    self, backticked, fingerprint, is_id, is_name, parenthesised, parse_use, proved, render_proved, render_use, Brick, Fact, Use, View,
};
use crate::edit::Edits;
use crate::project::Project;
use crate::word::words;
use serde::Serialize;
use std::collections::{BTreeMap, BTreeSet};

words!(State { Undecided = "undecided", Next = "next", Later = "later", Declined = "declined" });

#[derive(Clone, Debug, PartialEq, Serialize)]
#[serde(tag = "op", rename_all = "lowercase")]
pub enum Change {
    Create { brick: String, title: String },
    Use { brick: String, target: Use },
    Add { brick: String, fact: Fact },
    Change { brick: String, name: String, seen: Option<String>, text: String },
    Remove { brick: String, name: String, seen: Option<String> },
}

impl Change {
    pub fn brick(&self) -> &str {
        match self {
            Change::Create { brick, .. }
            | Change::Use { brick, .. }
            | Change::Add { brick, .. }
            | Change::Change { brick, .. }
            | Change::Remove { brick, .. } => brick,
        }
    }
    /// The one thing it writes: two proposals writing the same are in competition.
    pub fn target(&self) -> String {
        match self {
            Change::Create { brick, .. } => brick.clone(),
            Change::Use { brick, target } => format!("{brick} -> {}", target.id),
            Change::Add { brick, fact } => format!("{brick}.{}", fact.name),
            Change::Change { brick, name, .. } | Change::Remove { brick, name, .. } => format!("{brick}.{name}"),
        }
    }
}

#[derive(Clone, Debug, Default, PartialEq, Serialize)]
pub struct Proposal {
    pub id: String,
    pub title: String,
    pub state: State,
    pub reason: String,
    pub questions: Vec<String>,
    /// Features still in the per-feature format that it would also change.
    pub touches: Vec<String>,
    /// Other ways the idea could be said. They notice it again, and are never written into the specs.
    #[serde(skip)]
    pub other_words: Vec<String>,
    pub changes: Vec<Change>,
}

impl Proposal {
    pub fn bricks(&self) -> BTreeSet<String> {
        self.changes.iter().map(|c| c.brick().to_string()).collect()
    }
}

#[derive(Clone, Debug, PartialEq, Serialize)]
pub struct Ticket {
    pub brick: String,
    pub title: String,
    pub proposal: String,
    pub changes: Vec<Written>,
    pub criteria: Vec<String>,
    /// Bricks of the same proposal whose ticket has to land first.
    pub after: Vec<String>,
    pub recheck: Vec<String>,
    /// What the person said when an agent approved for them.
    #[serde(skip_serializing_if = "Option::is_none")]
    pub said: Option<String>,
}

#[derive(Clone, Debug, PartialEq, Serialize)]
pub struct Written {
    pub op: String,
    pub target: String,
    pub before: Option<String>,
    pub after: Option<String>,
}

pub fn path(id: &str) -> String {
    format!("specs/proposals/{id}.md")
}

pub fn parse(id: &str, source: &str) -> (Proposal, Vec<String>) {
    let mut p = Proposal { id: id.into(), ..Proposal::default() };
    let mut problems = vec![];
    let mut in_changes = false;
    for (n, line) in source.lines().enumerate().map(|(n, l)| (n + 1, l.trim_end())) {
        let result = if line.is_empty() {
            Ok(())
        } else if let Some(title) = line.strip_prefix("# ") {
            p.title = title.trim().into();
            Ok(())
        } else if line == "## Changes" {
            in_changes = true;
            Ok(())
        } else if let Some(item) = line.strip_prefix("- ") {
            if in_changes {
                change(item).map(|c| p.changes.push(c))
            } else {
                header(&mut p, item)
            }
        } else {
            Err(format!("outside the format: {line}"))
        };
        if let Err(e) = result {
            problems.push(format!("line {n}: {e}"));
        }
    }
    if !is_name(id) {
        problems.push(format!("`{id}` is not a name: lowercase letters, digits and hyphens"));
    }
    if p.title.is_empty() {
        problems.push("no title".into());
    }
    if !source.lines().any(|l| l.starts_with("- state:")) {
        problems.push(format!("no state: expected one of {}", State::list()));
    }
    if p.reason.is_empty() {
        problems.push("no reason: a decision nobody can explain is taken again later".into());
    }
    if p.changes.is_empty() && p.touches.is_empty() {
        problems.push("changes nothing: a proposal names what it would change".into());
    }
    (p, problems)
}

fn header(p: &mut Proposal, item: &str) -> Result<(), String> {
    let (key, value) = item.split_once(':').ok_or_else(|| format!("unreadable: {item}"))?;
    let value = value.trim().to_string();
    match key.trim() {
        "state" => p.state = State::read("state", &value)?,
        "reason" => p.reason = value,
        "question" => p.questions.push(value),
        "touches" => p.touches.push(value.trim_end_matches('/').into()),
        "other-words" if !value.is_empty() => p.other_words.push(value),
        other => return Err(format!("unknown key `{other}`, expected state, reason, question, touches or other-words")),
    }
    Ok(())
}

fn change(item: &str) -> Result<Change, String> {
    let (op, rest) = item.split_once(' ').ok_or_else(|| format!("unreadable: {item}"))?;
    let (target, rest) = backticked(rest).ok_or_else(|| format!("a change names its target between backticks: {item}"))?;
    let text = |r: &str| match r.trim_start().strip_prefix(':').map(str::trim) {
        Some(t) if !t.is_empty() => Ok(t.to_string()),
        _ => Err(format!("no text after a colon: {item}")),
    };
    let (brick, name) = target.split_once('.').unwrap_or((target, ""));
    if !is_id(brick) {
        return Err(format!("`{brick}` is not a brick"));
    }
    let brick = brick.to_string();
    if matches!(op, "add" | "change" | "remove") && !is_name(name) {
        return Err(format!("`{target}` names no fact"));
    }
    let name = name.to_string();
    let seen = |r: &str| -> (Option<String>, String) {
        match r.strip_prefix('@') {
            Some(r) => {
                let end = r.find(|c: char| !c.is_ascii_hexdigit()).unwrap_or(r.len());
                (Some(r[..end].into()), r[end..].into())
            }
            None => (None, r.into()),
        }
    };
    Ok(match op {
        "create" => Change::Create { brick, title: text(rest)? },
        "use" => {
            let target = rest.strip_prefix("->").ok_or_else(|| format!("expected `->` then a brick: {item}"))?;
            Change::Use { brick, target: parse_use(target)? }
        }
        "add" => {
            let rest = rest.strip_prefix("in ").ok_or_else(|| format!("expected `in <section>`: {item}"))?;
            let end = rest.find(|c: char| !c.is_alphabetic()).unwrap_or(rest.len());
            let view = View::section(&rest[..end])?;
            let (case, rest) = parenthesised(rest[end..].trim_start());
            let (proves, rest) = proved(rest)?;
            Change::Add {
                brick,
                fact: Fact { name, view, case: case.map(Into::into), was: vec![], proves, answers: vec![], group: None, text: text(rest)? },
            }
        }
        "change" => {
            let (seen, rest) = seen(rest);
            Change::Change { brick, name, seen, text: text(&rest)? }
        }
        "remove" => Change::Remove { brick, name, seen: seen(rest).0 },
        other => return Err(format!("unknown change `{other}`, expected create, use, add, change or remove")),
    })
}

pub fn render(p: &Proposal) -> String {
    let mut out = format!("# {}\n\n- state: {}\n- reason: {}\n", p.title, p.state, p.reason);
    out.extend(p.questions.iter().map(|q| format!("- question: {q}\n")));
    out.extend(p.touches.iter().map(|t| format!("- touches: {t}\n")));
    out.extend(p.other_words.iter().map(|w| format!("- other-words: {w}\n")));
    if !p.changes.is_empty() {
        out += "\n## Changes\n\n";
    }
    let at = |s: &Option<String>| s.as_ref().map(|s| format!(" @{s}")).unwrap_or_default();
    for c in &p.changes {
        out += &match c {
            Change::Create { brick, title } => format!("- create `{brick}`: {title}\n"),
            Change::Use { brick, target } => format!("- use `{brick}` -> {}\n", render_use(target)),
            Change::Add { brick, fact } => {
                let case = fact.case.as_ref().map(|c| format!(" ({c})")).unwrap_or_default();
                format!("- add `{brick}.{}` in {}{case}{}: {}\n", fact.name, fact.view, render_proved(&fact.proves), fact.text)
            }
            Change::Change { brick, name, seen, text } => format!("- change `{brick}.{name}`{}: {text}\n", at(seen)),
            Change::Remove { brick, name, seen } => format!("- remove `{brick}.{name}`{}\n", at(seen)),
        };
    }
    out
}

/// Records which wording each change was written against.
pub fn stamp(project: &Project, p: &Proposal) -> Result<Proposal, String> {
    stamped(project, p, true)
}

/// The same for the changes that do not say it yet.
pub fn stamp_new(project: &Project, p: &Proposal) -> Result<Proposal, String> {
    stamped(project, p, false)
}

fn stamped(project: &Project, p: &Proposal, again: bool) -> Result<Proposal, String> {
    let mut p = p.clone();
    for c in &mut p.changes {
        let target = c.target();
        if let Change::Change { brick, name, seen, .. } | Change::Remove { brick, name, seen } = c {
            if again || seen.is_none() {
                let fact = project.bricks.get(brick).and_then(|b| b.fact(name)).ok_or(format!("{target} does not exist"))?;
                *seen = Some(fingerprint(&fact.text));
            }
        }
    }
    Ok(p)
}

/// The project once the proposal is in, or why its changes no longer fit.
pub fn apply(project: &Project, p: &Proposal) -> Result<Project, String> {
    let mut next = project.clone();
    // Creations first, so the order in which the changes are written does not matter.
    for c in &p.changes {
        if let Change::Create { brick, title } = c {
            if next.bricks.contains_key(brick) {
                return Err(format!("{brick} already exists"));
            }
            next.bricks.insert(brick.clone(), Brick { id: brick.clone(), title: title.clone(), ..Brick::default() });
        }
    }
    for c in &p.changes {
        let target = c.target();
        let b = next.bricks.get_mut(c.brick()).ok_or(format!("{} does not exist", c.brick()))?;
        match c {
            Change::Create { .. } => {}
            Change::Use { target: u, .. } => {
                if b.uses.contains(u) {
                    return Err(format!("{target} is already there"));
                }
                b.uses.push(u.clone());
            }
            Change::Add { fact, .. } => {
                if b.fact(&fact.name).is_some() {
                    return Err(format!("{target} already exists"));
                }
                b.facts.push(fact.clone());
            }
            Change::Change { name, seen, .. } | Change::Remove { name, seen, .. } => {
                let at = b.facts.iter().position(|f| f.name == *name).ok_or(format!("{target} does not exist"))?;
                match seen {
                    None => return Err(format!("{target}: not stamped, run `scrumia-spec stamp {}`", p.id)),
                    Some(s) if *s != fingerprint(&b.facts[at].text) => {
                        return Err(format!("{target} was reworded since the proposal was written"))
                    }
                    Some(_) => {}
                }
                if let Change::Change { text, .. } = c {
                    b.facts[at].text = text.clone();
                } else {
                    // What proved it proves nothing of it any more; one that proved nothing else is said by the check.
                    let name = b.facts[at].name.clone();
                    for f in &mut b.facts {
                        f.proves.retain(|p| *p != name);
                    }
                    b.facts.remove(at);
                }
            }
        }
    }
    Ok(next)
}

/// What the specs are refused for already: no proposal is to blame for it.
pub fn already_wrong(project: &Project) -> BTreeSet<String> {
    crate::check::rules(project).into_iter().filter(|f| f.error).map(|f| f.message).collect()
}

/// Every reason the proposal cannot be approved today, in words.
pub fn blockers(project: &Project, p: &Proposal) -> Vec<String> {
    blockers_beside(project, p, &already_wrong(project))
}

/// The same, for whoever asks it of every proposal: the project as it stands is checked once.
pub fn blockers_beside(project: &Project, p: &Proposal, known: &BTreeSet<String>) -> Vec<String> {
    let mut out = vec![];
    if p.state == State::Declined {
        out.push("It was declined: decide again first.".to_string());
    }
    // Approving rewrites files: none may hold a line nobody could read.
    out.extend(project.unreadable.iter().map(|(file, m)| format!("{file} cannot be read: {m}.")));
    out.extend(p.questions.iter().map(|q| format!("Open question: {q}")));
    out.extend(p.touches.iter().filter(|t| !is_id(t)).map(|t| format!("{t} is still in the per-feature format: convert it first.")));
    if !p.changes.iter().any(|c| match c {
        Change::Add { fact, .. } => fact.view == View::Criteria,
        Change::Change { brick, name, .. } => {
            project.bricks.get(brick).and_then(|b| b.fact(name)).is_some_and(|f| f.view == View::Criteria)
        }
        _ => false,
    }) {
        out.push("No criterion: nothing would say that it is done.".into());
    }
    if p.changes.is_empty() {
        return out;
    }
    match apply(project, p) {
        Err(e) => out.push(format!("{e}.")),
        Ok(next) => {
            out.extend(
                crate::check::rules(&next)
                    .into_iter()
                    .filter(|f| f.error && !known.contains(&f.message))
                    .map(|f| format!("It would break the specs: {}.", f.message)),
            );
        }
    }
    out
}

/// A brick that two others use has its own ticket, because each of them waits for it. A
/// brick used by one other rides in that one's ticket.
pub fn tickets(project: &Project, p: &Proposal) -> Result<Vec<Ticket>, String> {
    if p.changes.is_empty() {
        return Ok(vec![]);
    }
    let next = apply(project, p)?;
    let mut groups: BTreeMap<String, BTreeSet<String>> = BTreeMap::new();
    for brick in p.bricks() {
        let mut owner = brick.clone();
        let mut met = BTreeSet::from([owner.clone()]);
        while let ([only], false) = (&next.direct_dependents(&owner)[..], owner.starts_with("feature/")) {
            // A circle has no top: `check` refuses it, and nothing here may turn in it.
            if !met.insert(only.to_string()) {
                break;
            }
            owner = only.to_string();
        }
        groups.entry(owner).or_default().insert(brick);
    }
    let touched = p.bricks();
    let owners: BTreeSet<String> = groups.keys().cloned().collect();
    let mut out: Vec<Ticket> = groups
        .into_iter()
        .map(|(owner, bricks)| {
            let changes: Vec<&Change> = p.changes.iter().filter(|c| bricks.contains(c.brick())).collect();
            let included: BTreeSet<String> = next.assemble(&owner).into_iter().map(|i| i.id).collect();
            Ticket {
                said: None,
                title: format!("{} ({})", p.title, next.bricks.get(&owner).map_or(owner.as_str(), |b| &b.title)),
                proposal: p.id.clone(),
                criteria: changes
                    .iter()
                    .filter_map(|c| match c {
                        Change::Add { brick, fact } if fact.view == View::Criteria => Some(format!("{brick}.{}", fact.name)),
                        Change::Change { brick, name, .. } if next.bricks[brick].fact(name).is_some_and(|f| f.view == View::Criteria) => {
                            Some(c.target())
                        }
                        _ => None,
                    })
                    .collect(),
                changes: changes.into_iter().map(|c| written(project, c)).collect(),
                after: owners.iter().filter(|o| **o != owner && included.contains(*o)).cloned().collect(),
                recheck: next.dependent_features(&bricks).difference(&touched).filter(|f| **f != owner).cloned().collect(),
                brick: owner,
            }
        })
        .collect();
    out.sort_by_key(|t| (t.after.len(), t.brick.clone()));
    Ok(out)
}

pub fn written(project: &Project, c: &Change) -> Written {
    let before = |b: &str, n: &str| project.bricks.get(b).and_then(|b| b.fact(n)).map(|f| f.text.clone());
    let (op, before, after) = match c {
        Change::Create { title, .. } => ("create", None, Some(title.clone())),
        Change::Use { target, .. } => ("use", None, Some(render_use(target))),
        Change::Add { fact, .. } => ("add", None, Some(fact.text.clone())),
        Change::Change { brick, name, text, .. } => ("change", before(brick, name), Some(text.clone())),
        Change::Remove { brick, name, .. } => ("remove", before(brick, name), None),
    };
    Written { op: op.into(), target: c.target(), before, after }
}

/// Sections of a ticket naming bricks it does not work on.
pub const LANDS_FIRST: &str = "Has to land first";
pub const TO_RECHECK: &str = "Features to check again";

pub fn ticket_body(t: &Ticket) -> String {
    let mut out = format!("## What changes in the specs\n\nBrick: `{}`\n\n", t.brick);
    for w in &t.changes {
        out += &format!("- **{}** `{}`\n", w.op, w.target);
        if let Some(b) = &w.before {
            out += &format!("  - before: {b}\n");
        }
        if let Some(a) = &w.after {
            out += &format!("  - after: {a}\n");
        }
    }
    let list = |title: &str, items: &[String], none: &str| {
        let body = if items.is_empty() { format!("{none}\n") } else { items.iter().map(|i| format!("- `{i}`\n")).collect() };
        format!("\n## {title}\n\n{body}")
    };
    out += &list("Criteria to satisfy", &t.criteria, "None in this ticket: the proposal's criteria are in its other tickets.");
    out += &list(LANDS_FIRST, &t.after, "Nothing.");
    out += &list(TO_RECHECK, &t.recheck, "None beyond the brick itself.");
    if let Some(said) = &t.said {
        out += &format!("\n## Approved by a person\n\nIn their words: {said}\n");
    }
    out += "\n## To complete by hand\n\nCode files touched, size, risk, and the order against tickets of other proposals.\n";
    out + &format!(
        "\nFrom proposal `{}`, deleted when it was approved: `git log --diff-filter=D -- {}` gives it back.\n",
        t.proposal,
        path(&t.proposal)
    )
}

/// Pairs of proposals that write the same thing: approving one makes the other stale.
pub fn competing(project: &Project) -> Vec<(String, String, String)> {
    let all: Vec<&Proposal> = project.proposals.values().filter(|p| p.state != State::Declined).collect();
    let mut out = vec![];
    for (i, a) in all.iter().enumerate() {
        let targets: BTreeSet<String> = a.changes.iter().map(Change::target).collect();
        for b in &all[i + 1..] {
            out.extend(b.changes.iter().map(Change::target).filter(|t| targets.contains(t)).map(|t| (a.id.clone(), b.id.clone(), t)));
        }
    }
    out
}

/// What someone building this brick must not build: proposals nobody has approved.
pub fn guard<'a>(project: &'a Project, brick: &str) -> Vec<&'a Proposal> {
    let scope: BTreeSet<String> = project.assemble(brick).into_iter().map(|i| i.id).chain([brick.to_string()]).collect();
    project
        .proposals
        .values()
        .filter(|p| p.bricks().iter().any(|b| scope.contains(b)) || p.touches.iter().any(|t| scope.contains(t)))
        .collect()
}

/// One that can be written again: rewriting a file the parser did not fully read would delete
/// the lines it skipped.
pub fn sound<'a>(project: &'a Project, id: &str) -> Result<&'a Proposal, String> {
    let p = project.proposals.get(id).ok_or(format!("no proposal `{id}`"))?;
    match project.unreadable.iter().find(|(f, _)| *f == path(id)) {
        Some((f, m)) => Err(format!("{f}: {m}")),
        None => Ok(p),
    }
}

pub fn decided(project: &Project, id: &str, state: &str, reason: &str) -> Result<Proposal, String> {
    let p = sound(project, id)?;
    let state = State::read("state", state)?;
    let reason = reason.split_whitespace().collect::<Vec<_>>().join(" ");
    if reason.is_empty() {
        return Err("a decision needs its reason".into());
    }
    Ok(Proposal { state, reason, ..p.clone() })
}

pub fn edits(p: &Proposal) -> Edits {
    Edits::one(path(&p.id), render(p))
}

/// Says which text of it was read.
pub fn mark(p: &Proposal) -> String {
    fingerprint(&render(p))
}

/// What a person approves is what was on their screen: an agent may have rewritten it since.
pub(crate) fn as_seen(seen: Option<&str>, now: &str) -> Result<(), String> {
    if seen.is_some_and(|s| s != now) {
        return Err("This text changed since you read it. It is shown again: read it, then decide.".into());
    }
    Ok(())
}

/// The tickets it opens, and the bricks as they read once it is taken. The proposal goes away.
pub fn approved(project: &Project, id: &str, seen: Option<&str>) -> Result<(Vec<Ticket>, Edits), String> {
    let p = project.proposals.get(id).ok_or(format!("no proposal `{id}`"))?;
    as_seen(seen, &mark(p))?;
    let blockers = blockers(project, p);
    if !blockers.is_empty() {
        return Err(blockers.join("\n"));
    }
    let next = apply(project, p)?;
    let written = p.bricks().iter().map(|b| (format!("specs/bricks/{b}.md"), brick::render(&next.bricks[b]))).collect();
    Ok((tickets(project, p)?, Edits { written, removed: vec![path(id)] }))
}
