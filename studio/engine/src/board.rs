//! The tickets of the project, read where they live. `scrumia-board` is the one reader of
//! a GitHub board: a second one here would forget what that one learnt (hidden pages, a
//! late index), and the two would disagree.

use crate::module::{self, is_web};
use serde::{Deserialize, Serialize};
use std::path::Path;

/// How the tickets can be shown, and where they can be read from.
pub const SHOWN: [&str; 2] = ["board", "sprints"];
pub const FROM: [&str; 1] = ["github"];

#[derive(Clone, Debug, PartialEq, Serialize)]
pub struct Tickets {
    pub from: String,
    pub shown: String,
    pub module: Option<String>,
}

#[derive(Debug, Default, PartialEq, Serialize)]
pub struct Board {
    /// The tracker's own columns in its own order, the empty ones included.
    pub columns: Vec<Column>,
    /// Closed without being finished: not work, and not hidden either.
    pub closed: Vec<Ticket>,
    pub discussions: Vec<Ticket>,
    pub read: usize,
    pub total: usize,
    pub finished: bool,
}

#[derive(Debug, PartialEq, Serialize)]
pub struct Column {
    pub name: String,
    pub tickets: Vec<Ticket>,
}

#[derive(Clone, Debug, PartialEq, Serialize, Deserialize)]
pub struct Ticket {
    /// A draft has no number and no address.
    pub number: Option<u64>,
    pub title: String,
    #[serde(default)]
    pub status: Option<String>,
    #[serde(default)]
    pub labels: Vec<String>,
    #[serde(default)]
    pub milestone: Option<String>,
    #[serde(default)]
    pub due: Option<String>,
    #[serde(default)]
    pub url: Option<String>,
}

#[derive(Deserialize)]
struct Answer {
    count: usize,
    total_matching: usize,
    #[serde(default)]
    order: Vec<String>,
    columns: Vec<Group>,
    closed_without_pr: Vec<Ticket>,
    discussions: Vec<Ticket>,
}
#[derive(Deserialize)]
struct Group {
    status: String,
    items: Vec<Ticket>,
}

/// Reaches the network: only ever called when the person opens the tickets.
pub fn read(root: &Path, finished: bool) -> Result<Board, String> {
    let args: &[&str] = if finished { &["read", "--all"] } else { &["read"] };
    let out = module::run("scrumia-board", "The module that reads the tickets", root, args, &[])?;
    let answer = String::from_utf8_lossy(&out.stdout);
    match parse(&answer, finished) {
        Err(_) if answer.trim().is_empty() => Err(String::from_utf8_lossy(&out.stderr).trim().to_string()),
        other => other,
    }
}

pub fn parse(answer: &str, finished: bool) -> Result<Board, String> {
    let value: serde_json::Value = serde_json::from_str(answer).map_err(|e| format!("The answer of the tracker could not be read: {e}"))?;
    if value["ok"] != true {
        return Err(value["error"].as_str().unwrap_or("The tracker did not say why.").to_string());
    }
    let a: Answer = serde_json::from_value(value).map_err(|e| format!("The answer of the tracker could not be read: {e}"))?;
    let clean = |all: Vec<Ticket>| -> Vec<Ticket> { all.into_iter().map(|t| Ticket { url: t.url.filter(|u| is_web(u)), ..t }).collect() };
    // Finished tickets were not asked for: an empty column would say there are none.
    let mut columns: Vec<Column> = a.order.into_iter().filter(|name| finished || !name.eq_ignore_ascii_case("done")).map(|name| Column { name, tickets: vec![] }).collect();
    for g in a.columns {
        let tickets = clean(g.items);
        match columns.iter_mut().find(|c| c.name.eq_ignore_ascii_case(&g.status)) {
            Some(c) => c.tickets.extend(tickets),
            // A column added on the tracker since the project was set up still shows.
            None => columns.push(Column { name: g.status, tickets }),
        }
    }
    Ok(Board { columns, closed: clean(a.closed_without_pr), discussions: clean(a.discussions), read: a.count, total: a.total_matching, finished })
}

impl Board {
    pub fn holds(&self, address: &str) -> bool {
        self.columns.iter().flat_map(|c| &c.tickets).chain(&self.closed).chain(&self.discussions).any(|t| t.url.as_deref() == Some(address))
    }
}
