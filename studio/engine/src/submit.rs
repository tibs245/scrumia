//! Taking in a new question or idea. What looks like it is shown first, briefly: the same
//! choice is not argued twice, and a known one is not mistaken for an oversight.

use crate::project::Project;
use crate::search::tokens;
use crate::{decision, proposal};
use serde::Serialize;
use std::collections::{BTreeMap, BTreeSet};

#[derive(Clone, Debug, PartialEq, Serialize)]
pub struct Near {
    pub id: String,
    pub kind: &'static str,
    pub brief: String,
}

#[derive(Debug, PartialEq)]
pub enum Refused {
    /// Something wrong in what was submitted.
    Invalid(Vec<String>),
    /// What resembles it and was not looked at.
    Look(Vec<Near>),
}

/// Share of the rarer words two texts have in common, from which they deserve to be read together.
const ALIKE: f64 = 0.34;

/// `merging`, `merged` and `merge` are one word here.
fn root(word: &str) -> String {
    let cut = ["ing", "ed", "e"].into_iter().find_map(|end| word.strip_suffix(end).filter(|r| r.len() > 3));
    cut.unwrap_or(word).into()
}

/// What to read before proposing something: those that resemble, then the nearest for a
/// plain search, which is wider because it blocks nothing.
pub fn search(p: &Project, text: &str) -> Vec<Near> {
    let mut near = close_to(p, text);
    for hit in crate::search::find(p, text, usize::MAX).into_iter().filter(|h| ["decision", "proposal"].contains(&h.source)) {
        let id = hit.at.rsplit('/').next().and_then(|f| f.strip_suffix(".md")).unwrap_or_default();
        if near.len() < 5 && !near.iter().any(|n| n.id == id) {
            near.push(match (hit.source, p.decisions.get(id), p.proposals.get(id)) {
                ("decision", Some(d), _) => of_decision(d),
                (_, _, Some(x)) => of_proposal(x),
                _ => continue,
            });
        }
    }
    near
}

fn of_decision(d: &decision::Decision) -> Near {
    Near { id: d.id.clone(), kind: "decision", brief: d.brief() }
}
fn of_proposal(x: &proposal::Proposal) -> Near {
    Near { id: x.id.clone(), kind: "proposal", brief: format!("{}: {} [{}]", x.title, x.reason, x.state) }
}

/// Decisions and proposals that resemble a text, closest first.
pub fn close_to(p: &Project, text: &str) -> Vec<Near> {
    let mut docs: Vec<(Near, BTreeSet<String>)> = vec![];
    let bag = |t: &str| tokens(t).iter().map(|w| root(w)).collect::<BTreeSet<_>>();
    for d in p.decisions.values() {
        let all = format!("{} {} {}", d.id, d.title, d.options.iter().map(|o| o.text.as_str()).collect::<Vec<_>>().join(" "));
        docs.push((of_decision(d), bag(&all)));
    }
    for x in p.proposals.values() {
        docs.push((of_proposal(x), bag(&format!("{} {} {}", x.id, x.title, x.reason))));
    }
    // Rarity is learnt from everything written, so the words of the trade weigh little.
    let texts = p.bricks.values().flat_map(|b| b.facts.iter().map(|f| bag(&f.text))).chain(docs.iter().map(|(_, b)| b.clone()));
    let (mut seen, mut count) = (BTreeMap::<String, f64>::new(), 0.0);
    for t in texts {
        count += 1.0;
        t.into_iter().for_each(|w| *seen.entry(w).or_default() += 1.0);
    }
    let weight = |words: &mut dyn Iterator<Item = &String>| {
        words.map(|w| (1.0 + count / (1.0 + seen.get(w).copied().unwrap_or(0.0))).ln()).sum::<f64>()
    };
    let wanted = bag(text);
    let mine = weight(&mut wanted.iter());
    let mut near: Vec<(f64, Near)> = docs
        .into_iter()
        .map(|(n, b)| (weight(&mut wanted.intersection(&b)) / mine.min(weight(&mut b.iter())).max(1.0), n))
        .filter(|(s, _)| *s >= ALIKE)
        .collect();
    near.sort_by(|a, b| b.0.total_cmp(&a.0));
    near.into_iter().take(5).map(|(_, n)| n).collect()
}

/// The file a new decision or proposal is written to and its text, once what resembles it has been looked at.
pub fn taken_in(mut p: Project, kind: &str, id: &str, text: &str, looked_at: &[&str]) -> Result<(String, String), Refused> {
    let invalid = |m: String| Refused::Invalid(vec![m]);
    let known = p.decisions.contains_key(id) && kind == "decision" || p.proposals.contains_key(id) && kind == "proposal";
    let (file, about, rendered, mut problems);
    match kind {
        "decision" => {
            let (d, wrong) = decision::parse(id, text);
            problems = wrong;
            problems.extend(decision::findings(&p, &d).into_iter().map(|(_, m)| m));
            file = decision::path(id);
            about = format!("{} {}", d.title, d.options.iter().map(|o| o.text.as_str()).collect::<Vec<_>>().join(" "));
            rendered = decision::render(&d);
        }
        "proposal" => {
            let (mut x, wrong) = proposal::parse(id, text);
            problems = wrong;
            // Written just now: against the wording of now, unless it says which.
            if problems.is_empty() {
                match proposal::stamp_new(&p, &x) {
                    Ok(stamped) => x = stamped,
                    Err(e) => problems.push(e),
                }
            }
            if problems.is_empty() {
                p.proposals.insert(id.into(), x.clone());
                problems.extend(proposal::apply(&p, &x).err());
                p.proposals.remove(id);
            }
            file = proposal::path(id);
            about = format!("{} {}", x.title, x.reason);
            rendered = proposal::render(&x);
        }
        other => return Err(invalid(format!("`{other}`: a decision or a proposal is expected"))),
    }
    if known {
        problems.push(format!("{file} already exists: open it, or choose another name"));
    }
    if !problems.is_empty() {
        return Err(Refused::Invalid(problems));
    }
    let near: Vec<Near> = close_to(&p, &about).into_iter().filter(|n| !looked_at.contains(&n.id.as_str())).collect();
    if !near.is_empty() {
        return Err(Refused::Look(near));
    }
    Ok((file, rendered))
}
