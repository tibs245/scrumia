//! What a brick says of its maturity: aspects somebody looked at or set aside, and who confirmed.
//! All of it is optional. It is read whether or not a module counts it.

use crate::brick::{backticked, is_id, is_name, parenthesised};
use crate::word::words;
use serde::Serialize;

words!(
    /// What was decided of an aspect. Nothing written is a fourth case: nobody looked.
    Status { Treated = "treated", Ignored = "ignored", Irrelevant = "irrelevant" }
);

#[derive(Clone, Debug, PartialEq, Serialize)]
pub struct Assessed {
    pub aspect: String,
    pub status: Status,
    pub reason: String,
    pub impact: Option<u8>,
    pub probability: Option<u8>,
}

#[derive(Clone, Debug, PartialEq, Serialize)]
pub struct Confirmed {
    pub who: String,
    /// `2027-01-05`.
    pub day: String,
    /// The brick and each one it includes, with its text at that moment.
    pub marks: Vec<(String, String)>,
}

const CONFIRMED: &str = "confirmed";

/// A level somebody chose, from 1 to 4.
pub fn level(text: &str) -> Result<u8, String> {
    match text.trim().parse() {
        Ok(n @ 1..=4) => Ok(n),
        _ => Err(format!("`{}` is not a level: it goes from 1 to 4", text.trim())),
    }
}

/// `security`, `errors`, before the colon of a rule or of the title of a group.
pub(crate) fn answered(s: &str) -> Result<(Vec<String>, &str), String> {
    let (all, rest) = crate::brick::listed(s, "answers ", "answered twice")?;
    match all.iter().find(|a| !is_name(a)) {
        Some(a) => Err(format!("`{a}` is not the name of an aspect")),
        None => Ok((all, rest)),
    }
}
pub(crate) fn render_answered(all: &[String]) -> String {
    crate::brick::render_listed("answers", all)
}

/// One line of the section: an aspect, or the confirmation.
pub(crate) fn read(item: &str, all: &mut Vec<Assessed>, confirmed: &mut Option<Confirmed>) -> Result<(), String> {
    let (name, rest) = backticked(item).ok_or("an assessment starts with the name of an aspect between backticks")?;
    if name == CONFIRMED && rest.starts_with(':') {
        if confirmed.is_some() {
            return Err("it is confirmed twice".into());
        }
        *confirmed = Some(confirmation(rest[1..].trim())?);
        return Ok(());
    }
    if !is_name(name) {
        return Err(format!("`{name}` is not a name: lowercase letters, digits and hyphens"));
    }
    if all.iter().any(|a| a.aspect == name) {
        return Err(format!("`{name}` is assessed twice"));
    }
    let (status, rest) = parenthesised(rest);
    let status = Status::read("a status", status.unwrap_or_default())?;
    let text = rest.strip_prefix(':').map(str::trim).ok_or_else(|| format!("`{name}` has no text after a colon"))?;
    let (reason, impact, probability) = levels(text)?;
    if reason.is_empty() && status != Status::Treated {
        return Err(format!("`{name}` is {status}: say why"));
    }
    if text.is_empty() {
        return Err(format!("`{name}` has no text after a colon"));
    }
    all.push(Assessed { aspect: name.into(), status, reason: reason.into(), impact, probability });
    Ok(())
}

/// The reason, then `Impact 2, probability 1.`, or one of them alone.
fn levels(text: &str) -> Result<(&str, Option<u8>, Option<u8>), String> {
    let end = text.trim_end_matches('.');
    let last = |word: &str| end.rfind(word).filter(|at| *at == 0 || end[..*at].ends_with(' '));
    let of =
        |at: usize, word: &str| end[at + word.len()..].trim().chars().all(|c| c.is_ascii_digit()).then(|| level(&end[at + word.len()..]));
    if let Some(at) = last("Impact ") {
        if let Some((impact, probability)) = end[at + 7..].split_once(", probability ") {
            return Ok((text[..at].trim(), Some(level(impact)?), Some(level(probability)?)));
        }
        if let Some(impact) = of(at, "Impact ") {
            return Ok((text[..at].trim(), Some(impact?), None));
        }
    }
    if let Some(at) = last("Probability ") {
        if let Some(probability) = of(at, "Probability ") {
            return Ok((text[..at].trim(), None, Some(probability?)));
        }
    }
    Ok((text, None, None))
}

/// `A. Person, 2027-01-05. feature/till@9c0d1e2f, constraint/names-not-numbers@1a2b3c4d.`
fn confirmation(text: &str) -> Result<Confirmed, String> {
    let wrong = || "a confirmation is `- `confirmed`: <who>, <2027-01-05>. <kind/name>@<fingerprint>, …`".to_string();
    let (said, marks) = text.trim_end_matches('.').rsplit_once(". ").ok_or_else(wrong)?;
    let (who, day) = said.rsplit_once(", ").ok_or_else(wrong)?;
    let dated = day.len() == 10 && day.bytes().enumerate().all(|(n, b)| if n == 4 || n == 7 { b == b'-' } else { b.is_ascii_digit() });
    let mark = |m: &str| {
        let (id, print) = m.trim().split_once('@')?;
        let own = crate::module::split(id).map_or(id, |(_, own)| own);
        (is_id(own) && print.len() == 8 && print.bytes().all(|b| b.is_ascii_hexdigit())).then(|| (id.to_string(), print.to_string()))
    };
    let marks: Option<Vec<_>> = marks.split(',').map(mark).collect();
    match marks {
        Some(marks) if dated && !who.trim().is_empty() => Ok(Confirmed { who: who.trim().into(), day: day.into(), marks }),
        _ => Err(wrong()),
    }
}

pub(crate) fn render(all: &[Assessed], confirmed: Option<&Confirmed>) -> String {
    let mut out = String::new();
    for a in all {
        let levels = match (a.impact, a.probability) {
            (Some(i), Some(p)) => format!("Impact {i}, probability {p}."),
            (Some(i), None) => format!("Impact {i}."),
            (None, Some(p)) => format!("Probability {p}."),
            (None, None) => String::new(),
        };
        let said: Vec<&str> = [a.reason.as_str(), &levels].into_iter().filter(|s| !s.is_empty()).collect();
        out += &format!("- `{}` ({}): {}\n", a.aspect, a.status, said.join(" "));
    }
    if let Some(c) = confirmed {
        let marks: Vec<_> = c.marks.iter().map(|(id, print)| format!("{id}@{print}")).collect();
        out += &format!("- `{CONFIRMED}`: {}, {}. {}.\n", c.who, c.day, marks.join(", "));
    }
    if out.is_empty() {
        out
    } else {
        format!("\n## Assessment\n\n{out}")
    }
}
