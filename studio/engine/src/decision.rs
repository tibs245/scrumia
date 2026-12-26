//! A question and what was decided: the question, a situation it shows in, the answer, why,
//! the context, then the choices with what each one gains and costs.

use crate::brick::{backticked, is_name};
use crate::edit::Edits;
use crate::project::Project;
use crate::sketch;
use crate::word::words;
use serde::Serialize;
use std::collections::BTreeSet;

words!(State { Open = "open", ByAgent = "settled-by-agent", ByPerson = "settled-by-person" });
words!(
    /// What it costs to be wrong.
    Impact { High = "high", Medium = "medium", Low = "low" }
);
words!(Domain {
    Product = "product", Ux = "ux", Security = "security", Technical = "technical", Data = "data", Legal = "legal", Process = "process"
});
words!(
    /// When the question came up.
    Moment { Design = "design", Development = "development", Review = "review" }
);
/// The words a decision has to say, in the order they are asked for.
const ASKED: [&str; 4] = ["state", "impact", "domain", "moment"];
const SECTIONS: [&str; 3] = ["Why", "Context", "Options"];
/// The option written when a person answers with none of those offered.
pub const OWN: &str = "own-answer";

#[derive(Clone, Debug, Default, PartialEq, Serialize)]
pub struct Choice {
    pub name: String,
    pub text: String,
    pub gains: Vec<String>,
    pub costs: Vec<String>,
}

#[derive(Clone, Debug, Default, PartialEq, Serialize)]
pub struct Decision {
    pub id: String,
    pub title: String,
    /// One concrete case, in everyday words, so the question means something before the answer.
    pub situation: String,
    pub state: State,
    /// The option chosen; while the question is open, the one suggested.
    pub answer: Option<String>,
    pub impact: Impact,
    pub domain: Domain,
    pub moment: Moment,
    pub blocks: bool,
    pub about: Vec<String>,
    pub settled: Option<String>,
    /// What the person said, in their words: an agent cannot sign for them without it.
    pub said: Option<String>,
    pub drawing: Option<String>,
    pub why: Vec<String>,
    pub context: Vec<String>,
    pub options: Vec<Choice>,
}

impl Decision {
    pub fn chosen(&self) -> Option<&Choice> {
        self.answer.as_ref().and_then(|a| self.options.iter().find(|o| o.name == *a))
    }
    pub fn bricks(&self) -> BTreeSet<&str> {
        self.about.iter().map(|a| a.split('.').next().unwrap_or(a)).collect()
    }
    /// The least someone needs to know whether it is the same question.
    pub fn brief(&self) -> String {
        let answer = self.chosen().map(|c| c.text.as_str()).unwrap_or("no answer suggested");
        let how = match (self.state, &self.settled) {
            (State::ByPerson, Some(d)) => format!("settled by a person, {d}"),
            (State::ByAgent, Some(d)) => format!("chosen by an agent alone, {d}"),
            _ => "open, suggested".into(),
        };
        format!("{} -> {answer} [{how}; {} impact]", self.title, self.impact)
    }
}

pub fn path(id: &str) -> String {
    format!("specs/decisions/{id}.md")
}

