//! A path somebody takes through the screens to get what they came for: who, what for,
//! then what they do on each screen, and the other ways the same person may end up taking.

use crate::brick::{backticked, is_feature, is_name};
use crate::word::words;
use serde::Serialize;

words!(
    /// How a detour turns out: another way to the same goal, or something that went wrong.
    Way { Alternative = "Alternative", Failure = "Failure" }
);

#[derive(Clone, Debug, PartialEq, Serialize)]
pub struct Step {
    pub at: String,
    pub rule: Option<String>,
    pub text: String,
}

impl Step {
    /// As it is written: the feature, or one rule of it.
    pub fn name(&self) -> String {
        self.rule.as_ref().map_or(self.at.clone(), |r| format!("{}.{r}", self.at))
    }
}

/// What leaves the main way, and where it comes back to it. One that does not come back ends there.
#[derive(Clone, Debug, Default, PartialEq, Serialize)]
pub struct Detour {
    pub name: String,
    pub way: Way,
    /// What makes one leave the main way.
    pub when: String,
    /// The step of the main way it leaves from, the first being 0.
    pub after: usize,
    pub steps: Vec<Step>,
    pub rejoins: Option<usize>,
}

#[derive(Clone, Debug, Default, PartialEq, Serialize)]
pub struct Journey {
    pub id: String,
    pub title: String,
    pub who: String,
    pub goal: String,
    pub steps: Vec<Step>,
    pub detours: Vec<Detour>,
}

impl Journey {
    pub fn all_steps(&self) -> impl Iterator<Item = &Step> {
        self.steps.iter().chain(self.detours.iter().flat_map(|d| &d.steps))
    }
    pub fn crosses(&self, brick: &str) -> bool {
        self.all_steps().any(|s| s.at == brick)
    }
}

/// A detour as it is written: the steps it leaves and rejoins are still names.
struct Written {
    detour: Detour,
    line: usize,
    after: String,
    rejoins: String,
}

#[derive(PartialEq)]
enum Reading {
    Head,
    Steps,
    Detour,
    /// Under a title that means nothing: what it holds belongs nowhere.
    Unknown,
}

pub fn path(id: &str) -> String {
    format!("specs/journeys/{id}.md")
}

pub fn parse(id: &str, source: &str) -> (Journey, Vec<String>) {
    let mut j = Journey { id: id.into(), ..Journey::default() };
    let mut problems = vec![];
    let mut at = Reading::Head;
    let mut detours: Vec<Written> = vec![];
    if !is_name(id) {
        problems.push(format!("`{id}` is not a name: lowercase letters, digits and hyphens"));
    }
    for (n, line) in source.lines().enumerate().map(|(n, l)| (n + 1, l.trim_end())) {
        if line.is_empty() {
            continue;
        }
        let read = if let Some(title) = line.strip_prefix("# ") {
            once(&mut j.title, "a second title", title)
        } else if let Some(name) = line.strip_prefix("## ") {
            section(&mut at, &mut detours, n, name.trim())
        } else {
            match (line.strip_prefix("- "), &at, detours.last_mut()) {
                (Some(item), Reading::Head, _) => header(&mut j, item),
                (Some(item), Reading::Detour, Some(d)) => turn(d, item),
                (Some(_), Reading::Unknown, _) => Ok(()),
                (Some(item), ..) => step(&mut j.steps, item),
                (None, ..) => Err(format!("outside the format: {line}")),
            }
        };
        if let Err(e) = read {
            problems.push(format!("line {n}: {e}"));
        }
    }
    problems.extend(incomplete(&j));
    for w in detours {
        match joined(&j.steps, w) {
            Ok(d) => j.detours.push(d),
            Err(e) => problems.push(e),
        }
    }
    (j, problems)
}

/// The step of the main way a detour names. Two of the same name would leave it to be guessed.
fn named(steps: &[Step], name: &str) -> Result<usize, String> {
    let found: Vec<usize> = steps.iter().enumerate().filter(|(_, s)| s.name() == name).map(|(n, _)| n).collect();
    match found[..] {
        [one] => Ok(one),
        [] => Err(format!("`{name}` is no step of the main way")),
        _ => Err(format!("`{name}` is several steps of the main way: name the rule each is about")),
    }
}

fn joined(steps: &[Step], w: Written) -> Result<Detour, String> {
    let here = |e: String| format!("line {}: {e}", w.line);
    if w.after.is_empty() {
        return Err(here("the detour does not say which step it leaves: `- after: …`".into()));
    }
    if w.detour.steps.is_empty() {
        return Err(here("the detour goes nowhere: write what the person does then".into()));
    }
    let after = named(steps, &w.after).map_err(here)?;
    let rejoins = if w.rejoins.is_empty() { None } else { Some(named(steps, &w.rejoins).map_err(here)?) };
    Ok(Detour { after, rejoins, ..w.detour })
}

