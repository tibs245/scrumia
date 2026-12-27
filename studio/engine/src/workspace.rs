//! The project as someone who does not know git works in it: where they are, what is not
//! recorded, and the few moves that share it. No move here forces, deletes, sets aside or
//! rewrites anything: what cannot be done safely is refused, and the sentence says what to do.

use crate::git::{brings_scripts, call, git, quiet, run};
use crate::module::is_web;
use crate::projects;
use serde::{Deserialize, Serialize};
use std::collections::BTreeMap;
use std::path::{Path, PathBuf};
use std::process::Command;

#[derive(Debug, Default, PartialEq, Serialize)]
pub struct Workspace {
    pub root: PathBuf,
    pub name: String,
    pub git: bool,
    pub branch: Option<String>,
    pub main: Option<String>,
    pub remote: bool,
    pub published: bool,
    /// What sending would share, and what receiving would bring, as last heard of.
    pub ahead: usize,
    pub behind: usize,
    pub changed: Vec<Changed>,
    pub clashes: Vec<Clash>,
}

/// Two sides that wrote the same lines differently. Nobody is needed until they are joined, and it is known before.
#[derive(Clone, Debug, PartialEq, Serialize)]
pub struct Clash {
    /// The branch it is with; none once joining has begun, in a tool or by an agent.
    pub with: Option<String>,
    /// Whether what clashes was sent by others on this same branch.
    pub shared: bool,
    pub files: Vec<String>,
}

/// What joining the branch in use with another would give.
enum Fit {
    Tree(String),
    Clash(Vec<String>),
    Unknown,
}

crate::word::words!(What { Added = "added", Reworded = "changed", Removed = "removed" });

#[derive(Clone, Debug, PartialEq, Serialize)]
pub struct Changed {
    /// From the top of the repository.
    pub path: String,
    pub what: What,
    pub specs: bool,
}

#[derive(Debug, PartialEq, Serialize)]
pub struct Branch {
    pub name: String,
    pub current: bool,
    pub main: bool,
    pub published: bool,
    pub local: bool,
    pub ahead: usize,
    pub behind: usize,
    pub when: String,
    pub who: String,
}

#[derive(Debug, PartialEq, Serialize, Deserialize)]
pub struct PullRequest {
    pub number: u64,
    pub title: String,
    pub url: String,
    #[serde(rename(deserialize = "isDraft"))]
    pub draft: bool,
    pub state: String,
}

/// The last thing recorded on a branch.
#[derive(Clone)]
struct Tip {
    id: String,
    seconds: i64,
    when: String,
    who: String,
    /// The folder this branch is open in, if any.
    folder: Option<PathBuf>,
}

pub(crate) struct Repo {
    top: PathBuf,
    /// From the top to the project, `` or `docs/`.
    pub(crate) prefix: String,
    pub(crate) branch: Option<String>,
    pub(crate) main: Option<String>,
    remote: bool,
    here: BTreeMap<String, Tip>,
    origin: BTreeMap<String, Tip>,
}

/// Every branch of the server, whatever a clone of only one was told to ask for.
const ALL: &str = "+refs/heads/*:refs/remotes/origin/*";
const MERGING: &str = "Two versions are being put together by another tool, and that is not finished: finish it there first.";

/// The branch a folder is on, without reading anything else.
pub fn current(root: &Path) -> Option<String> {
    git(root, &["symbolic-ref", "--short", "-q", "HEAD"]).ok().map(|b| b.trim().to_string())
}

