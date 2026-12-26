//! How one goes from a screen to another: read from the moves the features write, never
//! drawn by hand.

use crate::brick::{Brick, Move, View, ANYWHERE, START};
use crate::journey::{Journey, Step, Way};
use crate::project::Project;
use serde::Serialize;
use std::collections::{BTreeMap, BTreeSet, VecDeque};

#[derive(Clone, Debug, PartialEq, Serialize)]
pub struct Screen<'a> {
    pub id: &'a str,
    /// The fewest moves from where people arrive; none when nothing leads here from there.
    pub depth: Option<usize>,
    pub to: Vec<&'a Move>,
    /// Only those that write it: a screen reached from anywhere has every other one besides.
    pub from: Vec<&'a str>,
    pub journeys: Vec<&'a str>,
}

#[derive(Clone, Debug, PartialEq, Serialize)]
pub struct StepView<'a> {
    #[serde(flatten)]
    pub step: &'a Step,
    /// Whether a written move goes here from the step before; the first step needs none.
    pub offered: bool,
    pub by: Option<String>,
}

#[derive(Clone, Debug, PartialEq, Serialize)]
pub struct DetourView<'a> {
    pub name: &'a str,
    pub way: Way,
    pub when: &'a str,
    pub after: usize,
    pub steps: Vec<StepView<'a>>,
    pub back: Option<Back>,
}

/// Where a detour comes back to the main way, and whether a screen offers it.
#[derive(Clone, Debug, PartialEq, Serialize)]
pub struct Back {
    pub to: usize,
    pub offered: bool,
    pub by: Option<String>,
}

#[derive(Clone, Debug, PartialEq, Serialize)]
pub struct JourneyView<'a> {
    pub id: &'a str,
    pub title: &'a str,
    pub who: &'a str,
    pub goal: &'a str,
    pub steps: Vec<StepView<'a>>,
    pub detours: Vec<DetourView<'a>>,
}

/// Whether the project describes its navigation at all.
pub fn is_used(p: &Project) -> bool {
    !p.journeys.is_empty() || features(p).any(|b| !b.leads.is_empty() || b.reached.is_some())
}

pub fn features(p: &Project) -> impl Iterator<Item = &Brick> {
    p.bricks.values().filter(|b| b.kind() == "feature")
}

fn moves<'a>(p: &'a Project, b: &'a Brick) -> impl Iterator<Item = &'a Move> {
    b.leads.iter().filter(|m| p.bricks.contains_key(&m.id))
}

pub fn screens(p: &Project) -> Vec<Screen<'_>> {
    let mut from: BTreeMap<&str, BTreeSet<&str>> = BTreeMap::new();
    for b in features(p) {
        moves(p, b).for_each(|m| {
            from.entry(&m.id).or_default().insert(&b.id);
        });
    }
    let shown =
        |b: &Brick| b.sketch.is_some() || b.reached.is_some() || !b.leads.is_empty() || b.facts.iter().any(|f| f.view == View::Screen);
    let depths = depths(p);
    features(p)
        .filter(|b| shown(b) || from.contains_key(b.id.as_str()))
        .map(|b| Screen {
            id: &b.id,
            depth: depths.get(b.id.as_str()).copied(),
            to: moves(p, b).collect(),
            from: from.get(b.id.as_str()).into_iter().flatten().copied().collect(),
            journeys: crossing(p, &b.id).map(|j| j.id.as_str()).collect(),
        })
        .collect()
}

fn depths(p: &Project) -> BTreeMap<&str, usize> {
    let reached = |how: &'static str| features(p).filter(move |b| b.reached.as_deref() == Some(how)).map(|b| b.id.as_str());
    let mut seen: BTreeMap<&str, usize> = reached(START).map(|id| (id, 0)).collect();
    let mut queue: VecDeque<&str> = seen.keys().copied().collect();
    while let Some(at) = queue.pop_front() {
        let next = seen[at] + 1;
        for to in moves(p, &p.bricks[at]).map(|m| m.id.as_str()).chain(reached(ANYWHERE)) {
            if !seen.contains_key(to) {
                seen.insert(to, next);
                queue.push_back(to);
            }
        }
    }
    seen
}