pub fn parse(id: &str, source: &str) -> (Decision, Vec<String>) {
    let mut d = Decision { id: id.into(), ..Decision::default() };
    let mut problems = vec![];
    let mut section: Option<&str> = None;
    let mut said: Vec<&str> = vec![];
    if !is_name(id) {
        problems.push(format!("`{id}` is not a name: lowercase letters, digits and hyphens"));
    }
    for (n, line) in source.lines().enumerate().map(|(n, l)| (n + 1, l.trim_end())) {
        if line.is_empty() {
            continue;
        }
        let read = if let Some(t) = line.strip_prefix("# ").filter(|_| d.title.is_empty()) {
            d.title = t.trim().into();
            Ok(())
        } else if let Some(name) = line.strip_prefix("## ") {
            section = SECTIONS.into_iter().find(|s| *s == name.trim());
            section.map(|_| ()).ok_or(format!("unknown section `{name}`, expected one of {}", SECTIONS.join(", ")))
        } else {
            match (section, line.strip_prefix("- "), line.strip_prefix("  - ")) {
                (None, Some(item), _) => {
                    said.push(item.split(':').next().unwrap_or(item).trim());
                    header(&mut d, item)
                }
                (Some("Why"), Some(item), _) => {
                    d.why.push(item.trim().into());
                    Ok(())
                }
                (Some("Context"), Some(item), _) => {
                    d.context.push(item.trim().into());
                    Ok(())
                }
                (Some("Options"), Some(item), _) => option(&mut d, item),
                (Some("Options"), None, Some(item)) => trade(&mut d, item),
                _ => Err(format!("outside the format: {line}")),
            }
        };
        if let Err(e) = read {
            problems.push(format!("line {n}: {e}"));
        }
    }
    // What it was given to be decides what else it needs: without that, nothing more can be told.
    let told = ASKED.iter().all(|k| said.contains(k)) && !problems.iter().any(|p| p.contains(": expected one of "));
    let expected = [State::list(), Impact::list(), Domain::list(), Moment::list()];
    let missing = ASKED.iter().zip(expected).filter(|(k, _)| !said.contains(k));
    problems.extend(missing.map(|(k, all)| format!("no {k}: expected one of {all}")));
    problems.extend(incomplete(&d));
    if told {
        problems.extend(unsettled(&d));
    }
    (d, problems)
}

fn header(d: &mut Decision, item: &str) -> Result<(), String> {
    let (key, value) = item.split_once(':').ok_or_else(|| format!("unreadable: {item}"))?;
    let value = value.trim().to_string();
    if value.is_empty() {
        return Err(format!("`{}` is empty", key.trim()));
    }
    match key.trim() {
        "situation" => d.situation = value,
        "state" => d.state = State::read("state", &value)?,
        "answer" => d.answer = Some(value),
        "impact" => d.impact = Impact::read("impact", &value)?,
        "domain" => d.domain = Domain::read("domain", &value)?,
        "moment" => d.moment = Moment::read("moment", &value)?,
        "blocks" if value == "yes" => d.blocks = true,
        "blocks" => return Err("`blocks` is `yes`, or is not written".into()),
        "about" => d.about.push(value),
        "settled" => d.settled = Some(value),
        "said" => d.said = Some(value),
        "drawing" => d.drawing = Some(value),
        other => {
            return Err(format!(
                "unknown key `{other}`, expected situation, state, answer, impact, domain, moment, blocks, about, settled, said or drawing"
            ))
        }
    }
    Ok(())
}

fn option(d: &mut Decision, item: &str) -> Result<(), String> {
    let (name, rest) = backticked(item).filter(|(n, _)| is_name(n)).ok_or("an option starts with its name between backticks")?;
    let text = rest.strip_prefix(':').map(str::trim).filter(|t| !t.is_empty()).ok_or(format!("`{name}` has no text after a colon"))?;
    if d.options.iter().any(|o| o.name == name) {
        return Err(format!("`{name}` is written twice"));
    }
    d.options.push(Choice { name: name.into(), text: text.into(), ..Choice::default() });
    Ok(())
}

fn trade(d: &mut Decision, item: &str) -> Result<(), String> {
    let last = d.options.last_mut().ok_or("a `for` or an `against` comes under an option")?;
    match item.split_once(':').map(|(k, v)| (k.trim(), v.trim())) {
        Some(("for", v)) if !v.is_empty() => last.gains.push(v.into()),
        Some(("against", v)) if !v.is_empty() => last.costs.push(v.into()),
        _ => return Err(format!("expected `for: …` or `against: …`: {item}")),
    }
    Ok(())
}

fn is_date(s: &str) -> bool {
    s.len() == 10 && s.char_indices().all(|(i, c)| if i == 4 || i == 7 { c == '-' } else { c.is_ascii_digit() })
}