impl Repo {
    /// None outside a git repository.
    fn find(root: &Path) -> Result<Option<Self>, String> {
        let out = call(root, &["rev-parse", "--show-toplevel", "--show-prefix"], None)?;
        if !out.status.success() {
            let said = String::from_utf8_lossy(&out.stderr);
            return if said.contains("not a git repository") {
                Ok(None)
            } else {
                Err(format!("Git cannot read this project. {}", clip(&said)))
            };
        }
        let said = String::from_utf8(out.stdout).map_err(|e| e.to_string())?;
        let mut lines = said.lines();
        let top = PathBuf::from(lines.next().unwrap_or_default());
        let mut repo = Repo {
            prefix: lines.next().unwrap_or_default().into(),
            branch: current(root),
            main: None,
            remote: false,
            here: BTreeMap::new(),
            origin: BTreeMap::new(),
            top,
        };
        repo.remote = git(&repo.top, &["config", "--get", "remote.origin.url"]).is_ok();
        let format = "--format=%(refname)%00%(symref)%00%(objectname)%00%(committerdate:unix)%00%(committerdate:iso-strict)%00%(authorname)%00%(worktreepath)";
        let mut usual = None;
        for line in git(&repo.top, &["for-each-ref", format, "refs/heads", "refs/remotes/origin"])?.lines() {
            let [name, symbolic, id, seconds, when, who, folder] = line.split('\0').collect::<Vec<_>>()[..] else { continue };
            if name == "refs/remotes/origin/HEAD" {
                usual = symbolic.strip_prefix("refs/remotes/origin/").map(String::from);
                continue;
            }
            let tip = Tip {
                id: id.into(),
                seconds: seconds.parse().unwrap_or(0),
                when: when.into(),
                who: who.into(),
                folder: (!folder.is_empty()).then(|| folder.into()),
            };
            if let Some(name) = name.strip_prefix("refs/heads/") {
                repo.here.insert(name.into(), tip);
            } else if let Some(name) = name.strip_prefix("refs/remotes/origin/") {
                repo.origin.insert(name.into(), tip);
            }
        }
        repo.main =
            usual.into_iter().chain(["main".into(), "master".into()]).find(|n| repo.here.contains_key(n) || repo.origin.contains_key(n));
        Ok(Some(repo))
    }

    pub(crate) fn open(root: &Path) -> Result<Self, String> {
        Self::find(root)?
            .ok_or_else(|| "This project is not kept in git, so it has no branches and nothing can be recorded or sent.".into())
    }

    fn git(&self, args: &[&str]) -> Result<String, String> {
        git(&self.top, args)
    }

    /// Runs a move; when git refuses, `what` says what did not happen.
    fn act(&self, args: &[&str], input: Option<&[u8]>, what: &str) -> Result<String, String> {
        self.act_with(true, args, input, what)
    }

    /// Going to another version. The hooks it brings would run at once, before anyone read them:
    /// none runs then, and the person is asked about them next.
    fn go(&self, to: &str, args: &[&str], what: &str) -> Result<String, String> {
        self.act_with(!brings_scripts(&self.top, "HEAD", to), args, None, what)
    }

    fn act_with(&self, hooks: bool, args: &[&str], input: Option<&[u8]>, what: &str) -> Result<String, String> {
        let out = run(&self.top, args, input, hooks)?;
        if out.status.success() {
            return Ok(String::from_utf8_lossy(&out.stdout).into_owned());
        }
        // A check of the project may speak on either side.
        let said = format!("{}\n{}", String::from_utf8_lossy(&out.stdout).trim(), String::from_utf8_lossy(&out.stderr).trim());
        Err(format!("{what} {}", explain(&said)))
    }

    fn holds(&self, older: &str, newer: &str) -> bool {
        older == newer || self.git(&["merge-base", "--is-ancestor", older, newer]).is_ok()
    }

    /// Of the copy here and the shared one, the one that holds the other. When neither does:
    /// ours, but for the main branch, where the shared one is the truth.
    pub(crate) fn tip(&self, name: &str) -> Option<&str> {
        let (here, origin) = (self.here.get(name), self.origin.get(name));
        let (Some(h), Some(o)) = (here, origin) else { return here.or(origin).map(|t| t.id.as_str()) };
        let shared = if self.main.as_deref() == Some(name) { !self.holds(&o.id, &h.id) } else { self.holds(&h.id, &o.id) };
        Some(if shared { &o.id } else { &h.id })
    }

    /// The branch someone is on is read as it is here, even when others went further.
    pub(crate) fn seen(&self, name: &str) -> Option<&str> {
        let current = self.branch.as_deref() == Some(name);
        self.here.get(name).filter(|_| current).map(|t| t.id.as_str()).or_else(|| self.tip(name))
    }

