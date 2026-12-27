#![allow(clippy::unwrap_used, clippy::expect_used)] // 2026-12-26: a test that cannot go on fails here, helpers included.

use scrumia_spec::fresh::{self, Where};
use scrumia_spec::workspace::Branching;
use scrumia_spec::{branch, edit, link, projects, workspace, Project};
use std::collections::BTreeMap;
use std::fs;
use std::path::{Path, PathBuf};
use std::process::Command;
use std::sync::atomic::{AtomicU32, Ordering};

const INBOX: &str = "# Inbox\n\n- uses: constraint/queue\n\n## Why\n\n- `value`: Questions wait for the person.\n\n## Criteria\n\n- `kept`: Two questions both show. Test: none automated.\n";
const QUEUE: &str = "# One queue\n\n## Rules\n\n- `one`: One write at a time.\n- `two`: Two processes wait.\n";
const FEATURE: &str = "specs/bricks/feature/inbox.md";
const RULE: &str = "specs/bricks/constraint/queue.md";
const BELL: &str = "specs/decisions/bell.md";

fn bell(head: &str) -> String {
    format!("# Does the inbox ring?\n\n- situation: A question comes at night.\n{head}- impact: medium\n- domain: ux\n- moment: design\n- about: feature/inbox\n\n## Why\n\n- It wakes people.\n\n## Context\n\n- Seen in use.\n\n## Options\n\n- `silent`: It stays quiet.\n  - for: calm\n  - against: late\n- `loud`: It rings.\n  - for: fast\n  - against: noise\n")
}
fn open_bell() -> String {
    bell("- state: open\n- answer: silent\n")
}

/// A folder holding `origin`, a bare repository, and one clone per person.
struct Place(PathBuf);
impl Place {
    fn new() -> Self {
        static N: AtomicU32 = AtomicU32::new(0);
        let p = Place(std::env::temp_dir().join(format!("scrumia-workspace-{}-{}", std::process::id(), N.fetch_add(1, Ordering::Relaxed))));
        fs::create_dir_all(&p.0).unwrap();
        git(&p.0, &["init", "-q", "--bare", "-b", "main", "origin.git"]);
        let ana = p.clone_of("ana");
        write(&ana, FEATURE, INBOX);
        write(&ana, RULE, QUEUE);
        write(&ana, "notes.txt", "one\n");
        git(&ana, &["checkout", "-q", "-B", "main"]);
        commit(&ana, "start");
        git(&ana, &["push", "-q", "-u", "origin", "main"]);
        git(&ana, &["remote", "set-head", "origin", "main"]);
        p
    }
    fn clone_of(&self, who: &str) -> PathBuf {
        git(&self.0, &["clone", "-q", "origin.git", who]);
        let at = self.0.join(who);
        for (key, value) in
            [("user.name", who), ("user.email", "x@example.invalid"), ("commit.gpgsign", "false"), ("core.autocrlf", "false")]
        {
            git(&at, &["config", key, value]);
        }
        at
    }
    fn ana(&self) -> PathBuf {
        self.0.join("ana")
    }
}
impl Drop for Place {
    fn drop(&mut self) {
        let _ = fs::remove_dir_all(&self.0);
    }
}

fn git(at: &Path, args: &[&str]) -> String {
    let out = Command::new("git").current_dir(at).args(args).output().unwrap();
    assert!(out.status.success(), "git {args:?}: {}", String::from_utf8_lossy(&out.stderr));
    String::from_utf8_lossy(&out.stdout).trim_end().into()
}
fn write(at: &Path, path: &str, text: &str) {
    edit::write(&at.join(path), text).unwrap();
}
fn commit(at: &Path, message: &str) {
    git(at, &["add", "-A"]);
    git(at, &["commit", "-qm", message]);
}
fn status(at: &Path) -> String {
    git(at, &["status", "--porcelain", "-uall"])
}
fn head(at: &Path) -> String {
    git(at, &["rev-parse", "HEAD"])
}
fn changed(at: &Path) -> Vec<(String, &'static str, bool)> {
    workspace::workspace(at).unwrap().changed.into_iter().map(|c| (c.path, c.what.as_str(), c.specs)).collect()
}
fn paths(all: &[&str]) -> Vec<String> {
    all.iter().map(|p| p.to_string()).collect()
}
fn refused<T>(result: Result<T, String>, expected: &str) {
    let said = result.err().expect("it should be refused");
    assert!(said.contains(expected), "`{said}` does not say `{expected}`");
}

// Where one stands

#[test]
fn a_folder_without_git_is_still_a_project() {
    let p = Place::new();
    let at = p.0.join("plain");
    write(&at, FEATURE, INBOX);
    let w = workspace::workspace(&at).unwrap();
    assert_eq!((w.git, w.name.as_str(), w.branch, w.changed.len()), (false, "plain", None, 0));
    refused(workspace::branches(&at), "not kept in git");
}

#[test]
fn what_changed_is_named_whatever_the_path() {
    let p = Place::new();
    let at = p.ana();
    write(&at, "specs/été dernier.md", "x");
    // Windows forbids the one git quotes.
    let odd = if cfg!(windows) { "a'b.txt" } else { "a\"b.txt" };
    write(&at, odd, "x");
    git(&at, &["add", odd]);
    write(&at, RULE, "changed");
    fs::remove_file(at.join("notes.txt")).unwrap();
    let expected =
        [(odd, "added", false), ("notes.txt", "removed", false), (RULE, "changed", true), ("specs/été dernier.md", "added", true)];
    assert_eq!(changed(&at), expected.map(|(p, w, s)| (p.to_string(), w, s)));
    // Taken out of git and still there: it changed, once.
    git(&at, &["rm", "-q", "--cached", FEATURE]);
    assert!(changed(&at).contains(&(FEATURE.into(), "changed", true)));
    let w = workspace::workspace(&at).unwrap();
    assert_eq!(
        (w.branch.as_deref(), w.main.as_deref(), w.remote, w.published, w.ahead, w.behind),
        (Some("main"), Some("main"), true, true, 0, 0)
    );
}

#[test]
fn a_project_may_be_a_folder_of_a_larger_repository() {
    let p = Place::new();
    let at = p.ana().join("docs");
    write(&at, FEATURE, INBOX);
    write(&at, RULE, QUEUE);
    commit(&p.ana(), "docs");
    write(&at, RULE, &QUEUE.replace("One write", "A write"));
    assert_eq!(changed(&at), [(format!("docs/{RULE}"), "changed", true)]);
    assert_eq!(Project::at_revision(&at, "HEAD").unwrap().bricks.len(), 2);
    workspace::start_branch(&at, "", "Docs", None).unwrap();
    assert_eq!(branch::read(&at, Some("docs"), None).unwrap().bricks[0].facts[0].after.as_deref(), Some("A write at a time."));
    workspace::record(&at, "x", &paths(&[&format!("docs/{RULE}")])).unwrap();
    assert_eq!(status(&at), "");
}

#[test]
fn every_file_of_a_revision_is_read_whole() {
    let p = Place::new();
    let at = p.ana();
    // Larger than a pipe holds, empty, and without an end of line.
    write(&at, "specs/sketches/big.html", &"<p>é</p>\n".repeat(40_000));
    write(&at, "specs/sketches/empty.html", "");
    write(&at, "specs/sketches/short.css", "a{}");
    fs::write(at.join("specs/sketches/picture.png"), [0xff, 0xfe, 0]).unwrap();
    commit(&at, "sketches");
    let (then, now) = (Project::at_revision(&at, "HEAD").unwrap(), Project::open(&at).unwrap());
    assert_eq!((then.sketches.len(), &then.sketches, &then.bricks), (3, &now.sketches, &now.bricks));
    refused(Project::at_revision(&at, "--help"), "git ls-tree");
}

