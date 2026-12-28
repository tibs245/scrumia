//! The kinds of data and the contracts read together: what is tied to what, which limits
//! disagree, and which dependencies go round in a circle.

use crate::brick::{Brick, Fact, View};
use crate::project::Project;
use crate::shape::{self, Field, Shape, TYPED};
use serde::Serialize;
use std::collections::{BTreeMap, BTreeSet, VecDeque};

/// Each part needs the next, and the last needs the first.
#[derive(Clone, Debug, PartialEq, Serialize)]
pub struct Circle {
    /// Apps that call each other rather than bricks that name each other.
    pub apps: bool,
    pub through: Vec<String>,
}

type Graph = BTreeMap<String, BTreeSet<String>>;

pub fn circles(p: &Project) -> Vec<Circle> {
    let of = |apps: bool, g: &Graph| -> Vec<Circle> { rounds(g).into_iter().map(|through| Circle { apps, through }).collect() };
    of(false, &needs(p)).into_iter().chain(of(true, &calls(p))).collect()
}

/// What each brick includes, and the data its types name.
fn needs(p: &Project) -> Graph {
    let asks = |b: &Brick| b.uses.iter().map(|u| u.id.clone()).chain(shape::named(b)).filter(|id| p.bricks.contains_key(id)).collect();
    p.bricks.values().filter(|b| p.is_reached(&b.id)).map(|b| (b.id.clone(), asks(b))).collect()
}

/// Which app asks which other, over every contract.
fn calls(p: &Project) -> Graph {
    let mut out = Graph::new();
    for b in p.bricks.values() {
        for from in &b.called {
            out.entry(from.clone()).or_default().extend(b.provided.iter().filter(|to| *to != from).cloned());
        }
    }
    out
}

/// The shortest way back from each part to itself, said once whichever part it starts from.
fn rounds(g: &Graph) -> Vec<Vec<String>> {
    let mut seen: BTreeSet<BTreeSet<String>> = BTreeSet::new();
    let ways = g.keys().filter_map(|from| back(g, from));
    ways.filter(|way| seen.insert(way.iter().cloned().collect())).collect()
}

fn back(g: &Graph, from: &str) -> Option<Vec<String>> {
    let mut before: BTreeMap<&str, &str> = BTreeMap::new();
    let mut queue = VecDeque::from([from]);
    while let Some(at) = queue.pop_front() {
        for to in g.get(at).into_iter().flatten() {
            if to == from {
                let mut way = vec![at.to_string()];
                let mut step = at;
                while step != from {
                    step = before[step];
                    way.push(step.to_string());
                }
                way.reverse();
                return Some(way);
            }
            if !before.contains_key(to.as_str()) {
                before.insert(to, at);
                queue.push_back(to);
            }
        }
    }
    None
}

const OF_A_CONTRACT: [View; 3] = [View::Sends, View::Receives, View::Refusals];
const OF_DATA: [View; 2] = [View::Fields, View::Values];

/// What keeps this brick from being a contract, or a kind of data, that two sides can build
/// from: `true` for an error.
pub fn findings(p: &Project, b: &Brick) -> Vec<(bool, String)> {
    let mut out: Vec<(bool, String)> = vec![];
    let id = &b.id;
    let has = |v: View| b.facts.iter().any(|f| f.view == v);
    for (kind, views) in [("contract", &OF_A_CONTRACT[..]), ("data", &OF_DATA[..])] {
        for v in views.iter().filter(|v| b.kind() != kind && has(**v)) {
            out.push((true, format!("{id} has {v}: only a brick of the kind `{kind}` does")));
        }
    }
    for f in b.facts.iter().filter(|f| TYPED.contains(&f.view)) {
        let here = format!("{id}.{}", f.name);
        match f.case.as_deref().map(shape::read) {
            None => out.push((true, format!("{here} says no type between parentheses: expected {}", shape::EXPECTED))),
            Some(Err(e)) => out.push((true, format!("{here}: {e}"))),
            Some(Ok(t)) => out.extend(t.shape.names().and_then(|to| lost(p, &here, to))),
        }
    }
    if b.kind() == "data" {
        let forms = [has(View::Fields), has(View::Values), b.shape.is_some()].into_iter().filter(|x| *x).count();
        if forms > 1 {
            out.push((true, format!("{id} is one thing only: `Fields`, `Values` or a `type`")));
        }
        if b.facts.iter().filter(|f| f.view == View::Values).count() == 1 {
            out.push((true, format!("{id} has one value: a choice has at least 2")));
        }
        if let Some(Ok(t)) = b.shape.as_deref().map(shape::read) {
            if t.shape.names().is_some() || t.optional || t.unique {
                out.push((true, format!("{id} is a value: its `type` is text, a number, a date or a choice, and each field says whether it is `optional` or `unique`")));
            }
        }
        if let Some(way) = never_first(p, id) {
            out.push((
                true,
                format!(
                    "{id} can never be made: each needs the other to be there first, {}. Make one of these fields `optional`",
                    way.join(" -> ")
                ),
            ));
        }
    } else if b.shape.is_some() {
        out.push((true, format!("{id} has a `type`: only a kind of data does")));
    }
    if b.kind() == "contract" {
        out.extend(contract(p, b));
    } else if b.effect.is_some() || !b.provided.is_empty() || !b.called.is_empty() {
        out.push((true, format!("{id} says who provides or calls it, or its effect: only a contract does")));
    }
    out
}

