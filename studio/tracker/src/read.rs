//! The board, by column, with what is no work waiting to be started set apart.

use crate::gh::{gh, graphql};
use crate::json::list;
use crate::settings::{Board, Repository};
use crate::ticket::Said;
use crate::Notes;
use serde_json::{json, Map, Value};
use std::collections::{BTreeMap, BTreeSet};
use std::time::Duration;

/// The number of cards read when nobody says.
const LIMIT: &str = "200";
/// What waits for an answer and not for work: `specs/bricks/data/github-labels.md`.
const DISCUSSION: &str = "discussion";

#[derive(Clone, Debug, PartialEq, Eq)]
pub enum Cards {
    /// Those that are not done.
    Live,
    /// Those at the step `ready`.
    Ready,
    All,
    /// In the words of GitHub's search.
    Matching(String),
}

/// Which cards are read.
#[derive(Clone, Debug)]
pub struct Scope {
    pub cards: Cards,
    /// Of this sprint alone; empty for all of them.
    pub milestone: String,
    pub limit: String,
    /// With the text of each, and the colours of their labels.
    pub bodies: bool,
}

impl Default for Scope {
    fn default() -> Self {
        Self { cards: Cards::Live, milestone: String::new(), limit: LIMIT.into(), bodies: false }
    }
}

impl Scope {
    pub(crate) fn ready(milestone: &str) -> Self {
        Self { cards: Cards::Ready, milestone: milestone.into(), ..Self::default() }
    }

    /// In the words of GitHub's search; empty for every card.
    fn query(&self, board: &Board) -> String {
        let cards = match &self.cards {
            Cards::All => String::new(),
            Cards::Matching(words) => words.clone(),
            Cards::Ready => format!("status:\"{}\"", board.column_of("ready")),
            Cards::Live => match board.done() {
                done if done.contains(char::is_whitespace) => format!("-status:\"{done}\""),
                done => format!("-status:{done}"),
            },
        };
        let sprint = if self.milestone.is_empty() { String::new() } else { format!("milestone:\"{}\"", self.milestone) };
        [cards, sprint].into_iter().filter(|part| !part.is_empty()).collect::<Vec<_>>().join(" ")
    }
}

struct Items {
    items: Vec<Value>,
    /// How many match, whatever the limit kept.
    total: u64,
}

fn asked(board: &Board, query: &str, limit: &str) -> crate::gh::Said {
    let mut args = vec!["project", "item-list", &board.number, "--owner", &board.owner, "--limit", limit];
    if !query.is_empty() {
        args.extend(["--query", query]);
    }
    args.extend(["--format", "json"]);
    gh(&args)
}

fn items(board: &Board, query: &str, limit: &str) -> Result<Items, String> {
    let said = asked(board, query, limit).json()?;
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
fn settled(board: &Board, query: &str, limit: &str, first: Items, notes: &mut Notes) -> Items {
    let (most, mut delay) = patience();
    let mut last = first;
    for again in 1..=most {
        std::thread::sleep(Duration::try_from_secs_f64(delay).unwrap_or_default());
        let next = match items(board, query, limit) {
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
            "query '{query}' moved from {before} to {} items on retry {again} — the project search index may still be catching up",
            last.total
        ));
        delay *= 2.0;
    }
    last
}