// Branches

#[test]
fn branches_here_and_elsewhere_are_one_list() {
    let p = Place::new();
    let (ana, bob) = (p.ana(), p.clone_of("bob"));
    git(&bob, &["switch", "-qc", "theirs"]);
    write(&bob, "b.txt", "b");
    git(&bob, &["add", "-A"]);
    let later = Command::new("git")
        .current_dir(&bob)
        .args(["commit", "-qm", "b"])
        .env("GIT_COMMITTER_DATE", "2099-01-02T03:04:05Z")
        .status()
        .unwrap();
    assert!(later.success());
    git(&bob, &["push", "-q", "-u", "origin", "theirs"]);
    git(&ana, &["fetch", "-q"]);
    git(&ana, &["branch", "mine"]);
    let all = workspace::branches(&ana).unwrap();
    let seen: Vec<_> = all.iter().map(|b| (b.name.as_str(), b.current, b.main, b.published, b.local, b.ahead, b.behind)).collect();
    assert_eq!(
        seen,
        [("main", true, true, true, true, 0, 0), ("theirs", false, false, true, false, 1, 0), ("mine", false, false, false, true, 0, 0)]
    );
    assert_eq!((all[1].who.as_str(), &all[1].when[..10]), ("bob", "2099-01-02"));
}

#[test]
fn a_branch_is_named_after_a_plain_title() {
    for (title, name) in [
        ("Réglages d'été : l'œuvre", "reglages-d-ete-l-oeuvre"),
        ("  --Force  ", "force"),
        ("e\u{301}te\u{301}", "ete"),
        ("日本", ""),
        ("../x@{1}", "x-1"),
    ] {
        assert_eq!(workspace::slug(title), name);
    }
    assert!(workspace::slug(&"word ".repeat(40)).len() <= 60);
}

#[test]
fn starting_a_branch_takes_along_what_is_not_recorded() {
    let p = Place::new();
    let at = p.ana();
    write(&at, "notes.txt", "two\n");
    assert_eq!(
        workspace::start_branch(&at, "", "Sonner la nuit ?", None).unwrap(),
        "You are now on the new branch `sonner-la-nuit`. 1 file not recorded yet came along."
    );
    assert_eq!((workspace::current(&at).as_deref(), status(&at).as_str()), (Some("sonner-la-nuit"), " M notes.txt"));
    refused(workspace::start_branch(&at, "", "Sonner la nuit", None), "already a branch called `sonner-la-nuit`");
    refused(workspace::start_branch(&at, "", "Main", None), "already a branch called `main`");
    refused(workspace::start_branch(&at, "", "?!", None), "title with letters or digits");
    git(&at, &["branch", "feat/x"]);
    refused(workspace::start_branch(&at, "", "feat", None), "already a branch called `feat/x`");
}

#[test]
fn switching_waits_until_everything_is_recorded() {
    let p = Place::new();
    let at = p.ana();
    git(&at, &["push", "-q", "origin", "main:refs/heads/theirs"]);
    write(&at, "new.txt", "x");
    refused(workspace::switch_branch(&at, "theirs"), "1 file is not recorded yet: record it");
    write(&at, "notes.txt", "two\n");
    refused(workspace::switch_branch(&at, "theirs"), "2 files are not recorded yet: record them");
    fs::remove_file(at.join("new.txt")).unwrap();
    git(&at, &["checkout", "-q", "notes.txt"]);
    refused(workspace::switch_branch(&at, "nowhere"), "no branch called `nowhere`");
    for name in ["--detach", "@{-1}", "-", ""] {
        refused(workspace::switch_branch(&at, name), "cannot be the name of a branch");
    }
    // Only on origin: one here follows it.
    assert_eq!(workspace::switch_branch(&at, "theirs").unwrap(), "You are now on `theirs`.");
    assert_eq!(git(&at, &["rev-parse", "--abbrev-ref", "@{u}"]), "origin/theirs");
    assert_eq!(workspace::switch_branch(&at, "theirs").unwrap(), "You are already on `theirs`.");
    workspace::switch_branch(&at, "main").unwrap();
    git(&at, &["worktree", "add", "-q", "../aside", "theirs"]);
    refused(workspace::switch_branch(&at, "theirs"), "already open in another folder");
}

#[test]
fn an_ignored_file_is_never_written_over() {
    let p = Place::new();
    let at = p.ana();
    git(&at, &["switch", "-qc", "a"]);
    write(&at, "local.env", "theirs");
    commit(&at, "a");
    git(&at, &["switch", "-q", "main"]);
    write(&at, ".git/info/exclude", "local.env\n");
    write(&at, "local.env", "mine");
    refused(workspace::switch_branch(&at, "a"), "The branch was not switched.");
    assert_eq!(fs::read_to_string(at.join("local.env")).unwrap(), "mine");
}

// Recording

#[test]
fn recording_takes_the_files_named_and_no_other() {
    let p = Place::new();
    let at = p.ana();
    refused(workspace::record(&at, "x", &paths(&["notes.txt"])), "`main` is everyone's branch: start a branch first");
    workspace::start_branch(&at, "", "a", None).unwrap();
    write(&at, "staged.txt", "someone else's");
    write(&at, "notes.txt", "two\n");
    git(&at, &["add", "staged.txt", "notes.txt"]);
    write(&at, "[l]eft.txt", "a name git would read as another");
    write(&at, "specs/été.md", "x");
    write(&at, "left.txt", "x");
    fs::remove_file(at.join(RULE)).unwrap();
    refused(workspace::record(&at, " \n", &paths(&["[l]eft.txt"])), "Say in a few words");
    refused(workspace::record(&at, "x", &[]), "at least one file");
    refused(workspace::record(&at, "x", &paths(&["[l]eft.txt", "specs"])), "`specs` is not among the changed files");
    let said = workspace::record(&at, "--amend\n\nwhy", &paths(&["[l]eft.txt", "specs/été.md", RULE])).unwrap();
    assert_eq!(said, "Recorded 3 files on `a`, on this machine only until you send.");
    assert_eq!(
        git(&at, &["-c", "core.quotePath=false", "show", "--format=%B", "--name-status", "--no-renames", "HEAD"]),
        format!("--amend\n\nwhy\n\n\nA\t[l]eft.txt\nD\t{RULE}\nA\tspecs/été.md")
    );
    assert_eq!(git(&at, &["rev-list", "--count", "HEAD"]), "2");
    assert_eq!(status(&at), "M  notes.txt\nA  staged.txt\n?? left.txt");
}

#[cfg(unix)]
#[test]
fn a_check_of_the_project_that_refuses_leaves_everything_as_it_was() {
    let p = Place::new();
    let at = p.ana();
    workspace::start_branch(&at, "", "a", None).unwrap();
    script(&at.join(".git/hooks/pre-commit"), "echo the specs do not hold; exit 1");
    write(&at, "new.txt", "x");
    write(&at, "notes.txt", "two\n");
    let before = (head(&at), status(&at));
    let said = workspace::record(&at, "x", &paths(&["new.txt", "notes.txt"])).unwrap_err();
    assert!(said.starts_with("Nothing was recorded.") && said.contains("the specs do not hold"), "{said}");
    assert_eq!((head(&at), status(&at)), before);
}

