//! What is already written and says the same, or nearly. By meaning when a model answers, by
//! words otherwise. The machine only brings the nearest: whoever reads judges.

use crate::brick::{Fact, View};
use crate::index::{Index, Patience, Place};
use crate::model::{dot, Model, Side};
use crate::search::tokens;
use crate::word::words;
use crate::{decision, journey, proposal, Project};
use serde::{Deserialize, Serialize};
use std::collections::{BTreeMap, BTreeSet, HashMap};
use std::path::Path;
use std::sync::OnceLock;

words!(Kind { Decision = "decision", Proposal = "proposal", Rule = "rule", Journey = "journey", Adr = "adr", Old = "old" });

#[derive(Clone, Debug, PartialEq, Serialize)]
pub struct Near {
    /// The name of a decision or a proposal, `brick.rule`, or a file.
    pub id: String,
    pub kind: Kind,
    pub brief: String,
}

/// How the answer was found, and what to say about it.
#[derive(Clone, Debug, Default, PartialEq, Serialize)]
pub struct How {
    pub by_meaning: bool,
    /// Why not, when a model was wanted.
    pub lack: Option<String>,
    /// Who received the text, when it left the machine.
    pub sent_to: Option<String>,
    /// How much of what is written the model has read.
    pub read: usize,
    pub all: usize,
}
impl How {
    /// One line for whoever reads the answer. None when there is nothing to add.
    pub fn says(&self) -> Option<String> {
        if let Some(host) = &self.sent_to {
            return Some(format!("The text of the specs was sent to {host}, which compared it."));
        }
        if self.by_meaning {
            return None;
        }
        Some(match &self.lack {
            Some(why) => format!("Compared by words only: the same idea said otherwise is missed. {why}"),
            None if self.read < self.all => {
                format!("Compared by words for now: {} of {} sentences read. `scrumia-spec index` reads the rest.", self.read, self.all)
            }
            None => "Compared by words only, as this project asks.".into(),
        })
    }
}

/// One thing written, and all the ways it is said.
struct Entry {
    near: Near,
    /// What two entries must share to be compared: a rule is no duplicate of its own criterion.
    class: Class,
    said: Vec<String>,
}
#[derive(Clone, Copy, PartialEq)]
enum Class {
    Rule,
    Criterion,
    Record,
    Other,
}
impl Entry {
    fn brick(&self) -> &str {
        self.near.id.split('.').next().unwrap_or_default()
    }
}

/// Share of the rarer words two texts have in common, from which they deserve to be read together.
const ALIKE: f64 = 0.34;
pub const RECORDS: usize = 3;
pub const OTHERS: usize = 5;

fn of_decision(d: &decision::Decision) -> Entry {
    let options: Vec<&str> = d.options.iter().map(|o| o.text.as_str()).collect();
    let mut said = vec![format!("{}\n{} {} {}", d.title, d.situation, options.join(" "), d.why.join(" "))];
    said.extend(d.other_words.iter().cloned());
    Entry { near: Near { id: d.id.clone(), kind: Kind::Decision, brief: d.brief() }, class: Class::Record, said }
}

fn of_proposal(p: &Project, x: &proposal::Proposal) -> Entry {
    let what: Vec<String> = x.changes.iter().filter_map(|c| proposal::written(p, c).after).collect();
    let mut said = vec![format!("{}\n{} {} {}", x.title, x.reason, what.join(" "), x.questions.join(" "))];
    said.extend(x.other_words.iter().cloned());
    let brief = format!("{}: {} [{}]", x.title, x.reason, x.state);
    Entry { near: Near { id: x.id.clone(), kind: Kind::Proposal, brief }, class: Class::Record, said }
}

fn class(f: &Fact) -> Class {
    match f.view {
        View::Criteria => Class::Criterion,
        View::Rules | View::Screen | View::Technical | View::Contract | View::Data => Class::Rule,
        // Why a thing exists, and what it leaves out, are said again on purpose.
        _ => Class::Other,
    }
}

