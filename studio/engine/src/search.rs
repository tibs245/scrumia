//! Finds the few sentences that answer a question, in both formats at once.

use crate::project::Project;
use serde::Serialize;
use std::collections::BTreeMap;

#[derive(Clone, Debug, Serialize)]
pub struct Hit {
    /// `brick.fact`, the file of a proposal, a decision or a journey, or a file and its heading in the per-feature format.
    pub at: String,
    pub title: String,
    pub text: String,
    pub source: &'static str,
}

pub(crate) fn tokens(text: &str) -> Vec<String> {
    text.to_lowercase()
        .split(|c: char| !c.is_alphanumeric())
        .filter(|w| w.len() > 1)
        .map(|w| w.strip_suffix('s').filter(|r| r.len() > 2).unwrap_or(w).to_string())
        .collect()
}

pub fn find(project: &Project, query: &str, limit: usize) -> Vec<Hit> {
    let mut docs: Vec<Hit> = vec![];
    for b in project.bricks.values() {
        docs.extend(b.facts.iter().map(|f| Hit {
            at: format!("{}.{}", b.id, f.name),
            title: b.title.clone(),
            text: f.text.clone(),
            source: "brick",
        }));
    }
    for p in project.proposals.values() {
        let what: Vec<String> = p.changes.iter().filter_map(|c| crate::proposal::written(project, c).after).collect();
        docs.push(Hit {
            at: crate::proposal::path(&p.id),
            title: format!("{} [{}]", p.title, p.state),
            text: format!("{} {}", p.reason, what.join(" ")),
            source: "proposal",
        });
    }
    for d in project.decisions.values() {
        docs.push(Hit {
            at: crate::decision::path(&d.id),
            title: format!("{} [{}]", d.title, d.state),
            text: format!("{} {} {}", d.chosen().map(|c| c.text.as_str()).unwrap_or(""), d.why.join(" "), d.context.join(" ")),
            source: "decision",
        });
    }
    for j in project.journeys.values() {
        let steps: Vec<&str> = j.all_steps().map(|s| s.text.as_str()).chain(j.detours.iter().map(|d| d.when.as_str())).collect();
        docs.push(Hit {
            at: crate::journey::path(&j.id),
            title: j.title.clone(),
            text: format!("{}: {} {}", j.who, j.goal, steps.join(" ")),
            source: "journey",
        });
    }
    for l in &project.legacy {
        docs.extend(l.sections.iter().map(|s| Hit {
            at: format!("{} § {}", s.file, s.heading),
            title: l.title.clone(),
            text: s.text.split_whitespace().collect::<Vec<_>>().join(" "),
            source: "legacy",
        }));
    }
    rank(docs, query, limit)
}

/// BM25, the title and the identifier counting double: they are what a reader names.
pub(crate) fn rank(docs: Vec<Hit>, query: &str, limit: usize) -> Vec<Hit> {
    let bags: Vec<BTreeMap<String, f64>> = docs
        .iter()
        .map(|d| {
            let mut bag = BTreeMap::new();
            for (text, weight) in [(&d.at, 2.0), (&d.title, 2.0), (&d.text, 1.0)] {
                for t in tokens(text) {
                    *bag.entry(t).or_insert(0.0) += weight;
                }
            }
            bag
        })
        .collect();
    let sizes: Vec<f64> = bags.iter().map(|b| b.values().sum()).collect();
    let count = docs.len() as f64;
    let mean = (sizes.iter().sum::<f64>() / count.max(1.0)).max(1.0);
    let mut words = tokens(query);
    words.sort();
    words.dedup();
    let rarity = |w: &String| {
        let with = bags.iter().filter(|b| b.contains_key(w)).count() as f64;
        (1.0 + (count - with + 0.5) / (with + 0.5)).ln()
    };
    let words: Vec<(f64, String)> = words.into_iter().map(|w| (rarity(&w), w)).collect();
    let mut scored: Vec<(f64, usize)> = vec![];
    for (i, bag) in bags.iter().enumerate() {
        let score: f64 =
            words.iter().filter_map(|(rarity, w)| bag.get(w).map(|n| rarity * n * 2.2 / (n + 1.2 * (0.25 + 0.75 * sizes[i] / mean)))).sum();
        if score > 0.0 {
            scored.push((score, i));
        }
    }
    scored.sort_by(|a, b| b.0.total_cmp(&a.0).then(a.1.cmp(&b.1)));
    scored.into_iter().take(limit).map(|(_, i)| docs[i].clone()).collect()
}
