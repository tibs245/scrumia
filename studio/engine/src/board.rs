//! The tickets of the project, read where they live. `scrumia-board` is the one reader of
//! a GitHub board: a second one here would forget what that one learnt (hidden pages, a
//! late index), and the two would disagree.

use crate::brick;
use crate::module::{self, is_web};
use crate::proposal::{LANDS_FIRST, TO_RECHECK};
use serde::{Deserialize, Serialize};
use std::collections::BTreeMap;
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
    /// The colour the tracker gives a label, `c2e0c6`.
    pub colours: BTreeMap<String, String>,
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
    /// The bricks it names as its own work.
    #[serde(skip_deserializing)]
    pub bricks: Vec<String>,
    #[serde(default, skip_serializing)]
    body: String,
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
    #[serde(default)]
    label_colours: BTreeMap<String, String>,
}
#[derive(Deserialize)]
struct Group {
    status: String,
    items: Vec<Ticket>,
}

/// Reaches the network: only ever called when the person opens the tickets.
pub fn read(root: &Path, finished: bool) -> Result<Board, String> {
    let args: &[&str] = if finished { &["read", "--bodies", "--all"] } else { &["read", "--bodies"] };
    let out = module::run("scrumia-board", "The module that reads the tickets", root, args, &[])?;
    let answer = String::from_utf8_lossy(&out.stdout);
    match parse(&answer, finished) {
        Err(_) if out.status.code() == Some(2) => {
            Err("The module that reads the tickets is older than this studio: update `scrumia-github-project`.".into())
        }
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
    let clean = |all: Vec<Ticket>| -> Vec<Ticket> {
        all.into_iter()
            .map(|t| Ticket {
                bricks: named(&format!("{}\n{}", t.title, t.body)),
                body: String::new(),
                url: t.url.filter(|u| is_web(u)),
                ..t
            })
            .collect()
    };
    // Finished tickets were not asked for: an empty column would say there are none.
    let mut columns: Vec<Column> = a
        .order
        .into_iter()
        .filter(|name| finished || !name.eq_ignore_ascii_case("done"))
        .map(|name| Column { name, tickets: vec![] })
        .collect();
    for g in a.columns {
        let tickets = clean(g.items);
        match columns.iter_mut().find(|c| c.name.eq_ignore_ascii_case(&g.status)) {
            Some(c) => c.tickets.extend(tickets),
            // A column added on the tracker since the project was set up still shows.
            None => columns.push(Column { name: g.status, tickets }),
        }
    }
    // It ends in a style: only a colour goes through.
    let colours = a.label_colours.into_iter().filter(|(_, c)| c.len() == 6 && c.bytes().all(|b| b.is_ascii_hexdigit())).collect();
    Ok(Board {
        columns,
        colours,
        closed: clean(a.closed_without_pr),
        discussions: clean(a.discussions),
        read: a.count,
        total: a.total_matching,
        finished,
    })
}

/// `feature/roadmap`, also inside a path, and `features/<area>/roadmap` as older tickets
/// write it. What a ticket only waits for, or asks to check again, is not its work.
pub fn named(text: &str) -> Vec<String> {
    let mut out: Vec<String> = vec![];
    let mut aside = false;
    for line in text.lines() {
        if let Some(title) = line.strip_prefix("## ") {
            aside = [LANDS_FIRST, TO_RECHECK].contains(&title.trim());
        }
        if aside {
            continue;
        }
        for word in line.split(|c: char| !(c.is_ascii_alphanumeric() || "-_/:".contains(c))) {
            let steps: Vec<&str> = word.split('/').collect();
            let mut found: Vec<String> =
                steps.windows(2).map(|w| w.join("/")).filter(|id| brick::is_id(id.rsplit(':').next().unwrap_or(id))).collect();
            found.extend(steps.windows(3).filter(|w| w[0] == "features" && brick::is_name(w[2])).map(|w| format!("feature/{}", w[2])));
            for id in found {
                if !out.contains(&id) {
                    out.push(id);
                }
            }
        }
    }
    out
}

impl Board {
    pub fn holds(&self, address: &str) -> bool {
        self.columns.iter().flat_map(|c| &c.tickets).chain(&self.closed).chain(&self.discussions).any(|t| t.url.as_deref() == Some(address))
    }
}
