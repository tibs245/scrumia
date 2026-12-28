//! What a project may look at beyond what its specs must say: aspects, spec risk, stability.
//! None of it is a finding, a step or a debt: `check` and `standing` never ask this file.

use crate::assessment::{Confirmed, Status};
use crate::brick::{self, Brick};
use crate::edit::Edits;
use crate::project::Project;
use crate::word::words;
use serde::{Deserialize, Serialize};
use serde_json::{Map, Value};
use std::collections::{BTreeMap, BTreeSet};

#[derive(Clone, Debug, PartialEq, Serialize)]
pub struct Aspect {
    pub name: String,
    pub title: String,
    pub asks: String,
}

/// What a module offers to look at, and what this project chose of it.
#[derive(Clone, Debug, Default, PartialEq, Serialize)]
pub struct Chosen {
    /// The module that brings it: its words are read in the language of the person.
    pub module: String,
    /// False until the project says which aspects it wants: nothing shows before.
    pub ready: bool,
    pub aspects: Vec<Aspect>,
    /// Those it knows and switched off.
    pub off: Vec<String>,
    /// None is every area.
    pub areas: Vec<String>,
}

impl Chosen {
    /// `asked` is what the module offers, `params` what the project says of it; then what could not be understood.
    pub fn read(module: &str, asked: &Map<String, Value>, params: &Value) -> (Self, Vec<String>) {
        let mut out = Self { module: module.into(), ..Self::default() };
        let mut wrong = vec![];
        let said = |v: &Value, key: &str| v[key].as_str().unwrap_or_default().trim().to_string();
        let none = Map::new();
        let wanted = params["aspects"].as_object().unwrap_or(&none);
        out.ready = !wanted.is_empty();
        for (name, what) in asked {
            match wanted.get(name) {
                Some(Value::Bool(true)) => {
                    out.aspects.push(Aspect { name: name.clone(), title: said(what, "title"), asks: said(what, "asks") })
                }
                None | Some(Value::Bool(false) | Value::Null) => out.off.push(name.clone()),
                Some(_) => wrong.push(format!("The aspect `{name}` of `{module}` is switched on or off: write true or false.")),
            }
        }
        for (name, asks) in wanted.iter().filter(|(name, _)| !asked.contains_key(*name)) {
            match asks {
                Value::String(asks) if brick::is_name(name) && !asks.trim().is_empty() => {
                    let title = crate::project::capital(&name.replace('-', " "));
                    out.aspects.push(Aspect { name: name.clone(), title, asks: asks.trim().into() });
                }
                Value::Bool(false) | Value::Null => out.off.push(name.clone()),
                _ => wrong.push(format!("The aspect `{name}` is not one of `{module}`: say in a sentence what it asks.")),
            }
        }
        let areas: Vec<&str> = match &params["areas"] {
            Value::String(all) => all.split(',').collect(),
            Value::Array(all) => all.iter().filter_map(Value::as_str).collect(),
            _ => vec![],
        };
        out.areas = areas.into_iter().map(|a| a.trim().to_string()).filter(|a| !a.is_empty()).collect();
        (out, wrong)
    }
}

/// One aspect of one brick.
#[derive(Clone, Debug, PartialEq, Serialize)]
pub struct Looked {
    pub aspect: String,
    /// None when nobody looked at it.
    pub status: Option<Status>,
    pub reason: String,
    /// Its own rules that answer it.
    pub rules: Vec<String>,
    /// The bricks it includes that answer it. Their risks are theirs.
    pub by: Vec<String>,
    pub impact: Option<u8>,
    pub probability: Option<u8>,
    /// Impact times probability; 0 is unknown, never low.
    pub risk: u8,
}
impl Looked {
    /// Nobody looked, or nobody said how likely it is to go wrong.
    fn is_unknown(&self) -> bool {
        match self.status {
            None => true,
            Some(Status::Irrelevant) => false,
            Some(_) => self.risk == 0 && (self.by.is_empty() || !self.rules.is_empty() || !self.reason.is_empty()),
        }
    }
}

