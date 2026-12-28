//! What is wrong with the specs as they stand. An error stops CI; a warning is a question
//! for whoever wrote the brick.

use crate::brick::{Fact, View, START};
use crate::module::{self, Gone, Missing};
use crate::navigation;
use crate::project::Project;
use crate::proposal::{self, State};
use crate::sketch;
use serde::Serialize;
use std::collections::BTreeMap;

#[derive(Clone, Debug, PartialEq, Serialize)]
pub struct Finding {
    pub error: bool,
    pub about: String,
    pub message: String,
}

const CASES: [&str; 4] = ["nominal", "limit", "a11y", "essential"];
/// What the brick covers, and what it leaves to others.
const SCOPE: [&str; 2] = ["in", "out"];

fn error(about: &str, message: String) -> Finding {
    Finding { error: true, about: about.into(), message }
}
fn warning(about: &str, message: String) -> Finding {
    Finding { error: false, about: about.into(), message }
}

/// Neither a reason nor another criterion: those are not things that can turn out false.
pub fn can_be_proved(f: &Fact) -> bool {
    !matches!(f.view, View::Why | View::Criteria)
}

pub fn all(project: &Project) -> Vec<Finding> {
    let mut out: Vec<Finding> = project.unreadable.iter().map(|(f, m)| error(f, format!("{f}: {m}"))).collect();
    out.extend(modules(project));
    out.extend(bricks(project));
    out.extend(both_formats(project));
    out.extend(proposals(project));
    out.extend(decisions(project));
    out.extend(crate::wording::findings(project).into_iter().map(|(file, m)| warning(&file, m)));
    out.extend(moves(project));
    if project.languages.len() > 1 {
        let twice = crate::summary::shared_addresses(project).into_iter();
        out.extend(twice.map(|at| {
            warning("specs/journeys", format!("two sentences are both `{at}`, and a translation could follow only one: name a rule on one of the steps, or say it once"))
        }));
    }
    out.extend(crate::summary::findings(project).into_iter().map(|(wrong, about, message)| Finding { error: wrong, about, message }));
    out
}