/// Everything two people could say twice. The records first: they are read before the rest.
fn entries(root: &Path, p: &Project) -> Vec<Entry> {
    let mut all: Vec<Entry> = p.decisions.values().map(of_decision).collect();
    all.extend(p.proposals.values().map(|x| of_proposal(p, x)));
    for b in p.bricks.values() {
        all.extend(b.facts.iter().map(|f| Entry {
            near: Near { id: format!("{}.{}", b.id, f.name), kind: Kind::Rule, brief: format!("{}: {}", b.title, f.text) },
            class: class(f),
            said: vec![format!("{}\n{}: {}", b.title, f.name.replace('-', " "), f.text)],
        }));
    }
    for j in p.journeys.values() {
        let steps: Vec<&str> = j.all_steps().map(|s| s.text.as_str()).collect();
        all.push(Entry {
            near: Near { id: journey::path(&j.id), kind: Kind::Journey, brief: format!("{}: {}", j.title, j.goal) },
            class: Class::Other,
            said: vec![format!("{}\n{}: {} {}", j.title, j.who, j.goal, steps.join(" "))],
        });
    }
    for l in &p.legacy {
        all.extend(l.sections.iter().map(|s| {
            let text = s.text.split_whitespace().collect::<Vec<_>>().join(" ");
            Entry {
                near: Near { id: format!("{} § {}", s.file, s.heading), kind: Kind::Old, brief: format!("{}: {text}", l.title) },
                class: Class::Other,
                said: vec![format!("{}\n{}: {text}", l.title, s.heading)],
            }
        }));
    }
    all.extend(adrs(root));
    all
}

/// The context and the decision of each, paragraph by paragraph: whole, they would resemble everything a little.
fn adrs(root: &Path) -> Vec<Entry> {
    let mut files: Vec<_> = std::fs::read_dir(root.join("docs/adr")).into_iter().flatten().flatten().map(|f| f.file_name()).collect();
    files.sort();
    let one = |name: std::ffi::OsString| {
        let id = format!("docs/adr/{}", name.to_str().filter(|n| n.ends_with(".md") && *n != "README.md")?);
        let text = std::fs::read_to_string(root.join(&id)).ok()?;
        let title = text.lines().find_map(|l| l.strip_prefix("# "))?.trim().to_string();
        let mut said = vec![];
        for part in text.split("\n## ").skip(1).filter(|s| s.starts_with("Context") || s.starts_with("Decision")) {
            let paragraphs = part.split("\n\n").skip(1).map(|t| t.split_whitespace().collect::<Vec<_>>().join(" "));
            said.extend(paragraphs.filter(|t| !t.is_empty() && !t.starts_with('#')).map(|t| format!("{title}\n{t}")));
        }
        if said.is_empty() {
            said.push(title.clone());
        }
        Some(Entry { near: Near { id, kind: Kind::Adr, brief: title }, class: Class::Other, said })
    };
    files.into_iter().filter_map(one).collect()
}

/// `merging`, `merged` and `merge` are one word here.
fn root_of(word: &str) -> String {
    let cut = ["ing", "ed", "e"].into_iter().find_map(|end| word.strip_suffix(end).filter(|r| r.len() > 3));
    cut.unwrap_or(word).into()
}
fn bag(text: &str) -> BTreeSet<String> {
    tokens(text).iter().map(|w| root_of(w)).collect()
}

/// The words of a text, or where the model places it.
enum Sense {
    /// Those written somewhere, by number and in order, then the weight of all of them.
    Words(Vec<u32>, f64),
    Meaning(Place),
}

/// What each word weighs. Learnt from everything written, so the words of the trade weigh little.
struct Rarity {
    numbers: HashMap<String, u32>,
    weights: Vec<f64>,
    unknown: f64,
}
impl Rarity {
    fn of(all: &[Entry]) -> Self {
        let (mut numbers, mut seen, mut count) = (HashMap::new(), vec![], 0.0);
        for text in all.iter().flat_map(|e| &e.said) {
            count += 1.0;
            for w in bag(text) {
                let n = *numbers.entry(w).or_insert(seen.len() as u32) as usize;
                if n == seen.len() {
                    seen.push(0.0);
                }
                seen[n] += 1.0;
            }
        }
        let weight = |seen: f64| (1.0 + count / (1.0 + seen)).ln();
        Self { numbers, weights: seen.into_iter().map(weight).collect(), unknown: weight(0.0) }
    }
    fn sense(&self, text: &str) -> Sense {
        let words = bag(text);
        let mut known: Vec<u32> = words.iter().filter_map(|w| self.numbers.get(w).copied()).collect();
        known.sort_unstable();
        let weight = known.iter().map(|w| self.weights[*w as usize]).sum::<f64>();
        let unknown = (words.len() - known.len()) as f64 * self.unknown;
        Sense::Words(known, weight + unknown)
    }
    fn shared(&self, a: &[u32], b: &[u32]) -> f64 {
        let (mut i, mut j, mut sum) = (0, 0, 0.0);
        while let (Some(x), Some(y)) = (a.get(i), b.get(j)) {
            if x == y {
                sum += self.weights[*x as usize];
            }
            i += usize::from(x <= y);
            j += usize::from(y <= x);
        }
        sum
    }
}

