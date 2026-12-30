use crate::gh::{gh, graphql};
use crate::json::{list, names};
use crate::settings::Repository;
use serde_json::{json, Value};

const UNDER: &str = "query($owner:String!,$repo:String!,$number:Int!){ repository(owner:$owner,name:$repo){ issue(number:$number){ subIssues(first:100){ nodes{ number title state labels(first:20){nodes{name}} } } } } }";

/// An epic and the tickets under it. Its progress is the one GitHub counts: counting again would
/// give a second truth.
pub fn told(repository: &Repository, ticket: &str) -> Result<Value, String> {
    let fields = "number,title,state,milestone,labels,subIssuesSummary,parent";
    let epic = gh(&["issue", "view", ticket, "--repo", &repository.path, "--json", fields]).json();
    let epic = epic.map_err(|why| format!("issue #{ticket} unreadable: {why}"))?;

    let (owner, repo, asked) = (format!("owner={}", repository.owner), format!("repo={}", repository.name), format!("number={ticket}"));
    let said = graphql(UNDER, &[("-f", &owner), ("-f", &repo), ("-F", &asked)]).json().unwrap_or_default();
    let one = |t: &Value| json!({"number": t["number"], "title": t["title"], "state": t["state"], "labels": names(&t["labels"]["nodes"])});
    let under: Vec<Value> = list(&said["data"]["repository"]["issue"]["subIssues"]["nodes"]).iter().map(one).collect();

    let progress = match &epic["subIssuesSummary"] {
        Value::Null => json!({"total": 0, "completed": 0, "percentCompleted": 0}),
        counted => counted.clone(),
    };
    Ok(json!({
        "ok": true,
        "epic": {"number": epic["number"], "title": epic["title"], "state": epic["state"],
                 "milestone": epic["milestone"]["title"], "labels": names(&epic["labels"]),
                 "parent": epic["parent"]["number"], "progress": progress},
        "sub_issues": under
    }))
}