pub fn bricks(project: &Project) -> Vec<Finding> {
    let mut out = vec![];
    let mut texts: BTreeMap<String, String> = BTreeMap::new();
    let homes = project.homes();
    for b in project.bricks.values().filter(|b| project.is_reached(&b.id)) {
        for u in &b.uses {
            let Some(target) = project.bricks.get(&u.id) else {
                out.push(error(&b.id, missing(project, &format!("{} uses", b.id), &u.id)));
                continue;
            };
            for p in target.params.iter().filter(|p| !u.args.contains_key(*p)) {
                out.push(error(&b.id, format!("{} uses {} without giving `{p}`", b.id, u.id)));
            }
            for p in u.args.keys().filter(|p| !target.params.contains(p)) {
                out.push(error(&b.id, format!("{} gives {} a parameter it does not have: `{p}`", b.id, u.id)));
            }
        }
        let together = project.assemble(&b.id);
        for o in &b.overwrites {
            let (id, fact) = o.target.split_once('.').unwrap_or((&o.target, ""));
            if id == b.id {
                out.push(error(&b.id, format!("{} overwrites its own `{fact}`: rewrite that rule, git keeps the former one", b.id)));
            } else if !together.iter().any(|i| i.id == id) {
                out.push(error(&b.id, format!("{} overwrites {}, but does not include {id}", b.id, o.target)));
            } else if project.bricks[id].fact(fact).is_none() {
                out.push(error(&b.id, format!("{} overwrites {}, which does not exist", b.id, o.target)));
            }
            if b.fact(&o.by).is_none() {
                out.push(error(&b.id, format!("{} overwrites {} with `{}`, which is none of its rules", b.id, o.target, o.by)));
            }
        }
        for (target, by) in project.overwritten(&together).into_iter().filter(|(_, by)| by.len() > 1) {
            let by: Vec<_> = by.into_iter().collect();
            out.push(error(
                &b.id,
                format!("{} reads {} rules that overwrite {target}: {}. Let one overwrite the other", b.id, by.len(), by.join(" and ")),
            ));
        }
        if let Some(cycle) = cycle(project, &b.id) {
            out.push(error(&b.id, format!("{} includes itself: {}", b.id, cycle.join(" -> "))));
        }
        let holes: Vec<String> = b
            .facts
            .iter()
            .flat_map(|f| placeholders(&f.text))
            .chain(b.uses.iter().flat_map(|u| u.args.values().flat_map(|v| placeholders(v))))
            .collect();
        for h in holes.iter().filter(|h| !b.params.contains(h)) {
            out.push(error(&b.id, format!("{} mentions `{{{h}}}` but declares no such parameter", b.id)));
        }
        for p in b.params.iter().filter(|p| !holes.contains(p)) {
            out.push(warning(&b.id, format!("{} declares `{p}` and never uses it", b.id)));
        }
        if let Some(s) = b.sketch.as_ref().filter(|s| !project.sketches.contains_key(*s)) {
            out.push(error(&b.id, format!("{} shows {s}, which does not exist", b.id)));
        }
        if b.sketch.is_none() && !b.sizes.is_empty() {
            out.push(error(&b.id, format!("{} says the sizes of a screen it does not draw", b.id)));
        }
        if let Some(html) = b.sketch.as_ref().and_then(|s| project.sketches.get(s)) {
            for name in sketch::drawn(html).into_iter().filter(|n| sketch::resolve(project, &b.id, n).is_none()) {
                out.push(error(&b.id, format!("the sketch of {} draws `{name}`, which is none of its rules", b.id)));
            }
        }
        if let Some(i) = b.icon.as_ref().filter(|i| !crate::icon::family().contains_key(*i)) {
            out.push(error(&b.id, format!("{} carries `{i}`, which is not an icon of the studio", b.id)));
        }
        // Two branches may each take the same picture in good faith: nothing is broken by it.
        if let Some(first) =
            b.icon.as_ref().filter(|_| b.module().is_none()).and_then(|i| crate::icon::carrier(project, i)).filter(|x| x.id != b.id)
        {
            out.push(warning(&b.id, format!("{} has the same icon as {}: a picture tells one brick from the others", b.id, first.id)));
        }
        if b.area.is_some() && b.kind() != "feature" {
            out.push(error(&b.id, format!("{} has an area: only a feature hangs from the tree", b.id)));
        }
        if b.kind() != "feature" && (!b.leads.is_empty() || b.reached.is_some()) {
            out.push(error(&b.id, format!("{} says how one goes from a screen to another: only a feature is a screen", b.id)));
        }
        if let Some(a) = b.area.as_ref().filter(|a| !project.areas.is_empty() && !project.areas.iter().any(|x| x.name == **a)) {
            out.push(error(&b.id, format!("{} is in the area `{a}`, which {} does not list", b.id, crate::area::PATH)));
        }
        if b.kind() != "feature" && !b.parts.is_empty() {
            out.push(error(&b.id, format!("{} has parts: only a feature is made of others", b.id)));
        }
        if b.kind() == "feature" && b.generic.is_some() {
            out.push(error(&b.id, format!("{} says it is generic: only what features share can be", b.id)));
        }
        if b.kind() != "feature" && !(b.implemented.is_empty() && b.debts.is_empty() && b.draft.is_none()) {
            out.push(error(&b.id, format!("{} says where it is built, a debt or that it is a draft: only a feature does", b.id)));
        }
        for app in &b.implemented {
            let known =
                if app.contains('/') { !project.nowhere.contains(app) } else { project.apps.is_empty() || project.apps.contains(app) };
            if !known {
                out.push(error(
                    &b.id,
                    format!("{} is implemented in `{app}`, which is neither an app of the configuration nor a folder", b.id),
                ));
            }
        }
        if let Some(h) = homes.get(b.id.as_str()).filter(|h| h.area.is_none() && b.generic.is_none() && b.module().is_none()) {
            let n = h.by.len();
            out.push(warning(
                &b.id,
                format!("{} is used by {n} features of several areas: say on purpose that it is for the whole product (`- generic: <why>`), or give each what is its own", b.id),
            ));
        }
        for part in &b.parts {
            let Some(x) = project.bricks.get(part) else {
                out.push(error(&b.id, missing(project, &format!("{} is made of", b.id), part)));
                continue;
            };
            if let Some(first) = project.part_of(part).filter(|first| *first != b.id) {
                out.push(error(&b.id, format!("{part} is a part of {first} and of {}: it has one place", b.id)));
            }
            if x.area != b.area {
                out.push(error(part, format!("{part} is a part of {}, and is not in the same area", b.id)));
            }
            if project.flat(part).iter().any(|(id, _)| *id == b.id) {
                out.push(error(&b.id, format!("{} is a part of itself, through {part}", b.id)));
            }
        }
        if b.kind() == "feature" {
            // One that only gathers others proves nothing itself: its parts do.
            let views = if b.parts.is_empty() { &[View::Why, View::Criteria][..] } else { &[View::Why] };
            for &view in views {
                if !b.facts.iter().any(|f| f.view == view) {
                    out.push(error(&b.id, format!("{} has no {view}", b.id)));
                }
            }
        } else if project.direct_dependents(&b.id).is_empty() {
            out.push(warning(&b.id, format!("{} is used by nothing", b.id)));
        }
        if b.kind() != "feature" && b.module().is_none() && !b.facts.iter().any(|f| f.view == View::Why) {
            let says = if b.kind() == "constraint" { "what it `protects`" } else { "what it `serves`" };
            out.push(warning(
                &b.id,
                format!("{} does not say why it exists: add a Why that names {says}, and its `origin` when it is known", b.id),
            ));
        }
        out.extend(
            crate::schema::findings(project, b).into_iter().map(|(wrong, m)| if wrong { error(&b.id, m) } else { warning(&b.id, m) }),
        );
        let has_rules = together.iter().any(|i| project.bricks[&i.id].facts.iter().any(can_be_proved));
        for f in &b.facts {
            let here = format!("{}.{}", b.id, f.name);
            if f.view == View::Criteria && b.module().is_none() && !f.text.contains("Test:") {
                out.push(warning(
                    &b.id,
                    format!(
                        "{here} names no test: end it with `Test:` and the test that proves it, or `none automated` and how it is checked"
                    ),
                ));
            }
            let known: &[&str] = if f.view == View::Scope { &SCOPE } else { &CASES };
            match &f.case {
                // Its type, read elsewhere.
                _ if crate::shape::TYPED.contains(&f.view) => {}
                Some(c) if !known.contains(&c.as_str()) => {
                    out.push(error(&b.id, format!("{here} is marked `{c}`: expected one of {}", known.join(", "))))
                }
                None if f.view == View::Scope => out
                    .push(error(&b.id, format!("{here} says neither `(in)` nor `(out)`: a scope tells what is covered from what is not"))),
                _ => {}
            }
            for at in b.proved_by(f) {
                let (id, name) = at.split_once('.').unwrap_or((&at, ""));
                let rule = project.bricks.get(id).filter(|_| together.iter().any(|i| i.id == id)).and_then(|x| x.fact(name));
                if !rule.is_some_and(can_be_proved) {
                    out.push(error(&b.id, format!("{here} proves `{at}`, which is no rule of {} nor of what it includes", b.id)));
                }
            }
            // The examples of a contract show the contract itself.
            if f.view == View::Criteria && f.proves.is_empty() && b.module().is_none() && b.kind() != "contract" && has_rules {
                out.push(warning(
                    &b.id,
                    format!("{here} does not say which rule it proves: write `` proves `rule` `` before its colon, or `kind/name.rule` for one it includes"),
                ));
            }
            if cites_ticket(&f.text) {
                out.push(error(&b.id, format!("{here} cites a ticket: the tracker holds those")));
            }
            // Short sentences repeat by accident; a long one that repeats is a missing brick.
            // The same field of two kinds of data says the same thing, and there is nothing to share.
            if f.text.split_whitespace().count() >= 8 && !crate::shape::TYPED.contains(&f.view) {
                if let Some(first) = texts.insert(f.text.to_lowercase(), here.clone()) {
                    out.push(error(&b.id, format!("{here} repeats {first} word for word: share a brick")));
                }
            }
        }
    }
    out.extend(crate::schema::repeated(project).into_iter().map(|(id, m)| warning(&id, m)));
    out
}

