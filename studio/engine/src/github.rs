//! GitHub asked through its public interface: the board read whole, a branch proposed. Neither `gh`
//! nor a module's command has to be there. The key is the one given to the studio, or one this
//! machine already has. It is sent to GitHub alone, written nowhere here, and no message says it.

use crate::git::quiet;
use crate::module::is_web;
use crate::net;
use serde::{Deserialize, Serialize};
use serde_json::{json, Value};
use std::process::Command;
use std::time::Duration;

const HERE: &str = "github.com";
/// Where a person makes a key, its rights already ticked. For one project; then for a board that
/// belongs to a person, which only the older kind of key can read.
pub const NEW_KEYS: [&str; 2] = [
    "https://github.com/settings/personal-access-tokens/new?name=ScrumIA+Studio&description=Reads+tickets+and+proposes+branches&contents=read&issues=read&pull_requests=write&organization_projects=read",
    "https://github.com/settings/tokens/new?description=ScrumIA+Studio&scopes=repo,read:project",
];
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
    /// Where its interface answers, without a slash at the end.
    pub address: String,
    pub key: Option<String>,
}

/// Who holds the key that would be used.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize)]
#[serde(rename_all = "kebab-case")]
pub enum Holder {
    /// Given to the studio by the person, kept by their system.
    Studio,
    Variable,
    Gh,
    Git,
}

#[derive(Debug, PartialEq, Serialize)]
pub struct PullRequest {
    pub number: u64,
    pub title: String,
    pub url: String,
    pub draft: bool,
    pub state: String,
    /// The branch it is for.
    pub into: Option<String>,
}
impl PullRequest {
    fn read(said: &Value) -> Option<Self> {
        let text = |v: &Value| v.as_str().map(String::from);
        Some(Self {
            number: said["number"].as_u64()?,
            title: text(&said["title"]).unwrap_or_default(),
            url: text(&said["html_url"]).filter(|u| is_web(u))?,
            draft: said["draft"] == true,
            state: text(&said["state"]).unwrap_or_default().to_uppercase(),
            into: text(&said["base"]["ref"]),
        })
    }
}

/// A version of a project, as it was published.
#[derive(Debug, PartialEq, Serialize)]
pub struct Release {
    pub version: String,
    /// The day, or nothing when GitHub does not say it.
    pub published: Option<String>,
}
impl Release {
    fn read(said: &Value) -> Option<Self> {
        let published = said["published_at"].as_str().and_then(|d| d.get(..10)).map(String::from);
        Some(Self { version: said["tag_name"].as_str()?.trim_start_matches('v').to_string(), published })
    }
}

/// The last version of a public project. Asked without a key: GitHub is not told who asks.
pub fn latest(repository: &str) -> Result<Release, String> {
    let open = GitHub { address: address(), key: None };
    let asked = open.agent().get(format!("{}/repos/{repository}/releases/latest", open.address));
    let asked = asked.header("user-agent", "scrumia-studio").header("accept", "application/vnd.github+json");
    let mut heard = asked.call().map_err(|e| format!("GitHub cannot be reached: {e}"))?;
    match heard.status().as_u16() {
        200 => {
            let said = heard.body_mut().with_config().limit(1 << 20).read_to_string().map_err(|_| unread())?;
            Release::read(&serde_json::from_str(&said).unwrap_or_default()).ok_or_else(unread)
        }
        403 | 429 => Err(BUSY.into()),
        other => Err(format!("GitHub did not answer: it said {other}.")),
    }
}

/// Where the interface of github.com answers.
fn address() -> String {
    std::env::var(PLAYED).ok().filter(|a| a.starts_with("http://127.0.0.1:")).unwrap_or_else(|| "https://api.github.com".into())
}