    /// What `mine` has that `theirs` lacks, and the other way round.
    fn apart(&self, mine: &str, theirs: &str) -> Result<(usize, usize), String> {
        if mine == theirs {
            return Ok((0, 0));
        }
        let said = self.git(&["rev-list", "--left-right", "--count", &format!("{mine}...{theirs}")])?;
        let mut counts = said.split_whitespace().map(|n| n.parse().unwrap_or(0));
        Ok((counts.next().unwrap_or(0), counts.next().unwrap_or(0)))
    }

    pub(crate) fn base(&self, a: &str, b: &str) -> Option<String> {
        self.git(&["merge-base", a, b]).ok().map(|id| id.trim().to_string())
    }

    fn changed(&self) -> Result<Vec<Changed>, String> {
        // Reading must never hold the lock an agent at work needs.
        let said = self.act_with(
            false,
            &["--no-optional-locks", "status", "--porcelain=v1", "-z", "--no-renames", "--untracked-files=all"],
            None,
            "The changed files could not be read.",
        )?;
        let mut found: BTreeMap<&str, (bool, bool)> = BTreeMap::new();
        for line in said.split('\0') {
            let (Some(code), Some(path)) = (line.get(..2), line.get(3..)) else { continue };
            // A folder here is another repository inside this one: it is not ours to record.
            if path.ends_with('/') {
                continue;
            }
            let (before, now) = (!code.contains('A') && code != "??", !code.contains('D'));
            // A file taken out of git and still there comes twice.
            let known = found.entry(path).or_insert((false, false));
            *known = (known.0 || before, known.1 || now);
        }
        let specs = format!("{}specs/", self.prefix);
        let what = |state| match state {
            (true, true) => Some(What::Reworded),
            (false, true) => Some(What::Added),
            (true, false) => Some(What::Removed),
            (false, false) => None,
        };
        Ok(found
            .into_iter()
            .filter_map(|(path, state)| Some(Changed { path: path.into(), what: what(state)?, specs: path.starts_with(&specs) }))
            .collect())
    }

    /// The branch to act on, once nothing begun elsewhere stands in the way.
    fn on(&self) -> Result<&str, String> {
        if self.git(&["rev-parse", "-q", "--verify", "MERGE_HEAD"]).is_ok() {
            return Err(MERGING.into());
        }
        self.branch.as_deref().ok_or_else(|| "This folder is on no branch: start one, and what is here will follow.".into())
    }

    fn apart_from_main(&self, what: &str) -> Result<&str, String> {
        let on = self.on()?;
        if self.main.as_deref() == Some(on) {
            return Err(format!("`{on}` is everyone's branch: start a branch first, then {what} there."));
        }
        Ok(on)
    }

    /// Here or on the server, as last heard of.
    pub(crate) fn has(&self, name: &str) -> bool {
        self.here.contains_key(name) || self.origin.contains_key(name)
    }

    pub(crate) fn shared(&self) -> Result<(), String> {
        if self.remote {
            Ok(())
        } else {
            Err("This project is on this machine only: it has no `origin` to share with.".into())
        }
    }

    /// Asked before writing: git would otherwise find it out halfway.
    fn signed(&self) -> Result<(), String> {
        let known = ["GIT_AUTHOR_IDENT", "GIT_COMMITTER_IDENT"].iter().all(|v| self.git(&["var", v]).is_ok());
        if known {
            Ok(())
        } else {
            Err("Git does not know who you are yet, and signs everything it records: give it your name (`git config --global user.name`) and your address (`git config --global user.email`) once.".into())
        }
    }

    pub(crate) fn fetch(&self) -> Result<(), String> {
        self.act(&["fetch", "--quiet", "--prune", "origin", ALL], None, "Nothing was received.").map(|_| ())
    }

    /// Brings `theirs` into the current branch, or changes nothing.
    fn bring(&self, theirs: &str, from: &str) -> Result<String, String> {
        let (ahead, behind) = self.apart("HEAD", theirs)?;
        if behind == 0 {
            return Ok(format!("There is nothing new on {from}."));
        }
        let result = if ahead == 0 { theirs.to_string() } else { self.together(theirs, from)? };
        let touched = self.git(&["diff-tree", "-r", "-z", "--name-only", "--no-renames", "HEAD", &result])?;
        let touched: Vec<&str> = touched.split('\0').collect();
        let changed = self.changed()?;
        let blocked: Vec<&str> = changed.iter().map(|c| c.path.as_str()).filter(|p| touched.contains(p)).collect();
        if !blocked.is_empty() {
            return Err(format!(
                "Nothing was changed: what comes from {from} touches {} you changed and did not record: {}. Record first, then try again.",
                files(blocked.len()),
                names(&blocked)
            ));
        }
        let goal = if ahead == 0 { result } else { self.join(&result, theirs, from)? };
        // Going forward to a version made aside is all or nothing: no half-merged folder.
        self.go(&goal, &["merge", "--quiet", "--ff-only", "--no-autostash", "--no-overwrite-ignore", &goal], "Nothing was changed.")?;
        Ok(format!("Received {} from {from}.", count(behind, "recorded change")))
    }

