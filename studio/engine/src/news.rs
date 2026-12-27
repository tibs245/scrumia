//! What changed between two moments of the specs, told to agents already at work: which
//! answers and which rules, by name. They open what concerns them; nothing is poured in.

use crate::brick::Brick;
use crate::project::Project;
use serde::Serialize;
use std::collections::{BTreeMap, BTreeSet};

#[derive(Debug, Default, PartialEq, Serialize)]
pub struct News {
    pub decisions: Vec<(String, String)>,
    /// By name, with its title and whether it is new, changed or gone.
    pub journeys: Vec<(String, String)>,
    /// Per brick, the facts added, reworded or removed.
    pub rules: BTreeMap<String, Vec<String>>,
    pub proposals: Vec<String>,
}

/// With `only`, what touches that brick or what it includes, today or before.
pub fn between(before: &Project, now: &Project, only: Option<&str>) -> News {
    let scope: Option<BTreeSet<String>> =
        only.map(|b| [before, now].iter().filter(|p| p.bricks.contains_key(b)).flat_map(|p| p.assemble(b)).map(|i| i.id).collect());
    let mine = |brick: &str| scope.as_ref().is_none_or(|s| s.contains(brick));
    let mut news = News::default();
    for (id, d) in &now.decisions {
        if before.decisions.get(id) != Some(d) && d.bricks().iter().any(|b| mine(b)) {
            news.decisions.push((id.clone(), d.brief()));
        }
    }
    for (id, d) in &before.decisions {
        if !now.decisions.contains_key(id) && d.bricks().iter().any(|b| mine(b)) {
            news.decisions.push((id.clone(), format!("{} -> withdrawn", d.title)));
        }
    }
    for id in before.journeys.keys().chain(now.journeys.keys()).collect::<BTreeSet<_>>() {
        let (old, new) = (before.journeys.get(id), now.journeys.get(id));
        let how = match (old, new) {
            (None, _) => "new",
            (_, None) => "removed",
            _ => "changed",
        };
        let known: Vec<_> = [new, old].into_iter().flatten().collect();
        if old != new && known.iter().any(|j| j.all_steps().any(|s| mine(&s.at))) {
            news.journeys.push((id.clone(), format!("{} [{how}]", known[0].title)));
        }
    }
    let ids: BTreeSet<&String> =
        before.bricks.keys().chain(now.bricks.keys()).filter(|b| mine(b) && crate::module::split(b).is_none()).collect();
    for id in ids {
        let facts = |p: &Project| -> BTreeMap<String, String> {
            p.bricks
                .get(id)
                .iter()
                .flat_map(|b| b.facts.iter().map(|f| (f.name.clone(), format!("{}{:?}{}", f.view, f.case, f.text))))
                .collect()
        };
        let (old, new) = (facts(before), facts(now));
        let names: BTreeSet<&String> = old.keys().chain(new.keys()).collect();
        let mut changed: Vec<String> = names
            .into_iter()
            .filter(|n| old.get(*n) != new.get(*n))
            .map(|n| {
                format!(
                    "{} {n}",
                    match (old.contains_key(n), new.contains_key(n)) {
                        (false, _) => "added",
                        (_, false) => "removed",
                        _ => "reworded",
                    }
                )
            })
            .collect::<Vec<_>>();
        // A brick rewords its own rules by what it includes, and by the values it gives.
        let uses = |p: &Project| -> BTreeMap<String, Vec<crate::brick::Args>> {
            let mut out: BTreeMap<String, Vec<_>> = BTreeMap::new();
            p.bricks.get(id).iter().flat_map(|b| &b.uses).for_each(|u| out.entry(u.id.clone()).or_default().push(u.args.clone()));
            out
        };
        let (old, new) = (uses(before), uses(now));
        let ids: BTreeSet<&String> = old.keys().chain(new.keys()).collect();
        changed.extend(ids.into_iter().filter(|u| old.get(*u) != new.get(*u)).map(|u| match (old.contains_key(u), new.contains_key(u)) {
            (false, _) => format!("now includes {u}"),
            (_, false) => format!("no longer includes {u}"),
            _ => format!("includes {u} with other values"),
        }));
        let over = |p: &Project| -> BTreeSet<String> {
            p.bricks.get(id).iter().flat_map(|b| &b.overwrites).map(|o| format!("{} overwrites {}", o.by, o.target)).collect()
        };
        let (old, new) = (over(before), over(now));
        changed.extend(new.difference(&old).map(|o| format!("now {o}")));
        changed.extend(old.difference(&new).map(|o| format!("no longer {o}")));
        let head = |p: &Project| p.bricks.get(id).map(|b| (b.shape.clone(), b.effect, b.provided.clone(), b.called.clone()));
        if before.bricks.contains_key(id) && now.bricks.contains_key(id) && head(before) != head(now) {
            changed.push("its type, its effect or its apps changed".into());
        }
        let stands = |p: &Project| p.bricks.get(id).map(|b| (b.implemented.clone(), b.draft.clone(), b.obsolete.clone(), b.debts.clone()));
        if before.bricks.contains_key(id) && now.bricks.contains_key(id) && stands(before) != stands(now) {
            changed.push("where it is built, what it owes, or whether it is held back or to go changed".into());
        }
        changed.extend(moves(before.bricks.get(id), now.bricks.get(id)));
        if !changed.is_empty() {
            news.rules.insert(id.clone(), changed);
        }
    }
    if only.is_none() {
        for (id, p) in &now.proposals {
            match before.proposals.get(id) {
                None => news.proposals.push(format!("{} [{}, new]", p.title, p.state)),
                Some(o) if o.state != p.state => news.proposals.push(format!("{} [{} -> {}]", p.title, o.state, p.state)),
                _ => {}
            }
        }
    }
    news
}