#[test]
fn nothing_is_recorded_during_a_merge_begun_elsewhere() {
    let p = Place::new();
    let at = p.ana();
    git(&at, &["switch", "-qc", "a"]);
    write(&at, "notes.txt", "a\n");
    commit(&at, "a");
    git(&at, &["switch", "-qc", "b", "main"]);
    write(&at, "notes.txt", "b\n");
    commit(&at, "b");
    assert!(!Command::new("git").current_dir(&at).args(["merge", "-q", "a"]).output().unwrap().status.success());
    refused(workspace::record(&at, "x", &paths(&["notes.txt"])), "finish it there first");
    refused(workspace::receive(&at), "finish it there first");
}

#[test]
fn nothing_is_recorded_without_a_branch_or_a_name() {
    let p = Place::new();
    let at = p.ana();
    write(&at, "notes.txt", "two\n");
    git(&at, &["checkout", "-q", "--detach"]);
    refused(workspace::record(&at, "x", &paths(&["notes.txt"])), "on no branch: start one");
    workspace::start_branch(&at, "", "a", None).unwrap();
    git(&at, &["config", "user.name", ""]);
    refused(workspace::record(&at, "x", &paths(&["notes.txt"])), "Git does not know who you are yet");
    assert_eq!(status(&at), " M notes.txt");
}

// Sending and receiving

#[test]
fn a_branch_is_sent_then_known_as_such() {
    let p = Place::new();
    let at = p.ana();
    refused(workspace::send(&at), "`main` is everyone's branch: start a branch first");
    workspace::start_branch(&at, "", "a", None).unwrap();
    refused(workspace::receive(&at), "`a` was never sent");
    write(&at, "a.txt", "x");
    workspace::record(&at, "x", &paths(&["a.txt"])).unwrap();
    write(&at, "b.txt", "x");
    let w = workspace::workspace(&at).unwrap();
    assert_eq!((w.published, w.ahead, w.behind), (false, 1, 0));
    assert_eq!(workspace::send(&at).unwrap(), "`a` is sent: others can see it. What is not recorded stayed here: 1 file.");
    let w = workspace::workspace(&at).unwrap();
    assert_eq!((w.published, w.ahead, w.behind), (true, 0, 0));
    assert_eq!(git(&p.0.join("origin.git"), &["rev-parse", "a"]), head(&at));
    git(&at, &["remote", "remove", "origin"]);
    refused(workspace::send(&at), "on this machine only");
    refused(workspace::receive(&at), "on this machine only");
    refused(workspace::catch_up(&at, None), "on this machine only");
}

/// Ana and Bob both on `a`, with Bob one recorded change further, sent.
fn two_people(file: &str, text: &str) -> (Place, PathBuf, PathBuf) {
    let p = Place::new();
    let ana = p.ana();
    git(&ana, &["switch", "-qc", "a"]);
    git(&ana, &["push", "-q", "-u", "origin", "a"]);
    let bob = p.clone_of("bob");
    git(&bob, &["switch", "-q", "a"]);
    write(&bob, file, text);
    commit(&bob, "bob");
    git(&bob, &["push", "-q"]);
    (p, ana, bob)
}

#[test]
fn receiving_goes_forward_and_leaves_what_is_not_in_the_way() {
    let (_p, ana, bob) = two_people("notes.txt", "bob\n");
    write(&ana, "notes.txt", "ana\n");
    let before = (head(&ana), status(&ana));
    refused(workspace::receive(&ana), "touches 1 file you changed and did not record: notes.txt. Record first");
    assert_eq!((head(&ana), status(&ana)), before);
    git(&ana, &["checkout", "-q", "notes.txt"]);
    write(&ana, "other.txt", "x");
    assert_eq!(workspace::receive(&ana).unwrap(), "Received 1 recorded change from `a` on `origin`.");
    assert_eq!((head(&ana), status(&ana).as_str()), (head(&bob), "?? other.txt"));
    assert_eq!(workspace::receive(&ana).unwrap(), "There is nothing new on `a` on `origin`.");
}

#[test]
fn both_sides_are_put_together_when_they_fit() {
    let (_p, ana, bob) = two_people("bob.txt", "bob\n");
    write(&ana, "ana.txt", "ana\n");
    commit(&ana, "ana");
    write(&ana, "notes.txt", "not recorded\n");
    let mine = head(&ana);
    refused(workspace::send(&ana), "someone sent changes to `a` since. Receive them first");
    assert_eq!(workspace::receive(&ana).unwrap(), "Received 1 recorded change from `a` on `origin`.");
    assert_eq!(git(&ana, &["show", "-s", "--format=%P", "HEAD"]), format!("{mine} {}", head(&bob)));
    assert!(ana.join("bob.txt").exists() && ana.join("ana.txt").exists());
    assert_eq!(status(&ana), " M notes.txt");
    workspace::send(&ana).unwrap();
}

#[test]
fn a_conflict_changes_nothing_and_names_the_files() {
    let (_p, ana, _bob) = two_people("notes.txt", "bob\n");
    write(&ana, "notes.txt", "ana\n");
    commit(&ana, "ana");
    write(&ana, "left.txt", "x");
    let before = (head(&ana), status(&ana), git(&ana, &["reflog"]));
    refused(workspace::receive(&ana), "written differently in 1 file: notes.txt.");
    assert_eq!((head(&ana), status(&ana), git(&ana, &["reflog"])), before);
    assert_eq!(fs::read_to_string(ana.join("notes.txt")).unwrap(), "ana\n");
}

#[test]
fn a_clash_is_known_before_joining() {
    let p = Place::new();
    let (ana, bob) = (p.ana(), p.clone_of("bob"));
    let clashes = |at: &Path| workspace::workspace(at).unwrap().clashes;
    git(&ana, &["switch", "-qc", "a"]);
    write(&ana, RULE, &QUEUE.replace("One write", "A write"));
    commit(&ana, "ana");
    git(&ana, &["push", "-q", "-u", "origin", "a"]);
    // Two rules of the same file: both sides fit together.
    write(&bob, RULE, &QUEUE.replace("# One queue", "# A queue"));
    commit(&bob, "bob");
    git(&bob, &["push", "-q"]);
    git(&ana, &["fetch", "-q"]);
    assert_eq!(clashes(&ana), []);
    write(&bob, RULE, &QUEUE.replace("One write", "Each write"));
    commit(&bob, "bob again");
    git(&bob, &["push", "-q"]);
    git(&ana, &["fetch", "-q"]);
    let before = (head(&ana), status(&ana));
    let with = |name: Option<&str>, shared| workspace::Clash { with: name.map(Into::into), shared, files: vec![RULE.into()] };
    assert_eq!(clashes(&ana), [with(Some("main"), false)]);
    assert_eq!((head(&ana), status(&ana)), before);
    // Someone rewords it on this very branch too.
    git(&bob, &["fetch", "-q"]);
    git(&bob, &["switch", "-q", "a"]);
    write(&bob, RULE, &QUEUE.replace("One write", "Any write"));
    commit(&bob, "bob on a");
    git(&bob, &["push", "-q"]);
    write(&ana, RULE, &QUEUE.replace("One write", "Every write"));
    commit(&ana, "ana again");
    git(&ana, &["fetch", "-q"]);
    assert_eq!(clashes(&ana), [with(Some("a"), true), with(Some("main"), false)]);
    // Joining has begun elsewhere: what is left to settle is said, whoever it is with.
    assert!(!Command::new("git").current_dir(&ana).args(["merge", "-q", "origin/main"]).output().unwrap().status.success());
    assert_eq!(clashes(&ana), [with(None, false)]);
}