/// A filter that is wrong and one that matches nothing both answer nothing: only asking without
/// it tells them apart.
fn is_suspect(board: &Board, query: &str, notes: &mut Notes) -> bool {
    let whole = asked(board, "", "1").json().ok().and_then(|said| said["totalCount"].as_u64()).unwrap_or(0);
    if whole > 0 {
        notes.push(format!("query '{query}' matched 0 of {whole} items — a typo, an unknown column or milestone, and a genuinely empty result all look like this; verify before reporting nothing to do"));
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
fn issues(repository: &Repository, items: &[Value], colours: bool) -> Result<Issues, String> {
    let is_one = |i: &&Value| ["Issue", "PullRequest"].iter().any(|kind| i["content"]["type"] == *kind);
    let numbers: BTreeSet<u64> = items.iter().filter(is_one).filter_map(number_of).collect();
    if numbers.is_empty() {
        return Ok(Issues::default());
    }
    let labels = if colours { "labels(first:20){ nodes { name color } }" } else { "" };
    let one = |n| {
        format!(" n{n}: issueOrPullRequest(number:{n}){{ ... on Issue {{ number state stateReason {labels} }} ... on PullRequest {{ number state {labels} }} }}")
    };
    let fields: String = numbers.into_iter().map(one).collect();
    let query = format!("query($owner:String!,$repo:String!){{ repository(owner:$owner,name:$repo){{{fields} }} }}");
    let (owner, repo) = (format!("owner={}", repository.owner), format!("repo={}", repository.name));
    // One issue that cannot be read is an error, and the others are still in the answer.
    let answer = graphql(&query, &[("-f", &owner), ("-f", &repo)]);
    let said: Value = serde_json::from_str(&answer.out).unwrap_or_default();
    // Without them, a closed ticket would read as work in progress.
    let all = said["data"]["repository"].as_object();
    let all = all.ok_or_else(|| format!("the state of the issues could not be read: {}", answer.all()))?;
    let state = |i: &Value| Some((i["number"].as_u64()?, (i["state"].clone(), i["stateReason"].clone())));
    let painted = all.values().flat_map(|i| list(&i["labels"]["nodes"]));
    Ok(Issues {
        states: all.values().filter_map(state).collect(),
        colours: painted.filter_map(|l| Some((l["name"].as_str()?.into(), l["color"].clone()))).collect(),
    })
}

pub fn read(repository: &Repository, board: &Board, scope: &Scope, notes: &mut Notes) -> Result<Value, String> {
    board.needed_number()?;
    let query = &scope.query(board);
    let filtered = !query.is_empty();
    let first = items(board, query, &scope.limit).map_err(|why| format!("item-list failed: {why}"))?;
    let found = if filtered && !first.items.is_empty() { settled(board, query, &scope.limit, first, notes) } else { first };
    let count = found.items.len();
    let suspect = filtered && count == 0 && is_suspect(board, query, notes);
    let truncated = (count as u64) < found.total;
    if truncated {
        notes.push(format!("showing {count} of {} matching items — raise --limit, or narrow with --milestone or --query", found.total));
    }
    let issues = issues(repository, &found.items, scope.bodies)?;
    let unread = found.items.iter().filter_map(number_of).filter(|n| !issues.states.contains_key(n)).count();
    if unread > 0 {
        notes.push(format!(
            "the state of {unread} ticket(s) could not be read: theirs is null, and one that is closed may be among those in progress"
        ));
    }
    let sorted = sorted(&found.items, &issues, &board.done(), scope.bodies);

    let mut told = json!({
        "ok": true,
        "query": filtered.then_some(query),
        "query_was_explicit": matches!(scope.cards, Cards::Ready | Cards::Matching(_)),
        "count": count,
        "total_matching": found.total,
        "truncated": truncated,
        "filter_suspect": suspect,
        "closed_without_pr_count": sorted.unmerged.len(),
        "discussion_count": sorted.discussions.len(),
        "order": board.order(),
        "columns": sorted.columns.into_iter().map(|(status, items)| {
            let step = status.as_deref().and_then(|column| board.step_of(column));
            json!({"status": status.as_deref().unwrap_or(NO_STATUS), "step": step, "count": items.len(), "items": items})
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
        let labels: Vec<&str> = list(&item["labels"]).iter().filter_map(Value::as_str).collect();
        let is_discussion = labels.contains(&DISCUSSION);
        let (content, sprint) = (&item["content"], &item["milestone"]);
        let ticket = Said {
            number: &content["number"],
            title: &item["title"],
            kind: &content["type"],
            labels,
            state,
            reason,
            url: &content["url"],
            milestone: &sprint["title"],
            due: &sprint["dueOn"],
        };
        let mut told = ticket.told();
        if bodies {
            told["body"] = item["content"]["body"].as_str().unwrap_or_default().into();
        }
        let status = item["status"].as_str();
        // GitHub puts every closed ticket in Done, given up or not.
        let given_up = reason == "NOT_PLANNED" || reason == "DUPLICATE";
        // The label first: a settled discussion is closed and never had a pull request, so its
        // state alone would file it as an abandoned ticket.
        let apart = if is_discussion {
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