fn lost(p: &Project, here: &str, to: &str) -> Option<(bool, String)> {
    let Some(target) = p.bricks.get(to) else { return Some((true, format!("{here} is a {to}, which does not exist"))) };
    let typed = target.shape.is_some() || target.facts.iter().any(|f| OF_DATA.contains(&f.view));
    (!typed).then(|| (true, format!("{here} is a {to}, which says neither its `Fields`, its `Values` nor its `type`")))
}

fn contract(p: &Project, b: &Brick) -> Vec<(bool, String)> {
    let id = &b.id;
    let mut out = vec![];
    let of = |v: View| b.facts.iter().filter(move |f| f.view == v);
    if of(View::Sends).chain(of(View::Receives)).next().is_none() {
        out.push((true, format!("{id} says neither what is sent nor what is received")));
    }
    if b.effect.is_none() {
        out.push((
            true,
            format!("{id} does not say its effect: `- effect: reads` when asking twice changes nothing, else `- effect: changes`"),
        ));
    }
    let examples: Vec<&Fact> = of(View::Criteria).collect();
    if !examples.iter().any(|f| f.case.as_deref() == Some("nominal")) {
        out.push((true, format!("{id} has no example that goes well: a criterion marked `nominal`, given, when, then")));
    }
    for r in of(View::Refusals).filter(|r| !examples.iter().any(|f| f.text.contains(&format!("`{}`", r.name)))) {
        out.push((false, format!("{id} may refuse with `{}`, and no example shows it", r.name)));
    }
    if b.provided.is_empty() {
        out.push((false, format!("{id} does not say which app provides it: `- provided: <app>`")));
    }
    for app in b.provided.iter().chain(&b.called).filter(|a| !p.apps.is_empty() && !p.apps.contains(a)) {
        out.push((true, format!("{id} names the app `{app}`, which the configuration does not")));
    }
    out.extend(unlike(p, b).into_iter().map(|m| (false, m)));
    out
}

/// A field of the contract that says other limits than the same field of the data it carries.
fn unlike(p: &Project, b: &Brick) -> Vec<String> {
    let mut out = vec![];
    let carried: Vec<&Brick> = p.assemble(&b.id).iter().filter(|i| i.id.contains("data/")).map(|i| &p.bricks[&i.id]).collect();
    // Naming a thing by its identifier here, and holding it whole there, is one and the same.
    let bounded = |f: &&Field| f.typed.shape.names().is_none() && f.typed.shape != Shape::Identifier;
    for f in shape::fields(b).iter().filter(bounded) {
        for d in &carried {
            for other in shape::fields(d).iter().filter(bounded).filter(|o| o.name == f.name && o.typed.shape != f.typed.shape) {
                let said = |b: &Brick| b.fact(other.name).and_then(|x| x.case.clone()).unwrap_or_default();
                out.push(format!(
                    "{}.{} is `{}`, and {}.{} is `{}`: the same thing has the same limits, or another name",
                    b.id,
                    f.name,
                    said(b),
                    d.id,
                    other.name,
                    said(d)
                ));
            }
        }
    }
    out
}

/// The same choice written in several places: adding a value to one would leave the others behind.
pub fn repeated(p: &Project) -> Vec<(String, String)> {
    let mut all: BTreeMap<Vec<String>, Vec<(String, String)>> = BTreeMap::new();
    for b in p.bricks.values().filter(|b| b.module().is_none()) {
        for f in shape::fields(b) {
            if let Shape::Choice { mut among } = f.typed.shape {
                among.sort();
                all.entry(among).or_default().push((b.id.clone(), format!("{}.{}", b.id, f.name)));
            }
        }
    }
    let twice = all.into_iter().filter(|(_, at)| at.len() > 1);
    twice
        .map(|(values, at)| {
            let places: Vec<_> = at.iter().map(|(_, x)| x.as_str()).collect();
            let message = format!(
                "{} are the same choice, {}: write it once as a `data/<name>` with its `Values`",
                places.join(" and "),
                values.join(" | ")
            );
            (at[0].0.clone(), message)
        })
        .collect()
}

/// Through fields that must each hold one of the next: none could be the first to exist.
fn never_first(p: &Project, id: &str) -> Option<Vec<String>> {
    let must = |f: &Field| match &f.typed.shape {
        Shape::Data { id } if !f.typed.optional => Some(id.clone()),
        _ => None,
    };
    let g: Graph = p.bricks.values().map(|b| (b.id.clone(), shape::fields(b).iter().filter_map(must).collect())).collect();
    let mut way = back(&g, id)?;
    way.push(id.into());
    Some(way)
}