    /// Both sides put together outside the folder, unless a file would need a person.
    fn together(&self, theirs: &str, from: &str) -> Result<String, String> {
        match self.fit(theirs)? {
            Fit::Tree(tree) => Ok(tree),
            Fit::Clash(all) => {
                let all: Vec<&str> = all.iter().map(String::as_str).collect();
                Err(format!("Nothing was changed: here and on {from}, the same lines were written differently in {}: {}. Someone has to choose between them, with a tool that shows both.", files(all.len()), names(&all)))
            }
            Fit::Unknown if self.base("HEAD", theirs).is_none() => {
                Err(format!("Nothing was changed: this branch and {from} have no beginning in common."))
            }
            Fit::Unknown => {
                Err("Nothing was changed: git could not tell whether both sides fit together. It needs version 2.38 or newer.".into())
            }
        }
    }

    fn fit(&self, theirs: &str) -> Result<Fit, String> {
        let out = call(&self.top, &["merge-tree", "--write-tree", "--name-only", "--no-messages", "-z", "HEAD", theirs], None)?;
        let said = String::from_utf8_lossy(&out.stdout);
        let mut parts = said.split('\0').filter(|p| !p.is_empty()).map(String::from);
        Ok(match (out.status.code(), parts.next()) {
            (Some(0), Some(tree)) => Fit::Tree(tree),
            (Some(1), Some(_)) => {
                let mut all: Vec<String> = parts.collect();
                all.dedup();
                Fit::Clash(all)
            }
            _ => Fit::Unknown,
        })
    }

    /// Whom the branch in use can no longer be joined with, as last heard of. Nothing is touched.
    fn clashes(&self) -> Result<Vec<Clash>, String> {
        let begun = self.git(&["diff", "--name-only", "--diff-filter=U", "-z"])?;
        let begun: Vec<String> = begun.split('\0').filter(|p| !p.is_empty()).map(String::from).collect();
        if !begun.is_empty() {
            return Ok(vec![Clash { with: None, shared: false, files: begun }]);
        }
        let Some((on, here)) = self.branch.as_ref().and_then(|b| Some((b, self.here.get(b)?))) else { return Ok(vec![]) };
        let sent = self.origin.get(on).map(|o| (on, o.id.as_str(), true));
        let main = self.main.as_ref().filter(|m| *m != on).and_then(|m| Some((m, self.tip(m)?, false)));
        let mut out = vec![];
        for (with, theirs, shared) in sent.into_iter().chain(main) {
            if self.holds(theirs, &here.id) || self.holds(&here.id, theirs) {
                continue;
            }
            if let Fit::Clash(files) = self.fit(theirs)? {
                out.push(Clash { with: Some(with.clone()), shared, files });
            }
        }
        Ok(out)
    }

    fn join(&self, tree: &str, theirs: &str, from: &str) -> Result<String, String> {
        self.signed()?;
        let signs = self.git(&["config", "--type=bool", "--get", "commit.gpgSign"]).is_ok_and(|v| v.trim() == "true");
        let message = format!("Merge {} into {}", from.replace('`', ""), self.on()?);
        let mut args = vec!["commit-tree", tree, "-p", "HEAD", "-p", theirs, "-m", &message];
        args.extend(signs.then_some("-S"));
        Ok(self.act(&args, None, "Nothing was changed.")?.trim().to_string())
    }