#[derive(Clone, Debug, Default, PartialEq, Serialize)]
pub struct Maturity {
    pub aspects: Vec<Looked>,
    /// The highest spec risk; 0 when none is known.
    pub highest: u8,
    pub risks: usize,
    pub unknown: usize,
    /// Left out on purpose: said beside the debt, never added to it.
    pub accepted: usize,
    /// The highest risk of each brick it includes, when one is known.
    pub included: Vec<(String, u8)>,
    pub impact: Option<u8>,
    pub usage: Option<u8>,
    pub reaches: usize,
    /// Who confirmed, and when.
    pub confirmed: Option<(String, String)>,
    /// The bricks that changed since.
    pub changed: Vec<String>,
    /// What contradicts itself, in a sentence each.
    pub incoherent: Vec<String>,
}

#[derive(Clone, Debug, PartialEq, Serialize)]
pub struct Measured<'a> {
    #[serde(flatten)]
    pub chosen: &'a Chosen,
    pub bricks: BTreeMap<String, Maturity>,
}

pub fn measure<'a>(p: &Project, chosen: &'a Chosen) -> Measured<'a> {
    let within =
        |b: &&Brick| b.kind() == "feature" && (chosen.areas.is_empty() || b.area.as_ref().is_some_and(|a| chosen.areas.contains(a)));
    let of: BTreeSet<String> = if chosen.ready {
        p.bricks.values().filter(within).flat_map(|b| p.assemble(&b.id)).map(|i| i.id).collect()
    } else {
        BTreeSet::new()
    };
    Measured { chosen, bricks: of.into_iter().filter_map(|id| Some((id.clone(), one(p, chosen, p.bricks.get(&id)?)))).collect() }
}

/// The areas it names and that no feature hangs from: a word mistyped there would hide everything.
pub fn lost_areas(p: &Project, chosen: &Chosen) -> Vec<String> {
    let there = |a: &&String| !p.bricks.values().any(|b| b.area.as_ref() == Some(*a));
    chosen
        .areas
        .iter()
        .filter(there)
        .map(|a| format!("`{}` measures the area `{a}`, which no feature hangs from.", chosen.module))
        .collect()
}

/// The rules of a brick that answer this aspect, among those that still hold when all are read together.
fn answering(p: &Project, b: &Brick, together: &[crate::project::Included], aspect: &str) -> Vec<String> {
    let of_group = |f: &brick::Fact| f.group.as_ref().and_then(|g| b.groups.iter().find(|x| x.name == *g));
    let says = |all: &[String]| all.iter().any(|a| a == aspect);
    let answers = |f: &&&brick::Fact| {
        let gathered = !matches!(f.view, brick::View::Why | brick::View::Criteria) && of_group(f).is_some_and(|g| says(&g.answers));
        says(&f.answers) || gathered
    };
    p.in_force(&b.id, together).iter().filter(answers).map(|f| f.name.clone()).collect()
}

fn own(p: &Project, b: &Brick, together: &[crate::project::Included], aspect: &str) -> Looked {
    let line = b.assessment.iter().find(|a| a.aspect == aspect);
    let rules = answering(p, b, together, aspect);
    let status = line.map(|a| a.status).or((!rules.is_empty()).then_some(Status::Treated));
    let impact = line.and_then(|a| a.impact).or(b.impact).filter(|_| status.is_some());
    let probability = line.and_then(|a| a.probability);
    let reason = line.map(|a| a.reason.clone()).unwrap_or_default();
    let risk = impact.zip(probability).map_or(0, |(i, p)| i * p);
    Looked { aspect: aspect.into(), status, reason, rules, by: vec![], impact, probability, risk }
}

