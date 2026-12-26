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

fn facts(p: &Project) -> BTreeMap<String, &str> {
    p.bricks.values().flat_map(|b| b.facts.iter().map(move |f| (format!("{}.{}", b.id, f.name), f.text.as_str()))).collect()
}

fn changed<'a>(base: &BTreeMap<String, &'a str>, side: &BTreeMap<String, &'a str>) -> BTreeMap<String, Option<&'a str>> {
    base.keys()
        .chain(side.keys())
        .filter(|k| base.get(*k) != side.get(*k))
        .map(|k| (k.clone(), side.get(k).copied()))
        .collect()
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
    let bricks = |c: &BTreeMap<String, Option<&str>>| -> BTreeSet<String> {
        c.keys().filter_map(|k| k.split('.').next().map(Into::into)).collect()
    };
    let rewired = |side: &Project| -> BTreeSet<String> {
        side.bricks.iter().filter(|(id, x)| base.bricks.get(*id).is_none_or(|old| old.uses != x.uses)).map(|(id, _)| id.clone()).collect()
    };
    let (ba, bb) = (&bricks(&ca) | &rewired(a), &bricks(&cb) | &rewired(b));
    for (mine, theirs, project, who) in [(&ba, &bb, b, "first"), (&bb, &ba, a, "second")] {
        for brick in mine.iter().filter(|x| !theirs.contains(*x)) {
            for reached in project.dependents(brick).into_iter().map(|(d, _)| d).filter(|d| theirs.contains(d)) {
                out.push(Clash {
                    contradiction: false,
                    message: format!("the {who} side changes `{brick}`, which `{reached}` relies on and the other side changes: read them together"),
                });
            }
        }
    }
    // Each side is sound alone; what the merge would break shows only once both are in.
    let merged = merge(base, a, b);
    let known: BTreeSet<String> =
        [a, b].iter().flat_map(|p| check::rules(p)).filter(|f| f.error).map(|f| f.message).collect();
    out.extend(
        check::rules(&merged)
            .into_iter()
            .filter(|f| f.error && !known.contains(&f.message))
            .map(|f| Clash { contradiction: true, message: format!("once merged, {}", f.message) }),
    );
    out
}

/// Three-way merge at the level of bricks, facts and uses; the first side wins a conflict,
/// which has already been reported.
fn merge(base: &Project, a: &Project, b: &Project) -> Project {
    let mut out = a.clone();
    out.sketches.extend(b.sketches.clone());
    for (id, theirs) in b.decisions.iter().filter(|(id, d)| base.decisions.get(*id) != Some(*d)) {
        out.decisions.insert(id.clone(), theirs.clone());
    }
    out.decisions.retain(|id, d| b.decisions.contains_key(id) || base.decisions.get(id) != Some(d));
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
                let same = |f: &crate::brick::Fact| before.and_then(|o| o.fact(&f.name)).is_some_and(|o| o.text == f.text);
                for f in theirs.facts.iter().filter(|f| !same(f)) {
                    match mine.facts.iter_mut().find(|m| m.name == f.name) {
                        Some(m) if same(m) => *m = f.clone(),
                        Some(_) => {}
                        None => mine.facts.push(f.clone()),
                    }
                }
                mine.facts.retain(|m| !(same(m) && theirs.fact(&m.name).is_none()));
                let had = |u: &crate::brick::Use| before.is_some_and(|o| o.uses.contains(u));
                mine.uses.retain(|u| !(had(u) && !theirs.uses.contains(u)));
                for u in theirs.uses.iter().filter(|u| !had(u)) {
                    if !mine.uses.contains(u) {
                        mine.uses.push(u.clone());
                    }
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