pub fn crossing<'a>(p: &'a Project, brick: &'a str) -> impl Iterator<Item = &'a Journey> {
    p.journeys.values().filter(move |j| j.crosses(brick))
}

/// Whether one can go from a screen to the next, and by doing what when it is written.
fn way(p: &Project, from: &str, to: &str) -> (bool, Option<String>) {
    let by: Vec<&str> = p.bricks.get(from).iter().flat_map(|b| &b.leads).filter(|m| m.id == to).map(|m| m.by.as_str()).collect();
    let anywhere = p.bricks.get(to).is_some_and(|b| b.reached.as_deref() == Some(ANYWHERE));
    (from == to || anywhere || !by.is_empty(), (!by.is_empty()).then(|| by.join(", or ")))
}

pub fn walk<'a>(p: &Project, j: &'a Journey) -> JourneyView<'a> {
    let detours = j.detours.iter().map(|d| {
        let last = d.steps.last().unwrap_or(&j.steps[d.after]);
        let back = d.rejoins.map(|to| {
            let (offered, by) = way(p, &last.at, &j.steps[to].at);
            Back { to, offered, by }
        });
        DetourView { name: &d.name, way: d.way, when: &d.when, after: d.after, steps: follow(p, Some(&j.steps[d.after]), &d.steps), back }
    });
    JourneyView { id: &j.id, title: &j.title, who: &j.who, goal: &j.goal, steps: follow(p, None, &j.steps), detours: detours.collect() }
}

/// Each step, and how one gets there from the one before.
fn follow<'a>(p: &Project, from: Option<&Step>, steps: &'a [Step]) -> Vec<StepView<'a>> {
    let before = std::iter::once(from).chain(steps.iter().map(Some));
    let one = |(before, step): (Option<&Step>, &'a Step)| {
        let (offered, by) = before.map_or((true, None), |b| way(p, &b.at, &step.at));
        StepView { step, offered, by }
    };
    before.zip(steps).map(one).collect()
}

pub fn journeys(p: &Project) -> Vec<JourneyView<'_>> {
    p.journeys.values().map(|j| walk(p, j)).collect()
}

/// Each screen once, under one that leads to it in the fewest moves; what cannot be reached
/// comes last.
pub fn sitemap(p: &Project) -> String {
    let screens = screens(p);
    let title = |s: &Screen| p.bricks[s.id].title.clone();
    let mut out = String::new();
    for s in screens.iter().filter(|s| s.depth == Some(0)) {
        out += &format!("{}  {}\n", s.id, title(s));
        branch(p, &screens, s, &mut out);
    }
    let lost: Vec<_> = screens.iter().filter(|s| s.depth.is_none()).collect();
    if !lost.is_empty() {
        out += &format!("{}Not reachable from where people arrive\n", if out.is_empty() { "" } else { "\n" });
        out.extend(lost.iter().map(|s| format!("  {}  {}\n", s.id, title(s))));
    }
    out
}

fn branch(p: &Project, screens: &[Screen], at: &Screen, out: &mut String) {
    let depth = at.depth.unwrap_or(0) + 1;
    for s in screens.iter().filter(|s| s.depth == Some(depth) && parent(p, screens, s) == Some(at.id)) {
        let by = if p.bricks[s.id].reached.is_some() { Some("from every screen".into()) } else { way(p, at.id, s.id).1 };
        let by = by.map(|b| format!(" ({b})")).unwrap_or_default();
        *out += &format!("{}{}  {}{by}\n", "  ".repeat(depth), s.id, p.bricks[s.id].title);
        branch(p, screens, s, out);
    }
}

/// What a menu offers everywhere hangs from where people arrive.
fn parent<'a>(p: &Project, screens: &[Screen<'a>], s: &Screen) -> Option<&'a str> {
    let anywhere = p.bricks[s.id].reached.is_some();
    screens.iter().find(|x| x.depth.map(|d| d + 1) == s.depth && (anywhere || s.from.contains(&x.id))).map(|x| x.id)
}
