//! What a brick weighs once everything it includes is brought in, and what can be said of
//! it by counting alone. Nothing here is a judgment: same files, same numbers.

use crate::brick::{Args, Fact, View};
use crate::project::{fill, Project};
use serde::Serialize;

#[derive(Clone, Debug, PartialEq, Serialize)]
pub struct Weight {
    pub total: usize,
    /// The brick itself first, then what it includes, in reading order.
    pub parts: Vec<Part>,
    pub criteria: usize,
    /// Criteria that name an automated test. The name is not looked up in the code.
    pub tested: usize,
    /// The longest fact, as (identifier, words).
    pub longest: Option<(String, usize)>,
    pub checks: Vec<Check>,
}

#[derive(Clone, Debug, PartialEq, Serialize)]
pub struct Part {
    pub id: String,
    pub args: Args,
    pub words: usize,
}

#[derive(Clone, Debug, PartialEq, Serialize)]
pub struct Check {
    pub met: bool,
    pub what: String,
    /// How many of how many, when it is counted.
    pub of: Option<(usize, usize)>,
}

pub fn names_a_test(f: &Fact) -> bool {
    f.text.split_once("Test:").is_some_and(|(_, t)| {
        let first = t.split_whitespace().next().unwrap_or_default().trim_end_matches(['.', ',', ':', ';']);
        !first.is_empty() && first != "none"
    })
}

pub fn weigh(p: &Project, id: &str) -> Weight {
    let mut parts = vec![];
    let mut facts: Vec<(String, &Fact, usize)> = vec![];
    let together = p.assemble(id);
    let gone = p.overwritten(&together);
    for i in together {
        let b = &p.bricks[&i.id];
        let mut words = 0;
        for f in b.facts.iter().filter(|f| !gone.contains_key(&format!("{}.{}", b.id, f.name))) {
            let n = fill(&f.text, &i.args).split_whitespace().count();
            words += n;
            facts.push((format!("{}.{}", b.id, f.name), f, n));
        }
        parts.push(Part { id: i.id, args: i.args, words });
    }
    let criteria: Vec<_> = facts.iter().filter(|(_, f, _)| f.view == View::Criteria).collect();
    let tested = criteria.iter().filter(|(_, f, _)| names_a_test(f)).count();
    let mut checks = vec![
        // Its own: what a brick it includes protects is not why the feature is there.
        Check {
            met: p.bricks.get(id).is_some_and(|b| b.facts.iter().any(|f| f.view == View::Why)),
            what: "It says why it exists".into(),
            of: None,
        },
        Check { met: !criteria.is_empty(), what: "It has criteria".into(), of: None },
        Check {
            met: !criteria.is_empty() && tested == criteria.len(),
            what: "Every criterion names an automated test".into(),
            of: Some((tested, criteria.len())),
        },
        Check {
            met: criteria.iter().any(|(_, f, _)| f.case.as_deref() == Some("limit")),
            what: "At least one criterion covers a limit case".into(),
            of: None,
        },
    ];
    if p.bricks.get(id).is_some_and(|b| b.facts.iter().any(|f| f.view == View::Screen)) {
        checks.push(Check { met: p.bricks[id].sketch.is_some(), what: "Its screen is drawn".into(), of: None });
    }
    Weight {
        total: parts.iter().map(|x| x.words).sum(),
        criteria: criteria.len(),
        tested,
        longest: facts.iter().max_by_key(|(_, _, n)| *n).map(|(id, _, n)| (id.clone(), *n)),
        parts,
        checks,
    }
}

/// The middle total of the project's features: "big" only means something beside the others.
pub fn middle(p: &Project) -> usize {
    let mut all: Vec<usize> = p.bricks.keys().filter(|id| id.starts_with("feature/")).map(|id| weigh(p, id).total).collect();
    all.sort_unstable();
    all.get(all.len() / 2).copied().unwrap_or(0)
}