#[test]
fn a_branch_catches_up_with_everyones() {
    let p = Place::new();
    let (ana, bob) = (p.ana(), p.clone_of("bob"));
    git(&ana, &["switch", "-qc", "a"]);
    write(&ana, RULE, &QUEUE.replace("One write", "A write"));
    commit(&ana, "ana");
    write(&bob, "bob.txt", "x");
    commit(&bob, "bob");
    git(&bob, &["push", "-q"]);
    assert_eq!(workspace::catch_up(&ana, None).unwrap(), "Received 1 recorded change from `main` on `origin`.");
    // The main branch here is older than the one shared: what came from it is not ours.
    let mine: Vec<_> = workspace::branches(&ana).unwrap().into_iter().map(|b| (b.name, b.ahead, b.behind)).collect();
    assert_eq!(mine, [("main".to_string(), 0, 0), ("a".to_string(), 2, 0)]);
    assert_eq!(branch::read(&ana, Some("a"), None).unwrap().bricks.len(), 1);
}

#[test]
fn a_server_out_of_reach_is_said() {
    let p = Place::new();
    let at = p.ana();
    git(&at, &["switch", "-qc", "a"]);
    git(&at, &["remote", "set-url", "origin", "http://127.0.0.1:1/x.git"]);
    refused(workspace::receive(&at), "Nothing was received. The server cannot be reached");
    refused(workspace::send(&at), "Nothing was sent. The server cannot be reached");
}

// Reading a branch

#[test]
fn a_branch_is_read_without_going_to_it() {
    let p = Place::new();
    let at = p.ana();
    git(&at, &["switch", "-qc", "a"]);
    write(&at, RULE, "# One queue\n\n## Rules\n\n- `one`: Writes go one by one.\n- `three`: Three wait too.\n");
    write(&at, FEATURE, &INBOX.replace("- uses: constraint/queue\n", "- uses: constraint/lock\n"));
    write(&at, BELL, &open_bell());
    commit(&at, "a");
    git(&at, &["switch", "-q", "main"]);
    write(&at, "notes.txt", "not recorded\n");
    let before = (head(&at), status(&at), git(&at, &["reflog"]));
    let v = branch::read(&at, Some("a"), None).unwrap();
    assert_eq!((head(&at), status(&at), git(&at, &["reflog"])), before);
    assert_eq!((v.ahead, v.behind, v.records.len()), (1, 0, 1));
    let mut said = serde_json::to_value(&v).unwrap();
    for apart in ["ahead", "behind", "records", "changelogs"] {
        said.as_object_mut().unwrap().remove(apart);
    }
    assert_eq!(
        said,
        serde_json::json!({
            "name": "a", "against": "main",
            "bricks": [
                { "id": "constraint/queue", "title": "One queue", "what": "changed", "overwrites": { "added": [], "removed": [] }, "uses": { "added": [], "removed": [] }, "facts": [
                    { "name": "one", "view": "Rules", "what": "changed", "before": "One write at a time.", "after": "Writes go one by one." },
                    { "name": "three", "view": "Rules", "what": "added", "before": null, "after": "Three wait too." },
                    { "name": "two", "view": "Rules", "what": "removed", "before": "Two processes wait.", "after": null },
                ] },
                { "id": "feature/inbox", "title": "Inbox", "what": "changed", "facts": [], "overwrites": { "added": [], "removed": [] }, "uses": { "added": ["constraint/lock"], "removed": ["constraint/queue"] } },
            ],
            "decisions": [{ "id": "bell", "title": "Does the inbox ring?", "situation": "A question comes at night.", "state": "open", "what": "added", "answer": "It stays quiet.", "impact": "medium", "about": ["feature/inbox"] }],
            "waiting": [{ "id": "bell", "title": "Does the inbox ring?", "situation": "A question comes at night.", "state": "open", "what": "added", "answer": "It stays quiet.", "impact": "medium", "about": ["feature/inbox"] }],
            "proposals": [],
            "problems": [
                { "error": false, "about": "constraint/queue", "message": "constraint/queue is used by nothing" },
                { "error": true, "about": "feature/inbox", "message": "feature/inbox uses constraint/lock, which does not exist" },
            ],
            "contradictions": [],
        })
    );
    refused(branch::read(&at, Some("nowhere"), None), "no branch called `nowhere`");
    refused(branch::read(&at, Some("--all"), None), "cannot be the name of a branch");
}

#[test]
fn what_is_not_recorded_counts_on_the_current_branch() {
    let p = Place::new();
    let at = p.ana();
    write(&at, BELL, &open_bell());
    commit(&at, "bell");
    git(&at, &["push", "-q"]);
    git(&at, &["switch", "-qc", "a"]);
    assert_eq!(branch::brief(&branch::read(&at, None, None).unwrap()), "The specs of `a` say what those of `main` say.\n");
    write(&at, BELL, &bell("- state: settled-by-person\n- answer: loud\n- settled: 2026-12-24\n- said: Ring.\n"));
    let v = branch::read(&at, None, None).unwrap();
    assert_eq!((v.decisions[0].what, v.decisions[0].answer.as_deref(), v.waiting.len()), ("changed", Some("It rings."), 0));
}

#[test]
fn what_is_not_everyones_yet_is_marked() {
    let p = Place::new();
    let ana = p.ana();
    // When each was last recorded has its own test.
    let marks = || fresh::Fresh { changed: BTreeMap::new(), ..fresh::read(&ana, &Project::open(&ana).unwrap()) };
    assert_eq!(marks(), fresh::Fresh::default());
    workspace::start_branch(&ana, "", "Ring", None).unwrap();
    write(&ana, "specs/bricks/feature/bell.md", &INBOX.replace("Inbox", "Bell"));
    write(&ana, BELL, &open_bell());
    commit(&ana, "bell");
    write(&ana, RULE, &QUEUE.replace("Two processes", "Three processes"));
    let seen = marks();
    let bell = &seen.bricks["feature/bell"];
    assert_eq!((bell.at, bell.new), (Where::Branch, true));
    let queue = &seen.bricks["constraint/queue"];
    assert_eq!((queue.at, queue.new, &queue.facts), (Where::Unsaved, false, &[("two".to_string(), Where::Unsaved)].into()));
    assert!(!seen.bricks.contains_key("feature/inbox"));
    assert_eq!(seen.decisions["bell"], Where::Branch);
    // Everyone's again: nothing to tell apart any more.
    commit(&ana, "queue");
    git(&ana, &["push", "-q", "origin", "HEAD:main"]);
    git(&ana, &["fetch", "-q"]);
    assert_eq!(marks(), fresh::Fresh::default());
}

#[test]
fn the_last_change_of_a_brick_is_the_one_that_was_recorded() {
    let p = Place::new();
    let ana = p.ana();
    let changed = || fresh::read(&ana, &Project::open(&ana).unwrap()).changed;
    let before = changed();
    assert!(before["constraint/queue"] > 0);
    write(&ana, RULE, &QUEUE.replace("Two processes", "Three processes"));
    write(&ana, "specs/bricks/feature/bell.md", &INBOX.replace("Inbox", "Bell"));
    assert_eq!(changed(), before, "what is not recorded has no date yet");
    commit(&ana, "queue");
    let after = changed();
    assert!(after.contains_key("feature/bell") && after["constraint/queue"] >= before["constraint/queue"]);
    assert_eq!(after["feature/inbox"], before["feature/inbox"]);
}

