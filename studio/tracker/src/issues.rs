use crate::gh::gh;
use crate::json::{list, names, number};
use crate::settings::Repository;
use crate::ticket::{id, shown};
use serde_json::{json, Value};

/// The board holds the work in progress alone, so it would say "never raised" of anything
/// settled: the issues are searched, in every state, and nobody can ask for fewer.
pub fn found(repository: &Repository, terms: &str, limit: &str) -> Result<Value, String> {
    if terms.is_empty() {
        return Err("issues: --search <terms> is required — an unfiltered issue list is not a search".into());
    }
    let fields = "number,title,state,url,labels";
    let args = ["issue", "list", "--repo", &repository.path, "--state", "all", "--search", terms, "--limit", limit, "--json", fields];
    let said = gh(&args).json().map_err(|why| format!("issue list failed: {why}"))?;
    let all: Vec<Value> = list(&said)
        .iter()
        .map(|i| json!({"id": id(&i["number"]), "shown": shown(&i["number"]), "number": i["number"], "title": i["title"], "state": i["state"], "url": i["url"], "labels": names(&i["labels"])}))
        .collect();
    let truncated = limit.parse().is_ok_and(|limit: usize| all.len() >= limit);
    Ok(json!({"ok": true, "surface": "issues", "states": "all", "search": terms, "count": all.len(),
              "limit": number(limit), "truncated": truncated, "issues": all}))
}
