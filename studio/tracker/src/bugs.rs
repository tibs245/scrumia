//! The bugs, by the feature they name. The issues are read and not the board: one that somebody
//! reported and nobody put on it is still a bug.

use crate::gh::gh;
use crate::json::names;
use crate::settings::Repository;
use crate::ticket::{id, ids, shown};
use serde_json::{json, Value};
use std::collections::BTreeMap;
use time::{Duration, OffsetDateTime};

const RECENT: Duration = Duration::hours(120);
const PAGE: usize = 100;
const PAGES: usize = 20;
/// What a ticket only waits for, or asks to check again, is not where the bug is.
const ELSEWHERE: [&str; 2] = ["Has to land first", "Features to check again"];

pub fn counted(repository: &Repository, feature: &str, recent: bool) -> Result<Value, String> {
    let since = recent.then(|| written(OffsetDateTime::now_utc() - RECENT));
    let (all, truncated) = listed(repository, since.as_deref())?;
    let wanted = if feature.is_empty() || feature.starts_with("feature/") { feature.into() } else { format!("feature/{feature}") };
    let bugs = all.iter().filter(|i| i["pull_request"].is_null() && names(&i["labels"]).iter().any(|l| says_bug(l)));
    let bugs = bugs.map(|bug| Bug { bug, features: named(&format!("{}\n{}", bug["title"].as_str().unwrap_or_default(), body(bug))) });
    let bugs: Vec<Bug> = bugs.filter(|b| wanted.is_empty() || b.features.contains(&wanted)).collect();
    Ok(match since {
        None => open(&bugs, &wanted, truncated),
        Some(since) => latest(bugs, &since, truncated),
    })
}

/// As GitHub writes a date, so that two are compared as they are.
fn written(at: OffsetDateTime) -> String {
    let (day, hour) = (at.date(), at.time());
    format!("{:04}-{:02}-{:02}T{:02}:{:02}:{:02}Z", day.year(), u8::from(day.month()), day.day(), hour.hour(), hour.minute(), hour.second())
}

/// Page after page, and whether some were left unread.
fn listed(repository: &Repository, since: Option<&str>) -> Result<(Vec<Value>, bool), String> {
    let query = if since.is_some() { "state=all&sort=created&direction=desc" } else { "state=open" };
    let mut all = vec![];
    for page in 1..=PAGES {
        let said = gh(&["api", &format!("repos/{}/issues?{query}&per_page={PAGE}&page={page}", repository.path)]).json();
        let said = said.map_err(|why| format!("issue list failed: {why}"))?;
        let Value::Array(said) = said else { return Err("issue list failed: not a list".into()) };
        // The newest come first: past one that is too old, so are all the others.
        let ends = said.len() < PAGE || since.is_some_and(|since| said.last().is_some_and(|last| created(last) < since));
        all.extend(said);
        if ends {
            return Ok((all, false));
        }
    }
    Ok((all, true))
}

fn created(issue: &Value) -> &str {
    issue["created_at"].as_str().unwrap_or_default()
}

fn body(issue: &Value) -> &str {
    issue["body"].as_str().unwrap_or_default()
}

struct Bug<'a> {
    bug: &'a Value,
    features: Vec<String>,
}

fn unnamed(bugs: &[Bug]) -> Vec<Value> {
    bugs.iter().filter(|b| b.features.is_empty()).map(|b| id(&b.bug["number"])).collect()
}

fn open(bugs: &[Bug], wanted: &str, truncated: bool) -> Value {
    let mut by_feature: BTreeMap<&str, Vec<&Value>> = BTreeMap::new();
    for bug in bugs {
        for feature in bug.features.iter().filter(|f| wanted.is_empty() || *f == wanted) {
            by_feature.entry(feature).or_default().push(&bug.bug["number"]);
        }
    }
    let mut by_feature: Vec<_> = by_feature.into_iter().collect();
    by_feature.sort_by_key(|(_, tickets)| std::cmp::Reverse(tickets.len()));
    let one = |(feature, tickets): &(&str, Vec<&Value>)| json!({"feature": feature, "count": tickets.len(), "tickets": ids(tickets.iter().copied())});
    let told = |b: &Bug| json!({"id": id(&b.bug["number"]), "shown": shown(&b.bug["number"]), "number": b.bug["number"], "title": b.bug["title"], "url": b.bug["html_url"], "features": b.features});
    json!({"ok": true, "surface": "issues", "states": "open", "count": bugs.len(), "truncated": truncated,
           "by_feature": by_feature.iter().map(one).collect::<Vec<_>>(), "unnamed": unnamed(bugs),
           "bugs": bugs.iter().map(told).collect::<Vec<_>>()})
}