/// One line for each module that is not here, with the features that lose its rules. Not
/// having installed one is this machine's state; losing its rules, or its source, is the project's.
fn modules(project: &Project) -> Vec<Finding> {
    let of = |m: &Missing| {
        let own = |id: &str| module::split(id).is_some_and(|(x, _)| x == m.module);
        let used = project.bricks.values().flat_map(|b| &b.uses).map(|u| u.id.clone()).filter(|id| own(id)).collect();
        let without = project.dependent_features(&used);
        // The window leads from there to what has to be read.
        let about = if m.why == Gone::Unread { m.module.clone() } else { module::CONFIG.into() };
        Finding { error: !used.is_empty() || m.why == Gone::Withdrawn, about, message: m.said(&without) }
    };
    project.missing.iter().map(of).collect()
}

fn missing(project: &Project, who: &str, what: &str) -> String {
    match module::split(what) {
        Some((m, own)) if project.missing.iter().any(|x| x.module == m) => format!("{who} {own} from the module {m}, which is not here"),
        Some((m, own)) => format!("{who} {own} from the module {m}, which does not ship it or is not installed here"),
        None => format!("{who} {what}, which does not exist"),
    }
}

/// A project that writes no move and no journey is asked nothing.
fn moves(project: &Project) -> Vec<Finding> {
    if !navigation::is_used(project) {
        return vec![];
    }
    let mut out = vec![];
    for b in navigation::features(project) {
        for m in b.leads.iter().filter(|m| !project.bricks.contains_key(&m.id)) {
            out.push(error(&b.id, missing(project, &format!("{} leads to", b.id), &m.id)));
        }
    }
    for j in navigation::journeys(project) {
        let about = crate::journey::path(j.id);
        let exists = |at: &str| project.bricks.contains_key(at);
        let unsaid = |here: &str, from: &str, to: &str| {
            (exists(from) && exists(to)).then(|| warning(&about, format!("{here}: nothing says how one goes from {from} to {to}")))
        };
        for d in &j.detours {
            for (s, last) in d.back.iter().zip(d.steps.last()).filter(|(b, _)| !b.offered) {
                out.extend(unsaid(&format!("journey {}, end of {}", j.id, d.name), &last.step.at, &j.steps[s.to].step.at));
            }
        }
        let main = j
            .steps
            .iter()
            .enumerate()
            .map(|(n, s)| (format!("journey {}, step {}", j.id, n + 1), n.checked_sub(1).map(|b| &j.steps[b]), s));
        let aside = j.detours.iter().flat_map(|d| {
            let before = |n: usize| n.checked_sub(1).map_or(&j.steps[d.after], |b| &d.steps[b]);
            d.steps.iter().enumerate().map(move |(n, s)| (format!("journey {}, {}, step {}", j.id, d.name, n + 1), Some(before(n)), s))
        });
        for (here, before, s) in main.chain(aside) {
            if let Some(b) = before.filter(|_| !s.offered) {
                out.extend(unsaid(&here, &b.step.at, &s.step.at));
            }
            let real = project.bricks.get(&s.step.at).is_some_and(|b| s.step.rule.as_ref().is_none_or(|r| b.fact(r).is_some()));
            if !real {
                out.push(error(&about, missing(project, &format!("{here} names"), &s.step.name())));
            }
        }
    }
    let reached = |id: &str| project.bricks[id].reached.as_deref();
    let screens = navigation::screens(project);
    for s in screens.iter().filter(|s| reached(s.id).is_none() && s.from.iter().all(|f| *f == s.id)) {
        out.push(warning(s.id, format!("nothing leads to {}: write `leads` on the screen one comes from, or how it is `reached`", s.id)));
    }
    if !screens.iter().any(|s| reached(s.id) == Some(START)) {
        out.push(warning("specs/bricks/feature", format!("no screen is where people arrive: write `- reached: {START}` on it")));
    }
    out
}

