//! What only the meeting of several tickets shows, before a sprint starts. It decides nothing.
//! `specs/bricks/mechanism/sprint-design.md`

use crate::footprint::Footprint;
use crate::gh::gh;
use crate::json::list;
use crate::settings::Repository;
use crate::ticket::{id, ids, shown};
use serde_json::{json, Value};
use std::path::Path;

/// How many tickets of one sprint are read.
const LIMIT: &str = "200";

/// The issues are read and not the board: what a ticket already started changes counts too.
/// Surfaces are looked for from the working directory, which has to be the root of the project.
pub fn crossed(repository: &Repository, milestones: &[String]) -> Result<Value, String> {
    if milestones.is_empty() {
        return Err("overlap: --milestone <sprint> is required — the whole backlog is not a batch".into());
    }
    let mut issues: Vec<Value> = vec![];
    let mut truncated = false;
    for milestone in milestones {
        let fields = "number,title,body,milestone";
        let args = ["issue", "list", "--repo", &repository.path, "--milestone", milestone, "--state", "open", "--limit", LIMIT];
        let said = gh(&[&args[..], &["--json", fields]].concat()).json();
        let said = said.map_err(|why| format!("issue list failed for milestone '{milestone}': {why}"))?;
        truncated |= LIMIT.parse().is_ok_and(|limit: usize| list(&said).len() >= limit);
        issues.extend_from_slice(list(&said));
    }
    let specs = specs_root();
    let mut findings = vec![];
    let mut read: Vec<(&Value, Footprint)> = vec![];
    let mut details = vec![];
    for issue in &issues {
        let number = &issue["number"];
        let footprint = Footprint::read(issue["body"].as_str().unwrap_or_default());
        details.push(
            json!({"id": id(number), "shown": shown(number), "number": number, "title": issue["title"], "milestone": issue["milestone"]["title"], "footprint": footprint.is_some()}),
        );
        let Some(mut footprint) = footprint else {
            findings.push(found("no_footprint", &[number], "no Footprint section in the issue body".into()));
            continue;
        };
        footprint.surfaces = footprint.surfaces.iter().map(|s| located(s, &specs)).collect();
        let gone = footprint.surfaces.iter().filter(|s| is_path(s) && !Path::new(s.trim_matches('`')).exists());
        findings.extend(gone.map(|s| found("stale_surface", &[number], format!("{s} does not exist in the tree"))));
        read.push((number, footprint));
    }
    for (at, a) in read.iter().enumerate() {
        for b in &read[at + 1..] {
            findings.extend(between(a, b));
        }
    }
    let tickets = ids(issues.iter().map(|issue| &issue["number"]));
    Ok(json!({"ok": true, "surface": "issues", "count": tickets.len(), "tickets": tickets, "truncated": truncated,
              "details": details, "findings": findings, "decides": "nothing"}))
}

fn found(kind: &str, tickets: &[&Value], detail: String) -> Value {
    json!({"kind": kind, "tickets": ids(tickets.iter().copied()), "detail": detail})
}

type Ticket<'a> = (&'a Value, Footprint);

fn between(a: &Ticket, b: &Ticket) -> Vec<Value> {
    let pair = [a.0, b.0];
    let mut all = vec![];
    for (one, other) in pairs(&a.1.surfaces, &b.1.surfaces) {
        // Two tickets may change one spec, each its own rule.
        if same_surface(one, other) && ![one, other].iter().any(|s| plain(s).ends_with(".md")) {
            all.push(found("shared_surface", &pair, format!("{one} ~ {other}")));
        }
    }
    for (x, y) in [(a, b), (b, a)] {
        let used: Vec<String> = y.1.reuses.iter().chain(&y.1.surfaces).cloned().collect();
        for (gone, used) in pairs(&x.1.retires, &used) {
            let name = symbol(gone);
            if !name.is_empty() && (plain(used).contains(&name) || plain(gone).contains(&symbol(used))) {
                let (x, y) = (x.0, y.0);
                all.push(found("retired_while_reused", &[x, y], format!("#{x} retires {gone}; #{y} reuses {used}")));
            }
        }
    }
    for (one, other) in pairs(&a.1.creates, &b.1.creates) {
        if !symbol(one).is_empty() && symbol(one) == symbol(other) {
            all.push(found("duplicate_creation", &pair, format!("{one} ~ {other}")));
        }
    }
    all
}

fn pairs<'a>(a: &'a [String], b: &'a [String]) -> impl Iterator<Item = (&'a str, &'a str)> {
    a.iter().flat_map(move |x| b.iter().map(move |y| (x.as_str(), y.as_str())))
}

/// Where the project says its specs are; empty when it does not.
fn specs_root() -> String {
    let said = std::fs::read("CLAUDE.md").unwrap_or_default();
    let said = String::from_utf8_lossy(&said);
    let root = said.lines().find_map(|line| line.strip_prefix("specs_root:")?.split_whitespace().next());
    root.unwrap_or_default().trim_end_matches('/').into()
}

/// A composed spec is cited by its name, `feature/checkout.vat-by-country`, which is no path.
fn located(surface: &str, specs: &str) -> String {
    let brick = format!("{specs}/{}.md", surface.split('.').next().unwrap_or_default());
    if specs.is_empty() || Path::new(surface).exists() || !Path::new(&brick).is_file() {
        return surface.into();
    }
    brick
}

fn plain(text: &str) -> String {
    text.split(|c: char| c == '`' || c.is_whitespace()).filter(|w| !w.is_empty()).collect::<Vec<_>>().join(" ").to_lowercase()
}

/// What an item is called, without where it is nor what is said of it.
fn symbol(text: &str) -> String {
    let text = plain(text);
    let first = text.split(|c: char| c.is_whitespace() || c == '(' || c == '§').next().unwrap_or_default();
    first.rsplit('/').next().unwrap_or_default().into()
}

fn is_path(text: &str) -> bool {
    text.contains('/') && !text.trim().contains(' ') && !text.contains('§')
}

fn same_surface(a: &str, b: &str) -> bool {
    let (a, b) = (plain(a), plain(b));
    let (a, b) = (a.trim_end_matches('/'), b.trim_end_matches('/'));
    let under = |a: &str, b: &str| a.strip_prefix(b).is_some_and(|rest| rest.starts_with('/'));
    a == b || under(a, b) || under(b, a)
}