fn latest(bugs: Vec<Bug>, since: &str, truncated: bool) -> Value {
    // Closed as not planned or as a duplicate: it was no bug, or it is counted already.
    let counts = |b: &Bug| created(b.bug) >= since && !["not_planned", "duplicate"].iter().any(|why| b.bug["state_reason"] == *why);
    let bugs: Vec<Bug> = bugs.into_iter().filter(counts).collect();
    let told = |b: &Bug| {
        json!({"id": id(&b.bug["number"]), "shown": shown(&b.bug["number"]), "number": b.bug["number"], "title": b.bug["title"], "url": b.bug["html_url"], "state": b.bug["state"],
               "created_at": b.bug["created_at"], "features": b.features,
               "impact": level(body(b.bug), "impact"), "probability": level(body(b.bug), "probability")})
    };
    json!({"ok": true, "surface": "issues", "states": "all", "since": since, "truncated": truncated,
           "bugs": bugs.iter().map(told).collect::<Vec<_>>(), "unnamed": unnamed(&bugs)})
}

/// `bug`, `type: Bug`, `bugs`, and not `debug`, nor `f/bug-report`, which names a feature.
fn says_bug(label: &str) -> bool {
    !label.starts_with("f/")
        && label.split(|c: char| !c.is_ascii_alphabetic()).any(|word| word.eq_ignore_ascii_case("bug") || word.eq_ignore_ascii_case("bugs"))
}

/// The features a text names, as `feature/pay`, `feature/pay.once` or `features/business/pay`.
fn named(text: &str) -> Vec<String> {
    let mut elsewhere = false;
    let mut found = vec![];
    for line in text.lines() {
        if let Some(title) = line.strip_prefix("## ") {
            elsewhere = ELSEWHERE.contains(&title);
        }
        if !elsewhere {
            found.extend(named_in(line));
        }
    }
    found.sort_unstable();
    found.dedup();
    found
}

fn named_in(line: &str) -> Vec<String> {
    const WORD: &str = "feature";
    let part = |text: &str| text.find(|c: char| !(c.is_ascii_lowercase() || c.is_ascii_digit() || c == '-')).unwrap_or(text.len());
    let name = |after: &str| {
        let after = match after.strip_prefix("s/") {
            Some(folder) => folder[part(folder)..].strip_prefix('/').filter(|_| part(folder) > 0)?,
            None => after.strip_prefix('/')?,
        };
        let name = after[..part(after)].split("--").next()?.trim_end_matches('-');
        // How much of the line it leaves is what comes after it.
        (!name.is_empty() && !name.starts_with('-')).then(|| (name.to_string(), after.len() - name.len()))
    };
    let (mut found, mut at) = (vec![], 0);
    while let Some(next) = line[at..].find(WORD) {
        let start = at + next;
        at = start + WORD.len();
        let within = line[..start].ends_with(|c: char| c.is_ascii_alphanumeric() || c == '_' || c == '-');
        if let Some((name, left)) = name(&line[at..]).filter(|_| !within) {
            found.push(format!("feature/{name}"));
            at = line.len() - left;
        }
    }
    found
}

/// `**Impact**: 3`, `- Impact : 3`. Anything but 1 to 4 is no level.
fn level(body: &str, word: &str) -> Option<u8> {
    body.lines().find_map(|line| {
        let line: String = line.chars().filter(|c| !matches!(c, '*' | '_' | '`')).collect();
        let line = line.trim();
        let (key, value) = line.strip_prefix("- ").unwrap_or(line).split_once(':')?;
        let value = value.trim().parse().ok().filter(|n| (1..=4).contains(n));
        value.filter(|_| key.trim().eq_ignore_ascii_case(word))
    })
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn a_feature_is_named_in_every_way_a_ticket_writes_it() {
        for (text, names) in [
            ("feature/pay.once and `feature/basket`", &["feature/basket", "feature/pay"][..]),
            ("specs/bricks/feature/pay.md, features/business/pay-later/business.md", &["feature/pay", "feature/pay-later"]),
            ("myfeature/a my-feature/b my_feature/c features/d feature/-e Feature/f", &[]),
            ("feature/feature/g feature/h--i feature/j-", &["feature/feature", "feature/h", "feature/j"]),
            ("## Has to land first\r\nfeature/k\r\n## Next\r\nfeature/l é", &["feature/l"]),
        ] {
            assert_eq!(named(text), names, "{text}");
        }
    }

    #[test]
    fn a_level_is_one_to_four_on_a_line_of_its_own() {
        for (line, read) in [
            ("**Impact**: 3", Some(3)),
            ("-  IMPACT :  2 \r", Some(2)),
            ("- `Impact`: 1", Some(1)),
            ("Impact: 5", None),
            ("Impact: 1-4", None),
            ("the impact: 2", None),
            ("Impact: high\nImpact: 4", Some(4)),
        ] {
            assert_eq!(level(line, "impact"), read, "{line}");
        }
    }

    #[test]
    fn a_date_is_written_as_github_writes_it() {
        assert_eq!(written(OffsetDateTime::UNIX_EPOCH + Duration::seconds(1_000_000_000)), "2001-09-09T01:46:40Z");
    }
}