/// A feature still written in the older format too would be read in two versions.
fn both_formats(project: &Project) -> Vec<Finding> {
    let name = |id: &str| id.rsplit('/').next().unwrap_or(id).to_string();
    project
        .legacy
        .iter()
        .filter(|l| project.bricks.contains_key(&format!("feature/{}", name(&l.id))))
        .map(|l| {
            error(
                &l.id,
                format!("{} is also written as feature/{}: a feature exists in one format only, delete the older one", l.id, name(&l.id)),
            )
        })
        .collect()
}

/// What a change to the rules can break: the bricks, and the decisions and journeys that speak of them.
pub fn rules(project: &Project) -> Vec<Finding> {
    bricks(project).into_iter().chain(both_formats(project)).chain(decisions(project)).chain(moves(project)).collect()
}

fn decisions(project: &Project) -> Vec<Finding> {
    let of = |d: &crate::decision::Decision| {
        crate::decision::findings(project, d)
            .into_iter()
            .map(|(wrong, m)| if wrong { error(&crate::decision::path(&d.id), m) } else { warning(&crate::decision::path(&d.id), m) })
            .collect::<Vec<_>>()
    };
    project.decisions.values().flat_map(of).collect()
}

fn proposals(project: &Project) -> Vec<Finding> {
    let mut out = vec![];
    for p in project.proposals.values() {
        let about = proposal::path(&p.id);
        // A declined or postponed idea may well outlive the wording it was written against.
        if matches!(p.state, State::Undecided | State::Next) {
            if let Err(e) = proposal::apply(project, p) {
                out.push(warning(&about, format!("proposal {} no longer fits: {e}", p.id)));
            }
        }
        for t in p.touches.iter().filter(|t| !project.bricks.contains_key(*t) && !project.legacy.iter().any(|l| l.id == **t)) {
            out.push(error(&about, format!("proposal {} touches {t}, which does not exist", p.id)));
        }
    }
    for (a, b, t) in proposal::competing(project) {
        out.push(warning(&proposal::path(&a), format!("proposals {a} and {b} both write {t}: one of them has to go")));
    }
    out
}

