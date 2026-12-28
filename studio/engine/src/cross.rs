//! Crosses two branches cut from the same base: git merges two texts that contradict each
//! other without a word when they sit in different files.

use crate::check;
use crate::project::Project;
use serde::Serialize;
use std::collections::{BTreeMap, BTreeSet};

#[derive(Clone, Debug, PartialEq, Serialize)]
pub struct Clash {
    /// False when a person only has to read it again.
    pub contradiction: bool,
    pub message: String,
}

/// The words, and the type or the mark they carry: two limits for one field contradict each other.
type Said<'a> = (Option<&'a str>, &'a str);

fn said(f: &crate::brick::Fact) -> Said<'_> {
    (f.case.as_deref(), &f.text)
}

fn facts(p: &Project) -> BTreeMap<String, Said<'_>> {
    p.bricks.values().flat_map(|b| b.facts.iter().map(move |f| (format!("{}.{}", b.id, f.name), said(f)))).collect()
}

fn changed<'a>(base: &BTreeMap<String, Said<'a>>, side: &BTreeMap<String, Said<'a>>) -> BTreeMap<String, Option<Said<'a>>> {
    base.keys().chain(side.keys()).filter(|k| base.get(*k) != side.get(*k)).map(|k| (k.clone(), side.get(k).copied())).collect()
}

pub fn cross(base: &Project, a: &Project, b: &Project) -> Vec<Clash> {
    let (fb, fa, fc) = (facts(base), facts(a), facts(b));
    let (ca, cb) = (changed(&fb, &fa), changed(&fb, &fc));
    let mut out = vec![];
    for (id, in_a) in &ca {
        let Some(in_b) = cb.get(id) else { continue };
        if in_a == in_b {
            continue;
        }
        let message = match (fb.contains_key(id), in_a, in_b) {
            (false, _, _) => format!("both sides add `{id}` with different texts"),
            (true, Some(_), Some(_)) => format!("both sides reword `{id}` differently"),
            _ => format!("one side removes `{id}`, the other rewords it"),
        };
        out.push(Clash { contradiction: true, message });
    }
    for (id, old) in &base.bricks {
        let (Some(x), Some(y)) = (a.bricks.get(id), b.bricks.get(id)) else { continue };
        let both = x.shape != y.shape && x.shape != old.shape && y.shape != old.shape;
        if both || (x.effect != y.effect && x.effect != old.effect && y.effect != old.effect) {
            let what = if both { "type" } else { "effect" };
            out.push(Clash { contradiction: true, message: format!("both sides give `{id}` another {what}") });
        }
    }
    for id in a.journeys.keys().chain(b.journeys.keys()).collect::<BTreeSet<_>>() {
        let (before, in_a, in_b) = (base.journeys.get(id), a.journeys.get(id), b.journeys.get(id));
        if in_a == in_b || in_a == before || in_b == before {
            continue;
        }
        let message = match (before, in_a, in_b) {
            (None, _, _) => format!("both sides add the journey `{id}` with different texts"),
            (_, Some(_), Some(_)) => format!("both sides reword the journey `{id}` differently"),
            _ => format!("one side removes the journey `{id}`, the other rewords it"),
        };
        out.push(Clash { contradiction: true, message });
    }
    let bricks =
        |c: &BTreeMap<String, Option<Said>>| -> BTreeSet<String> { c.keys().filter_map(|k| k.split('.').next().map(Into::into)).collect() };
    let rewired = |side: &Project| -> BTreeSet<String> {
        side.bricks
            .iter()
            .filter(|(id, x)| base.bricks.get(*id).is_none_or(|old| (&old.uses, &old.overwrites) != (&x.uses, &x.overwrites)))
            .map(|(id, _)| id.clone())
            .collect()
    };
    let (ba, bb) = (&bricks(&ca) | &rewired(a), &bricks(&cb) | &rewired(b));
    for (mine, theirs, project, who) in [(&ba, &bb, b, "first"), (&bb, &ba, a, "second")] {
        for brick in mine.iter().filter(|x| !theirs.contains(*x)) {
            for reached in project.dependents(brick).into_iter().map(|(d, _)| d).filter(|d| theirs.contains(d)) {
                out.push(Clash {
                    contradiction: false,
                    message: format!(
                        "the {who} side changes `{brick}`, which `{reached}` relies on and the other side changes: read them together"
                    ),
                });
            }
        }
    }
    // Each side is sound alone; what the merge would break shows only once both are in.
    let merged = merge(base, a, b);
    let known: BTreeSet<String> = [a, b].iter().flat_map(|p| check::rules(p)).filter(|f| f.error).map(|f| f.message).collect();
    out.extend(
        check::rules(&merged)
            .into_iter()
            .filter(|f| f.error && !known.contains(&f.message))
            .map(|f| Clash { contradiction: true, message: format!("once merged, {}", f.message) }),
    );
    out
}