    fn push(&self, on: &str) -> Result<(), String> {
        let branch = format!("refs/heads/{on}:refs/heads/{on}");
        // A clone of one branch would otherwise not remember that this one was sent.
        let kept = &format!("remote.origin.fetch={ALL}");
        let sent = self.act(&["-c", kept, "push", "--quiet", "--set-upstream", "origin", &branch], None, "Nothing was sent.");
        sent.map(|_| ()).map_err(|e| {
            // Asked of the facts, not read in git's words: did someone send before us?
            let theirs = format!("refs/remotes/origin/{on}");
            if self.fetch().is_ok() && self.apart("HEAD", &theirs).is_ok_and(|(_, behind)| behind > 0) {
                return format!("Nothing was sent: someone sent changes to `{on}` since. Receive them first, then send.");
            }
            e
        })
    }
}

pub fn workspace(root: &Path) -> Result<Workspace, String> {
    let mut out = Workspace { root: root.into(), name: projects::name(root), ..Workspace::default() };
    let Some(repo) = Repo::find(root)? else { return Ok(out) };
    if let Some(here) = repo.branch.as_ref().and_then(|b| repo.here.get(b)) {
        let origin = repo.branch.as_ref().and_then(|b| repo.origin.get(b));
        out.published = origin.is_some();
        (out.ahead, out.behind) = match (origin, repo.main.as_ref().and_then(|m| repo.tip(m))) {
            (Some(o), _) => repo.apart(&here.id, &o.id)?,
            // Never sent: all it has more than everyone's branch would go.
            (None, Some(main)) => (repo.apart(&here.id, main)?.0, 0),
            (None, None) => (0, 0),
        };
    }
    out.git = true;
    out.changed = repo.changed()?;
    out.clashes = repo.clashes()?;
    (out.branch, out.main, out.remote) = (repo.branch, repo.main, repo.remote);
    Ok(out)
}

/// Those here and those of `origin` as last heard of, the main one first, then the most recent.
pub fn branches(root: &Path) -> Result<Vec<Branch>, String> {
    let repo = Repo::open(root)?;
    let main = repo.main.as_ref().and_then(|m| repo.tip(m));
    let mut all: Vec<(i64, Branch)> = vec![];
    for name in repo.here.keys().chain(repo.origin.keys().filter(|n| !repo.here.contains_key(*n))) {
        let Some(id) = repo.seen(name) else { continue };
        let Some(tip) = [repo.here.get(name), repo.origin.get(name)].into_iter().flatten().find(|t| t.id == id) else { continue };
        let (ahead, behind) = main.map_or(Ok((0, 0)), |m| repo.apart(id, m))?;
        all.push((
            tip.seconds,
            Branch {
                name: name.clone(),
                current: repo.branch.as_ref() == Some(name),
                main: repo.main.as_ref() == Some(name),
                published: repo.origin.contains_key(name),
                local: repo.here.contains_key(name),
                ahead,
                behind,
                when: tip.when.clone(),
                who: tip.who.clone(),
            },
        ));
    }
    all.sort_by_key(|(seconds, b)| (!b.main, std::cmp::Reverse(*seconds), b.name.clone()));
    Ok(all.into_iter().map(|(_, b)| b).collect())
}

pub fn start_branch(root: &Path, title: &str) -> Result<String, String> {
    let repo = Repo::open(root)?;
    let name = slug(title);
    if name.is_empty() {
        return Err("Give the branch a title with letters or digits.".into());
    }
    checked(&repo.top, &name)?;
    // `x` and `x/y` cannot both exist, and some machines confuse `X` with `x`.
    let taken = |other: &&String| other.eq_ignore_ascii_case(&name) || other.to_lowercase().starts_with(&format!("{name}/"));
    if let Some(other) = repo.here.keys().chain(repo.origin.keys()).chain(&repo.branch).find(taken) {
        return Err(format!("There is already a branch called `{other}`: choose another title, or switch to it."));
    }
    repo.act(&["switch", "--quiet", "--no-track", "-c", &name], None, "No branch was started.")?;
    let changed = repo.changed()?.len();
    let followed = if changed > 0 { format!(" {} not recorded yet came along.", files(changed)) } else { String::new() };
    Ok(format!("You are now on the new branch `{name}`.{followed}"))
}