enum Asks<'a> {
    Read(&'a [(&'a str, &'a str)]),
    Send(String),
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
    /// `own` is the key given to the studio: it counts before the others, as the one chosen for it.
    pub fn of_this_machine(own: Option<String>) -> Self {
        Self::at(HERE, own)
    }

    /// The GitHub of one server. A company may run its own: only `gh` can say it is one, and the
    /// keys of github.com are never sent to it.
    pub fn at(host: &str, own: Option<String>) -> Self {
        if host == HERE {
            return Self { address: address(), key: key(own).map(|(_, k)| k) };
        }
        let address = if host.ends_with(".ghe.com") { format!("https://api.{host}") } else { format!("https://{host}/api/v3") };
        Self { address, key: of_gh(host).and_then(filled) }
    }

    fn agent(&self) -> ureq::Agent {
        net::agent(self.address.starts_with("http://127.0.0.1:"), Duration::from_secs(30))
    }

    /// The name of whoever a key speaks for: a key is tried before it is kept.
    pub fn who(&self) -> Result<String, String> {
        let said = self.rest("/user", &Asks::Read(&[]))?;
        said["login"].as_str().map(Into::into).ok_or_else(unread)
    }

    /// The open proposal of a branch, on the repository `<owner>/<name>`.
    pub fn proposed(&self, repository: &str, on: &str) -> Result<Option<PullRequest>, String> {
        let owner = repository.split('/').next().unwrap_or_default();
        let asked = Asks::Read(&[("state", "open"), ("head", &format!("{owner}:{on}")), ("per_page", "100")]);
        let said = self.rest(&format!("/repos/{repository}/pulls"), &asked)?;
        let all = said.as_array().ok_or_else(unread)?;
        // A filter GitHub does not understand gives everything.
        Ok(all.iter().find(|p| p["head"]["ref"] == on).and_then(PullRequest::read))
    }

    /// Opens a draft, and gives its address.
    pub fn propose(&self, repository: &str, on: &str, into: &str, title: &str, body: &str) -> Result<String, String> {
        let asked = json!({ "title": title, "body": body, "head": on, "base": into, "draft": true }).to_string();
        let said = self.rest(&format!("/repos/{repository}/pulls"), &Asks::Send(asked))?;
        PullRequest::read(&said)
            .map(|p| p.url)
            .ok_or_else(|| "The proposal was sent, but GitHub gave no address for it: look for it there.".into())
    }

    fn rest(&self, path: &str, asked: &Asks) -> Result<Value, String> {
        let key = self.key.as_ref().ok_or(
            "This machine holds no key for GitHub. Give one to the studio in “This machine”, or sign in with GitHub's own command: gh auth login.",
        )?;
        let agent = self.agent();
        let mut at = format!("{}{path}", self.address);
        // A project that was renamed answers from its new place, on the same server.
        for _ in 0..3 {
            let bearer = format!("Bearer {key}");
            let heard = match asked {
                Asks::Read(with) => {
                    let mut r = agent.get(&at).header("authorization", bearer).header("user-agent", "scrumia-studio");
                    if at.ends_with(path) {
                        r = r.query_pairs(with.iter().copied());
                    }
                    r.header("accept", "application/vnd.github+json").call()
                }
                Asks::Send(body) => agent
                    .post(&at)
                    .header("authorization", bearer)
                    .header("user-agent", "scrumia-studio")
                    .header("accept", "application/vnd.github+json")
                    .content_type("application/json")
                    .send(body),
            };
            let mut heard = heard.map_err(|e| format!("GitHub cannot be reached: {e}"))?;
            let status = heard.status().as_u16();
            let head = |name: &str| heard.headers().get(name).and_then(|v| v.to_str().ok()).map(String::from);
            if let (301 | 302 | 307 | 308, Some(to)) = (status, head("location")) {
                if to.starts_with(&format!("{}/", self.address)) {
                    at = to;
                    continue;
                }
            }
            let (waits, sso) =
                (head("retry-after").is_some() || head("x-ratelimit-remaining").as_deref() == Some("0"), head("x-github-sso"));
            let said = heard.body_mut().with_config().limit(16 << 20).read_to_string().map_err(|_| unread())?;
            let said: Value = serde_json::from_str(&said).unwrap_or_default();
            return match status {
                200 | 201 => Ok(said),
                401 => Err(REFUSED.into()),
                403 | 429 if waits => Err(WAIT.into()),
                403 if sso.is_some() => {
                    Err("The organization of this project wants this key approved for it first: on GitHub, in the settings of your keys, “Configure SSO”.".into())
                }
                403 | 404 => Err("GitHub does not let this key do it: it may not see this project, or lacks the right to write pull requests. “This machine” says which rights it needs.".into()),
                422 => {
                    let why = said["errors"].as_array().into_iter().flatten().filter_map(|e| e["message"].as_str().or_else(|| e.as_str()));
                    let why = why.collect::<Vec<_>>().join(" ");
                    let why = if why.is_empty() { said["message"].as_str().unwrap_or_default().to_string() } else { why };
                    Err(format!("GitHub did not accept. {}", why.trim()))
                }
                other => Err(format!("GitHub did not answer: it said {other}.")),
            };
        }
        Err(unread())
    }

    /// Every card that is not archived, and how many the board holds.
    pub fn items(&self, owner: &str, number: u64) -> Result<(Vec<Item>, usize), String> {
        let Some(key) = &self.key else {
            return Err("This machine holds no key for GitHub. Give one to the studio in “This machine”, or sign in with GitHub's own command: gh auth login --scopes read:project.".into());
        };
        let agent = self.agent();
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
        let agent = self.agent();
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
            .post(format!("{}/graphql", self.address))
            .content_type("application/json")
            .header("authorization", format!("Bearer {key}"))
            .header("user-agent", "scrumia-studio")
            .send(asked)
            .map_err(|e| format!("GitHub cannot be reached: {e}"))?;
        let status = heard.status().as_u16();
        let said = heard.body_mut().with_config().limit(64 << 20).read_to_string().map_err(|_| unread())?;
        match status {
            200 => {}
            401 => return Err(REFUSED.into()),
            403 | 429 => return Err(WAIT.into()),
            other => return Err(format!("GitHub did not answer: it said {other}.")),
        }
        let said: Value = serde_json::from_str(&said).map_err(|_| unread())?;
        let wrong = |kind: &str| said["errors"].as_array().is_some_and(|all| all.iter().any(|e| e["type"] == kind));
        if wrong("INSUFFICIENT_SCOPES") {
            return Err("The key of this machine may not read projects: it lacks the right `read:project`. “This machine” says how to give one that may.".into());
        }
        if wrong("RATE_LIMITED") {
            return Err(WAIT.into());
        }
        Ok(said)
    }
}