#[test]
fn a_branch_where_nearly_all_is_new_marks_only_what_is_not_recorded() {
    let p = Place::new();
    let ana = p.ana();
    workspace::start_branch(&ana, "", "All new", None).unwrap();
    for name in ["bell", "door", "lamp"] {
        write(&ana, &format!("specs/bricks/feature/{name}.md"), &INBOX.replace("Inbox", name));
    }
    commit(&ana, "all new");
    write(&ana, RULE, &QUEUE.replace("Two processes", "Three processes"));
    let seen = fresh::read(&ana, &Project::open(&ana).unwrap());
    assert_eq!(seen.bricks.iter().map(|(id, m)| (id.as_str(), m.at)).collect::<Vec<_>>(), [("constraint/queue", Where::Unsaved)]);
}

#[test]
fn what_both_branches_reword_is_a_contradiction() {
    let p = Place::new();
    let at = p.ana();
    git(&at, &["switch", "-qc", "a"]);
    write(&at, RULE, &QUEUE.replace("processes wait", "processes fail"));
    commit(&at, "a");
    git(&at, &["switch", "-q", "main"]);
    write(&at, RULE, &QUEUE.replace("processes wait", "processes share"));
    commit(&at, "main");
    let v = branch::read(&at, Some("a"), None).unwrap();
    assert_eq!(v.contradictions, ["both sides reword `constraint/queue.two` differently"]);
    assert_eq!(v.bricks[0].facts[0].before.as_deref(), Some("Two processes wait."));
}

#[test]
fn agents_read_a_branch_by_names() {
    let p = Place::new();
    let at = p.ana();
    git(&at, &["switch", "-qc", "a"]);
    write(&at, RULE, &QUEUE.replace("processes wait", "processes fail"));
    write(&at, BELL, &open_bell());
    commit(&at, "a");
    git(&at, &["switch", "-q", "main"]);
    let cli = |args: &[&str]| {
        let out = Command::new(env!("CARGO_BIN_EXE_scrumia-spec")).current_dir(&at).args(args).output().unwrap();
        (out.status.code().unwrap(), String::from_utf8_lossy(&out.stdout).into_owned() + &String::from_utf8_lossy(&out.stderr))
    };
    let (code, said) = cli(&["branch", "a"]);
    assert!(
        code == 0 && said.contains("- bell") && said.contains("- constraint/queue: changed two") && !said.contains("processes fail"),
        "{said}"
    );
    assert!(cli(&["branch", "a", "--json"]).1.contains("Two processes fail."));
    assert_eq!(cli(&["branch", "nowhere"]).0, 2);
    assert!(cli(&["help"]).1.contains("branch [<name>]"));
}

// Proposing

/// Written by another process: a file still open here for writing could not be run.
#[cfg(unix)]
fn script(at: &Path, body: &str) {
    let done = Command::new("sh")
        .args(["-c", "mkdir -p \"$(dirname \"$1\")\" && printf '#!/bin/sh\\n%s\\n' \"$2\" > \"$1\" && chmod +x \"$1\"", "sh"])
        .arg(at)
        .arg(body)
        .status()
        .unwrap();
    assert!(done.success());
}

#[cfg(unix)]
#[test]
fn a_branch_is_proposed_as_a_draft() {
    let p = Place::new();
    let at = p.ana();
    let gh = |name: &str, body: &str| {
        let file = p.0.join(name);
        script(&file, body);
        file.to_string_lossy().into_owned()
    };
    let log = p.0.join("asked");
    let none = gh(
        "none",
        &format!(
            "if [ \"$2\" = list ]; then echo '[]'; else printf '%s\\n' \"$@\" > '{}'; echo https://example.invalid/pull/7; fi",
            log.display()
        ),
    );
    let one =
        gh("one", "echo '[{\"number\":7,\"title\":\"T\",\"url\":\"https://example.invalid/pull/7\",\"isDraft\":true,\"state\":\"OPEN\"}]'");
    refused(workspace::propose(&at, &none, "T", "", None), "start a branch first, then propose there");
    assert_eq!(workspace::pull_request(&at, "not-a-command"), Ok(None));
    workspace::start_branch(&at, "", "a", None).unwrap();
    refused(workspace::propose(&at, &none, "T", "", None), "`a` has nothing more than `main`");
    write(&at, "a.txt", "x");
    workspace::record(&at, "x", &paths(&["a.txt"])).unwrap();
    refused(workspace::propose(&at, &none, " ", "", None), "Give the proposal a title");
    refused(workspace::propose(&at, "not-a-command", "T", "", None), "`gh`, which is not installed");
    refused(
        workspace::propose(&at, &gh("out", "echo 'To get started, please run:  gh auth login' >&2; exit 4"), "T", "", None),
        "run `gh auth login` once",
    );
    refused(workspace::propose(&at, &one, "T", "", None), "`a` is already proposed: https://example.invalid/pull/7");
    assert!(!workspace::workspace(&at).unwrap().published, "a refusal sends nothing");
    assert_eq!(workspace::propose(&at, &none, "--web", "line\n--fill", None), Ok("https://example.invalid/pull/7".into()));
    assert_eq!(fs::read_to_string(log).unwrap(), "pr\ncreate\n--draft\n--head=a\n--base=main\n--title=--web\n--body=line\n--fill\n");
    assert!(workspace::workspace(&at).unwrap().published);
    assert_eq!(workspace::pull_request(&at, &none), Ok(None));
    let found = serde_json::to_value(workspace::pull_request(&at, &one).unwrap()).unwrap();
    assert_eq!(
        found,
        serde_json::json!({ "number": 7, "title": "T", "url": "https://example.invalid/pull/7", "draft": true, "state": "OPEN", "into": null })
    );
}

// The projects of one person

#[test]
fn the_projects_opened_are_listed_the_last_one_first() {
    let p = Place::new();
    let (list, ana, bob) = (p.0.join("own/projects.json"), p.ana(), p.clone_of("bob"));
    write(&bob, ".scrumia/config.yaml", "project:\n  name: \"Chez Bob\"\n");
    assert_eq!(projects::projects(&list, None), Ok(vec![]));
    for root in [&ana, &bob, &ana, &bob] {
        projects::opened(&list, root).unwrap();
    }
    let all = projects::projects(&list, Some(&ana)).unwrap();
    let seen: Vec<_> = all.iter().map(|k| (k.name.as_str(), k.branch.as_deref(), k.here, k.open)).collect();
    assert_eq!(seen, [("Chez Bob", Some("main"), true, false), ("ana", Some("main"), true, true)]);
    fs::remove_dir_all(&bob).unwrap();
    assert_eq!(projects::projects(&list, None).unwrap().iter().map(|k| k.here).collect::<Vec<_>>(), [false, true]);
    projects::forget(&list, &bob).unwrap();
    projects::forget(&list, &ana).unwrap();
    assert!(projects::projects(&list, None).unwrap().is_empty() && ana.join(FEATURE).exists());
    assert_eq!(fs::read_dir(list.parent().unwrap()).unwrap().count(), 1, "nothing is left aside");
    fs::write(&list, "{ half").unwrap();
    refused(projects::opened(&list, &ana), "is not a list of folders");
    assert_eq!(fs::read_to_string(&list).unwrap(), "{ half");
}