pub fn switch_branch(root: &Path, name: &str) -> Result<String, String> {
    let repo = Repo::open(root)?;
    checked(&repo.top, name)?;
    if repo.branch.as_deref() == Some(name) {
        return Ok(format!("You are already on `{name}`."));
    }
    let (here, origin) = (repo.here.get(name), repo.origin.contains_key(name));
    if here.is_none() && !origin {
        return Err(unknown(name));
    }
    let changed = repo.changed()?.len();
    if changed > 0 {
        return Err(format!(
            "{} not recorded yet: record {} before switching to another branch.",
            if changed == 1 { "1 file is".into() } else { format!("{changed} files are") },
            if changed == 1 { "it" } else { "them" }
        ));
    }
    if let Some(folder) = here.and_then(|t| t.folder.as_ref()) {
        return Err(format!("`{name}` is already open in another folder, {}: open that folder instead.", folder.display()));
    }
    let from = format!("refs/remotes/origin/{name}");
    let args: &[&str] = if here.is_some() { &["--no-guess", name] } else { &["-c", name, "--track", &from] };
    let to = if here.is_some() { format!("refs/heads/{name}") } else { from.clone() };
    repo.go(&to, &[&["switch", "--quiet", "--no-overwrite-ignore"], args].concat(), "The branch was not switched.")?;
    Ok(format!("You are now on `{name}`."))
}

/// Records exactly these files. What someone else had made ready stays ready, unrecorded.
pub fn record(root: &Path, message: &str, paths: &[String]) -> Result<String, String> {
    let repo = Repo::open(root)?;
    let on = repo.apart_from_main("record")?;
    let message = message.trim();
    if message.is_empty() {
        return Err("Say in a few words what changed: nothing is recorded without it.".into());
    }
    if paths.is_empty() {
        return Err("Choose at least one file to record.".into());
    }
    let changed = repo.changed()?;
    if let Some(other) = paths.iter().find(|p| !changed.iter().any(|c| c.path == **p)) {
        return Err(format!("Nothing was recorded: `{other}` is not among the changed files. Look at the list again, it may have moved."));
    }
    repo.signed()?;
    let list = |all: &[&str]| all.iter().map(|p| format!("{p}\0")).collect::<String>().into_bytes();
    let all: Vec<&str> = changed.iter().map(|c| c.path.as_str()).filter(|c| paths.iter().any(|p| p == c)).collect();
    let known = call(&repo.top, &["ls-files", "-z"], None)?.stdout;
    let known: std::collections::BTreeSet<&[u8]> = known.split(|b| *b == 0).collect();
    let new: Vec<&str> = changed
        .iter()
        .filter(|c| c.what == What::Added && all.contains(&c.path.as_str()) && !known.contains(c.path.as_bytes()))
        .map(|c| c.path.as_str())
        .collect();
    let failed = "Nothing was recorded.";
    let named = ["--pathspec-from-file=-", "--pathspec-file-nul"];
    if !new.is_empty() {
        repo.act(&[&["--literal-pathspecs", "add", "--intent-to-add"], &named[..]].concat(), Some(&list(&new)), failed)?;
    }
    let done = repo.act(
        &[&["--literal-pathspecs", "commit", "--quiet", "--only", &format!("--message={message}")], &named[..]].concat(),
        Some(&list(&all)),
        failed,
    );
    if let Err(e) = done {
        // Announcing the new files was only for this record: they go back to being unknown.
        let _ = call(&repo.top, &["update-index", "--force-remove", "-z", "--stdin"], Some(&list(&new)));
        return Err(e);
    }
    Ok(format!("Recorded {} on `{on}`, on this machine only until you send.", files(all.len())))
}

pub fn send(root: &Path) -> Result<String, String> {
    let repo = Repo::open(root)?;
    let on = repo.apart_from_main("send")?;
    repo.shared()?;
    if !repo.here.contains_key(on) {
        return Err("Nothing is recorded yet, so there is nothing to send.".into());
    }
    repo.push(on)?;
    let left = repo.changed()?.len();
    let left = if left > 0 { format!(" What is not recorded stayed here: {}.", files(left)) } else { String::new() };
    Ok(format!("`{on}` is sent: others can see it.{left}"))
}

