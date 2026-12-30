//! The board, by column, with what is no work waiting to be started set apart.

use crate::gh::{gh, graphql, Said};
use crate::json::list;
use crate::settings::{Board, Repository};
use crate::Notes;
use serde_json::{json, Map, Value};
use std::collections::{BTreeMap, BTreeSet};
use std::time::Duration;

const LIMIT: &str = "200";
/// What waits for an answer and not for work: `specs/bricks/data/github-labels.md`.
const DISCUSSION: &str = "discussion";

/// Which cards are read.
#[derive(Clone, Debug)]
pub struct Scope {
    /// In the words of GitHub's search; empty for every card.
    pub query: String,
    /// The caller wrote it.
    pub explicit: bool,
    pub limit: String,
    /// With the text of each, and the colours of their labels.
    pub bodies: bool,
}

impl Default for Scope {
    fn default() -> Self {
        Self { query: "-status:Done".into(), explicit: false, limit: LIMIT.into(), bodies: false }
    }
}

impl Scope {
    pub(crate) fn ready(board: &Board, milestone: &str) -> Self {
        let within = if milestone.is_empty() { String::new() } else { format!(" milestone:\"{milestone}\"") };
        Self { query: format!("status:\"{}\"{within}", board.column_of("ready")), explicit: true, ..Self::default() }
    }
}

struct Items {
    items: Vec<Value>,
    /// How many match, whatever the limit kept.
    total: u64,
}

fn asked(board: &Board, query: &str, limit: &str) -> Said {
    let mut args = vec!["project", "item-list", &board.number, "--owner", &board.owner, "--limit", limit];
    if !query.is_empty() {
        args.extend(["--query", query]);
    }
    args.extend(["--format", "json"]);
    gh(&args)
}

fn items(board: &Board, scope: &Scope) -> Result<Items, String> {
    let said = asked(board, &scope.query, &scope.limit).json()?;
    Ok(Items { items: list(&said["items"]).to_vec(), total: said["totalCount"].as_u64().unwrap_or(0) })
}

/// How long to wait for GitHub's search to catch up, which a test shortens.
fn patience() -> (u32, f64) {
    fn set<T: std::str::FromStr>(name: &str) -> Option<T> {
        std::env::var(name).ok()?.parse().ok()
    }
    (set("SCRUMIA_BOARD_RETRY_MAX").unwrap_or(2), set("SCRUMIA_BOARD_RETRY_DELAY").unwrap_or(1.0))
}

/// The search can be late on what was just written, and a list too short looks complete: it is
/// asked again until two answers agree.
fn settled(board: &Board, scope: &Scope, first: Items, notes: &mut Notes) -> Items {
    let (most, mut delay) = patience();
    let mut last = first;
    for again in 1..=most {
        std::thread::sleep(Duration::try_from_secs_f64(delay).unwrap_or_default());
        let next = match items(board, scope) {
            Ok(next) => next,
            Err(why) => {
                notes.push(format!("confirmation retry failed, keeping the prior read: {why}"));
                break;
            }
        };
        let before = std::mem::replace(&mut last, next).total;
        if last.total == before {
            break;
        }
        notes.push(format!(
            "query '{}' moved from {before} to {} items on retry {again} — the project search index may still be catching up",
            scope.query, last.total
        ));
        delay *= 2.0;
    }
    last
}

/// A filter that is wrong and one that matches nothing both answer nothing: only asking without
/// it tells them apart.
fn is_suspect(board: &Board, scope: &Scope, notes: &mut Notes) -> bool {
    let whole = asked(board, "", "1").json().ok().and_then(|said| said["totalCount"].as_u64()).unwrap_or(0);
    if whole > 0 {
        notes.push(format!("query '{}' matched 0 of {whole} items — a typo, an unknown column or milestone, and a genuinely empty result all look like this; verify before reporting nothing to do", scope.query));
    }
    whole > 0
}

#[derive(Default)]
struct Issues {
    /// The state of each, and what it was closed for.
    states: BTreeMap<u64, (Value, Value)>,
    colours: Map<String, Value>,
}

fn number_of(item: &Value) -> Option<u64> {
    item["content"]["number"].as_u64()
}