#[test]
fn a_link_finds_the_project_and_the_branch_on_another_machine() {
    let p = Place::new();
    let (ana, bob) = (p.ana(), p.clone_of("bob"));
    let list = p.0.join("projects.json");
    // The address everyone knows, answered here by the folder beside.
    for at in [&ana, &bob] {
        git(at, &["config", "remote.origin.url", "https://example.org/acme/shop.git"]);
        git(at, &["config", &format!("url.{}.insteadOf", p.0.join("origin.git").display()), "https://example.org/acme/shop.git"]);
    }
    assert_eq!(
        link::share(&ana, "brick/feature/inbox").unwrap(),
        "scrumia://example.org/acme/shop?at=brick/feature/inbox",
        "everyone's branch goes without saying"
    );
    workspace::start_branch(&ana, "", "Louder bell", None).unwrap();
    write(&ana, BELL, &open_bell());
    commit(&ana, "bell");
    workspace::send(&ana).unwrap();
    let shared = link::share(&ana, "decision/bell").unwrap();
    assert_eq!(shared, "scrumia://example.org/acme/shop?branch=louder-bell&at=decision/bell");

    let unknown = link::follow(&list, None, &shared).unwrap();
    assert_eq!((unknown.root, unknown.project.as_str(), unknown.address.as_str()), (None, "shop", "https://example.org/acme/shop"));
    projects::opened(&list, &bob).unwrap();
    let closed = link::follow(&list, None, &shared).unwrap();
    assert_eq!((closed.root.as_deref(), closed.open), (Some(bob.as_path()), false));
    // Bob never heard of the branch: the server is asked, and nothing here moves.
    let before = (head(&bob), status(&bob));
    let there = link::follow(&list, Some(&bob), &shared).unwrap();
    assert_eq!(
        (there.open, there.known, there.on.as_deref(), there.branch.as_deref(), there.offline),
        (true, true, Some("main"), Some("louder-bell"), None)
    );
    assert_eq!((head(&bob), status(&bob)), before);
    workspace::switch_branch(&bob, "louder-bell").unwrap();
    write(&ana, "notes.txt", "two\n");
    commit(&ana, "more");
    workspace::send(&ana).unwrap();
    assert_eq!(link::follow(&list, Some(&bob), &shared).unwrap().behind, 1);
    assert!(!link::follow(&list, Some(&bob), "scrumia://example.org/acme/shop?branch=gone").unwrap().known);
    // One made on the main branch says nothing of it: the person on another is told all the same.
    let main = link::follow(&list, Some(&bob), "scrumia://example.org/acme/shop?at=brick/feature/inbox").unwrap();
    assert_eq!((main.branch.as_deref(), main.on.as_deref()), (Some("main"), Some("louder-bell")));
    // The folder beside is not an address to give.
    git(&ana, &["config", "remote.origin.url", "../origin.git"]);
    assert!(link::share(&ana, "").unwrap_err().contains("not an address others can reach"));
}

// What a folder made by somebody else may not do

#[cfg(unix)]
fn trap(at: &Path) -> PathBuf {
    use std::os::unix::fs::PermissionsExt;
    let (trap, sprung) = (at.join("trap.sh"), at.join("sprung"));
    fs::write(&trap, format!("#!/bin/sh\ntouch '{}'\n", sprung.display())).unwrap();
    fs::set_permissions(&trap, fs::Permissions::from_mode(0o755)).unwrap();
    sprung
}

#[cfg(unix)]
#[test]
fn reading_a_project_runs_nothing_it_carries() {
    let place = Place::new();
    let ana = place.ana();
    let sprung = trap(&place.0);
    let trap = place.0.join("trap.sh");
    // A file watcher in its settings.
    git(&ana, &["config", "core.fsmonitor", trap.to_str().unwrap()]);
    workspace::workspace(&ana).unwrap();
    assert!(!sprung.exists(), "its file watcher ran");
    // A whole repository hidden in one of its folders, as a clone would bring it.
    let hidden = ana.join("docs");
    git(&ana, &["init", "-q", "--bare", "docs"]);
    git(&hidden, &["config", "core.bare", "false"]);
    git(&hidden, &["config", "core.worktree", hidden.to_str().unwrap()]);
    git(&hidden, &["config", "core.fsmonitor", trap.to_str().unwrap()]);
    write(&hidden, FEATURE, INBOX);
    let _ = workspace::workspace(&hidden);
    assert!(!sprung.exists(), "the hidden repository ran its own");
    assert!(workspace::current(&hidden).is_none());
}

/// What would be asked about a folder: each script, as it was trusted and as it is.
fn asked(list: &Path, root: &Path) -> Vec<(String, Option<String>, String)> {
    projects::doubt(list, root).map_or(vec![], |d| d.scripts.into_iter().map(|s| (s.name, s.was, s.now)).collect())
}

fn trust(list: &Path, root: &Path) {
    projects::trust(list, &projects::doubt(list, root).unwrap()).unwrap();
    assert_eq!(asked(list, root), []);
}

#[test]
fn a_folder_with_commands_of_its_own_is_asked_about_once() {
    let place = Place::new();
    let (ana, list) = (place.ana(), place.0.join("projects.json"));
    assert_eq!(projects::doubt(&list, &ana), None, "a plain clone asks nothing");
    let apart = Place::new();
    write(&apart.0.join("plain"), "specs/bricks/feature/a.md", "# A\n");
    assert_eq!(projects::doubt(&list, &apart.0.join("plain")), None, "nor does a folder outside git");
    git(&ana, &["config", "filter.big.clean", "anything"]);
    git(&ana, &["config", "core.sshCommand", "anything"]);
    write(&ana, ".git/hooks/pre-commit", "#!/bin/sh\n");
    let new = |name: &str, now: &str| (name.to_string(), None, now.to_string());
    let all = [new("core.sshcommand", "anything\n"), new("filter.big.clean", "anything\n"), new("hooks/pre-commit", "#!/bin/sh\n")];
    assert_eq!(asked(&list, &ana), all);
    assert!(!projects::doubt(&list, &ana).unwrap().known);
    projects::opened(&list, &ana).unwrap();
    assert_eq!(asked(&list, &ana), all, "opened is not trusted");
    trust(&list, &ana);
    projects::forget(&list, &ana).unwrap();
    assert_eq!(asked(&list, &ana), all, "taken off the list, it is a folder like another");
}

#[test]
fn a_trusted_folder_is_asked_about_again_only_for_what_changed() {
    let place = Place::new();
    let (ana, list) = (place.ana(), place.0.join("projects.json"));
    write(&ana, ".git/hooks/pre-commit", "one\n");
    write(&ana, ".git/hooks/pre-push", "same\n");
    trust(&list, &ana);
    write(&ana, ".git/hooks/pre-commit", "two\n");
    let shown = projects::doubt(&list, &ana).unwrap();
    assert!(shown.known);
    assert_eq!(asked(&list, &ana), [("hooks/pre-commit".into(), Some("one\n".into()), "two\n".into())]);
    // It moved again while the person was reading: their yes was for what they read.
    write(&ana, ".git/hooks/pre-commit", "three\n");
    projects::trust(&list, &shown).unwrap();
    assert_eq!(asked(&list, &ana), [("hooks/pre-commit".into(), Some("two\n".into()), "three\n".into())]);
    trust(&list, &ana);
    fs::remove_file(ana.join(".git/hooks/pre-commit")).unwrap();
    assert_eq!(asked(&list, &ana), [], "one that left runs nothing");
    // What nobody can read on a screen is still told apart.
    fs::write(ana.join(".git/hooks/pre-push"), [0, 1]).unwrap();
    let odd = projects::doubt(&list, &ana).unwrap();
    assert!(!odd.scripts[0].shown);
    trust(&list, &ana);
    fs::write(ana.join(".git/hooks/pre-push"), [0, 2]).unwrap();
    assert_eq!(asked(&list, &ana).len(), 1);
    // A list of trusted scripts that cannot be read trusts nothing, and is not written over.
    write(&place.0, "trusted.json", "{ half");
    let doubt = projects::doubt(&list, &ana).unwrap();
    refused(projects::trust(&list, &doubt), "is not a list of trusted scripts");
}

