//! The card of a ticket: where it is, and putting it elsewhere.

use crate::gh::{gh, graphql, Said};
use crate::json::{list, names, text};
use crate::settings::{Board, Repository};
use crate::ticket::{id, number_of, shown};
use crate::Notes;
use serde_json::{json, Value};

const CARDS: &str = "projectItems(first:20){ nodes{ id project{ id number title } fieldValueByName(name:\"Status\"){ ... on ProjectV2ItemFieldSingleSelectValue{ name } } } }";

/// Where a ticket is on the board of the project.
enum Place {
    Nowhere,
    /// The card and its board, both by the identifiers GitHub gives them. No status: nobody placed it.
    On {
        item: String,
        project: String,
        status: Option<String>,
    },
    /// The board alone could not be read, for this reason.
    Unread(String),
}

struct Ticket {
    /// What GitHub says of it.
    said: Value,
    place: Place,
}

pub fn told(repository: &Repository, board: &Board, ticket: &str, notes: &mut Notes) -> Result<Value, String> {
    let Ticket { said, place } = find(repository, board, ticket, notes)?;
    let (found, item, project, status) = match place {
        Place::On { item, project, status } => (Some(true), Some(item), Some(project), status),
        Place::Nowhere => (Some(false), None, None, None),
        Place::Unread(why) => {
            notes.push(format!(
                "the board could not be read, so nothing says where issue {} is: {why}",
                text(Some(&shown(&said["number"])))
            ));
            (None, None, None, None)
        }
    };
    let boards: Vec<&Value> = list(&said["projectItems"]["nodes"]).iter().map(|c| &c["project"]["title"]).collect();
    Ok(json!({
        "ok": true, "id": id(&said["number"]), "shown": shown(&said["number"]), "issue": said["number"], "title": said["title"],
        "found": found, "state": said["state"], "status": status, "labels": names(&said["labels"]["nodes"]),
        "milestone": said["milestone"]["title"], "body": said["body"],
        "item_id": item, "project_id": project, "on_boards": boards
    }))
}

/// The issue is asked for its card, which no size of the board changes.
fn find(repository: &Repository, board: &Board, ticket: &str, notes: &mut Notes) -> Result<Ticket, String> {
    let number = number_of(ticket)?;
    let issue = |said: &Said| {
        let mut said: Value = serde_json::from_str(&said.out).unwrap_or_default();
        Some(said["data"]["repository"]["issue"].take()).filter(|issue| !issue.is_null())
    };
    let whole = asked(repository, number, CARDS);
    if let Some(said) = issue(&whole) {
        let place = place(board, &said, &whole);
        if matches!(place, Place::Nowhere) {
            notes.push(format!("issue #{number} is not on project {} — add it before moving its card", board.number));
        }
        return Ok(Ticket { said, place });
    }
    // An account may read the tickets and not the boards, and GitHub then refuses both at once.
    let refused: Value = serde_json::from_str(&whole.out).unwrap_or_default();
    let is_right_missing = list(&refused["errors"]).iter().any(|e| e["type"] == "INSUFFICIENT_SCOPES" || e["type"] == "FORBIDDEN");
    let alone = is_right_missing.then(|| asked(repository, number, "")).as_ref().and_then(issue);
    match alone {
        Some(said) => Ok(Ticket { said, place: Place::Unread(whole.explained()) }),
        None => Err(format!("graphql lookup failed for issue #{number}: {}", whole.explained())),
    }
}

fn asked(repository: &Repository, number: u64, cards: &str) -> Said {
    let query = format!("query($owner:String!,$repo:String!,$number:Int!){{ repository(owner:$owner,name:$repo){{ issue(number:$number){{ number title state body milestone{{ title }} labels(first:100){{ nodes{{ name }} }} {cards} }} }} }}");
    let (owner, repo, number) = (format!("owner={}", repository.owner), format!("repo={}", repository.name), format!("number={number}"));
    graphql(&query, &[("-f", &owner), ("-f", &repo), ("-F", &number)])
}

fn place(board: &Board, issue: &Value, answer: &Said) -> Place {
    // Any board would do otherwise, and a status read on another one is wrong.
    if let Err(why) = board.needed_number() {
        return Place::Unread(why);
    }
    let here = list(&issue["projectItems"]["nodes"]).iter().find(|c| text(c["project"].get("number")) == board.number);
    match here {
        // Without its status, the answer would say that nobody placed it.
        Some(card) if !answer.well && card["fieldValueByName"].is_null() => Place::Unread(answer.explained()),
        Some(card) => Place::On {
            item: text(card.get("id")),
            project: text(card["project"].get("id")),
            status: card["fieldValueByName"]["name"].as_str().map(Into::into),
        },
        // It may be on the one that was refused.
        None if !answer.well => Place::Unread(answer.explained()),
        None => Place::Nowhere,
    }
}

pub fn moved(repository: &Repository, board: &Board, ticket: &str, step: &str, notes: &mut Notes) -> Result<Value, String> {
    let project = board.needed_number()?;
    if board.field.is_empty() {
        return Err("no board.field_id in the resolved settings for this module — run scrumia-project-setup".into());
    }
    let (column, option) = board.option_of(&board.column_of(step), notes)?;
    let Ticket { said, place } = find(repository, board, ticket, notes)?;
    let number = &said["number"];
    let (item, on) = match place {
        Place::On { item, project, .. } => (item, project),
        Place::Nowhere => return Err(format!("issue #{number} has no card on project {project}")),
        Place::Unread(why) => return Err(format!("issue #{number} is not moved, since the board could not be read: {why}")),
    };
    // `--project-id` is required for all but drafts, and is what usually fails when it is missing.
    let args =
        ["project", "item-edit", "--project-id", &on, "--id", &item, "--field-id", &board.field, "--single-select-option-id", &option];
    let done = gh(&args);
    if !done.well {
        notes.push("if the column was deleted and recreated, re-run scrumia-project-setup to refresh the ids".into());
        return Err(format!("item-edit failed: {}", done.all()));
    }
    Ok(json!({"ok": true, "id": id(number), "shown": shown(number), "issue": number, "moved_to": column, "item_id": item}))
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