/// Everything written, ready to be compared with something, or with itself.
pub struct Written {
    all: Vec<Entry>,
    senses: Vec<Vec<Sense>>,
    rarity: Rarity,
    model: Model,
    usual: OnceLock<f64>,
    pub how: How,
}

impl Written {
    /// `told` hears how far the reading is.
    pub fn read(root: &Path, p: &Project, model: Result<Model, String>, patience: Patience, told: impl FnMut(usize, usize)) -> Self {
        let all = entries(root, p);
        let rarity = Rarity::of(&all);
        let mut w = Self { senses: vec![], all, rarity, model: Model::none(), usual: OnceLock::new(), how: How::default() };
        match model.and_then(|m| w.learn(root, &m, patience, told).map(|()| m)) {
            Ok(m) => w.model = m,
            Err(e) => w.how.lack = Some(e),
        }
        if !w.how.by_meaning {
            w.by_words();
        }
        w
    }

    fn learn(&mut self, root: &Path, model: &Model, patience: Patience, told: impl FnMut(usize, usize)) -> Result<(), String> {
        if model.is_none() {
            return Ok(());
        }
        let texts: Vec<&str> = self.all.iter().flat_map(|e| &e.said).map(String::as_str).collect();
        let mut index = Index::open(root, model)?;
        let done = index.learn(model, &texts, patience, told)?;
        self.how.all = texts.len();
        self.how.read = texts.iter().filter(|t| index.get(t).is_some()).count();
        if done {
            let place = |e: &Entry| e.said.iter().map(|t| index.get(t).map(Sense::Meaning)).collect::<Option<Vec<_>>>();
            self.senses = self.all.iter().map(place).collect::<Option<_>>().ok_or("The model answers with another size than before.")?;
            self.how.by_meaning = true;
            self.how.sent_to = model.elsewhere().map(Into::into);
        }
        Ok(())
    }

    fn by_words(&mut self) {
        self.how.by_meaning = false;
        self.usual = OnceLock::new();
        self.senses = self.all.iter().map(|e| e.said.iter().map(|t| self.rarity.sense(t)).collect()).collect();
    }

    /// The model may stop answering between two questions: words are compared then.
    fn senses_of(&mut self, side: Side, texts: &[&str]) -> Vec<Sense> {
        if self.how.by_meaning {
            let placed: Result<Vec<_>, _> = texts.chunks(crate::model::AT_ONCE).map(|some| self.model.place(side, some)).collect();
            match placed {
                Ok(all) => return all.into_iter().flatten().map(|v| Sense::Meaning(v.into())).collect(),
                Err(e) => {
                    self.how.lack = Some(e);
                    self.how.sent_to = None;
                    self.by_words();
                }
            }
        }
        texts.iter().map(|t| self.rarity.sense(t)).collect()
    }

    /// None when they have nothing in common worth a look. With a model there is no such line to draw.
    fn closeness(&self, a: &Sense, b: &Sense, class: Class) -> Option<f64> {
        match (a, b) {
            (Sense::Meaning(a), Sense::Meaning(b)) => Some(f64::from(dot(a, b))),
            (Sense::Words(a, x), Sense::Words(b, y)) => {
                let shared = self.rarity.shared(a, b);
                // A record is long and an idea short: what counts is how much of the shorter is in the other.
                // Two rules are both short, and three words in common would be enough: both count.
                let whole = if class == Class::Record { x.min(*y) } else { (x * y).sqrt() };
                Some(shared / whole.max(1.0)).filter(|s| *s >= ALIKE)
            }
            _ => None,
        }
    }
    fn close_to(&self, sense: &Sense, i: usize) -> Option<f64> {
        let e = &self.all[i];
        self.senses[i].iter().filter_map(|s| self.closeness(sense, s, e.class)).max_by(f64::total_cmp)
    }
    fn between(&self, i: usize, j: usize) -> Option<f64> {
        self.senses[i].iter().filter_map(|s| self.close_to(s, j)).max_by(f64::total_cmp)
    }

