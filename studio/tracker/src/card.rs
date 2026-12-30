//! The card of a ticket: where it is, and putting it elsewhere.

use crate::gh::{gh, graphql};
use crate::json::{list, number, text};
use crate::settings::{Board, Repository};
use crate::Notes;
use serde_json::{json, Value};

const CARDS: &str = "query($owner:String!,$repo:String!,$number:Int!){ repository(owner:$owner,name:$repo){ issue(number:$number){ title projectItems(first:20){ nodes{ id project{ id number title } } } } } }";

pub struct Card {
    ticket: String,
    title: Value,
    /// The card and its board, both by the identifiers GitHub gives them.
    on: Option<(String, String)>,
    boards: Vec<Value>,
}

impl Card {
    pub fn told(&self) -> Value {
        let (item, project) = self.on.as_ref().map_or((None, None), |(item, project)| (Some(item), Some(project)));
        json!({"issue": number(&self.ticket), "title": self.title, "found": self.on.is_some(),
               "item_id": item, "project_id": project, "on_boards": self.boards})
    }
}

/// The issue is asked for its card, which no size of the board changes.
pub fn find(repository: &Repository, board: &Board, ticket: &str, notes: &mut Notes) -> Result<Card, String> {
    let (owner, repo, asked) = (format!("owner={}", repository.owner), format!("repo={}", repository.name), format!("number={ticket}"));
    let said = graphql(CARDS, &[("-f", &owner), ("-f", &repo), ("-F", &asked)]);
    if !said.well {
        return Err(format!("graphql lookup failed for issue #{ticket}: {}", said.all()));
    }
    let said = said.json().unwrap_or_default();
    let issue = &said["data"]["repository"]["issue"];
    if issue.is_null() {
        return Err(format!("issue #{ticket} not found in {}", repository.path));
    }
    let cards = list(&issue["projectItems"]["nodes"]);
    let here = cards.iter().find(|c| board.number.is_empty() || text(c["project"].get("number")) == board.number);
    if here.is_none() {
        notes.push(format!("issue #{ticket} is not on project {} — add it before moving its card", board.number));
    }
    Ok(Card {
        ticket: ticket.into(),
        title: issue["title"].clone(),
        on: here.map(|c| (text(c.get("id")), text(c["project"].get("id")))),
        boards: cards.iter().map(|c| c["project"]["title"].clone()).collect(),
    })
}

pub fn moved(repository: &Repository, board: &Board, ticket: &str, step: &str, notes: &mut Notes) -> Result<Value, String> {
    let project = board.needed_number()?;
    if board.field.is_empty() {
        return Err("no board.field_id in the resolved settings for this module — run scrumia-project-setup".into());
    }
    let column = board.column_of(step);
    let option = board.option_of(&column, notes)?;
    let card = find(repository, board, ticket, notes)?;
    let (item, on) = card.on.ok_or_else(|| format!("issue #{ticket} has no card on project {project}"))?;
    // `--project-id` is required for all but drafts, and is what usually fails when it is missing.
    let args =
        ["project", "item-edit", "--project-id", &on, "--id", &item, "--field-id", &board.field, "--single-select-option-id", &option];
    let said = gh(&args);
    if !said.well {
        notes.push("if the column was deleted and recreated, re-run scrumia-project-setup to refresh the ids".into());
        return Err(format!("item-edit failed: {}", said.all()));
    }
    Ok(json!({"ok": true, "issue": number(ticket), "moved_to": column, "item_id": item}))
}

pub fn columns(board: &Board) -> Result<Value, String> {
    let number = board.needed_number()?;
    let said = gh(&["project", "field-list", number, "--owner", &board.owner, "--limit", "100", "--format", "json"]);
    let said = said.json().map_err(|why| format!("field-list failed: {why}"))?;
    let status = list(&said["fields"]).iter().find(|f| f["name"] == "Status");
    let status = status.ok_or_else(|| format!("no Status field on project {number}"))?;
    let options: Vec<Value> = list(&status["options"]).iter().map(|o| json!({"name": o["name"], "id": o["id"]})).collect();
    Ok(json!({"field_id": status["id"], "options": options}))
}
