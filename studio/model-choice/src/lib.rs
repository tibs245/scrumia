//! Which model a ticket runs on, from its size, its risk and the policy of the project.
//!
//! [`Policy`] is what the project wrote, [`Ticket`] what the tracker says of one ticket, and
//! [`answer`] the whole of it, written for the command line.

mod choice;
mod order;
mod policy;
mod ticket;

pub use choice::{Choice, Decision};
pub use policy::{Policy, NEST};
pub use ticket::Ticket;

use composition::report::{self, Answer, Line};
use composition::{Configuration, Nest, Unreadable};
use serde_json::{json, Value};

/// What is asked: a ticket, or a size and a risk said by hand. A ticket has its own, which win.
#[derive(Clone, Debug, Default)]
pub struct Asked {
    pub ticket: Option<u64>,
    pub scope: String,
    pub risk: String,
}

/// Why no model is given. One taken from a default would read like one taken from the grid.
#[derive(Clone, Debug, PartialEq)]
pub enum Refused {
    Unreadable(Unreadable),
    /// No layer has a grid for the module of this key.
    NoGrid(String),
    /// The cell of the ticket breaks the order or the ceiling, in these words.
    Unsound(String),
    NoRepository(String),
    NoTrackerCommand,
    UnreadTicket(u64, String),
}

impl std::fmt::Display for Refused {
    fn fmt(&self, f: &mut std::fmt::Formatter<'_>) -> std::fmt::Result {
        match self {
            Self::Unreadable(why @ (Unreadable::Missing(_) | Unreadable::NotYaml(_))) => why.fmt(f),
            Self::Unreadable(why) => write!(f, "the execution policy is unresolved, and no model is chosen: {why}"),
            Self::NoGrid(key) => write!(f, "no execution grid in the resolved settings for {key} — looked for 'execution.matrix' and the retired '{}.matrix', and no layer of the cascade carries either. Run scrumia-team-setup; no model is chosen, because one taken from this tool's defaults would read like one taken from the grid", policy::RETIRED),
            Self::Unsound(fault) => write!(f, "the cell this ticket falls in is not executed: {fault}. Correct execution.matrix (scrumia-team-setup), or have a person name the model for this ticket and record it as a deviation"),
            Self::NoRepository(file) => write!(f, "project.repo missing from {file} — write <owner>/<repo> there"),
            Self::NoTrackerCommand => f.write_str("gh not found — install the GitHub CLI"),
            Self::UnreadTicket(number, why) => write!(f, "issue #{number} unreadable, and no model is chosen: {why} — check its number, and `gh auth status`"),
        }
    }
}
impl std::error::Error for Refused {}

impl From<Unreadable> for Refused {
    fn from(why: Unreadable) -> Self {
        Self::Unreadable(why)
    }
}

/// The answer as JSON, with what a person should know beside it. `key` is the one of the module
/// whose policy it is, and `reader` the command that reads settings, which signs what is said of them.
pub fn answer(configuration: &Configuration, key: &str, asked: &Asked, reader: &str) -> Answer {
    let mut lines = vec![];
    let said = chosen(configuration, key, asked, reader, &mut lines);
    let failed = said.is_err();
    lines.push(Line::Out(match said {
        Ok(choice) => serde_json::to_string_pretty(&choice).unwrap_or_default() + "\n",
        Err(why) => refusal(&why),
    }));
    Answer { lines, failed }
}

/// A refusal, in the form callers read.
pub fn refusal(why: &Refused) -> String {
    json!({"ok": false, "error": why.to_string()}).to_string() + "\n"
}

fn chosen(configuration: &Configuration, key: &str, asked: &Asked, reader: &str, lines: &mut Vec<Line>) -> Result<Choice, Refused> {
    let nests: Vec<Nest> = Nest::read(NEST).into_iter().collect();
    let beside = report::settings(configuration, key, "", &nests)?.lines.into_iter().filter_map(|line| match line {
        Line::Note(note) => Some(Line::Beside(format!("{}: {note}", reader))),
        _ => None,
    });
    lines.extend(beside);
    let policy = Policy::read(configuration, key)?;
    lines.extend(policy.notes().into_iter().map(Line::Note));
    let ticket = match asked.ticket {
        Some(number) => Some(Ticket::read(configuration, number)?),
        None => None,
    };
    let (scope, risk) = match &ticket {
        Some(ticket) => policy.rated(ticket),
        None => (asked.scope.clone(), asked.risk.clone()),
    };
    let choice = policy.choose(ticket.as_ref(), &scope, &risk)?;
    lines.extend(choice.note.iter().cloned().map(Line::Note));
    Ok(choice)
}

/// What is there, `null` and `false` counting as nothing.
fn given(value: Option<&Value>) -> Option<&Value> {
    value.filter(|v| !matches!(v, Value::Null | Value::Bool(false)))
}

fn plain(value: &Value) -> String {
    value.as_str().map_or_else(|| value.to_string(), Into::into)
}