const REFUSED: &str =
    "GitHub refused the key of this machine: it is too old, or was withdrawn. Give another to the studio in “This machine”.";
const WAIT: &str = "GitHub asks to wait: this key asked too much, or may not ask. Try again in a few minutes.";

const BUSY: &str = "GitHub was asked too much from here. Try again in an hour, or open the page of the versions.";

fn unread() -> String {
    "The answer of GitHub could not be read.".into()
}

/// A key as it is pasted, or nothing when it cannot be one.
pub fn filled(key: String) -> Option<String> {
    Some(key.trim().to_string()).filter(|k| !k.is_empty() && k.chars().all(|c| c.is_ascii_graphic()))
}

/// The studio's own, else `GH_TOKEN` or `GITHUB_TOKEN`, else the one `gh` holds, else the one git
/// keeps for github.com. Each is asked away from the project, whose own settings could name a
/// command to run.
fn key(own: Option<String>) -> Option<(Holder, String)> {
    let given = |name| std::env::var(name).ok().and_then(filled);
    let as_of = |holder: Holder| move |key: String| (holder, key);
    own.and_then(filled)
        .map(as_of(Holder::Studio))
        .or_else(|| given("GH_TOKEN").or_else(|| given("GITHUB_TOKEN")).map(as_of(Holder::Variable)))
        .or_else(|| of_gh(HERE).and_then(filled).map(as_of(Holder::Gh)))
        .or_else(|| of_git().and_then(filled).map(as_of(Holder::Git)))
}
pub fn holder(own: Option<String>) -> Option<Holder> {
    key(own).map(|(who, _)| who)
}
fn of_gh(host: &str) -> Option<String> {
    let out = crate::tools::command("gh").current_dir(std::env::temp_dir()).args(["auth", "token", "--hostname", host]).output().ok()?;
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

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn a_published_version_is_read_with_its_day() {
        let said = json!({ "tag_name": "v1.10.0", "published_at": "2026-12-31T16:01:12Z" });
        assert_eq!(Release::read(&said), Some(Release { version: "1.10.0".into(), published: Some("2026-12-31".into()) }));
        assert_eq!(Release::read(&json!({ "message": "Not Found" })), None);
    }
}