fn once(field: &mut String, twice: &str, value: &str) -> Result<(), String> {
    if !field.is_empty() {
        return Err(twice.into());
    }
    *field = value.trim().into();
    Ok(())
}

fn section(at: &mut Reading, detours: &mut Vec<Written>, line: usize, title: &str) -> Result<(), String> {
    if title == "Steps" {
        if *at != Reading::Head {
            return Err("`Steps` is written twice".into());
        }
        *at = Reading::Steps;
        return Ok(());
    }
    let way = title.split_once(' ').and_then(|(way, rest)| Some((Way::from_word(way)?, rest)));
    let Some((way, rest)) = way else {
        if *at != Reading::Head {
            *at = Reading::Unknown;
        }
        return Err(format!(
            "unknown section `{title}`, expected Steps, or a detour: ``Alternative `<name>`: <when>``, ``Failure `<name>`: <when>``"
        ));
    };
    // Read as a detour whatever is wrong with its title, so that its steps do not land on the main way.
    *at = Reading::Detour;
    let (name, when) = backticked(rest).unwrap_or_default();
    let when = when.strip_prefix(':').map(str::trim).unwrap_or_default();
    let taken = detours.iter().any(|d| d.detour.name == name);
    detours.push(Written {
        detour: Detour { name: name.into(), way, when: when.into(), ..Detour::default() },
        line,
        after: String::new(),
        rejoins: String::new(),
    });
    match (is_name(name), when.is_empty(), taken) {
        (false, ..) => Err(format!("a detour has a name between backticks: ``{way} `<name>`: <when>``")),
        (_, true, _) => Err(format!("`{name}` does not say when one takes that way, after a colon")),
        (.., true) => Err(format!("two detours are named `{name}`")),
        _ => Ok(()),
    }
}

/// A line of a detour: where it leaves the main way, where it comes back, or one of its steps.
fn turn(d: &mut Written, item: &str) -> Result<(), String> {
    let (key, value) = item.split_once(':').unwrap_or((item, ""));
    let field = match key {
        "after" => &mut d.after,
        "rejoins" => &mut d.rejoins,
        _ => return step(&mut d.detour.steps, item),
    };
    let (name, _) = backticked(value.trim()).ok_or(format!("`{key}` names a step of the main way between backticks"))?;
    once(field, &format!("`{key}` is written twice"), name)
}

fn header(j: &mut Journey, item: &str) -> Result<(), String> {
    let (key, value) = item.split_once(':').ok_or_else(|| format!("unreadable: {item}"))?;
    let key = key.trim();
    let field = match key {
        "who" => &mut j.who,
        "goal" => &mut j.goal,
        other => return Err(format!("unknown key `{other}`, expected who or goal")),
    };
    if value.trim().is_empty() {
        return Err(format!("`{key}` is empty"));
    }
    once(field, &format!("`{key}` is written twice"), value)
}

fn step(steps: &mut Vec<Step>, item: &str) -> Result<(), String> {
    let (name, rest) = backticked(item).ok_or("a step starts with a feature, or one rule of it, between backticks")?;
    let (at, rule) = name.split_once('.').map_or((name, None), |(at, rule)| (at, Some(rule)));
    if !is_feature(at) || !rule.is_none_or(is_name) {
        return Err(format!("`{name}` is not a feature nor one of its rules: write feature/<name> or feature/<name>.<rule>"));
    }
    let text = rest
        .strip_prefix(':')
        .map(str::trim)
        .filter(|t| !t.is_empty())
        .ok_or(format!("`{name}` does not say what the person does there, after a colon"))?;
    let step = Step { at: at.into(), rule: rule.map(Into::into), text: text.into() };
    if steps.contains(&step) {
        return Err(format!("the same step is written twice: `{name}`"));
    }
    steps.push(step);
    Ok(())
}

fn incomplete(j: &Journey) -> Vec<String> {
    let need = [
        (!j.title.is_empty(), "no title"),
        (!j.who.is_empty(), "nobody takes it: `- who: …`"),
        (!j.goal.is_empty(), "no goal: say what the person came for, `- goal: …`"),
        (j.steps.len() > 1, "fewer than two steps: a journey goes from one place to another"),
    ];
    need.into_iter().filter(|(ok, _)| !ok).map(|(_, what)| what.into()).collect()
}