pub fn receive(root: &Path) -> Result<String, String> {
    let repo = Repo::open(root)?;
    let on = repo.on()?;
    repo.shared()?;
    repo.fetch()?;
    let theirs = format!("refs/remotes/origin/{on}");
    if repo.git(&["rev-parse", "-q", "--verify", &theirs]).is_err() {
        return Err(format!("`{on}` was never sent, so nobody can have added to it: there is nothing to receive."));
    }
    repo.bring(&theirs, &format!("`{on}` on `origin`"))
}

/// Brings what everyone shares since this branch began.
pub fn catch_up(root: &Path) -> Result<String, String> {
    let repo = Repo::open(root)?;
    repo.on()?;
    repo.shared()?;
    repo.fetch()?;
    // The first fetch of a project may be what makes its main branch known.
    let main = Repo::open(root)?.main.unwrap_or_default();
    let theirs = format!("refs/remotes/origin/{main}");
    if main.is_empty() || repo.git(&["rev-parse", "-q", "--verify", &theirs]).is_err() {
        return Err("`origin` has no main branch to catch up with.".into());
    }
    repo.bring(&theirs, &format!("`{main}` on `origin`"))
}

/// Opens a draft pull request with `gh`, the command of GitHub, and gives its address.
pub fn propose(root: &Path, gh: &str, title: &str, body: &str) -> Result<String, String> {
    let repo = Repo::open(root)?;
    let on = repo.apart_from_main("propose")?;
    let title = title.trim();
    if title.is_empty() {
        return Err("Give the proposal a title.".into());
    }
    repo.shared()?;
    let main = repo.main.as_deref().ok_or(NO_MAIN)?;
    let (Some(here), Some(shared)) = (repo.here.get(on), repo.tip(main)) else {
        return Err("Nothing is recorded yet, so there is nothing to propose.".into());
    };
    if repo.apart(&here.id, shared)?.0 == 0 {
        return Err(format!("`{on}` has nothing more than `{main}`: record something first."));
    }
    if let Some(open) = asked(&repo, gh, on)? {
        return Err(format!("`{on}` is already proposed: {}", open.url));
    }
    if repo.origin.get(on).is_none_or(|o| o.id != here.id) {
        repo.push(on)?;
    }
    let said = github(
        &repo,
        gh,
        &[
            "pr",
            "create",
            "--draft",
            &format!("--head={on}"),
            &format!("--base={main}"),
            &format!("--title={title}"),
            &format!("--body={body}"),
        ],
    )?;
    said.lines()
        .rev()
        .map(str::trim)
        .find(|l| is_web(l))
        .map(Into::into)
        .ok_or_else(|| "The proposal was sent, but GitHub gave no address for it: look for it there.".into())
}

pub fn pull_request(root: &Path, gh: &str) -> Result<Option<PullRequest>, String> {
    let repo = Repo::open(root)?;
    match &repo.branch {
        Some(on) if repo.remote && repo.main.as_ref() != Some(on) => asked(&repo, gh, on),
        _ => Ok(None),
    }
}

fn asked(repo: &Repo, gh: &str, on: &str) -> Result<Option<PullRequest>, String> {
    let said = github(repo, gh, &["pr", "list", &format!("--head={on}"), "--state=open", "--json=number,title,url,isDraft,state"])?;
    let all: Vec<PullRequest> = serde_json::from_str(&said).map_err(|e| format!("The answer of GitHub could not be read: {e}"))?;
    Ok(all.into_iter().find(|p| is_web(&p.url)))
}

fn github(repo: &Repo, gh: &str, args: &[&str]) -> Result<String, String> {
    let out = quiet(Command::new(gh)).current_dir(&repo.top).args(args).env("GH_PROMPT_DISABLED", "1").env("NO_COLOR", "1").output();
    let out = out.map_err(|e| {
        if e.kind() == std::io::ErrorKind::NotFound {
            "Proposing goes through GitHub's own command, `gh`, which is not installed on this machine.".into()
        } else {
            format!("gh: {e}")
        }
    })?;
    let said = String::from_utf8_lossy(&out.stderr);
    match out.status.code() {
        Some(0) => Ok(String::from_utf8_lossy(&out.stdout).into_owned()),
        code if code == Some(4) || said.contains("gh auth login") => {
            Err("GitHub does not know you on this machine yet: run `gh auth login` once, then try again.".into())
        }
        _ => Err(format!("GitHub did not accept. {}", explain(&said))),
    }
}

