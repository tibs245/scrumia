//! A path somebody takes through the screens to get what they came for: who, what for,
//! then what they do on each screen.

use crate::brick::{backticked, is_feature, is_name};
use serde::Serialize;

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

#[derive(Clone, Debug, Default, PartialEq, Serialize)]
pub struct Journey {
    pub id: String,
    pub title: String,
    pub who: String,
    pub goal: String,
    pub steps: Vec<Step>,
}

impl Journey {
    pub fn crosses(&self, brick: &str) -> bool {
        self.steps.iter().any(|s| s.at == brick)
    }
}

pub fn path(id: &str) -> String {
    format!("specs/journeys/{id}.md")
}

pub fn parse(id: &str, source: &str) -> (Journey, Vec<String>) {
    let mut j = Journey { id: id.into(), ..Journey::default() };
    let mut problems = vec![];
    let mut in_steps = false;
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
            section(&mut in_steps, name.trim())
        } else {
            match line.strip_prefix("- ") {
                Some(item) if in_steps => step(&mut j, item),
                Some(item) => header(&mut j, item),
                None => Err(format!("outside the format: {line}")),
            }
        };
        if let Err(e) = read {
            problems.push(format!("line {n}: {e}"));
        }
    }
    problems.extend(incomplete(&j));
    (j, problems)
}

fn once(field: &mut String, twice: &str, value: &str) -> Result<(), String> {
    if !field.is_empty() {
        return Err(twice.into());
    }
    *field = value.trim().into();
    Ok(())
}

fn section(in_steps: &mut bool, name: &str) -> Result<(), String> {
    if name != "Steps" {
        return Err(format!("unknown section `{name}`, expected Steps"));
    }
    if std::mem::replace(in_steps, true) {
        return Err("`Steps` is written twice".into());
    }
    Ok(())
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

fn step(j: &mut Journey, item: &str) -> Result<(), String> {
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
    if j.steps.contains(&step) {
        return Err(format!("the same step is written twice: `{name}`"));
    }
    j.steps.push(step);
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
