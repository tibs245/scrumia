//! How far a feature is, worked out from its specs: nobody types it, and it always says what
//! is missing for the next step. It is the state of the feature, never that of a ticket.

use crate::brick::{Brick, Fact, View};
use crate::check::{can_be_proved, Finding};
use crate::decision::{Domain, State};
use crate::project::Project;
use crate::weight::names_a_test;
use crate::word::words;
use crate::{navigation, shape};
use serde::Serialize;
use std::collections::{BTreeMap, BTreeSet};

words!(Stage { Draft = "draft", Complete = "complete", Ready = "ready", Implemented = "implemented", Obsolete = "obsolete" });

/// One thing missing, and what it is about: rules, bricks or decisions, by name.
#[derive(Clone, Debug, PartialEq, Serialize)]
pub struct Point {
    /// The step it holds back.
    pub before: Stage,
    pub what: &'static str,
    /// How many of them: the parts of a feature bring theirs.
    pub n: usize,
    pub about: Vec<String>,
}

/// One question a step asks, whatever the answer: what is there counts as much as what is missing.
#[derive(Clone, Debug, PartialEq, Serialize)]
pub struct Checked {
    pub before: Stage,
    pub says: &'static str,
    /// What is missing, as its point says it; none when the answer is yes.
    pub lack: Option<&'static str>,
}

#[derive(Clone, Debug, Default, PartialEq, Serialize)]
pub struct Standing {
    pub stage: Stage,
    /// Where it is built: its own word, or that of its parts.
    pub apps: Vec<String>,
    /// All that is asked of it, step by step.
    pub checks: Vec<Checked>,
    /// What holds it back, until it is built.
    pub lacks: Vec<Point>,
    /// What is still owed once it is built.
    pub debt: Vec<Point>,
    /// How many points it owes.
    pub owed: usize,
    /// Of the features it is made of, those that are built and all of them. The ones to go do not count.
    pub parts: Option<(usize, usize)>,
}

/// Every feature, each after those it is made of.
pub fn all(p: &Project, findings: &[Finding]) -> BTreeMap<String, Standing> {
    let wrong = |errors: bool| findings.iter().filter(|f| f.error || !errors).map(|f| f.about.as_str()).collect::<BTreeSet<_>>();
    let known = Known {
        p,
        broken: wrong(true),
        doubtful: wrong(false),
        // Asked only of a project that says how one goes from a screen to another.
        lost: if navigation::is_used(p) {
            let unreached = |s: &navigation::Screen| s.from.iter().all(|f| *f == s.id) && p.bricks[s.id].reached.is_none();
            navigation::screens(p).into_iter().filter(unreached).map(|s| s.id).collect()
        } else {
            BTreeSet::new()
        },
        travelled: navigation::is_used(p),
    };
    let mut out = BTreeMap::new();
    for b in navigation::features(p).filter(|b| b.module().is_none()) {
        known.stand(b, &mut out);
    }
    out
}

struct Known<'a> {
    p: &'a Project,
    broken: BTreeSet<&'a str>,
    doubtful: BTreeSet<&'a str>,
    lost: BTreeSet<&'a str>,
    /// Whether the project says how one goes from a screen to another.
    travelled: bool,
}