fn one(p: &Project, chosen: &Chosen, b: &Brick) -> Maturity {
    let together = p.assemble(&b.id);
    let mut near: Vec<&Brick> = vec![];
    for x in together.iter().skip(1).filter_map(|i| p.bricks.get(&i.id)) {
        if x.id != b.id && !near.iter().any(|n| n.id == x.id) {
            near.push(x);
        }
    }
    let on = || chosen.aspects.iter().map(|a| a.name.as_str());
    let theirs: Vec<(&str, Vec<Looked>)> = near.iter().map(|x| (x.id.as_str(), on().map(|a| own(p, x, &together, a)).collect())).collect();
    let mut incoherent = vec![];
    let aspects: Vec<Looked> = on()
        .enumerate()
        .map(|(n, aspect)| {
            let mut x = own(p, b, &together, aspect);
            if let Some(status) = x.status.filter(|s| *s != Status::Treated && !x.rules.is_empty()) {
                let rules: Vec<_> = x.rules.iter().map(|r| format!("`{r}`")).collect();
                incoherent.push(format!("`{aspect}` is {status}, and yet a rule answers it: {}", rules.join(", ")));
            }
            x.by = theirs.iter().filter(|(_, all)| all[n].status == Some(Status::Treated)).map(|(id, _)| id.to_string()).collect();
            if x.status.is_none() && !x.by.is_empty() {
                x.status = Some(Status::Treated);
            }
            x
        })
        .collect();
    let named = b
        .assessment
        .iter()
        .map(|a| &a.aspect)
        .chain(b.facts.iter().flat_map(|f| &f.answers))
        .chain(b.groups.iter().flat_map(|g| &g.answers));
    let strange: BTreeSet<&String> = named.filter(|a| !on().any(|x| x == *a) && !chosen.off.contains(a)).collect();
    incoherent.extend(strange.into_iter().map(|a| format!("`{a}` is no aspect of this project")));
    let highest = |all: &[Looked]| all.iter().map(|x| x.risk).max().unwrap_or(0);
    let marks = prints(p, b);
    let changed = b.confirmed.as_ref().map_or(vec![], |c| {
        let gone = c.marks.iter().filter(|(id, _)| !marks.iter().any(|(x, _)| x == id));
        marks.iter().filter(|m| !c.marks.contains(m)).chain(gone).map(|(id, _)| id.clone()).collect()
    });
    Maturity {
        highest: highest(&aspects),
        risks: aspects.iter().filter(|x| x.risk > 0).count(),
        unknown: aspects.iter().filter(|x| x.is_unknown()).count(),
        accepted: aspects.iter().filter(|x| x.status == Some(Status::Ignored)).count(),
        included: theirs.iter().map(|(id, all)| (id.to_string(), highest(all))).filter(|(_, n)| *n > 0).collect(),
        impact: b.impact,
        usage: b.usage,
        reaches: p.dependents(&b.id).iter().filter(|(d, _)| d.starts_with("feature/")).count(),
        confirmed: b.confirmed.as_ref().map(|c| (c.who.clone(), c.day.clone())),
        aspects,
        changed,
        incoherent,
    }
}

/// The text of a brick without what was assessed of it: assessing does not ask to read again.
fn print(b: &Brick) -> String {
    let bare = Brick { assessment: vec![], confirmed: None, impact: None, usage: None, ..b.clone() };
    brick::fingerprint(&brick::render(&bare))
}
/// The brick, then each it includes, with its text of today.
pub fn prints(p: &Project, b: &Brick) -> Vec<(String, String)> {
    let mut out: Vec<(String, String)> = vec![];
    for x in p.assemble(&b.id).iter().filter_map(|i| p.bricks.get(&i.id)) {
        if !out.iter().any(|(id, _)| *id == x.id) {
            out.push((x.id.clone(), print(x)));
        }
    }
    out
}

/// Kept in the file of the brick, over what was confirmed before.
pub fn confirmed(p: &Project, id: &str, who: &str, day: &str) -> Result<Edits, String> {
    let b = p.bricks.get(id).ok_or_else(|| format!("{id} does not exist"))?;
    if let Some(m) = b.module() {
        return Err(format!("{id} comes with the module {m}, and is assessed there."));
    }
    if who.is_empty() {
        return Err("Who confirms? A person gives their name.".into());
    }
    if b.assessment.is_empty() && b.facts.iter().all(|f| f.answers.is_empty()) && b.groups.iter().all(|g| g.answers.is_empty()) {
        return Err(format!("Nothing is assessed in {id} yet: there is nothing to confirm."));
    }
    let now = Brick { confirmed: Some(Confirmed { who: who.into(), day: day.into(), marks: prints(p, b) }), ..b.clone() };
    let text = brick::render(&now);
    if brick::parse(id, &text).0 != now {
        return Err(format!("`{who}` cannot be written as a name there."));
    }
    Ok(Edits::one(format!("specs/bricks/{id}.md"), text))
}