fn incomplete(d: &Decision) -> Vec<String> {
    let mut out = vec![];
    let mut need = |ok: bool, what: String| {
        if !ok {
            out.push(what)
        }
    };
    need(d.title.ends_with('?'), "the title is the question, and ends with a question mark".into());
    need(!d.situation.is_empty(), "no situation: say in everyday words when the question arises, `- situation: …`".into());
    need(!d.about.is_empty(), "about nothing: name the brick or the rule it concerns".into());
    need(!d.context.is_empty(), "no context: whoever answers was not there when it came up".into());
    need(d.options.len() > 1, "a single option is not a choice: say what else was possible".into());
    if let Some(a) = &d.answer {
        need(d.chosen().is_some(), format!("the answer `{a}` is none of its options"));
        need(!d.why.is_empty(), "an answer without a why cannot be judged".into());
    }
    out
}

/// What each state asks for besides.
fn unsettled(d: &Decision) -> Vec<String> {
    let mut out = vec![];
    let mut need = |ok: bool, what: String| {
        if !ok {
            out.push(what)
        }
    };
    if d.state == State::Open {
        need(d.settled.is_none() && d.said.is_none(), "an open question is not settled yet: remove `settled` and `said`".into());
    } else {
        need(d.answer.is_some(), "settled without an answer".into());
        need(d.settled.as_deref().is_some_and(is_date), "settled on which day? `- settled: 2027-01-31`".into());
    }
    if d.state == State::ByPerson {
        need(d.said.is_some(), "settled by a person, but their words are missing: `- said: …`".into());
    }
    if d.state == State::ByAgent {
        need(d.said.is_none(), "an agent chose alone: `said` holds a person's words".into());
        need(
            d.impact != Impact::High && !matches!(d.domain, Domain::Security | Domain::Legal),
            "too heavy for an agent alone (high impact, security or legal): leave it open with your suggestion".into(),
        );
    }
    out
}

pub fn render(d: &Decision) -> String {
    let mut out = format!("# {}\n\n- situation: {}\n- state: {}\n", d.title, d.situation, d.state);
    let mut head = |key: &str, value: Option<&String>| {
        if let Some(v) = value {
            out += &format!("- {key}: {v}\n")
        }
    };
    head("answer", d.answer.as_ref());
    head("impact", Some(&d.impact.to_string()));
    head("domain", Some(&d.domain.to_string()));
    head("moment", Some(&d.moment.to_string()));
    head("blocks", d.blocks.then(|| "yes".to_string()).as_ref());
    d.about.iter().for_each(|a| head("about", Some(a)));
    head("settled", d.settled.as_ref());
    head("said", d.said.as_ref());
    head("drawing", d.drawing.as_ref());
    for (name, lines) in [("Why", &d.why), ("Context", &d.context)] {
        if !lines.is_empty() {
            out += &format!("\n## {name}\n\n");
            out.extend(lines.iter().map(|l| format!("- {l}\n")));
        }
    }
    out += "\n## Options\n\n";
    for o in &d.options {
        out += &format!("- `{}`: {}\n", o.name, o.text);
        out.extend(o.gains.iter().map(|g| format!("  - for: {g}\n")));
        out.extend(o.costs.iter().map(|c| format!("  - against: {c}\n")));
    }
    out
}

/// What the text alone cannot tell: whether what it names exists. (is it an error, message)
pub fn findings(p: &Project, d: &Decision) -> Vec<(bool, String)> {
    let mut out = vec![];
    for a in &d.about {
        let (brick, fact) = a.split_once('.').map_or((a.as_str(), None), |(b, f)| (b, Some(f)));
        if !p.bricks.get(brick).is_some_and(|b| fact.is_none_or(|f| b.fact(f).is_some())) {
            out.push((true, format!("decision {} is about {a}, which does not exist", d.id)));
        }
    }
    if let Some(s) = d.drawing.as_ref().filter(|s| !p.sketches.contains_key(*s)) {
        out.push((true, format!("decision {} shows {s}, which does not exist", d.id)));
    }
    if d.state != State::ByPerson {
        for o in d.options.iter().filter(|o| o.gains.is_empty() || o.costs.is_empty()) {
            out.push((
                false,
                format!(
                    "decision {}: `{}` says no {}, so it cannot be compared",
                    d.id,
                    o.name,
                    if o.gains.is_empty() { "gain" } else { "cost" }
                ),
            ));
        }
    }
    out
}