fn files<T: Clone + PartialEq>(before: &BTreeMap<String, T>, mine: &mut BTreeMap<String, T>, theirs: &BTreeMap<String, T>) {
    for (id, x) in theirs.iter().filter(|(id, x)| before.get(*id) != Some(*x)) {
        mine.insert(id.clone(), x.clone());
    }
    mine.retain(|id, x| theirs.contains_key(id) || before.get(id) != Some(x));
}

fn lines<T: Clone + PartialEq>(before: &[T], mine: &mut Vec<T>, theirs: &[T]) {
    mine.retain(|x| !before.contains(x) || theirs.contains(x));
    for x in theirs.iter().filter(|x| !before.contains(x)) {
        if !mine.contains(x) {
            mine.push(x.clone());
        }
    }
}

/// Three-way merge at the level of bricks, facts and uses; the first side wins a conflict,
/// which has already been reported.
fn merge(base: &Project, a: &Project, b: &Project) -> Project {
    let mut out = a.clone();
    files(&base.sketches, &mut out.sketches, &b.sketches);
    lines(&base.areas, &mut out.areas, &b.areas);
    lines(&base.legacy, &mut out.legacy, &b.legacy);
    files(&base.decisions, &mut out.decisions, &b.decisions);
    files(&base.journeys, &mut out.journeys, &b.journeys);
    for (id, theirs) in &b.bricks {
        let before = base.bricks.get(id);
        match (before, out.bricks.get_mut(id)) {
            (None, None) => {
                out.bricks.insert(id.clone(), theirs.clone());
            }
            (Some(old), None) if old != theirs => {
                out.bricks.insert(id.clone(), theirs.clone());
            }
            (_, Some(mine)) => {
                let same = |f: &crate::brick::Fact| before.and_then(|o| o.fact(&f.name)).is_some_and(|o| said(o) == said(f));
                for f in theirs.facts.iter().filter(|f| !same(f)) {
                    match mine.facts.iter_mut().find(|m| m.name == f.name) {
                        Some(m) if same(m) => *m = f.clone(),
                        Some(_) => {}
                        None => mine.facts.push(f.clone()),
                    }
                }
                mine.facts.retain(|m| !(same(m) && theirs.fact(&m.name).is_none()));
                lines(before.map_or(&[], |o| &o.uses), &mut mine.uses, &theirs.uses);
                lines(before.map_or(&[], |o| &o.overwrites), &mut mine.overwrites, &theirs.overwrites);
                lines(before.map_or(&[], |o| &o.leads), &mut mine.leads, &theirs.leads);
                // One line each: whoever changed it is heard.
                if let Some(old) = before {
                    for (was, mine, theirs) in [
                        (&old.reached, &mut mine.reached, &theirs.reached),
                        (&old.area, &mut mine.area, &theirs.area),
                        (&old.sketch, &mut mine.sketch, &theirs.sketch),
                        (&old.shape, &mut mine.shape, &theirs.shape),
                        (&old.draft, &mut mine.draft, &theirs.draft),
                        (&old.obsolete, &mut mine.obsolete, &theirs.obsolete),
                    ] {
                        if was == mine {
                            mine.clone_from(theirs);
                        }
                    }
                }
                if let Some(old) = before {
                    if old.effect == mine.effect {
                        mine.effect = theirs.effect;
                    }
                    lines(&old.provided, &mut mine.provided, &theirs.provided);
                    lines(&old.called, &mut mine.called, &theirs.called);
                    lines(&old.implemented, &mut mine.implemented, &theirs.implemented);
                    lines(&old.debts, &mut mine.debts, &theirs.debts);
                }
                if before.is_none_or(|o| o.params != theirs.params) {
                    mine.params = theirs.params.clone();
                }
            }
            _ => {}
        }
    }
    let gone: Vec<String> = base
        .bricks
        .iter()
        .filter(|(id, old)| !b.bricks.contains_key(*id) && out.bricks.get(*id) == Some(old))
        .map(|(id, _)| id.clone())
        .collect();
    for id in gone {
        out.bricks.remove(&id);
    }
    out
}