pub(crate) const NO_MAIN: &str =
    "This project has no main branch to compare with: neither the one `origin` names, nor `main`, nor `master`.";

pub(crate) fn unknown(name: &str) -> String {
    format!("There is no branch called `{name}` here or on `origin`.")
}

/// A name git takes as it is: `@{-1}` is one it would turn into another.
pub(crate) fn checked(root: &Path, name: &str) -> Result<(), String> {
    let same = !name.starts_with('-')
        && git(root, &["check-ref-format", "--branch", name]).is_ok_and(|n| n.trim_end_matches(['\r', '\n']) == name);
    if same {
        Ok(())
    } else {
        Err(format!("`{name}` cannot be the name of a branch."))
    }
}

/// A plain title as a name every machine accepts: `Réglages d'été` is `reglages-d-ete`.
pub fn slug(title: &str) -> String {
    let mut plain = String::new();
    for c in title.chars().flat_map(char::to_lowercase) {
        match c {
            'a'..='z' | '0'..='9' => plain.push(c),
            // An accent written after its letter, as some keyboards do.
            '\u{300}'..='\u{36f}' => {}
            _ => plain += FOLDED.iter().find(|(from, _)| from.contains(c)).map_or(" ", |(_, to)| to),
        }
    }
    let mut out = String::new();
    for word in plain.split_whitespace() {
        if !out.is_empty() && out.len() + word.len() > 50 {
            break;
        }
        out += if out.is_empty() { "" } else { "-" };
        out.extend(word.chars().take(50));
    }
    out
}

const FOLDED: [(&str, &str); 18] = [
    ("àáâãäåāăą", "a"),
    ("çćč", "c"),
    ("ďđð", "d"),
    ("èéêëēėęě", "e"),
    ("ğ", "g"),
    ("ìíîïīįıĩ", "i"),
    ("łľ", "l"),
    ("ñńň", "n"),
    ("òóôõöøōő", "o"),
    ("ř", "r"),
    ("śšş", "s"),
    ("ťţț", "t"),
    ("ùúûüūůű", "u"),
    ("ýÿ", "y"),
    ("źżž", "z"),
    ("ß", "ss"),
    ("œ", "oe"),
    ("æ", "ae"),
];

fn explain(said: &str) -> String {
    // Only what git, ssh or gh say of themselves: a check of the project may meet the same words
    // for a reason of its own, which the person has to read.
    let of_git =
        |l: &&str| ["fatal: ", "ssh: ", "error connecting to"].iter().any(|s| l.starts_with(s)) || l.contains(": Permission denied (");
    let lines: Vec<&str> = said.lines().filter(of_git).collect();
    let has = |all: &[&str]| lines.iter().any(|l| all.iter().any(|w| l.contains(w)));
    if has(&[
        "could not read Username",
        "could not read Password",
        "Authentication failed",
        "Permission denied (",
        "terminal prompts disabled",
    ]) {
        return "The server does not know who you are on this machine: sign in to it first (for GitHub, `gh auth login`).".into();
    }
    if has(&[
        "Could not resolve host",
        "Could not resolve hostname",
        "Failed to connect",
        "Connection refused",
        "Connection timed out",
        "Network is unreachable",
        "error connecting to",
    ]) {
        return "The server cannot be reached: look at your connection, then try again.".into();
    }
    if has(&["index.lock"]) {
        return "Another program is using git on this project right now: try again in a moment.".into();
    }
    format!("This is the answer that came back: {}", clip(said))
}

/// The end of what was said, where commands put the reason.
fn clip(said: &str) -> String {
    let said = said.trim();
    let from = said.char_indices().rev().nth(599).map_or(0, |(i, _)| i);
    said[from..].into()
}

fn count(n: usize, what: &str) -> String {
    format!("{n} {what}{}", if n == 1 { "" } else { "s" })
}

fn files(n: usize) -> String {
    count(n, "file")
}

fn names(all: &[&str]) -> String {
    const SHOWN: usize = 8;
    let more = if all.len() > SHOWN { format!(" and {} more", all.len() - SHOWN) } else { String::new() };
    all.iter().take(SHOWN).copied().collect::<Vec<_>>().join(", ") + &more
}