    fn nearest(&self, sense: &Sense, most: usize, keep: impl Fn(&Entry) -> bool) -> Vec<(f64, usize)> {
        let some = (0..self.all.len()).filter(|i| keep(&self.all[*i]));
        let mut near: Vec<(f64, usize)> = some.filter_map(|i| Some((self.close_to(sense, i)?, i))).collect();
        near.sort_by(|a, b| b.0.total_cmp(&a.0));
        near.truncate(most);
        near
    }
    fn shown(&self, near: Vec<usize>) -> Vec<Near> {
        near.into_iter().map(|i| self.all[i].near.clone()).collect()
    }

    /// Three decisions or proposals, then five of everything else: a few dozen records would
    /// otherwise be drowned by thousands of rules.
    pub fn resembling(&mut self, text: &str, except: &[&str]) -> Vec<Near> {
        let near = self.nearest_of(text, except, RECORDS, OTHERS);
        self.shown(near)
    }
    fn nearest_of(&mut self, text: &str, except: &[&str], records: usize, others: usize) -> Vec<usize> {
        let sense = self.senses_of(Side::Question, &[text]);
        let Some(sense) = sense.first() else { return vec![] };
        let other = |e: &Entry| !except.contains(&e.near.id.as_str());
        let mut near = self.nearest(sense, records, |e| e.class == Class::Record && other(e));
        near.extend(self.nearest(sense, others, |e| e.class != Class::Record && other(e)));
        near.into_iter().map(|(_, i)| i).collect()
    }

    /// The same for whoever only looks: by words, it is wider than what resembles, because it blocks nothing.
    pub fn search(&mut self, p: &Project, text: &str, records: usize, others: usize) -> Vec<Near> {
        let mut near = self.nearest_of(text, &[], records, others);
        if !self.how.by_meaning {
            let at: HashMap<&str, usize> = self.all.iter().enumerate().map(|(i, e)| (e.near.id.as_str(), i)).collect();
            for hit in crate::search::find(p, text, usize::MAX) {
                let record = matches!(hit.source, "decision" | "proposal");
                let id = if record { hit.at.rsplit('/').next().and_then(|f| f.strip_suffix(".md")).unwrap_or_default() } else { &hit.at };
                let Some(i) = at.get(id).copied().filter(|i| !near.contains(i)) else { continue };
                let most = if record { records } else { others };
                if near.iter().filter(|j| (self.all[**j].class == Class::Record) == record).count() < most {
                    near.push(i);
                }
            }
            near.sort_by_key(|i| self.all[*i].class != Class::Record);
        }
        self.shown(near)
    }

    /// The nearest of its kind, in another brick, with how close it is.
    fn neighbour(&self, i: usize) -> Option<(f64, usize)> {
        let e = &self.all[i];
        let others = (0..self.all.len()).filter(|j| *j != i && self.all[*j].class == e.class);
        let others = others.filter(|j| e.class == Class::Record || self.all[*j].brick() != e.brick());
        others.filter_map(|j| Some((self.between(i, j)?, j))).max_by(|a, b| a.0.total_cmp(&b.0))
    }

    /// How close a rule usually is to its nearest: half of them are closer. Learnt from the project,
    /// since each model has its own scale. By words, `ALIKE` already draws that line.
    fn usual(&self) -> f64 {
        *self.usual.get_or_init(|| {
            if !self.how.by_meaning {
                return 0.0;
            }
            let rules: Vec<usize> = (0..self.all.len()).filter(|i| self.all[*i].class == Class::Rule).collect();
            let some = rules.iter().step_by(rules.len().div_ceil(100).max(1));
            let mut near: Vec<f64> = some.filter_map(|i| Some(self.neighbour(*i)?.0)).collect();
            near.sort_by(f64::total_cmp);
            near.get(near.len() / 2).copied().unwrap_or(0.0)
        })
    }