words!(
    /// What the bugs of the last days say of a feature.
    Level { Unknown = "unknown", Stable = "stable", Watch = "to watch", Shaky = "not stable", Unstable = "unstable" }
);

/// A bug of the last 120 hours, open or closed.
#[derive(Clone, Debug, Default, PartialEq, Serialize, Deserialize)]
#[serde(default)]
pub struct Bug {
    pub number: Option<u64>,
    pub title: String,
    pub url: Option<String>,
    pub features: Vec<String>,
    pub impact: Option<u8>,
    pub probability: Option<u8>,
}
impl Bug {
    fn risk(&self) -> u8 {
        let known = |n: Option<u8>| n.filter(|n| (1..=4).contains(n));
        known(self.impact).zip(known(self.probability)).map_or(0, |(i, p)| i * p)
    }
}

pub const HOURS: u64 = 120;
/// One bug this serious is enough.
const GRAVE: u8 = 9;

/// What the tracker answered, or why it could not.
#[derive(Clone, Debug, Default, PartialEq, Serialize)]
pub struct Recent {
    pub bugs: Vec<Bug>,
    /// Why the count cannot be trusted: a feature with no bug is then unknown, never stable.
    pub unread: Option<String>,
    /// Only the features that have one.
    pub levels: BTreeMap<String, Level>,
}
impl Recent {
    pub fn of(bugs: Vec<Bug>, unread: Option<String>) -> Self {
        let mut by: BTreeMap<String, Vec<u8>> = BTreeMap::new();
        for b in &bugs {
            for f in b.features.iter().collect::<BTreeSet<_>>() {
                by.entry(f.clone()).or_default().push(b.risk());
            }
        }
        let level = |risks: Vec<u8>| match risks.len() {
            _ if risks.iter().any(|r| *r >= GRAVE) => Level::Unstable,
            1 => Level::Watch,
            2 => Level::Shaky,
            _ => Level::Unstable,
        };
        Self { levels: by.into_iter().map(|(f, risks)| (f, level(risks))).collect(), bugs, unread }
    }
    /// The answer of `scrumia-board bugs --recent`.
    pub fn read(answer: &str) -> Self {
        #[derive(Default, Deserialize)]
        #[serde(default)]
        struct Said {
            ok: bool,
            error: Option<String>,
            truncated: bool,
            bugs: Vec<Bug>,
        }
        match serde_json::from_str::<Said>(answer) {
            Ok(s) if s.ok => Self::of(s.bugs, s.truncated.then(|| "There are too many tickets: only some were read.".into())),
            Ok(s) => Self::of(vec![], Some(s.error.unwrap_or_else(|| "The tickets could not be read.".into()))),
            Err(_) => Self::of(vec![], Some("The tickets could not be read.".into())),
        }
    }
    pub fn level(&self, feature: &str) -> Level {
        match self.levels.get(feature) {
            Some(l) => *l,
            None if self.unread.is_some() => Level::Unknown,
            None => Level::Stable,
        }
    }
}

/// `Impact: 3` and `Probability: 2` in the body of a bug ticket, each on its line.
pub fn levels_of(body: &str) -> (Option<u8>, Option<u8>) {
    let of = |word: &str| {
        body.lines().find_map(|l| {
            let bare: String = l.chars().filter(|c| !matches!(c, '*' | '_' | '`')).collect();
            let (key, value) = bare.trim().trim_start_matches("- ").split_once(':')?;
            key.trim().eq_ignore_ascii_case(word).then(|| crate::assessment::level(value).ok())?
        })
    };
    (of("impact"), of("probability"))
}
