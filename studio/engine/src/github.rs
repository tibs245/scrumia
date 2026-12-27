//! A GitHub board asked through its public interface, whole: neither `gh` nor a module's command
//! has to be there. The key is one this machine already has. It is sent to GitHub alone, kept
//! nowhere, and no message says it.

use crate::git::quiet;
use crate::net;
use serde::Deserialize;
use serde_json::{json, Value};
use std::process::Command;
use std::time::Duration;

const ADDRESS: &str = "https://api.github.com/graphql";
/// For the tests: only an address of this very machine is taken, so no key can be led away.
const PLAYED: &str = "SCRUMIA_GITHUB_PLAYED";
/// A board of five thousand cards. Past that, what was read is said to be partial.
const PAGES: usize = 50;

const QUERY: &str = "query($owner:String!,$number:Int!,$after:String){
  repositoryOwner(login:$owner){ ... on ProjectV2Owner { projectV2(number:$number){ items(first:100,after:$after){
    totalCount pageInfo{ hasNextPage endCursor }
    nodes{ isArchived fieldValueByName(name:\"Status\"){ ... on ProjectV2ItemFieldSingleSelectValue{ name } }
      content{ __typename
        ... on DraftIssue{ title body }
        ... on Issue{ number title url body state stateReason milestone{ title dueOn } labels(first:20){ nodes{ name color } } }
        ... on PullRequest{ number title url body state milestone{ title dueOn } labels(first:20){ nodes{ name color } } } } } } } } } }";

/// Changed since is more than created since, never less: the newest come first, and the rest is left out here.
const RECENT: &str = "query($owner:String!,$name:String!,$since:DateTime!,$after:String){
  repository(owner:$owner,name:$name){ issues(first:100,after:$after,filterBy:{since:$since},orderBy:{field:CREATED_AT,direction:DESC}){
    pageInfo{ hasNextPage endCursor }
    nodes{ number title url body stateReason createdAt labels(first:20){ nodes{ name color } } } } } }";
/// Two thousand tickets touched in five days. Past that, what was read is said to be partial.
const RECENT_PAGES: usize = 20;

pub struct GitHub {
    pub address: String,
    pub key: Option<String>,
}

#[derive(Debug, Deserialize)]
#[serde(rename_all = "camelCase")]
struct Page {
    total_count: usize,
    page_info: PageInfo,
    nodes: Vec<Option<Item>>,
}
#[derive(Debug, Deserialize)]
#[serde(rename_all = "camelCase")]
struct PageInfo {
    has_next_page: bool,
    end_cursor: Option<String>,
}

#[derive(Debug, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct Item {
    #[serde(default)]
    is_archived: bool,
    #[serde(rename = "fieldValueByName")]
    status: Option<Named>,
    /// None for what this key may not see.
    pub content: Option<Content>,
}
impl Item {
    pub fn status(&self) -> Option<&str> {
        self.status.as_ref()?.name.as_deref()
    }
}
#[derive(Debug, Deserialize)]
struct Named {
    name: Option<String>,
}

#[derive(Debug, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct Content {
    pub number: Option<u64>,
    pub title: String,
    pub url: Option<String>,
    #[serde(default)]
    pub body: String,
    pub state: Option<String>,
    pub state_reason: Option<String>,
    pub milestone: Option<Milestone>,
    #[serde(default)]
    pub labels: Labels,
    /// Only asked for the recent ones.
    pub created_at: Option<String>,
}
#[derive(Debug, Deserialize)]
#[serde(rename_all = "camelCase")]
struct Issues {
    page_info: PageInfo,
    nodes: Vec<Option<Content>>,
}
#[derive(Debug, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct Milestone {
    pub title: String,
    pub due_on: Option<String>,
}
#[derive(Debug, Default, Deserialize)]
pub struct Labels {
    pub nodes: Vec<Label>,
}
#[derive(Debug, Deserialize)]
pub struct Label {
    pub name: String,
    pub color: String,
}

impl GitHub {
    pub fn of_this_machine() -> Self {
        let played = std::env::var(PLAYED).ok().filter(|a| a.starts_with("http://127.0.0.1:"));
        Self { address: played.unwrap_or_else(|| ADDRESS.into()), key: key() }
    }

    /// Every card that is not archived, and how many the board holds.
    pub fn items(&self, owner: &str, number: u64) -> Result<(Vec<Item>, usize), String> {
        let Some(key) = &self.key else {
            return Err("This machine holds no key for GitHub. Sign in once with GitHub's own command: gh auth login --scopes read:project. Or give a key that may read projects in the variable GH_TOKEN.".into());
        };
        let agent = net::agent(self.address.starts_with("http://127.0.0.1:"), Duration::from_secs(30));
        let (mut all, mut archived, mut total, mut after) = (vec![], 0, 0, None);
        for _ in 0..PAGES {
            let asked = json!({ "query": QUERY, "variables": { "owner": owner, "number": number, "after": after } }).to_string();
            let page = self.page(&agent, key, &asked, owner, number)?;
            total = page.total_count;
            for item in page.nodes.into_iter().flatten() {
                if item.is_archived {
                    archived += 1;
                } else {
                    all.push(item);
                }
            }
            after = page.page_info.end_cursor.filter(|_| page.page_info.has_next_page);
            if after.is_none() {
                break;
            }
        }
        Ok((all, total.saturating_sub(archived)))
    }