fn cycle(project: &Project, from: &str) -> Option<Vec<String>> {
    fn go(project: &Project, at: &str, from: &str, path: &mut Vec<String>) -> bool {
        for u in project.bricks.get(at).iter().flat_map(|b| &b.uses) {
            if u.id == from {
                path.push(from.into());
                return true;
            }
            if !path.contains(&u.id) {
                path.push(u.id.clone());
                if go(project, &u.id, from, path) {
                    return true;
                }
                path.pop();
            }
        }
        false
    }
    let mut path = vec![from.to_string()];
    go(project, from, from, &mut path).then_some(path)
}

fn placeholders(text: &str) -> Vec<String> {
    text.split('{')
        .skip(1)
        .filter_map(|r| r.split_once('}').map(|(n, _)| n))
        .filter(|n| !n.is_empty() && n.chars().all(|c| c.is_ascii_lowercase() || c == '_'))
        .map(Into::into)
        .collect()
}

fn cites_ticket(text: &str) -> bool {
    text.split('#').skip(1).any(|r| {
        let word = r.split(|c: char| !c.is_ascii_alphanumeric()).next().unwrap_or_default();
        // Six digits are a colour, and so is a word that mixes letters in.
        !word.starts_with('0') && (1..6).contains(&word.len()) && word.bytes().all(|b| b.is_ascii_digit())
    })
}