/// The column of a card stays after its issue is closed, so the issues are asked too: in one
/// request, not one each.
fn issues(repository: &Repository, items: &[Value], colours: bool, notes: &mut Notes) -> Issues {
    let is_one = |i: &&Value| ["Issue", "PullRequest"].iter().any(|kind| i["content"]["type"] == *kind);
    let numbers: BTreeSet<u64> = items.iter().filter(is_one).filter_map(number_of).collect();
    if numbers.is_empty() {
        return Issues::default();
    }
    let labels = if colours { "labels(first:20){ nodes { name color } }" } else { "" };
    let one = |n| {
        format!(" n{n}: issueOrPullRequest(number:{n}){{ ... on Issue {{ number state stateReason {labels} }} ... on PullRequest {{ number state {labels} }} }}")
    };
    let fields: String = numbers.into_iter().map(one).collect();
    let query = format!("query($owner:String!,$repo:String!){{ repository(owner:$owner,name:$repo){{{fields} }} }}");
    let (owner, repo) = (format!("owner={}", repository.owner), format!("repo={}", repository.name));
    // One issue that cannot be read is an error, and the others are still in the answer.
    let said: Value = serde_json::from_str(&graphql(&query, &[("-f", &owner), ("-f", &repo)]).out).unwrap_or_default();
    let Some(all) = said["data"]["repository"].as_object() else {
        notes.push("issue state lookup failed — items will report state:null, closed tickets may read as live".into());
        return Issues::default();
    };
    let state = |i: &Value| Some((i["number"].as_u64()?, (i["state"].clone(), i["stateReason"].clone())));
    let painted = all.values().flat_map(|i| list(&i["labels"]["nodes"]));
    Issues {
        states: all.values().filter_map(state).collect(),
        colours: painted.filter_map(|l| Some((l["name"].as_str()?.into(), l["color"].clone()))).collect(),
    }
}

pub fn read(repository: &Repository, board: &Board, scope: &Scope, notes: &mut Notes) -> Result<Value, String> {
    board.needed_number()?;
    let filtered = !scope.query.is_empty();
    let first = items(board, scope).map_err(|why| format!("item-list failed: {why}"))?;
    let found = if filtered && !first.items.is_empty() { settled(board, scope, first, notes) } else { first };
    let count = found.items.len();
    let suspect = filtered && count == 0 && is_suspect(board, scope, notes);
    let truncated = (count as u64) < found.total;
    if truncated {
        notes.push(format!("showing {count} of {} matching items — raise --limit or narrow --query", found.total));
    }
    let issues = issues(repository, &found.items, scope.bodies, notes);
    let done = match board.column_of("done") {
        done if done == "done" => "Done".into(),
        done => done,
    };
    let sorted = sorted(&found.items, &issues, &done, scope.bodies);

    let mut told = json!({
        "ok": true,
        "query": filtered.then_some(&scope.query),
        "query_was_explicit": scope.explicit,
        "count": count,
        "total_matching": found.total,
        "truncated": truncated,
        "filter_suspect": suspect,
        "closed_without_pr_count": sorted.unmerged.len(),
        "discussion_count": sorted.discussions.len(),
        "order": board.order(),
        "columns": sorted.columns.into_iter().map(|(status, items)| {
            json!({"status": status.as_deref().unwrap_or(NO_STATUS), "count": items.len(), "items": items})
        }).collect::<Vec<_>>(),
        "discussions": sorted.discussions,
        "closed_without_pr": sorted.unmerged
    });
    if scope.bodies {
        told["label_colours"] = issues.colours.into();
    }
    Ok(told)
}

const NO_STATUS: &str = "(no status)";

/// Every item, in exactly one of the three.
#[derive(Default)]
struct Sorted {
    /// By status, the cards nobody placed first.
    columns: BTreeMap<Option<String>, Vec<Value>>,
    discussions: Vec<Value>,
    unmerged: Vec<Value>,
}

fn sorted(items: &[Value], issues: &Issues, done: &str, bodies: bool) -> Sorted {
    let mut sorted = Sorted::default();
    let unknown = (Value::Null, Value::Null);
    for item in items {
        let (state, reason) = number_of(item).and_then(|n| issues.states.get(&n)).unwrap_or(&unknown);
        let labels: Vec<&Value> = list(&item["labels"]).iter().collect();
        let mut told = json!({
            "number": item["content"]["number"], "title": item["title"], "type": item["content"]["type"], "labels": labels,
            "state": state, "state_reason": reason, "url": item["content"]["url"],
            "milestone": item["milestone"]["title"], "due": item["milestone"]["dueOn"]
        });
        if bodies {
            told["body"] = item["content"]["body"].as_str().unwrap_or_default().into();
        }
        let status = item["status"].as_str();
        // GitHub puts every closed ticket in Done, given up or not.
        let given_up = reason == "NOT_PLANNED" || reason == "DUPLICATE";
        // The label first: a settled discussion is closed and never had a pull request, so its
        // state alone would file it as an abandoned ticket.
        let apart = if labels.iter().any(|l| *l == DISCUSSION) {
            &mut sorted.discussions
        } else if state == "CLOSED" && (status != Some(done) || given_up) {
            &mut sorted.unmerged
        } else {
            sorted.columns.entry(status.map(Into::into)).or_default().push(told);
            continue;
        };
        told["status"] = status.unwrap_or(NO_STATUS).into();
        apart.push(told);
    }
    sorted
}
