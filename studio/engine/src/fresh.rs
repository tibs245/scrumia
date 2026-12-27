//! What is not everyone's yet: written here and not recorded, or recorded on this branch only.

use crate::branch::{self, View};
use crate::git::git;
use crate::project::Project;
use crate::word::words;
use crate::workspace::Repo;
use serde::Serialize;
use std::collections::BTreeMap;
use std::path::Path;

const BRICKS: &str = "specs/bricks";

words!(Where { Unsaved = "unsaved", Branch = "branch" });

#[derive(Clone, Debug, Default, PartialEq, Serialize)]
pub struct Fresh {
    pub bricks: BTreeMap<String, Mark>,
    pub journeys: BTreeMap<String, Where>,
    pub decisions: BTreeMap<String, Where>,
    pub proposals: BTreeMap<String, Where>,
    /// When each brick was last recorded with a change, in seconds.
    pub changed: BTreeMap<String, u64>,
}

#[derive(Clone, Debug, PartialEq, Serialize)]
pub struct Mark {
    /// Where the last change to it stands.
    pub at: Where,
    /// The whole brick is new, rather than some of its lines.
    pub new: bool,
    pub facts: BTreeMap<String, Where>,
}

/// Outside git, or before anything is recorded, nothing can be told apart: no mark at all.
pub fn read(root: &Path, now: &Project) -> Fresh {
    Fresh { changed: changed(root, now).unwrap_or_default(), ..seen(root, now).unwrap_or_default() }
}

/// One reading of the history for them all, the latest first.
fn changed(root: &Path, now: &Project) -> Result<BTreeMap<String, u64>, String> {
    let said = git(root, &["-c", "core.quotePath=false", "log", "--format=%x00%ct", "--name-only", "--relative", "--", BRICKS])?;
    let mut out = BTreeMap::new();
    for one in said.split('\0') {
        let mut lines = one.lines();
        let Some(when) = lines.next().and_then(|n| n.parse().ok()) else { continue };
        for id in lines.filter_map(|at| at.strip_prefix(BRICKS)?.strip_prefix('/')?.strip_suffix(".md")) {
            if now.bricks.contains_key(id) {
                out.entry(id.to_string()).or_insert(when);
            }
        }
    }
    Ok(out)
}

fn seen(root: &Path, now: &Project) -> Result<Fresh, String> {
    let repo = Repo::open(root)?;
    let recorded = Project::recorded(root, "HEAD")?;
    let mut fresh = Fresh::default();
    let shared = repo.main.as_deref().and_then(|m| repo.tip(m)).and_then(|tip| repo.base("HEAD", tip));
    if let Some(base) = shared {
        add(&mut fresh, Where::Branch, &Project::recorded(root, &base)?, &recorded);
        // A mark worn by nearly everything tells nothing apart.
        if fresh.bricks.values().filter(|m| m.new).count() * 2 > recorded.bricks.len() {
            fresh = Fresh::default();
        }
    }
    add(&mut fresh, Where::Unsaved, &recorded, now);
    // What was new on the branch and is gone from the files is on no screen.
    fresh.bricks.retain(|id, _| now.bricks.contains_key(id));
    fresh.journeys.retain(|id, _| now.journeys.contains_key(id));
    fresh.decisions.retain(|id, _| now.decisions.contains_key(id));
    fresh.proposals.retain(|id, _| now.proposals.contains_key(id));
    Ok(fresh)
}

/// The later moment is added last: it says where a thing changed twice stands now.
pub fn add(fresh: &mut Fresh, at: Where, before: &Project, now: &Project) {
    let View { bricks, decisions, proposals, .. } = branch::changed(before, now);
    for b in bricks {
        let mark = fresh.bricks.entry(b.id.clone()).or_insert(Mark { at, new: false, facts: BTreeMap::new() });
        mark.at = at;
        mark.new |= !before.bricks.contains_key(&b.id);
        for f in b.facts {
            mark.facts.insert(f.name, at);
        }
    }
    fresh.decisions.extend(decisions.into_iter().map(|d| (d.id, at)));
    fresh.proposals.extend(proposals.into_iter().map(|p| (p.id, at)));
    let moved = now.journeys.iter().filter(|(id, j)| before.journeys.get(*id) != Some(*j));
    fresh.journeys.extend(moved.map(|(id, _)| (id.clone(), at)));
}