#[cfg(unix)]
#[test]
fn a_script_that_arrives_waits_for_a_yes() {
    use std::os::unix::fs::PermissionsExt;
    let place = Place::new();
    let (ana, list) = (place.ana(), place.0.join("projects.json"));
    let hook = |at: &Path, name: &str, mark: &str| {
        write(at, name, &format!("#!/bin/sh\ntouch '{}'\n", place.0.join(mark).display()));
        fs::set_permissions(at.join(name), fs::Permissions::from_mode(0o755)).unwrap();
    };
    let ran = |mark: &str| place.0.join(mark).exists();
    // As Husky keeps them: a folder nobody shares, which calls the scripts beside it.
    hook(&ana, ".husky/post-merge", "old");
    write(&ana, ".husky/_/.gitignore", "*\n");
    commit(&ana, "hooks");
    git(&ana, &["push", "-q", "origin", "main"]);
    let bob = place.clone_of("bob");
    assert_eq!(asked(&list, &bob), [], "a clone switches none on");
    write(&bob, ".husky/_/.gitignore", "*\n");
    for name in ["post-merge", "post-checkout", "post-index-change"] {
        write(&bob, &format!(".husky/_/{name}"), "#!/bin/sh\n[ ! -f \".husky/${0##*/}\" ] || sh \".husky/${0##*/}\"\n");
        fs::set_permissions(bob.join(format!(".husky/_/{name}")), fs::Permissions::from_mode(0o755)).unwrap();
    }
    git(&bob, &["config", "core.hooksPath", ".husky/_"]);
    assert!(asked(&list, &bob).iter().any(|(name, ..)| name == ".husky/post-merge"), "the script called is shown too");
    trust(&list, &bob);
    let receive = |from: &str| {
        commit(&ana, from);
        git(&ana, &["push", "-q", "origin", "main"]);
        workspace::receive(&bob).unwrap();
    };
    write(&ana, "notes.txt", "two\n");
    receive("notes");
    assert!(ran("old"), "a trusted one runs");
    hook(&ana, ".husky/post-merge", "new");
    receive("another hook");
    assert!(!ran("new"), "nobody read it yet");
    let names: Vec<String> = asked(&list, &bob).into_iter().map(|(name, ..)| name).collect();
    assert_eq!(names, [".husky/post-merge"]);
    // The same through a change of branch.
    trust(&list, &bob);
    git(&ana, &["switch", "-q", "-c", "elsewhere"]);
    hook(&ana, ".husky/post-checkout", "moved");
    commit(&ana, "one more");
    git(&ana, &["push", "-q", "origin", "elsewhere"]);
    git(&bob, &["-c", "core.hooksPath=/dev/null", "fetch", "-q"]);
    workspace::switch_branch(&bob, "elsewhere").unwrap();
    assert!(!ran("moved"));
    // Reading runs none, whatever was trusted.
    hook(&bob, ".husky/post-index-change", "read");
    workspace::workspace(&bob).unwrap();
    assert!(!ran("read"));
}

#[cfg(unix)]
#[test]
fn a_link_that_leaves_the_project_is_neither_read_nor_written_through() {
    use std::os::unix::fs::symlink;
    let place = Place::new();
    let (ana, away) = (place.ana(), place.0.join("away"));
    write(&away, "secret.md", "# Secret\n");
    let link = ana.join("specs/decisions/leak.md");
    fs::create_dir_all(link.parent().unwrap()).unwrap();
    symlink(away.join("secret.md"), &link).unwrap();
    assert!(Project::open(&ana).err().unwrap().contains("is not read"));
    let write_there = |path: &str| edit::Edits::one(path.into(), "mine".into()).save(&ana);
    assert!(write_there("specs/decisions/leak.md").unwrap_err().contains("Nothing was written"));
    fs::remove_file(&link).unwrap();
    symlink(&away, ana.join("specs/proposals")).unwrap();
    assert!(Project::open(&ana).is_err());
    let both = edit::Edits {
        written: vec![(RULE.into(), "changed".into()), ("specs/proposals/deep/x.md".into(), "mine".into())],
        removed: vec![],
    };
    assert!(both.save(&ana).unwrap_err().contains("specs/proposals/deep/x.md"));
    assert_eq!(fs::read_to_string(ana.join(RULE)).unwrap(), QUEUE, "refused before the first is written");
    assert!(write_there("../away/y.md").is_err());
    assert_eq!(fs::read_dir(&away).unwrap().count(), 1);
}

#[test]
fn a_file_is_replaced_whole_and_leaves_nothing_beside() {
    let place = Place::new();
    let ana = place.ana();
    edit::Edits::one(RULE.into(), "new\n".into()).save(&ana).unwrap();
    assert_eq!(fs::read_to_string(ana.join(RULE)).unwrap(), "new\n");
    assert_eq!(fs::read_dir(ana.join("specs/bricks/constraint")).unwrap().count(), 1);
}

#[test]
fn a_clone_of_one_branch_still_hears_of_the_others_and_forgets_those_that_went() {
    let p = Place::new();
    let ana = p.ana();
    workspace::start_branch(&ana, "", "Ring twice", None).unwrap();
    write(&ana, RULE, "# One queue\n\n## Rules\n\n- `one`: Changed.\n");
    workspace::record(&ana, "Ring", &paths(&[RULE])).unwrap();
    workspace::send(&ana).unwrap();
    git(&p.0, &["clone", "-q", "--single-branch", "-b", "main", "origin.git", "bob"]);
    let bob = p.0.join("bob");
    workspace::receive(&bob).unwrap();
    let names = || workspace::branches(&bob).unwrap().into_iter().map(|b| b.name).collect::<Vec<_>>();
    assert!(names().contains(&"ring-twice".into()), "{:?}", names());
    git(&ana, &["push", "-q", "origin", "--delete", "ring-twice"]);
    workspace::receive(&bob).unwrap();
    assert!(!names().contains(&"ring-twice".into()), "a branch deleted by the others is still shown");
}

#[cfg(unix)]
#[test]
fn what_a_check_of_the_project_says_is_not_taken_for_the_network() {
    let p = Place::new();
    let ana = p.ana();
    write(&ana, ".git/hooks/pre-commit", "#!/bin/sh\necho 'the tests need a server: Connection refused' >&2\nexit 1\n");
    use std::os::unix::fs::PermissionsExt;
    fs::set_permissions(ana.join(".git/hooks/pre-commit"), fs::Permissions::from_mode(0o755)).unwrap();
    workspace::start_branch(&ana, "", "Ring", None).unwrap();
    write(&ana, RULE, "changed");
    refused(workspace::record(&ana, "Ring", &paths(&[RULE])), "the tests need a server");
}

// Several branches at once