impl Known<'_> {
    fn stand(&self, b: &Brick, out: &mut BTreeMap<String, Standing>) {
        if out.contains_key(&b.id) {
            return;
        }
        // One that is its own part is an error said elsewhere: it must not turn round here.
        out.insert(b.id.clone(), Standing::default());
        let parts: Vec<&Brick> = b.parts.iter().filter_map(|x| self.p.bricks.get(x)).collect();
        for x in &parts {
            self.stand(x, out);
        }
        let live: Vec<(&str, &Standing)> =
            parts.iter().map(|x| (x.id.as_str(), &out[&x.id])).filter(|(_, s)| s.stage != Stage::Obsolete).collect();
        let now = self.of(b, &live);
        out.insert(b.id.clone(), now);
    }

    fn of(&self, b: &Brick, parts: &[(&str, &Standing)]) -> Standing {
        let gathers = !b.parts.is_empty() && !b.facts.iter().any(|f| f.view == View::Criteria);
        let (mut checks, mut lacks) = self.asked(b, gathers);
        if !parts.is_empty() {
            for (before, says, what) in [
                (Stage::Complete, "None of the features it is made of is a draft", "Some of the features it is made of are still drafts"),
                (Stage::Ready, "Its parts are ready to be built", "Some of its parts are not ready to be built"),
            ] {
                let late: Vec<String> = parts.iter().filter(|(_, s)| s.stage < before).map(|(id, _)| id.to_string()).collect();
                checks.push(Checked { before, says, lack: (!late.is_empty()).then_some(what) });
                // A draft is said once, at the first step it holds back.
                let already: Vec<String> = lacks.iter().filter(|x| x.what.starts_with("Some of")).flat_map(|x| x.about.clone()).collect();
                lacks.extend(point(before, what, late.into_iter().filter(|id| !already.contains(id))));
            }
        }
        let built = parts.iter().filter(|(_, s)| s.stage == Stage::Implemented).count();
        let whole = built == parts.len();
        let there = whole && if gathers { built > 0 } else { !b.implemented.is_empty() };
        let stage = if b.obsolete.is_some() {
            Stage::Obsolete
        } else if there {
            Stage::Implemented
        } else {
            match lacks.iter().map(|x| x.before).min() {
                Some(Stage::Complete) => Stage::Draft,
                Some(_) => Stage::Complete,
                None => Stage::Ready,
            }
        };
        let (says, what) = if gathers {
            ("Each of its parts is implemented", "Some of its parts are not implemented")
        } else {
            ("It says where it is built", "Nothing says where it is built")
        };
        checks.push(Checked { before: Stage::Implemented, says, lack: (!there).then_some(what) });
        let mut apps = b.implemented.clone();
        for a in parts.iter().flat_map(|(_, s)| &s.apps) {
            if !apps.contains(a) {
                apps.push(a.clone());
            }
        }
        // What a built feature still misses is what it owes. One that is to go owes nothing more.
        let mut debt = vec![];
        match stage {
            Stage::Implemented => {
                debt = std::mem::take(&mut lacks);
                debt.extend(self.owes(b));
                let owing = parts.iter().filter(|(_, s)| s.owed > 0);
                debt.extend(
                    point(Stage::Implemented, "Owed by the features it is made of", owing.clone().map(|(id, _)| id.to_string()))
                        .map(|x| Point { n: owing.map(|(_, s)| s.owed).sum(), ..x }),
                );
            }
            Stage::Obsolete => lacks.clear(),
            _ => {}
        }
        Standing {
            stage,
            apps,
            checks,
            lacks,
            owed: debt.iter().map(|x| x.n).sum(),
            debt,
            parts: (!parts.is_empty()).then_some((built, parts.len())),
        }
    }

    /// What makes it whole for the product, then ready to be built: each question it is asked,
    /// and what is missing where the answer is no. What it has nothing to do with is not asked.
    fn asked(&self, b: &Brick, gathers: bool) -> (Vec<Checked>, Vec<Point>) {
        let p = self.p;
        let of = |v: View| b.facts.iter().filter(move |f| f.view == v);
        let has = |v: View| of(v).next().is_some();
        let me = |missing: bool| if missing { vec![b.id.clone()] } else { vec![] };
        let included: Vec<String> = p.assemble(&b.id).into_iter().map(|i| i.id).filter(|id| *id != b.id).collect();
        let open = |product: bool| {
            let is = move |d: Domain| matches!(d, Domain::Product | Domain::Ux | Domain::Legal | Domain::Process) == product;
            let waits = p.decisions.values().filter(|d| d.archived.is_none() && d.state == State::Open);
            waits.filter(move |d| is(d.domain) && d.bricks().contains(b.id.as_str())).map(|d| d.id.clone())
        };
        let technical =
            |x: &Brick| x.kind() != "feature" || x.facts.iter().any(|f| matches!(f.view, View::Contract | View::Data | View::Technical));
        let instructed = technical(b) || included.iter().any(|id| p.bricks.get(id).is_some_and(technical));
        let unsaid = of(View::Criteria).filter(|f| !f.text.contains("Test:")).map(|f| rule(b, f));
        let (complete, ready) = (Stage::Complete, Stage::Ready);
        let relied = || included.iter().cloned();
        let mut out: Vec<(Stage, &'static str, &'static str, Vec<String>)> = vec![];
        let mut ask = |before, says, what, about: Vec<String>| out.push((before, says, what, about));
        if b.draft.is_some() {
            ask(complete, "Nobody holds it back as a draft", "Somebody holds it back as a draft", b.draft.iter().cloned().collect());
        }
        ask(complete, "It says why it exists", "It does not say why it exists", me(!has(View::Why)));
        if !gathers {
            // One it includes may cover it.
            let near = included.iter().filter_map(|id| p.bricks.get(id)).flat_map(|x| &x.facts).chain(&b.facts);
            let limits = near.filter(|f| f.view == View::Criteria).any(|f| f.case.as_deref() == Some("limit"));
            ask(complete, "Criteria say when it is done", "No criterion says when it is done", me(!has(View::Criteria)));
            if has(View::Criteria) {
                let (says, what) = ("A criterion covers what goes wrong, or a limit", "No criterion covers what goes wrong, or a limit");
                ask(complete, says, what, me(!limits));
            }
        }
        if has(View::Screen) {
            ask(complete, "Its screen is drawn", "Its screen is not drawn", me(b.sketch.is_none()));
        }
        if self.travelled && (has(View::Screen) || self.lost.contains(b.id.as_str())) {
            let lost = me(self.lost.contains(b.id.as_str()));
            ask(complete, "One knows how to get to its screen", "Nothing says how one gets to its screen", lost);
        }
        ask(complete, "No question about the product is open", "A question about the product is still open", open(true).collect());
        ask(complete, "Nothing in it is broken", "Something in it is broken: the check says what", me(self.broken.contains(b.id.as_str())));
        if !gathers {
            let what = "No constraint, contract, data or technical note says how to build it";
            ask(ready, "Something says how to build it", what, me(!instructed));
            ask(ready, "Each criterion says how it is checked", "Criteria that do not say how they are checked", unsaid.collect());
        }
        ask(ready, "No technical question is open", "A technical question is still open", open(false).collect());
        if !included.is_empty() {
            let wrong = relied().filter(|id| self.doubtful.contains(id.as_str())).collect();
            ask(ready, "What it relies on is sound", "What it relies on has something to correct", wrong);
            let going = relied().filter(|id| p.bricks[id].obsolete.is_some()).collect();
            ask(ready, "What it relies on is here to stay", "It relies on something that is to go", going);
        }
        let checks =
            out.iter().map(|(before, says, what, about)| Checked { before: *before, says, lack: (!about.is_empty()).then_some(*what) });
        let checks = checks.collect();
        (checks, out.into_iter().filter_map(|(before, _, what, about)| point(before, what, about)).collect())
    }

    /// What is owed by one that is built, beside what its specs lack.
    fn owes(&self, b: &Brick) -> Vec<Point> {
        let checked = |f: &&Fact| f.view == View::Criteria && f.text.contains("Test:") && !names_a_test(f);
        let together = self.p.assemble(&b.id);
        let all = together.iter().filter_map(|i| self.p.bricks.get(&i.id));
        let proved: BTreeSet<String> = all.flat_map(|x| x.facts.iter().flat_map(|f| x.proved_by(f))).collect();
        // A field and a scope are read, not proved.
        let asked = |f: &&Fact| can_be_proved(f) && f.view != View::Scope && !shape::TYPED.contains(&f.view);
        let built = Stage::Implemented;
        [
            point(built, "Known, and written down", b.debts.iter().cloned()),
            point(
                built,
                "Rules that no criterion proves",
                b.facts.iter().filter(asked).map(|f| rule(b, f)).filter(|at| !proved.contains(at)),
            ),
            point(built, "Criteria checked by hand, without an automated test", b.facts.iter().filter(checked).map(|f| rule(b, f))),
        ]
        .into_iter()
        .flatten()
        .collect()
    }
}

fn rule(b: &Brick, f: &Fact) -> String {
    format!("{}.{}", b.id, f.name)
}

fn point(before: Stage, what: &'static str, about: impl IntoIterator<Item = String>) -> Option<Point> {
    let about: Vec<String> = about.into_iter().collect();
    (!about.is_empty()).then_some(Point { before, what, n: about.len(), about })
}