    /// The tickets created since a moment, `2027-01-05T10:00:00Z`, and whether they are all there.
    pub fn recent(&self, owner: &str, name: &str, since: &str) -> Result<(Vec<Content>, bool), String> {
        let key = self.key.as_ref().ok_or("This machine holds no key for GitHub.")?;
        let agent = net::agent(self.address.starts_with("http://127.0.0.1:"), Duration::from_secs(30));
        let (mut all, mut after) = (vec![], None);
        for _ in 0..RECENT_PAGES {
            let asked =
                json!({ "query": RECENT, "variables": { "owner": owner, "name": name, "since": since, "after": after } }).to_string();
            let mut said = self.said(&agent, key, &asked)?;
            let issues = said["data"]["repository"]["issues"].take();
            if issues.is_null() {
                return Err(format!("GitHub shows no ticket of `{owner}/{name}` to this key."));
            }
            let page: Issues = serde_json::from_value(issues).map_err(|_| unread())?;
            let older = |c: &Content| c.created_at.as_deref().is_none_or(|at| at < since);
            let read: Vec<Content> = page.nodes.into_iter().flatten().collect();
            let done = read.iter().any(older);
            all.extend(read.into_iter().filter(|c| !older(c)));
            after = page.page_info.end_cursor.filter(|_| page.page_info.has_next_page);
            if done || after.is_none() {
                return Ok((all, true));
            }
        }
        Ok((all, false))
    }

    fn page(&self, agent: &ureq::Agent, key: &str, asked: &str, owner: &str, number: u64) -> Result<Page, String> {
        let mut said = self.said(agent, key, asked)?;
        let items = said["data"]["repositoryOwner"]["projectV2"]["items"].take();
        if items.is_null() {
            return Err(format!(
                "GitHub shows no board number {number} for `{owner}` to this key. Look at the number in the configuration, and at whether the key may read projects."
            ));
        }
        serde_json::from_value(items).map_err(|_| unread())
    }

    fn said(&self, agent: &ureq::Agent, key: &str, asked: &str) -> Result<Value, String> {
        let mut heard = agent
            .post(&self.address)
            .content_type("application/json")
            .header("authorization", format!("Bearer {key}"))
            .header("user-agent", "scrumia-studio")
            .send(asked)
            .map_err(|e| format!("GitHub cannot be reached: {e}"))?;
        let status = heard.status().as_u16();
        let said = heard.body_mut().with_config().limit(64 << 20).read_to_string().map_err(|_| unread())?;
        match status {
            200 => {}
            401 => return Err("GitHub refused the key of this machine: it is too old, or was withdrawn. Sign in again: gh auth login --scopes read:project.".into()),
            403 | 429 => return Err("GitHub asks to wait: this key asked too much, or may not ask. Try again in a few minutes.".into()),
            other => return Err(format!("GitHub did not answer: it said {other}.")),
        }
        let said: Value = serde_json::from_str(&said).map_err(|_| unread())?;
        let wrong = |kind: &str| said["errors"].as_array().is_some_and(|all| all.iter().any(|e| e["type"] == kind));
        if wrong("INSUFFICIENT_SCOPES") {
            return Err("The key of this machine may not read projects: it lacks the right `read:project`. To give it: gh auth refresh --scopes read:project.".into());
        }
        if wrong("RATE_LIMITED") {
            return Err("GitHub asks to wait: this key asked too much, or may not ask. Try again in a few minutes.".into());
        }
        Ok(said)
    }
}

fn unread() -> String {
    "The answer of GitHub could not be read.".into()
}

/// `GH_TOKEN` or `GITHUB_TOKEN`, else the one `gh` holds, else the one git keeps for github.com.
/// Each is asked away from the project, whose own settings could name a command to run.
fn key() -> Option<String> {
    let filled = |k: String| Some(k.trim().to_string()).filter(|k| !k.is_empty() && !k.contains(char::is_whitespace));
    let given = |name| std::env::var(name).ok().and_then(filled);
    given("GH_TOKEN").or_else(|| given("GITHUB_TOKEN")).or_else(|| of_gh().and_then(filled)).or_else(|| of_git().and_then(filled))
}
fn of_gh() -> Option<String> {
    let out =
        quiet(Command::new("gh")).current_dir(std::env::temp_dir()).args(["auth", "token", "--hostname", "github.com"]).output().ok()?;
    out.status.success().then(|| String::from_utf8_lossy(&out.stdout).into_owned())
}
fn of_git() -> Option<String> {
    let mut c = quiet(Command::new("git"));
    // It answers what it holds, and never opens a question on the person's screen.
    c.current_dir(std::env::temp_dir()).args(["-c", "core.askPass=", "credential", "fill"]);
    c.env("GIT_TERMINAL_PROMPT", "0").env("GCM_INTERACTIVE", "never").env_remove("GIT_ASKPASS").env_remove("SSH_ASKPASS");
    let out = crate::git::answer(&mut c, Some(b"protocol=https\nhost=github.com\n\n")).ok()?;
    let said = String::from_utf8_lossy(&out.stdout);
    let found = said.lines().find_map(|l| l.strip_prefix("password=")).map(String::from);
    found.filter(|_| out.status.success())
}
