//! The tickets of the project, read where they live. The studio asks the tracker itself: only
//! the configuration of the module says which board, and what its columns are called.

use crate::brick;
use crate::decision::date;
use crate::github::{Content, GitHub, Item};
use crate::maturity::{levels_of, Bug, Recent, HOURS};
use crate::module::{self, is_web};
use crate::proposal::{LANDS_FIRST, TO_RECHECK};
use serde::Serialize;
use serde_json::Value;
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
    /// The bugs of the last days, when the project looks at how stable its features are.
    pub recent: Option<Recent>,
}

#[derive(Debug, PartialEq, Serialize)]
pub struct Column {
    pub name: String,
    pub tickets: Vec<Ticket>,
}

#[derive(Clone, Debug, PartialEq, Serialize)]
pub struct Ticket {
    /// A draft has no number and no address.
    pub number: Option<u64>,
    pub title: String,
    pub status: Option<String>,
    pub labels: Vec<String>,
    pub milestone: Option<String>,
    pub due: Option<String>,
    pub url: Option<String>,
    /// The bricks it names as its own work.
    pub bricks: Vec<String>,
}

/// The label of an issue that only holds a talk: it is no work, wherever it stands.
const DISCUSSION: &str = "discussion";

/// Which board, as the module's own settings say it.
#[derive(Debug, PartialEq)]
pub struct Place {
    pub owner: String,
    /// `<owner>/<name>` of the repository, where the tickets are.
    pub repository: String,
    pub number: u64,
    pub columns: Vec<String>,
    pub done: String,
}

impl Place {
    /// `key` is the module that brings the tickets, `<source>:<module>`.
    pub fn of(root: &Path, key: &str) -> Result<Self, String> {
        Self::read(&module::params(root, key)?, &module::repository(root))
    }
    pub fn read(params: &Value, repository: &str) -> Result<Self, String> {
        let number = &params["project_number"];
        let number = number.as_u64().or_else(|| number.as_str()?.trim().parse().ok());
        let number = number.ok_or(
            "The configuration does not say which board: it lacks `project_number`, the number at the end of the board's address.",
        )?;
        // A board of one person can follow the repository of an organization.
        let owner = params["owner"].as_str().or_else(|| repository.split('/').next()).unwrap_or_default().trim();
        if owner.is_empty() {
            return Err("The configuration does not say whose board it is: it lacks `project.repo`.".into());
        }
        let columns = params["columns"].as_array().into_iter().flatten().filter_map(|c| c.as_str().map(Into::into)).collect();
        let done = params["board"]["flow"]["done"].as_str().unwrap_or("Done").into();
        Ok(Self { owner: owner.into(), repository: repository.into(), number, columns, done })
    }
}

/// Reaches the network: only ever called when the person opens the tickets.
pub fn read(github: &GitHub, place: &Place, finished: bool) -> Result<Board, String> {
    let (items, total) = github.items(&place.owner, place.number)?;
    Ok(sorted(items, total, place, finished))
}

/// The bugs created in the last hours, open or closed: a board may lack some, so the tickets are asked.
/// What cannot be read costs the stability, never the board.
pub fn recent(github: &GitHub, place: &Place, now: u64) -> Recent {
    let since = now.saturating_sub(HOURS * 3600);
    let since = format!("{}T{:02}:{:02}:{:02}Z", date((since / 86_400) as i64), since / 3600 % 24, since / 60 % 60, since % 60);
    let Some((owner, name)) = place.repository.split_once('/') else {
        return Recent::of(vec![], Some("The configuration does not say which repository: it lacks `project.repo`.".into()));
    };
    let given_up = |c: &Content| matches!(c.state_reason.as_deref(), Some("NOT_PLANNED" | "DUPLICATE"));
    let bug = |c: Content| {
        let (impact, probability) = levels_of(&c.body);
        let mut features = named(&format!("{}\n{}", c.title, c.body));
        features.retain(|id| id.starts_with("feature/"));
        Bug { number: c.number, title: c.title, url: c.url.filter(|u| is_web(u)), features, impact, probability }
    };
    match github.recent(owner, name, &since) {
        Ok((all, whole)) => {
            let bugs = all.into_iter().filter(|c| !given_up(c) && c.labels.nodes.iter().any(|l| says_bug(&l.name)));
            let partial = (!whole).then(|| "There are too many tickets: only some were read.".into());
            Recent::of(bugs.map(bug).collect(), partial)
        }
        Err(e) => Recent::of(vec![], Some(e)),
    }
}

/// `bug`, `type: bug`, and not `debug`, nor `f/bug-report`, which names a feature.
fn says_bug(label: &str) -> bool {
    !label.starts_with("f/")
        && label.split(|c: char| !c.is_ascii_alphabetic()).any(|w| w.eq_ignore_ascii_case("bug") || w.eq_ignore_ascii_case("bugs"))
}

fn sorted(items: Vec<Item>, total: usize, place: &Place, finished: bool) -> Board {
    let same = |a: &str, b: &str| a.eq_ignore_ascii_case(b);
    // Finished tickets were not asked for: an empty column would say there are none.
    let column = |name: &String| Column { name: name.clone(), tickets: vec![] };
    let columns = place.columns.iter().filter(|name| finished || !same(name, &place.done)).map(column).collect();
    let mut out = Board { columns, total, finished, ..Board::default() };
    for item in items {
        let status = item.status().map(String::from);
        let done = status.as_deref().is_some_and(|s| same(s, &place.done));
        if done && !finished {
            out.total = out.total.saturating_sub(1);
            continue;
        }
        let Some(c) = item.content else { continue };
        out.read += 1;
        // It ends in a style: only a colour goes through.
        let colour = |c: &str| c.len() == 6 && c.bytes().all(|b| b.is_ascii_hexdigit());
        out.colours.extend(c.labels.nodes.iter().filter(|l| colour(&l.color)).map(|l| (l.name.clone(), l.color.clone())));
        // GitHub puts every closed ticket in the last column, given up or delivered.
        let given_up = matches!(c.state_reason.as_deref(), Some("NOT_PLANNED" | "DUPLICATE"));
        let closed = c.state.as_deref() == Some("CLOSED") && (!done || given_up);
        let talk = c.labels.nodes.iter().any(|l| l.name == DISCUSSION);
        let t = ticket(c, status);
        // A talk is closed once settled: asked second, it would read as work given up.
        if talk {
            out.discussions.push(t);
        } else if closed {
            out.closed.push(t);
        } else {
            let name = t.status.clone().unwrap_or_else(|| NO_COLUMN.into());
            match out.columns.iter_mut().find(|c| same(&c.name, &name)) {
                Some(c) => c.tickets.push(t),
                // A column added on the tracker since the project was set up still shows.
                None => out.columns.push(Column { name, tickets: vec![t] }),
            }
        }
    }
    out
}

const NO_COLUMN: &str = "(no status)";

fn ticket(c: Content, status: Option<String>) -> Ticket {
    let (milestone, due) = c.milestone.map_or((None, None), |m| (Some(m.title), m.due_on));
    Ticket {
        bricks: named(&format!("{}\n{}", c.title, c.body)),
        number: c.number,
        title: c.title,
        status,
        labels: c.labels.nodes.into_iter().map(|l| l.name).collect(),
        milestone,
        due,
        url: c.url.filter(|u| is_web(u)),
    }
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