    /// Those said twice, the closest first: each is what the other resembles most. That asks for no
    /// score to be chosen, which would differ from one model to the next.
    fn twice(&self, some: &[usize]) -> Vec<(f64, usize, usize)> {
        let some: Vec<usize> = some.iter().copied().filter(|i| self.all[*i].class != Class::Other).collect();
        let hands = std::thread::available_parallelism().map_or(1, usize::from);
        let share = some.len().div_ceil(hands).max(1);
        let look = |some: &[usize]| {
            let mutual = |i: usize| {
                let (close, j) = self.neighbour(i)?;
                (self.neighbour(j)?.1 == i).then(|| (close, i.min(j), i.max(j)))
            };
            some.iter().filter_map(|i| mutual(*i)).collect::<Vec<_>>()
        };
        let mut pairs: Vec<_> = std::thread::scope(|s| {
            let all: Vec<_> = some.chunks(share).map(|some| s.spawn(move || look(some))).collect();
            all.into_iter().filter_map(|h| h.join().ok()).flatten().collect()
        });
        pairs.sort_by(|a, b| b.0.total_cmp(&a.0).then((a.1, a.2).cmp(&(b.1, b.2))));
        pairs.dedup_by_key(|p| (p.1, p.2));
        pairs
    }

    /// A rule and the one it takes the place of say the same on purpose.
    fn pairs(&self, p: &Project, only: Option<&str>, from: f64) -> impl Iterator<Item = [Near; 2]> + '_ {
        let replaced: BTreeSet<[String; 2]> =
            p.bricks.values().flat_map(|b| b.overwrites.iter().map(|o| [format!("{}.{}", b.id, o.by), o.target.clone()])).collect();
        let some: Vec<usize> = (0..self.all.len()).filter(|i| only.is_none_or(|b| self.all[*i].brick() == b)).collect();
        let pairs = self.twice(&some).into_iter().filter(move |(close, _, _)| *close >= from);
        let id = |i: usize| self.all[i].near.id.clone();
        pairs
            .filter(move |(_, i, j)| !replaced.contains(&[id(*i), id(*j)]) && !replaced.contains(&[id(*j), id(*i)]))
            .map(|(_, i, j)| [self.all[i].near.clone(), self.all[j].near.clone()])
    }

    /// Two sentences of the project that may be one.
    pub fn duplicates(&self, p: &Project, only: Option<&str>, most: usize) -> Vec<[Near; 2]> {
        self.pairs(p, only, 0.0).take(most).collect()
    }

    /// Of a brick, what nothing ties to it yet and says something close: its own sentence, then the other.
    pub fn beside(&self, p: &Project, brick: &str, most: usize) -> Vec<[Near; 2]> {
        let tied: BTreeSet<String> =
            p.assemble(brick).into_iter().map(|i| i.id).chain(p.dependents(brick).into_iter().map(|(id, _)| id)).collect();
        let mut seen = BTreeSet::new();
        let of = |n: &Near| n.id.split('.').next().unwrap_or_default().to_string();
        let mine = |[a, b]: [Near; 2]| if of(&a) == brick { [a, b] } else { [b, a] };
        let pairs = self.pairs(p, Some(brick), self.usual()).map(mine);
        pairs.filter(|[_, b]| !tied.contains(&of(b)) && seen.insert(of(b))).take(most).collect()
    }

    /// For each sentence somebody is writing, what is close enough to be the same. One that has a
    /// closer neighbour elsewhere, or is no closer than any two rules are, is left out, or every new sentence would show three strangers.
    pub fn while_writing(&mut self, asked: &[Asked], except: &str) -> BTreeMap<String, Vec<Near>> {
        let texts: Vec<&str> = asked.iter().map(|a| a.text.as_str()).collect();
        let senses = self.senses_of(Side::Written, &texts);
        let one = |(a, sense): (&Asked, &Sense)| {
            let class = if a.criterion { Class::Criterion } else { Class::Rule };
            let near = self.nearest(sense, 3, |e| match a.whole {
                true => matches!(e.near.kind, Kind::Rule | Kind::Decision | Kind::Proposal) && e.brick() != except,
                false => e.class == class && e.brick() != except,
            });
            let same = near
                .into_iter()
                .filter(|(close, i)| a.whole || (*close >= self.usual() && self.neighbour(*i).is_none_or(|(n, _)| *close >= n)));
            (a.key.clone(), self.shown(same.map(|(_, i)| i).collect()))
        };
        asked.iter().zip(&senses).map(one).filter(|(_, near)| !near.is_empty()).collect()
    }
}

/// A sentence that is being written, and what to call it in the answer.
#[derive(Clone, Debug, Deserialize)]
pub struct Asked {
    pub key: String,
    pub text: String,
    #[serde(default)]
    pub criterion: bool,
    /// The brick as a whole: its nearest are always shown.
    #[serde(default)]
    pub whole: bool,
}