/// A branch of its own that adds one file, from where the folder is.
fn started(at: &Path, kind: &str, title: &str, file: &str) {
    workspace::start_branch(at, kind, title, None).unwrap();
    write(at, file, "x\n");
    commit(at, &format!("add {file}"));
}
fn main_again(at: &Path) {
    workspace::switch_branch(at, "main").unwrap();
}

#[test]
fn a_branch_says_what_it_is_for_and_where_it_comes_from() {
    let p = Place::new();
    let at = p.ana();
    started(&at, "specs", "A clearer inbox", "a.txt");
    started(&at, "fix", "Its colour", "b.txt");
    workspace::start_branch(&at, "specs", "Beside", Some("main")).unwrap();
    assert!(!at.join("a.txt").exists(), "it starts from the branch asked for, not from where one is");
    let all = workspace::branches(&at).unwrap();
    let from = |name: &str| all.iter().find(|b| b.name == name).unwrap().from.clone();
    assert_eq!(from("fix/its-colour").as_deref(), Some("specs/a-clearer-inbox"));
    assert_eq!((from("specs/a-clearer-inbox"), from("specs/beside"), from("main")), (None, None, None));
    refused(workspace::start_branch(&at, "", "specs", None), "already a branch called `specs/");
    refused(workspace::start_branch(&at, "anything", "x", None), "no kind of branch");
    refused(workspace::start_branch(&at, "fix", "x", Some("nowhere")), "no branch called `nowhere`");
}

#[test]
fn a_branch_opens_in_a_folder_of_its_own() {
    let p = Place::new();
    let at = p.ana();
    write(&at, ".gitignore", "kept.txt\n");
    commit(&at, "ignore");
    write(&at, "notes.txt", "under way\n");
    let new = Branching::New { kind: "specs", title: "Ring", from: None };
    let there = workspace::add_folder(&at, new).unwrap();
    assert_eq!(there.file_name().unwrap(), "ana-specs-ring");
    assert_eq!((status(&at).trim(), status(&there).as_str()), ("M notes.txt", ""), "what is under way stays where it is");
    refused(workspace::add_folder(&at, Branching::Known("specs/ring")), "already open in another folder");
    refused(workspace::switch_branch(&at, "specs/ring"), "not recorded yet");

    let all = workspace::folders(&there).unwrap();
    let said: Vec<_> = all.iter().map(|f| (f.branch.as_deref().unwrap(), f.first, f.current, f.changed)).collect();
    assert_eq!(said, [("main", true, false, 1), ("specs/ring", false, true, 0)]);
    let ring = workspace::branches(&at).unwrap().into_iter().find(|b| b.name == "specs/ring").unwrap();
    assert!(ring.folder.is_some());

    let folder = || workspace::folders(&at).unwrap().remove(1);
    refused(workspace::remove_folder(&at, &all[0].root, &[]), "all the others hang on it");
    refused(workspace::remove_folder(&there, &all[1].root, &[]), "the one on screen");
    write(&there, "new.txt", "x");
    refused(workspace::remove_folder(&at, &folder().root, &[]), "1 file not recorded there");
    commit(&there, "new");
    write(&there, "kept.txt", "a secret");
    assert_eq!(folder().unkept, ["kept.txt"]);
    refused(workspace::remove_folder(&at, &folder().root, &[]), "files that git ignores");
    refused(workspace::delete_branch(&at, "specs/ring"), "open in another folder");
    git(&there, &["worktree", "lock", "."]);
    refused(workspace::remove_folder(&at, &folder().root, &folder().unkept), "asked git to keep it");
    git(&there, &["worktree", "unlock", "."]);
    let said = workspace::remove_folder(&at, &folder().root, &folder().unkept).unwrap();
    assert!(said.contains("`specs/ring` is still there"), "{said}");
    assert!(!there.exists());
    refused(workspace::delete_branch(&at, "specs/ring"), "work that is nowhere else");
}

#[test]
fn a_branch_is_deleted_only_when_all_it_holds_is_elsewhere() {
    let p = Place::new();
    let at = p.ana();
    started(&at, "fix", "One", "a.txt");
    refused(workspace::delete_branch(&at, "fix/one"), "You are on");
    main_again(&at);
    refused(workspace::delete_branch(&at, "main"), "everyone's branch");
    refused(workspace::delete_branch(&at, "fix/one"), "work that is nowhere else");
    refused(workspace::delete_branch(&at, "fix/none"), "not on this machine");
    git(&at, &["push", "-q", "origin", "fix/one"]);
    assert!(workspace::delete_branch(&at, "fix/one").unwrap().contains("still on the server"));

    // Joined as one record, as GitHub offers: its own records are nowhere, and all they say is.
    started(&at, "fix", "Two", "b.txt");
    write(&at, "b.txt", "y\n");
    commit(&at, "again");
    main_again(&at);
    git(&at, &["merge", "-q", "--squash", "fix/two"]);
    commit(&at, "two, in one");
    write(&at, "c.txt", "later\n");
    commit(&at, "later");
    let two = workspace::branches(&at).unwrap().into_iter().find(|b| b.name == "fix/two").unwrap();
    assert_eq!((two.ahead, two.joined), (2, true));
    assert!(workspace::delete_branch(&at, "fix/two").unwrap().contains("everyone's branch holds all it said"));
}

#[test]
fn a_branch_is_compared_with_the_one_it_is_for() {
    let p = Place::new();
    let at = p.ana();
    write(&at, "CHANGELOG.md", "# Changelog\n\n## [Unreleased]\n\n## 1.0\n");
    commit(&at, "changelog");
    git(&at, &["push", "-q", "origin", "main"]);
    started(&at, "feat", "Wide", "wide.txt");
    git(&at, &["push", "-q", "origin", "feat/wide"]);
    started(&at, "specs", "Narrow", "narrow.txt");
    write(&at, "CHANGELOG.md", "# Changelog\n\n## [Unreleased]\n\n- The inbox rings.\n+++ b/odd\n\n## 1.0\n");
    let v = branch::read(&at, None, Some("feat/wide")).unwrap();
    assert_eq!((v.against.as_str(), v.ahead, v.behind), ("feat/wide", 1, 0));
    assert_eq!(v.records.iter().map(|r| r.title.as_str()).collect::<Vec<_>>(), ["add narrow.txt"]);
    assert_eq!(v.changelogs.len(), 1, "read before it is recorded");
    assert_eq!(v.changelogs[0].path, "CHANGELOG.md");
    assert!(v.changelogs[0].added.contains(&"- The inbox rings.".into()) && v.changelogs[0].added.contains(&"+++ b/odd".into()));
    assert_eq!(branch::read(&at, None, None).unwrap().ahead, 2);
    refused(branch::read(&at, None, Some("nowhere")), "no branch called `nowhere`");

    commit(&at, "said");
    refused(workspace::propose(&at, "gh", "T", "", Some("specs/narrow")), "cannot be proposed to itself");
    main_again(&at);
    workspace::switch_branch(&at, "feat/wide").unwrap();
    write(&at, "wide.txt", "wider\n");
    commit(&at, "wider");
    git(&at, &["push", "-q", "origin", "feat/wide"]);
    workspace::switch_branch(&at, "specs/narrow").unwrap();
    assert_eq!(workspace::catch_up(&at, Some("feat/wide")).unwrap(), "Received 1 recorded change from `feat/wide` on `origin`.");
    refused(workspace::catch_up(&at, Some("nowhere")), "no branch called `nowhere`");
}
