//! Whether the tracker answers, and what is missing for it to.

use crate::gh::{gh, graphql};
use crate::json::number;
use crate::settings::{Board, Settings};
use serde_json::{json, Value};

const WORKFLOWS: &str = "query($owner:String!,$number:Int!){ repositoryOwner(login:$owner){ ... on ProjectV2Owner { projectV2(number:$number){ workflows(first:20){ nodes{ name enabled } } } } } }";
const WHERE: &str = "on the project's page: menu, Workflows, \"Item closed\", which has to set Status to the done column";

pub fn examined(settings: &Settings) -> Value {
    let unknown = Board::unknown(&settings.repository);
    let (board, unresolved) = match settings.board() {
        // They were read, and none of them says which board it is.
        Ok(board) if board.number.is_empty() || board.field.is_empty() => (
            board,
            Some("the settings resolved, and no layer of the cascade carries this module's board — run scrumia-project-setup".to_string()),
        ),
        Ok(board) => (board, None),
        Err(why) => (&unknown, Some(why)),
    };
    let resolved = unresolved.is_none();

    let auth = gh(&["auth", "status"]);
    let scoped = auth.well && auth.all().contains("'project'");
    let reached =
        auth.well && !board.number.is_empty() && gh(&["project", "view", &board.number, "--owner", &board.owner, "--format", "json"]).well;
    // The first cause alone: the others are what it brings about.
    let detail = unresolved
        .or_else(|| (!auth.well).then(|| "gh not authenticated — run: gh auth login".into()))
        .or_else(|| {
            (!reached && !board.number.is_empty()).then(|| format!("project {} unreachable under owner {} — check that this account can open the board, and that `owner` and `project_number` in `scrumia settings` are its own", board.number, board.owner))
        })
        .or_else(|| (!scoped).then(|| "gh lacks the 'project' scope — run: gh auth refresh -s project".into()));

    let closes = if reached { moves_closed_tickets(board) } else { None };
    let (item_closed, automation) = match closes {
        Some(true) => ("on", None),
        Some(false) => ("off", Some(format!("a merged ticket's card does not move on its own — turn it on {WHERE}"))),
        None => ("unreadable", Some(format!("could not read whether a merged ticket's card moves on its own — look {WHERE}"))),
    };
    let field = Some(&board.field).filter(|f| !f.is_empty());
    json!({
        "ok": resolved && auth.well && reached,
        "repo": settings.repository.path,
        "owner": board.owner,
        "project_number": number(&board.number),
        "field_id": field,
        "checks": {"settings_resolved": resolved, "authenticated": auth.well, "project_scope": scoped, "board_reachable": reached},
        "automation": {"item_closed": item_closed, "detail": automation},
        "detail": detail
    })
}

/// GitHub moves the card of a closed ticket, never a skill, and says nothing when that is off.
/// None when it cannot be read. It does not say which column it is moved to.
fn moves_closed_tickets(board: &Board) -> Option<bool> {
    let (owner, number) = (format!("owner={}", board.owner), format!("number={}", board.number));
    let said = graphql(WORKFLOWS, &[("-f", &owner), ("-F", &number)]).json().ok()?;
    let all = said["data"]["repositoryOwner"]["projectV2"]["workflows"]["nodes"].as_array()?;
    Some(all.iter().any(|w| w["name"] == "Item closed" && w["enabled"] == true))
}