/// Nobody maintains a priority: what blocks, then what hurts most if wrong, then what reaches furthest.
pub fn by_priority(p: &Project) -> Vec<&Decision> {
    let mut all: Vec<&Decision> = p.decisions.values().collect();
    all.sort_by_cached_key(|d| (d.state, !d.blocks, d.impact, std::cmp::Reverse(reach(p, d).len()), d.id.clone()));
    all
}

/// The features a different answer would touch.
pub fn reach(p: &Project, d: &Decision) -> BTreeSet<String> {
    let named: BTreeSet<String> = d.bricks().into_iter().map(Into::into).collect();
    let direct = named.iter().filter(|b| b.starts_with("feature/")).cloned();
    p.dependent_features(&named).into_iter().chain(direct).collect()
}

/// Decisions about a brick or about anything it includes.
pub fn of<'a>(p: &'a Project, brick: &str) -> Vec<&'a Decision> {
    among(p, brick, &by_priority(p))
}

/// The same, for whoever asks it of every brick and has sorted the decisions once.
pub fn among<'a>(p: &Project, brick: &str, sorted: &[&'a Decision]) -> Vec<&'a Decision> {
    let scope: BTreeSet<String> = p.assemble(brick).into_iter().map(|i| i.id).collect();
    sorted.iter().copied().filter(|d| d.bricks().iter().any(|b| scope.contains(*b))).collect()
}

pub fn drawing(p: &Project, d: &Decision) -> Option<String> {
    d.drawing.as_ref().and_then(|s| p.sketches.get(s)).map(|html| sketch::page(p, html))
}

/// Says which text of it was read.
pub fn mark(d: &Decision) -> String {
    crate::brick::fingerprint(&render(d))
}

/// A person settles it. With `own`, they answer with none of the options offered.
pub fn settled(project: &Project, id: &str, option: &str, own: Option<&str>, said: &str, today: &str) -> Result<Decision, String> {
    let mut d = project.decisions.get(id).ok_or(format!("no decision `{id}`"))?.clone();
    if let Some((f, m)) = project.unreadable.iter().find(|(f, _)| *f == path(id)) {
        return Err(format!("{f}: {m}"));
    }
    let line = |t: &str| t.split_whitespace().collect::<Vec<_>>().join(" ");
    let said = line(said);
    if said.is_empty() {
        return Err("a person settles in their own words: say what they said".into());
    }
    let former = d.options.iter().find(|o| o.name == OWN).map(|o| o.text.clone());
    let option = match own.map(line).filter(|o| !o.is_empty()) {
        Some(text) => {
            d.options.retain(|o| o.name != OWN);
            d.options.push(Choice { name: OWN.into(), text, ..Choice::default() });
            OWN
        }
        None => option,
    };
    let replaced = option == OWN && d.options.iter().find(|o| o.name == OWN).map(|o| &o.text) != former.as_ref();
    if !d.options.iter().any(|o| o.name == option) {
        return Err(format!(
            "`{option}` is none of its options: {}",
            d.options.iter().map(|o| o.name.as_str()).collect::<Vec<_>>().join(", ")
        ));
    }
    if d.answer.as_deref() != Some(option) || replaced {
        // The reasons argued for another answer.
        d.why = vec![format!("A person chose it: {said}")];
    }
    d.answer = Some(option.into());
    d.state = State::ByPerson;
    d.settled = Some(today.into());
    d.said = Some(said);
    d.blocks = false;
    Ok(d)
}

pub fn edits(d: &Decision) -> Edits {
    Edits::one(path(&d.id), render(d))
}

/// Days since 1970 to a calendar date (H. Hinnant's civil_from_days).
pub fn date(days: i64) -> String {
    let z = days + 719_468;
    let era = z.div_euclid(146_097);
    let doe = z.rem_euclid(146_097);
    let yoe = (doe - doe / 1460 + doe / 36_524 - doe / 146_096) / 365;
    let doy = doe - (365 * yoe + yoe / 4 - yoe / 100);
    let mp = (5 * doy + 2) / 153;
    let month = if mp < 10 { mp + 3 } else { mp - 9 };
    let year = yoe + era * 400 + i64::from(month <= 2);
    format!("{year:04}-{month:02}-{:02}", doy - (153 * mp + 2) / 5 + 1)
}
