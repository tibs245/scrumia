use crate::gh::{gh, graphql};
use crate::json::{list, names};
use crate::settings::Repository;
use crate::ticket::{id, number_of, shown, Said};
use serde_json::{json, Value};

const UNDER: &str = "query($owner:String!,$repo:String!,$number:Int!){ repository(owner:$owner,name:$repo){ issue(number:$number){ subIssues(first:100){ nodes{ number title state stateReason url milestone{title dueOn} labels(first:100){nodes{name}} } } } } }";

/// An epic and the tickets under it. Its progress is the one GitHub counts: counting again would
/// give a second truth.
pub fn told(repository: &Repository, ticket: &str) -> Result<Value, String> {
    let ticket = &number_of(ticket)?.to_string();
    let fields = "number,title,state,milestone,labels,subIssuesSummary,parent";
    let epic = gh(&["issue", "view", ticket, "--repo", &repository.path, "--json", fields]).json();
    let epic = epic.map_err(|why| format!("issue #{ticket} unreadable: {why}"))?;

    let (owner, repo, asked) = (format!("owner={}", repository.owner), format!("repo={}", repository.name), format!("number={ticket}"));
    let said = graphql(UNDER, &[("-f", &owner), ("-f", &repo), ("-F", &asked)]).json();
    // An epic whose tickets could not be read is not one that has none.
    let said = said.map_err(|why| format!("the tickets under issue #{ticket} could not be read: {why}"))?;
    let kind = Value::from("Issue");
    let one = |t: &Value| {
        let (sprint, labels) = (&t["milestone"], names(&t["labels"]["nodes"]));
        let (state, reason) = (&t["state"], &t["stateReason"]);
        let ticket = Said {
            number: &t["number"],
            title: &t["title"],
            kind: &kind,
            labels,
            state,
            reason,
            url: &t["url"],
            milestone: &sprint["title"],
            due: &sprint["dueOn"],
        };
        ticket.told()
    };
    let under: Vec<Value> = list(&said["data"]["repository"]["issue"]["subIssues"]["nodes"]).iter().map(one).collect();

    let progress = match &epic["subIssuesSummary"] {
        Value::Null => json!({"total": 0, "completed": 0, "percentCompleted": 0}),
        counted => counted.clone(),
    };
    Ok(json!({
        "ok": true,
        "epic": {"id": id(&epic["number"]), "shown": shown(&epic["number"]), "number": epic["number"], "title": epic["title"], "state": epic["state"],
                 "milestone": epic["milestone"]["title"], "labels": names(&epic["labels"]),
                 "parent": epic["parent"]["number"], "progress": progress},
        "sub_issues": under
    }))
}