fn moves(before: Option<&Brick>, now: Option<&Brick>) -> Vec<String> {
    let leads = |b: Option<&Brick>| -> BTreeMap<String, BTreeSet<String>> {
        let mut out: BTreeMap<String, BTreeSet<String>> = BTreeMap::new();
        for m in b.iter().flat_map(|b| &b.leads) {
            out.entry(m.id.clone()).or_default().insert(m.by.clone());
        }
        out
    };
    let (old, new) = (leads(before), leads(now));
    let ids: BTreeSet<&String> = old.keys().chain(new.keys()).collect();
    let mut out: Vec<String> = ids
        .into_iter()
        .filter(|i| old.get(*i) != new.get(*i))
        .map(|i| match (old.contains_key(i), new.contains_key(i)) {
            (false, _) => format!("now leads to {i}"),
            (_, false) => format!("no longer leads to {i}"),
            _ => format!("leads to {i} by doing something else"),
        })
        .collect();
    let reached = |b: Option<&Brick>| b.and_then(|b| b.reached.clone());
    match (reached(before), reached(now)) {
        (old, Some(new)) if old.as_ref() != Some(&new) => out.push(format!("now reached: {new}")),
        (Some(old), None) => out.push(format!("no longer reached: {old}")),
        _ => {}
    }
    out
}

pub fn brief(n: &News, since: &str) -> String {
    if *n == News::default() {
        return format!("Nothing changed in the specs since {since}.\n");
    }
    let mut out =
        format!("The specs changed since {since}. These are only the names: open what concerns your work, and carry on if nothing does.\n");
    if !n.decisions.is_empty() {
        out += "\nDecisions (`scrumia-spec decision <name>` for the reasons)\n";
        out.extend(n.decisions.iter().map(|(id, b)| format!("- {id}: {b}\n")));
    }
    if !n.rules.is_empty() {
        out += "\nRules (`scrumia-spec show <brick>` for the text)\n";
        out.extend(n.rules.iter().map(|(b, f)| format!("- {b}: {}\n", f.join(", "))));
    }
    if !n.journeys.is_empty() {
        out += "\nJourneys (`scrumia-spec journeys <name>` for the steps)\n";
        out.extend(n.journeys.iter().map(|(id, t)| format!("- {id}: {t}\n")));
    }
    if !n.proposals.is_empty() {
        out += "\nIdeas, not to be built\n";
        out.extend(n.proposals.iter().map(|p| format!("- {p}\n")));
    }
    out
}
