#![allow(clippy::unwrap_used, clippy::expect_used)] // 2026-12-26: a test that cannot go on fails here, helpers included.

use composition::{Binding, Location, Moved, Place, Root, State};
use scrumia_spec::board;
use scrumia_spec::index::Patience;
use scrumia_spec::model::Model;
use scrumia_spec::module::{self, Composition, Gone, Missing, Module, Parts};
use scrumia_spec::near::Written;
use scrumia_spec::proposal::{self, Change};
use scrumia_spec::standing::{self, Stage};
use scrumia_spec::submit::Refused;
use scrumia_spec::{
    act, brick, check, cross, decision, documentation, edit, icon, news, offer, person, preferences, search, setup, sketch, studio,
    summary, translate, unread, weight, wording, Project,
};
use serde_json::{json, Value};
use std::fs;
use std::path::{Path, PathBuf};
use std::process::Command;
use std::sync::atomic::{AtomicU32, Ordering};

const QUEUE: &str = "# One queue\n\n- params: store\n\n## Rules\n\n- `kept` [BR-1]: Writes to {store} go through one queue.\n- `two`: Two processes are not protected.\n";
const INBOX: &str = "# Inbox\n\n- uses: constraint/queue (store = \"the inbox\")\n\n## Why\n\n- `value`: Questions wait for the person.\n\n## Criteria\n\n- `kept-all` (limit): Given two questions, when parked at once, then both show.\n";
const ROADMAP: &str = "# Roadmap\n\n- uses: constraint/queue (store = \"the roadmap\")\n\n## Why\n\n- `value`: Sprints are read in order.\n\n## Criteria\n\n- `ordered`: Given two sprints, when read, then the first comes first.\n";

fn base() -> Vec<(&'static str, String)> {
    vec![
        ("specs/bricks/constraint/queue.md", QUEUE.into()),
        ("specs/bricks/feature/inbox.md", INBOX.into()),
        ("specs/bricks/feature/roadmap.md", ROADMAP.into()),
    ]
}

fn project(extra: &[(&str, &str)]) -> Project {
    let mut files: scrumia_spec::project::Files = base().into_iter().map(|(p, t)| (p.to_string(), t)).collect();
    files.extend(extra.iter().map(|(p, t)| (p.to_string(), t.to_string())));
    Project::from_files(&files)
}

fn errors(p: &Project) -> Vec<String> {
    check::all(p).into_iter().filter(|f| f.error).map(|f| f.message).collect()
}

/// A directory of its own per test, removed at the end.
struct Tree(PathBuf);
impl Tree {
    fn new(extra: &[(&str, &str)]) -> Self {
        static N: AtomicU32 = AtomicU32::new(0);
        let dir = std::env::temp_dir().join(format!("scrumia-spec-{}-{}", std::process::id(), N.fetch_add(1, Ordering::Relaxed)));
        let t = Tree(dir);
        for (p, text) in base() {
            t.write(p, &text);
        }
        for (p, text) in extra {
            t.write(p, text);
        }
        t
    }
    fn write(&self, path: &str, text: &str) {
        edit::write(&self.0.join(path), text).unwrap();
    }
    fn read(&self, path: &str) -> String {
        fs::read_to_string(self.0.join(path)).unwrap()
    }
    fn git(&self, args: &[&str]) {
        let out = Command::new("git")
            .current_dir(&self.0)
            .args(["-c", "user.name=t", "-c", "user.email=t@example.invalid", "-c", "commit.gpgsign=false"])
            .args(args)
            .output()
            .unwrap();
        assert!(out.status.success(), "{}", String::from_utf8_lossy(&out.stderr));
    }
    fn commit_all(&self) {
        self.git(&["add", "specs"]);
        self.git(&["commit", "-qm", "x"]);
    }
    fn cli(&self, args: &[&str]) -> (i32, String) {
        let out = Command::new(env!("CARGO_BIN_EXE_scrumia-spec"))
            .env("SCRUMIA_COMPARE", "words")
            .current_dir(&self.0)
            .args(args)
            .output()
            .unwrap();
        (out.status.code().unwrap(), String::from_utf8_lossy(&out.stdout).into_owned() + &String::from_utf8_lossy(&out.stderr))
    }
}
impl Drop for Tree {
    fn drop(&mut self) {
        let _ = fs::remove_dir_all(&self.0);
    }
}

fn proposal_file(state: &str, extra: &str, changes: &str) -> String {
    format!("# Protect two processes\n\n- state: {state}\n- reason: Seen in use.\n{extra}\n## Changes\n\n{changes}")
}

fn good() -> String {
    let seen = brick::fingerprint("Two processes are not protected.");
    proposal_file(
        "next",
        "",
        &format!("- change `constraint/queue.two` @{seen}: A lock protects two processes.\n- add `constraint/queue.locked` in Criteria (limit): Given two processes, when both write, then both writes are kept.\n"),
    )
}
const LOCK: &str = "specs/proposals/lock.md";

// Format

#[test]
fn a_brick_survives_being_read_and_written() {
    for (path, text) in base() {
        let id = path.trim_start_matches("specs/bricks/").trim_end_matches(".md");
        let (b, problems) = brick::parse(id, &text);
        assert!(problems.is_empty(), "{problems:?}");
        assert_eq!(brick::render(&b), text);
    }
}

#[test]
fn values_may_hold_commas_and_parentheses() {
    let (b, problems) = brick::parse("feature/x", "# X\n\n- uses: constraint/queue (a = \"one, two (three)\", b = \"z\")\n");
    assert!(problems.is_empty());
    assert_eq!(b.uses[0].args["a"], "one, two (three)");
    assert_eq!(b.uses[0].args["b"], "z");
}

#[test]
fn a_line_outside_the_format_is_an_error() {
    let p = project(&[("specs/bricks/data/x.md", "# X\n\nA loose sentence.\n")]);
    assert!(errors(&p).iter().any(|e| e.contains("line 3: outside the format")));
}

#[test]
fn a_fact_written_twice_is_an_error() {
    let p = project(&[("specs/bricks/data/x.md", "# X\n\n## Data\n\n- `a`: One.\n- `a`: Two.\n")]);
    assert!(errors(&p).iter().any(|e| e.contains("`a` is written twice")));
}

#[test]
fn a_brick_that_would_be_read_two_ways_is_refused() {
    let says = |inbox: &str| errors(&project(&[("specs/bricks/feature/inbox.md", inbox)])).join(" ");
    assert!(says(&INBOX.replace("# Inbox\n\n", "# Inbox\n\n- icon: map\n- icon: anchor\n")).contains("`icon` is written twice"));
    assert!(says(&INBOX.replace("(limit)", "(limite)")).contains("is marked `limite`"));
    let both = project(&[("features/business/inbox/index.md", "# Inbox\n")]);
    assert!(errors(&both).iter().any(|m| m.contains("one format only")), "{:?}", errors(&both));
    assert!(check::all(&project(&[])).iter().any(|f| !f.error && f.message.contains("inbox.kept-all names no test")));
}

#[test]
fn a_file_outside_the_kinds_is_an_error() {
    let p = project(&[("specs/bricks/rule/x.md", "# X\n")]);
    assert!(errors(&p).iter().any(|e| e.contains("specs/bricks/rule/x.md")));
}

// Assembly

#[test]
fn an_included_brick_takes_the_values_of_the_one_that_includes_it() {
    let p = project(&[]);
    let all = p.assemble("feature/inbox");
    assert_eq!(all.len(), 2);
    let text = &p.bricks["constraint/queue"].facts[0].text;
    assert_eq!(scrumia_spec::project::fill(text, &all[1].args), "Writes to the inbox go through one queue.");
}

#[test]
fn values_pass_through_a_brick_in_between() {
    let p = project(&[
        ("specs/bricks/mechanism/store.md", "# Store\n\n- params: what\n- uses: constraint/queue (store = \"{what}\")\n"),
        (
            "specs/bricks/feature/z.md",
            "# Z\n\n- uses: mechanism/store (what = \"the notes\")\n\n## Why\n\n- `v`: Why.\n\n## Criteria\n\n- `c`: Given.\n",
        ),
    ]);
    assert!(errors(&p).is_empty(), "{:?}", errors(&p));
    assert_eq!(p.assemble("feature/z")[2].args["store"], "the notes");
}

#[test]
fn dependents_come_with_the_path_that_leads_to_them() {
    let p = project(&[("specs/bricks/feature/top.md", "# Top\n\n- uses: feature/inbox\n")]);
    let reached = p.dependents("constraint/queue");
    assert_eq!(reached.len(), 3);
    assert!(reached.contains(&("feature/top".into(), vec!["constraint/queue".into(), "feature/inbox".into()])));
}

#[test]
fn an_old_identifier_still_finds_its_brick() {
    assert_eq!(project(&[]).resolve("br-1"), ["constraint/queue"]);
    assert_eq!(project(&[]).resolve("inbox"), ["feature/inbox"]);
}

// Checks

#[test]
fn sound_specs_have_no_error() {
    assert_eq!(errors(&project(&[])), Vec::<String>::new());
}

#[test]
fn broken_links_parameters_and_cycles_are_errors() {
    let p = project(&[
        (
            "specs/bricks/data/a.md",
            "# A\n\n- uses: data/b\n- uses: data/none\n- uses: constraint/queue\n\n## Data\n\n- `x`: Holds {hole}.\n",
        ),
        ("specs/bricks/data/b.md", "# B\n\n- uses: data/a (extra = \"1\")\n"),
    ]);
    let all = errors(&p).join("\n");
    for expected in [
        "data/none, which does not exist",
        "without giving `store`",
        "does not have: `extra`",
        "data/a includes itself: data/a -> data/b -> data/a",
        "mentions `{hole}`",
    ] {
        assert!(all.contains(expected), "{expected} missing from\n{all}");
    }
}

#[test]
fn a_feature_needs_a_why_and_a_criterion() {
    let all = errors(&project(&[("specs/bricks/feature/x.md", "# X\n")])).join("\n");
    assert!(all.contains("feature/x has no Why") && all.contains("feature/x has no Criteria"));
}

#[test]
fn a_constraint_says_what_it_protects() {
    let told = |why: &str| {
        let p = project(&[(
            "specs/bricks/constraint/queue.md",
            &format!("# One queue\n\n- params: store\n\n{why}## Rules\n\n- `one`: One write at a time in {{store}}.\n"),
        )]);
        assert!(errors(&p).is_empty());
        let feature = scrumia_spec::weight::weigh(&p, "feature/inbox");
        assert!(feature.checks[0].met, "its own reason counts");
        scrumia_spec::check::bricks(&p).iter().any(|f| f.message.contains("constraint/queue does not say why it exists"))
    };
    assert!(told(""));
    assert!(!told("## Why\n\n- `protects`: No question is lost.\n\n"));
}

#[test]
fn a_shared_brick_says_what_it_serves() {
    let told = |why: &str| {
        let p = project(&[(
            "specs/bricks/mechanism/sweep.md",
            &format!("# A sweep\n\n{why}## Rules\n\n- `daily`: The store is swept once a day.\n"),
        )]);
        assert!(errors(&p).is_empty());
        scrumia_spec::check::bricks(&p)
            .iter()
            .any(|f| f.message.contains("mechanism/sweep does not say why it exists: add a Why that names what it `serves`"))
    };
    assert!(told(""));
    assert!(!told("## Why\n\n- `serves`: The person finds only what still waits.\n\n"));
}

/// A constraint asks one thing, a feature that includes it needs another.
fn exception(line: &str) -> Project {
    project(&[
        ("specs/bricks/constraint/turns.md", "# Q\n\n## Why\n\n- `protects`: No question is lost.\n\n## Rules\n\n- `one`: One write at a time.\n- `two`: The second write waits.\n"),
        ("specs/bricks/feature/inbox.md", &format!("# I\n\n- uses: constraint/turns\n{line}\n## Why\n\n- `value`: For whoever asks.\n\n## Rules\n\n- `both`: Two writes go at once.\n\n## Criteria\n\n- `ok` (nominal): Given x, when y, then z. Test: t.\n")),
        ("specs/bricks/feature/other.md", "# O\n\n- uses: constraint/turns\n\n## Why\n\n- `value`: For someone else entirely.\n\n## Criteria\n\n- `fine` (nominal): Given a, when b, then c. Test: u.\n"),
    ])
}

#[test]
fn an_overwritten_rule_holds_everywhere_else() {
    let p = exception("- overwrite: constraint/turns.one (both)\n");
    assert_eq!(errors(&p), Vec::<String>::new());
    let held = |id: &str| p.in_force("constraint/turns", &p.assemble(id)).into_iter().map(|f| f.name.as_str()).collect::<Vec<_>>();
    assert_eq!(held("feature/inbox"), ["protects", "two"]);
    assert_eq!(held("feature/other"), ["protects", "one", "two"]);
    let words = |id: &str| scrumia_spec::weight::weigh(&p, id).parts[1].words;
    assert_eq!(words("feature/inbox") + 5, words("feature/other"));
    assert_eq!(brick::parse("feature/inbox", &brick::render(&p.bricks["feature/inbox"])).0, p.bricks["feature/inbox"]);
}

#[test]
fn a_scope_says_what_is_in_and_what_is_out() {
    let with = |line: &str| {
        errors(&project(&[(
            "specs/bricks/data/x.md",
            &format!("# X\n\n## Scope\n\n- `edge`{line}: Neither a board nor a planner.\n\n## Rules\n\n- `one`: It counts.\n"),
        )]))
    };
    assert_eq!(with(" (out)"), Vec::<String>::new());
    assert_eq!(with(" (in)"), Vec::<String>::new());
    assert!(with("").iter().any(|e| e.contains("data/x.edge says neither `(in)` nor `(out)`")));
    assert!(with(" (limit)").iter().any(|e| e.contains("expected one of in, out")));
}

#[test]
fn an_overwrite_names_two_rules_that_exist() {
    for (line, expected) in [
        ("- overwrite: constraint/turns.three (both)\n", "overwrites constraint/turns.three, which does not exist"),
        ("- overwrite: constraint/turns.one (none)\n", "with `none`, which is none of its rules"),
        ("- overwrite: constraint/lost.one (both)\n", "does not include constraint/lost"),
        ("- overwrite: feature/inbox.value (both)\n", "overwrites its own `value`"),
        ("- overwrite: constraint/turns.one\n", "which rule of this brick takes its place"),
        ("- overwrite: constraint/turns (both)\n", "is not a rule"),
    ] {
        let all = errors(&exception(line)).join("\n");
        assert!(all.contains(expected), "{expected} missing from\n{all}");
    }
}

#[test]
fn two_rules_overwriting_the_same_one_have_to_be_settled() {
    let mut p = exception("- overwrite: constraint/turns.one (both)\n- uses: mechanism/fast\n");
    let add = |p: &mut Project, line: &str| {
        let text = format!("# F\n\n- uses: constraint/turns\n{line}\n## Rules\n\n- `none`: Writes never wait at all.\n");
        p.bricks.insert("mechanism/fast".into(), brick::parse("mechanism/fast", &text).0);
    };
    add(&mut p, "- overwrite: constraint/turns.one (none)\n");
    assert!(
        errors(&p)
            .iter()
            .any(|e| e
                .contains("feature/inbox reads 2 rules that overwrite constraint/turns.one: feature/inbox.both and mechanism/fast.none"))
    );
    add(&mut p, "");
    assert!(errors(&p).is_empty(), "{:?}", errors(&p));
}

const TILL: &str = "# Till\n\n- uses: constraint/queue (store = \"the till\")\n\n## Why\n\n- `value`: One pays.\n\n## Rules\n\n- `once`: One press counts.\n\n## Criteria\n\n- `pays` (limit) proves `once`: Given a basket, when paid twice, then one order. Test: `pays_once`.\n";

/// The state of one feature, once its text is changed.
fn stands(from: &str, to: &str, extra: &[(&str, &str)]) -> standing::Standing {
    assert!(TILL.contains(from));
    let till = TILL.replacen(from, to, 1);
    let mut files = vec![("specs/bricks/feature/till.md", till.as_str())];
    files.extend(extra);
    let p = project(&files);
    standing::all(&p, &[]).remove("feature/till").unwrap()
}

#[test]
fn a_feature_says_how_far_it_is_and_what_the_next_step_lacks() {
    let first = |s: &standing::Standing| s.lacks.first().map(|x| (x.before, x.what));
    let whole = stands("", "", &[]);
    assert_eq!((whole.stage, first(&whole)), (Stage::Ready, None));
    let unproved = stands(" (limit)", "", &[]);
    assert_eq!(first(&unproved), Some((Stage::Complete, "No criterion covers what goes wrong, or a limit")));
    assert_eq!(unproved.stage, Stage::Draft);
    let bare = stands("- uses: constraint/queue (store = \"the till\")\n\n", "", &[]);
    assert_eq!(first(&bare), Some((Stage::Ready, "No constraint, contract, data or technical note says how to build it")));
    assert_eq!(bare.stage, Stage::Complete);
}

#[test]
fn once_built_what_is_missing_is_owed() {
    let head = |more: &str| stands("- uses", &format!("{more}\n- uses"), &[]);
    let built = head("- implemented: web");
    assert_eq!((built.stage, built.owed, built.apps), (Stage::Implemented, 0, vec!["web".to_string()]));
    let owing = head("- implemented: web\n- debt: It forgets the last basket.");
    assert_eq!((owing.owed, owing.debt[0].about.as_slice()), (1, &["It forgets the last basket.".to_string()][..]));
    assert_eq!(stands("- uses", "- implemented: web\n- uses", &[]).lacks, vec![]);
    let by_hand = stands("Test: `pays_once`", "Test: none automated", &[]);
    assert_eq!((by_hand.stage, by_hand.owed), (Stage::Ready, 0), "nothing is owed before it is built");
    let gone = head("- implemented: web\n- obsolete: The market pays now.");
    assert_eq!((gone.stage, gone.owed), (Stage::Obsolete, 0));
}

#[test]
fn each_step_says_all_it_asks() {
    let asked = |s: &standing::Standing, step| {
        let all: Vec<_> = s.checks.iter().filter(|c| c.before == step).collect();
        (all.iter().filter(|c| c.lack.is_none()).count(), all.len())
    };
    let whole = stands("", "", &[]);
    let (met, all) = asked(&whole, Stage::Complete);
    assert_eq!(met, all);
    let unproved = stands(" (limit)", "", &[]);
    assert_eq!(asked(&unproved, Stage::Complete), (all - 1, all), "asked all the same, and answered no");
    assert_eq!(asked(&whole, Stage::Implemented), (0, 1));
    assert_eq!(asked(&stands("- uses", "- implemented: web\n- uses", &[]), Stage::Implemented), (1, 1));
    // Every point that is missing is one of the questions.
    assert!(unproved.lacks.iter().all(|x| unproved.checks.iter().any(|c| c.lack == Some(x.what))));
}

#[test]
fn a_person_can_hold_a_feature_back_as_a_draft() {
    let held = stands("- uses", "- draft: The price is not agreed.\n- uses", &[]);
    assert_eq!((held.stage, held.lacks[0].about.as_slice()), (Stage::Draft, &["The price is not agreed.".to_string()][..]));
    let shared = project(&[("specs/bricks/constraint/one.md", "# One\n\n- draft: Not yet.\n\n## Rules\n\n- `a`: One.\n")]);
    assert!(check::all(&shared).iter().any(|f| f.error && f.message.contains("only a feature does")));
}

#[test]
fn a_feature_made_of_others_is_as_far_as_the_least_of_them() {
    let shop = "# Shop\n\n- part: feature/till\n- part: feature/desk\n\n## Why\n\n- `value`: One buys.\n";
    let at = |till: &str, desk: &str| {
        let built = |on: &str| TILL.replacen("- uses", &format!("{on}- uses"), 1);
        let p = project(&[
            ("specs/bricks/feature/shop.md", shop),
            ("specs/bricks/feature/till.md", &built(till)),
            ("specs/bricks/feature/desk.md", &built(desk).replace("# Till", "# Desk")),
        ]);
        let s = standing::all(&p, &[]).remove("feature/shop").unwrap();
        (s.stage, s.parts)
    };
    assert_eq!(at("- implemented: web\n", ""), (Stage::Ready, Some((1, 2))));
    assert_eq!(at("- implemented: web\n", "- implemented: web\n"), (Stage::Implemented, Some((2, 2))));
    assert_eq!(at("- implemented: web\n", "- obsolete: No desk any more.\n"), (Stage::Implemented, Some((1, 1))));
}

#[test]
fn only_a_feature_is_built() {
    let queue = QUEUE.replace("- params: store", "- params: store\n- implemented: web");
    assert!(errors(&project(&[("specs/bricks/constraint/queue.md", &queue)])).iter().any(|e| e.contains("constraint/queue")));
    let text = TILL.replacen(
        "- uses",
        "- implemented: web, plugins/one\n- draft: Not yet.\n- obsolete: Gone soon.\n- debt: One.\n- debt: Two.\n- uses",
        1,
    );
    let b = brick::parse("feature/till", &text).0;
    assert_eq!(b.debts, ["One.", "Two."]);
    assert_eq!(brick::parse("feature/till", &brick::render(&b)), (b, vec![]));
}

#[test]
fn a_ticket_number_and_a_repeated_sentence_are_errors() {
    let p = project(&[
        (
            "specs/bricks/data/x.md",
            "# X\n\n## Data\n\n- `a`: See #412.\n- `b`: One long sentence that is certainly written in two places.\n",
        ),
        ("specs/bricks/data/y.md", "# Y\n\n## Data\n\n- `b`: One long sentence that is certainly written in two places.\n"),
    ]);
    let all = errors(&p).join("\n");
    assert!(all.contains("data/x.a cites a ticket"));
    assert!(all.contains("data/y.b repeats data/x.b"));
}

// Proposals

#[test]
fn a_proposal_survives_being_read_and_written() {
    let text = proposal_file(
        "undecided",
        "- question: Which lock?\n- touches: features/business/x\n",
        "- create `mechanism/lock`: A lock\n- use `feature/inbox` -> mechanism/lock (a = \"b\")\n- add `mechanism/lock.takes` in Rules: It waits.\n- change `constraint/queue.two` @0123abcd: New.\n- remove `constraint/queue.kept` @0123abcd\n",
    );
    let (p, problems) = proposal::parse("lock", &text);
    assert!(problems.is_empty(), "{problems:?}");
    assert_eq!(proposal::render(&p), text);
}

#[test]
fn a_proposal_without_reason_or_with_an_unknown_state_is_an_error() {
    let p = project(&[(LOCK, "# L\n\n- state: maybe\n\n## Changes\n\n- create `data/z`: Z\n")]);
    let all = errors(&p).join("\n");
    assert!(all.contains("no reason") && all.contains("state `maybe`"));
}

#[test]
fn approving_writes_the_specs_and_deletes_the_proposal() {
    let t = Tree::new(&[(LOCK, &good())]);
    let tickets = act::approve(&t.0, "lock", None).unwrap();
    assert!(t.read("specs/bricks/constraint/queue.md").contains("A lock protects two processes."));
    assert!(!t.0.join(LOCK).exists());
    assert_eq!(t.read("specs/bricks/feature/inbox.md"), INBOX);
    assert_eq!(tickets.len(), 1);
    assert_eq!(tickets[0].changes[0].before.as_deref(), Some("Two processes are not protected."));
    assert_eq!(tickets[0].criteria, ["constraint/queue.locked"]);
    assert_eq!(tickets[0].recheck, ["feature/inbox", "feature/roadmap"]);
    assert!(errors(&Project::open(&t.0).unwrap()).is_empty());
}

#[test]
fn an_agent_approves_only_with_the_words_of_a_person() {
    let t = Tree::new(&[(LOCK, &good())]);
    let approve = |said: &[&str]| {
        let out =
            Command::new(env!("CARGO_BIN_EXE_scrumia-spec")).args(["approve", "lock"]).args(said).arg("--root").arg(&t.0).output().unwrap();
        (out.status.success(), String::from_utf8_lossy(&[out.stdout, out.stderr].concat()).into_owned())
    };
    let before = t.read("specs/bricks/constraint/queue.md");
    for nothing in [&[][..], &["--said", "  "]] {
        let (done, told) = approve(nothing);
        assert!(!done && told.contains("only a person approves"), "{told}");
        assert!(t.0.join(LOCK).exists() && t.read("specs/bricks/constraint/queue.md") == before);
    }
    let (done, told) = approve(&["--said", "Yes, take it."]);
    assert!(done && told.contains("In their words: Yes, take it."), "{told}");
    assert!(!t.0.join(LOCK).exists());
}

#[test]
fn what_blocks_an_approval_is_said_and_nothing_is_written() {
    let stale = good().replace(&brick::fingerprint("Two processes are not protected."), "00000000");
    let cases = [
        (good().replace("state: next", "state: declined"), "declined"),
        (good().replace("- reason: Seen in use.\n", "- reason: Seen in use.\n- question: Which lock?\n"), "Which lock?"),
        (stale, "was reworded"),
        (proposal_file("next", "", "- add `constraint/queue.more` in Rules: More.\n"), "No criterion"),
        (good() + "- use `feature/inbox` -> mechanism/none\n", "mechanism/none, which does not exist"),
        (good().replace("- reason: Seen in use.\n", "- reason: Seen in use.\n- touches: features/business/x\n"), "convert it first"),
    ];
    let t = Tree::new(&[(LOCK, &good()), ("specs/bricks/data/x.md", "# X\n\nA line out of place.\n")]);
    let p = Project::open(&t.0).unwrap();
    assert!(
        proposal::blockers(&p, &p.proposals["lock"]).iter().any(|b| b.contains("data/x.md cannot be read")),
        "the button would stay open"
    );
    let removal =
        good() + &format!("- remove `constraint/queue.kept` @{}\n", brick::fingerprint("Writes to {store} go through one queue."));
    let t = Tree::new(&[(LOCK, &removal), (BELL, &silent().replace("feature/inbox.value", "constraint/queue.kept"))]);
    let e = act::approve(&t.0, "lock", None).unwrap_err();
    assert!(e.contains("decision bell is about constraint/queue.kept"), "{e}");
    for (text, why) in cases {
        let t = Tree::new(&[(LOCK, &text)]);
        let e = act::approve(&t.0, "lock", None).unwrap_err();
        assert!(e.contains(why), "expected {why}, got {e}");
        assert_eq!(t.read("specs/bricks/constraint/queue.md"), QUEUE);
        assert_eq!(t.read("specs/bricks/feature/inbox.md"), INBOX);
        assert!(t.0.join(LOCK).exists());
    }
}

#[test]
fn two_proposals_on_one_fact_compete_and_the_first_makes_the_second_stale() {
    let other = good().replace("A lock protects", "Nothing protects").replace("queue.locked", "queue.other");
    let t = Tree::new(&[(LOCK, &good()), ("specs/proposals/other.md", &other)]);
    let p = Project::open(&t.0).unwrap();
    assert_eq!(proposal::competing(&p), [("lock".into(), "other".into(), "constraint/queue.two".into())]);
    act::approve(&t.0, "lock", None).unwrap();
    assert!(act::approve(&t.0, "other", None).unwrap_err().contains("was reworded"));
}

#[test]
fn stamping_records_todays_wording() {
    let p = project(&[(LOCK, &good().replace(&format!(" @{}", brick::fingerprint("Two processes are not protected.")), ""))]);
    let unstamped = &p.proposals["lock"];
    assert!(proposal::blockers(&p, unstamped)[0].contains("not stamped"));
    let stamped = proposal::stamp(&p, unstamped).unwrap();
    assert!(proposal::blockers(&p, &stamped).is_empty());
}

#[test]
fn deciding_needs_a_reason_and_keeps_the_changes() {
    let t = Tree::new(&[(LOCK, &good())]);
    assert!(act::decide(&t.0, "lock", "declined", "  ", None).is_err());
    assert!(act::decide(&t.0, "lock", "never", "x", None).is_err());
    let before = Project::open(&t.0).unwrap().proposals["lock"].changes.clone();
    act::decide(&t.0, "lock", "declined", "One\nprocess is enough.", None).unwrap();
    let after = Project::open(&t.0).unwrap().proposals["lock"].clone();
    assert_eq!((after.state.as_str(), after.reason.as_str()), ("declined", "One process is enough."));
    assert_eq!(after.changes, before);
}

#[test]
fn a_file_only_half_understood_is_never_rewritten() {
    let text = good() + "A note the format does not know.\n";
    let t = Tree::new(&[(LOCK, &text)]);
    assert!(act::decide(&t.0, "lock", "later", "x", None).is_err());
    assert!(act::approve(&t.0, "lock", None).is_err());
    assert_eq!(t.read(LOCK), text);
}

#[test]
fn a_brick_two_others_use_has_its_ticket_and_a_brick_one_uses_rides_along() {
    let changes = "- create `mechanism/shared`: Shared\n- add `mechanism/shared.r` in Rules: Shared rule.\n- create `mechanism/lone`: Lone\n- add `mechanism/lone.r` in Rules: Lone rule.\n- use `feature/inbox` -> mechanism/shared\n- use `feature/roadmap` -> mechanism/shared\n- use `feature/inbox` -> mechanism/lone\n- add `feature/inbox.c` in Criteria: Given.\n";
    let p = project(&[(LOCK, &proposal_file("next", "", changes))]);
    let tickets = proposal::tickets(&p, &p.proposals["lock"]).unwrap();
    let order: Vec<_> = tickets.iter().map(|t| t.brick.as_str()).collect();
    assert_eq!(order, ["mechanism/shared", "feature/inbox", "feature/roadmap"]);
    assert!(tickets[1].changes.iter().any(|c| c.target == "mechanism/lone.r"));
    assert_eq!(tickets[1].after, ["mechanism/shared"]);
    assert!(proposal::ticket_body(&tickets[1]).contains("git log --diff-filter=D -- specs/proposals/lock.md"));
}

#[test]
fn whoever_builds_a_brick_is_told_what_was_not_approved() {
    let p = project(&[(LOCK, &good())]);
    assert_eq!(proposal::guard(&p, "feature/inbox")[0].id, "lock");
    let other = project(&[(LOCK, &proposal_file("later", "", "- add `feature/roadmap.x` in Rules: X.\n"))]);
    assert!(proposal::guard(&other, "feature/inbox").is_empty());
}

#[test]
fn a_change_names_what_it_writes() {
    let c = Change::Create { brick: "data/x".into(), title: "X".into() };
    assert_eq!(c.target(), "data/x");
}

#[test]
fn a_proposal_may_concern_a_brick_it_does_not_change() {
    let text =
        "# Settle it\n\n- state: undecided\n- reason: Two sentences disagree.\n- question: Which one holds?\n- touches: feature/inbox\n";
    let p = project(&[("specs/proposals/settle-it.md", text)]);
    assert!(errors(&p).is_empty(), "{:?}", errors(&p));
    let parts = Parts::default();
    let seen = studio::view(&p, &parts);
    assert_eq!(seen.bricks.iter().find(|b| b.id == "feature/inbox").unwrap().proposals, ["settle-it"]);
    assert!(!seen.proposals[0].blockers.iter().any(|b| b.contains("convert it first")));
}

#[test]
fn only_a_feature_hangs_from_the_tree() {
    let with = |kind: &str| {
        format!("# A title\n\n- area: Follow-up\n\n## Why\n\n- `value`: For {kind}.\n\n## Criteria\n\n- `holds` (nominal): Given a {kind}, when read, then it holds. Test: none.\n")
    };
    let p = project(&[("specs/bricks/feature/new.md", &with("feature")), ("specs/bricks/data/new.md", &with("brick"))]);
    let found = errors(&p);
    assert_eq!(found.len(), 1, "{found:?}");
    assert!(found[0].contains("data/new has an area"), "{found:?}");
    assert_eq!(studio::view(&p, &Parts::default()).bricks.iter().find(|b| b.id == "feature/new").unwrap().area, Some("Follow-up"));
    assert_eq!(brick::render(&p.bricks["feature/new"]), with("feature"));
}

#[test]
fn areas_are_listed_once_with_a_known_colour() {
    let feature = |area: &str| {
        format!("# A title\n\n- area: {area}\n\n## Why\n\n- `value`: For someone.\n\n## Criteria\n\n- `holds` (nominal): Given it, when read, then it holds. Test: none.\n")
    };
    let areas = |extra: &str| format!("# Areas\n\n- 🔁 Follow-up (violet): What is under way.\n{extra}");
    let ok = project(&[
        ("specs/areas.md", &areas("- hammer Tools (gold): What helps.\n")),
        ("specs/bricks/feature/new.md", &feature("Follow-up")),
    ]);
    assert!(errors(&ok).is_empty(), "{:?}", errors(&ok));
    assert_eq!(studio::view(&ok, &Parts::default()).areas.iter().map(|a| a.name.as_str()).collect::<Vec<_>>(), ["Follow-up", "Tools"]);
    let found = errors(&project(&[("specs/areas.md", &areas("")), ("specs/bricks/feature/new.md", &feature("Folow-up"))]));
    assert!(found.len() == 1 && found[0].contains("`Folow-up`"), "{found:?}");
    for (line, expected) in [
        ("- 🔁 Follow-up (gold): Again.\n", "written twice"),
        ("- 🔁 Tools (red): Red.\n", "not a colour"),
        ("- Tools (gold): No icon.\n", "expected `- <icon>"),
    ] {
        let found = errors(&project(&[("specs/areas.md", &areas(line))]));
        assert!(found.len() == 1 && found[0].contains(expected), "{line}: {found:?}");
    }
}

// Icons

#[test]
fn an_icon_is_known_and_two_bricks_with_the_same_one_are_said() {
    let with = |text: &str, icon: &str| text.replacen("\n\n", &format!("\n\n- icon: {icon}\n"), 1);
    let unknown = project(&[("specs/bricks/feature/inbox.md", &with(INBOX, "no-such-picture"))]);
    assert!(errors(&unknown).iter().any(|e| e.contains("`no-such-picture`")), "{:?}", errors(&unknown));
    let twice =
        project(&[("specs/bricks/feature/inbox.md", &with(INBOX, "inbox")), ("specs/bricks/feature/roadmap.md", &with(ROADMAP, "inbox"))]);
    let said: Vec<_> = check::all(&twice).into_iter().filter(|f| f.message.contains("same icon")).collect();
    assert!(said.len() == 1 && !said[0].error && said[0].message.contains("feature/inbox"), "{said:?}");
}

#[test]
fn a_picture_is_given_once_and_written_with_the_brick() {
    let t = Tree::new(&[]);
    act::give_icon(&t.0, "feature/inbox", "inbox").unwrap();
    let written = fs::read_to_string(t.0.join("specs/bricks/feature/inbox.md")).unwrap();
    assert_eq!(written, INBOX.replacen("\n\n", "\n\n- icon: inbox\n", 1));
    assert!(act::give_icon(&t.0, "feature/roadmap", "inbox").unwrap_err().contains("already the icon of feature/inbox"));
    assert!(act::give_icon(&t.0, "feature/roadmap", "no-such-picture").is_err());
    assert!(act::give_icon(&t.0, "net:constraint/limit", "map").unwrap_err().contains("changed there"));
    act::give_icon(&t.0, "feature/inbox", "map").unwrap();
    let p = Project::open(&t.0).unwrap();
    assert_eq!(icon::free(&p, &["inbox".into()]), ["inbox"]);
    assert!(!icon::free(&p, &[]).contains(&"map"));
}

// Summaries

#[test]
fn a_summary_is_known_to_be_old_once_its_rule_changes() {
    let summed = "- `value`: On attend votre réponse.\n- `kept-all`: Rien ne se perd.\n";
    let t = Tree::new(&[("specs/summaries/fr/feature/inbox.md", summed)]);
    let old =
        |t: &Tree| check::all(&Project::open(&t.0).unwrap()).into_iter().filter(|f| f.message.contains("read again")).collect::<Vec<_>>();
    assert_eq!(old(&t).len(), 2, "never compared");
    assert!(old(&t).iter().all(|f| !f.error));
    act::reread(&t.0, "feature/inbox", None).unwrap();
    assert!(old(&t).is_empty());
    t.write("specs/bricks/feature/inbox.md", &INBOX.replace("Questions wait", "Every question waits"));
    let found = old(&t);
    assert!(found.len() == 1 && found[0].message.contains("on `value` has to be read again: its rules changed since"), "{found:?}");
    let p = Project::open(&t.0).unwrap();
    let parts = Parts::default();
    let seen = studio::view(&p, &parts);
    let lines = &seen.bricks.iter().find(|b| b.id == "feature/inbox").unwrap().summaries["fr"];
    assert_eq!(lines.iter().map(|l| l.old).collect::<Vec<_>>(), [true, false]);
    t.write("specs/bricks/feature/inbox.md", &INBOX.replace("`value`", "`worth`"));
    assert!(old(&t)[0].message.contains("has no `value` any more"));
    assert!(act::reread(&t.0, "feature/inbox", None).unwrap_err().contains("does not have"));
}

#[test]
fn a_summary_out_of_place_or_twice_is_refused() {
    for (path, text, expected) in [
        ("specs/summaries/German/feature/inbox.md", "- `value`: Ja.\n", "expected specs/summaries/<language>"),
        ("specs/summaries/fr/feature/gone.md", "- `value`: Oui.\n", "which does not exist"),
        ("specs/summaries/fr/feature/inbox.md", "- `value`: Oui.\n- `value`: Encore.\n", "summed up twice"),
        ("specs/summaries/fr/feature/inbox.md", "Une phrase.\n", "line 1: expected"),
    ] {
        let found = errors(&project(&[(path, text)]));
        assert!(found.len() == 1 && found[0].contains(expected), "{path}: {found:?}");
    }
}

const TWO: &str = "# Languages\n\n- en English (main)\n- fr Français\n";

#[test]
fn a_translation_follows_the_sentence_it_translates() {
    let t = Tree::new(&[
        ("specs/languages.md", TWO),
        ("specs/summaries/en/feature/inbox.md", "- `value`: Your answer is waited for.\n"),
        ("specs/summaries/fr/feature/inbox.md", "# La boîte\n\n- `value`: On attend votre réponse.\n"),
    ]);
    let open = || Project::open(&t.0).unwrap();
    let state = |code: &str| summary::states(&open()).into_iter().find(|s| s.language.code == code).unwrap();
    let old = || check::all(&open()).into_iter().filter(|f| f.message.contains("read again")).map(|f| f.message).collect::<Vec<_>>();
    act::reread(&t.0, "feature/inbox", None).unwrap();
    assert_eq!(old(), Vec::<String>::new());
    // Even when the two do not gather the same rules in one sentence.
    let grouped = std::fs::read_to_string(t.0.join("specs/summaries/fr/feature/inbox.md")).unwrap();
    t.write("specs/summaries/fr/feature/inbox.md", "# La boîte\n\n- `value, kept-all`: On attend votre réponse.\n");
    act::reread(&t.0, "feature/inbox", None).unwrap();
    let english = std::fs::read_to_string(t.0.join("specs/summaries/en/feature/inbox.md")).unwrap();
    t.write("specs/summaries/en/feature/inbox.md", &english.replace("waited for", "expected"));
    assert!(old().iter().any(|m| m.contains("the fr summary")), "{:?}", old());
    t.write("specs/summaries/en/feature/inbox.md", &english);
    t.write("specs/summaries/fr/feature/inbox.md", &grouped);
    // The rule stays, the main sentence moves: only the translation has work.
    let main = std::fs::read_to_string(t.0.join("specs/summaries/en/feature/inbox.md")).unwrap();
    t.write("specs/summaries/en/feature/inbox.md", &main.replace("waited for", "expected"));
    assert!(old().len() == 1 && old()[0].contains("the fr summary"), "{:?}", old());
    // Bringing the main one up to date does not say that anybody read the other.
    act::reread(&t.0, "feature/inbox", Some("en")).unwrap();
    assert_eq!(old().len(), 1);
    act::reread(&t.0, "feature/inbox", Some("fr")).unwrap();
    assert!(old().is_empty());
    let title = INBOX.lines().next().unwrap();
    t.write("specs/bricks/feature/inbox.md", &INBOX.replacen(title, "# Another name", 1));
    assert!(old().len() == 1 && old()[0].contains("the fr title"), "{:?}", old());
    assert!(!state("fr").missing.is_empty(), "the other bricks of this project have no words yet");
}

#[test]
fn what_a_language_lacks_is_said_in_one_line() {
    let t = Tree::new(&[("specs/languages.md", TWO), ("specs/summaries/fr/feature/inbox.md", "- `value`: On attend votre réponse.\n")]);
    let p = Project::open(&t.0).unwrap();
    let all: Vec<_> = check::all(&p).into_iter().filter(|f| f.about == "specs/languages.md").collect();
    assert_eq!(all.len(), 2, "one per language: {all:?}");
    assert!(all.iter().all(|f| !f.error && f.message.contains("is not whole")));
    assert!(check::all(&p).iter().any(|f| f.message.contains("the fr summary of feature/inbox says nothing of")));
    let bad = |text: &str| errors(&project(&[("specs/languages.md", text)])).join(" ");
    assert!(bad("- en English\n- fr Français\n").contains("(main)"));
    assert!(bad("- en English (main)\n- French\n").contains("line 2: expected"));
    let stray = errors(&project(&[("specs/languages.md", TWO), ("specs/summaries/de/feature/inbox.md", "- `value`: Ja.\n")])).join(" ");
    assert!(stray.contains("specs/summaries/de/ is written in a language"), "{stray}");
}

#[test]
fn the_navigation_is_translated_whole() {
    let journey =
        "# Answer\n\n- who: The person\n- goal: Settle it\n\n## Steps\n\n- `feature/inbox`: Reads it.\n- `feature/roadmap`: Goes on.\n";
    let words = "- `answer.title`: Répondre\n- `answer.who`: La personne\n- `answer.goal`: Trancher\n- `answer feature/inbox`: La lit.\n";
    let told = |words: &str| {
        let p = project(&[
            ("specs/languages.md", "- en English (main)\n- fr Français\n"),
            ("specs/journeys/answer.md", journey),
            ("specs/summaries/fr/navigation.md", words),
        ]);
        (scrumia_spec::summary::findings(&p), p)
    };
    let says = |found: &[(bool, String, String)], error: bool, what: &str| found.iter().any(|(e, _, m)| *e == error && m.contains(what));
    let (found, p) = told(words);
    assert!(says(&found, false, "says nothing of `answer feature/roadmap`"), "{found:?}");
    assert!(says(&found, false, "the fr words of `answer.title` have to be read again"));
    assert_eq!(scrumia_spec::summary::said_of_navigation(&p, "fr").get("Reads it."), Some(&"La lit."));
    let compared = format!("- `answer.title` [{}]: Répondre\n", scrumia_spec::brick::fingerprint("Answer"));
    assert!(!says(&told(&compared).0, false, "`answer.title` have to be read again"));
    assert!(says(&told("- `gone.title`: Parti\n").0, true, "translates `gone.title`, which no journey and no screen says any more"));
    assert_eq!(told(&format!("{words}{words}")).1.unreadable.len(), 4);
}

fn says<'a>(option: &'a str, said: &'a str) -> decision::Answer<'a> {
    decision::Answer { option, said, ..Default::default() }
}

#[test]
fn a_project_without_specs_opens() {
    let t = Tree::new(&[(".scrumia/config.yaml", "project:\n  repo: acme/shop\n"), ("elsewhere/notes.md", "Nothing.\n")]);
    fs::remove_dir_all(t.0.join("specs")).unwrap();
    assert_eq!(scrumia_spec::project::find_project(&t.0.join("elsewhere")), Some(t.0.clone()));
    assert_eq!(Project::open(&t.0).unwrap().bricks.len(), 0);
    fs::remove_dir_all(t.0.join(".scrumia")).unwrap();
    assert!(!scrumia_spec::project::is_project(&t.0));
}

#[test]
fn a_question_goes_to_those_who_decide_and_keeps_who_answered() {
    let deciders = "# Who decides\n\n- `ana`: ux, product\n- `ben`: all (from high)\n";
    let asked = |impact: &str, domain: &str| {
        let d = bell(&format!("- state: open\n- impact: {impact}\n- domain: {domain}\n"));
        let p = project(&[(BELL, &d), ("specs/deciders.md", deciders)]);
        person::asked(&p.deciders, &p.decisions["bell"]).join(" ")
    };
    assert_eq!([asked("low", "ux"), asked("high", "ux"), asked("high", "legal"), asked("low", "legal")], ["ana", "ana ben", "ben", ""]);
    let (all, problems) = person::parse(deciders);
    assert_eq!((person::written(&all).unwrap().written[0].1.as_str(), problems.len()), (deciders, 0));
    for wrong in ["- ana: ux\n", "- `a b`: ux\n", "- `ana`: taste\n", "- `ana`: ux (from huge)\n", "- `ana`: ux\n- `Ana`: all\n"] {
        assert_eq!(person::parse(wrong).1.len(), 1, "{wrong}");
    }
    let p = project(&[(BELL, &silent())]);
    let by = |by| decision::settled(&p, "bell", decision::Answer { by: Some(by), ..says("silent", "Yes.") }, "2027-01-31");
    assert!(by("ana").unwrap().brief().contains("settled by ana, 2027-01-31"));
    assert!(by("a b").is_err());
}

#[test]
fn a_decision_put_away_asks_nothing_and_one_that_is_cited_is_not_deleted() {
    let t = Tree::new(&[(BELL, &silent().replace("inbox.value", "inbox.gone"))]);
    assert!(!errors(&Project::open(&t.0).unwrap()).is_empty());
    act::archive(&t.0, "bell", true, None).unwrap();
    let p = Project::open(&t.0).unwrap();
    assert_eq!(errors(&p), Vec::<String>::new());
    assert!(decision::by_priority(&p).is_empty() && decision::archived(&p).len() == 1);
    assert!(p.decisions["bell"].brief().contains("archived"));
    act::archive(&t.0, "bell", false, None).unwrap();
    assert_eq!(decision::by_priority(&Project::open(&t.0).unwrap()).len(), 1);

    let citing = |file: &str| {
        let brick = format!("# Q\n\n## Rules\n\n- `one`: One at a time. `specs/decisions/{file}`\n");
        decision::deleted(&project(&[(BELL, &silent()), ("specs/bricks/constraint/q.md", &brick)]), "bell")
    };
    assert!(citing("bell.md").unwrap_err().contains("constraint/q"));
    assert_eq!(citing("bell-tower.md").unwrap().removed, [BELL]);
    act::delete_decision(&t.0, "bell", None).unwrap();
    assert!(!t.0.join(BELL).exists());
}

#[test]
fn the_words_of_a_drawing_and_the_titles_are_translated() {
    let told = |words: &str| {
        project(&[
            ("specs/languages.md", "- en English (main)\n- fr Français\n"),
            ("specs/bricks/feature/x.md", "# X\n\n- sketch: sketches/x.html\n\n## Screen\n\n- `one`: One.\n"),
            ("specs/sketches/x.html", "<p data-rule=\"one\">Pay\n  now <b>|| 2</b></p>"),
            (BELL, &silent()),
            ("specs/summaries/fr/words.md", words),
        ])
    };
    let whole = "- Pay now\n  - Payer\n- Does the inbox ring a bell?\n  - La boîte sonne-t-elle ?\n";
    let p = told(whole);
    assert_eq!((wording::findings(&p), p.unreadable.len()), (vec![], 0));
    let missing = wording::findings(&told("- Pay now\n  - Payer\n- Gone\n  - Parti\n"));
    assert!(missing[0].1.contains("does not translate `Does the inbox ring a bell?`"), "{missing:?}");
    assert!(missing[1].1.contains("nothing says any more: `Gone`"), "{missing:?}");
    assert_eq!(told("- Alone\n- Pay now\n").unreadable.len(), 2);
}

#[test]
fn a_question_is_settled_without_a_disk_nor_a_clock() {
    let p = project(&[(BELL, &bell("- state: open\n- impact: medium\n- domain: ux\n"))]);
    let d = decision::settled(&p, "bell", says("silent", "Yes, keep it quiet."), "2027-01-31").unwrap();
    assert_eq!((d.state, d.settled.as_deref()), (decision::State::ByPerson, Some("2027-01-31")));
    assert_eq!(p.decisions["bell"].state, decision::State::Open);
    let edits = decision::edits(&d);
    assert_eq!((edits.written[0].0.as_str(), edits.removed.len()), (BELL, 0));
    assert_eq!(decision::parse("bell", &edits.written[0].1), (d, vec![]));
}

#[test]
fn a_word_out_of_its_list_is_said_once_with_the_words_it_may_be() {
    let problems = |text: &str| decision::parse("bell", text).1;
    assert_eq!(
        problems(&silent().replace("settled-by-agent", "settled-by-agents")),
        ["line 4: state `settled-by-agents`: expected one of open, settled-by-agent, settled-by-person"]
    );
    let without: String = silent().lines().filter(|l| !l.starts_with("- impact")).map(|l| format!("{l}\n")).collect();
    assert_eq!(problems(&without), ["no impact: expected one of high, medium, low"]);
    let (b, problems) = brick::parse("feature/a", "# A\n\n## Rulez\n\n- `x`: Lost.\n\n## Rules\n\n- `y`: Kept.\n");
    assert_eq!((problems.len(), b.facts.len(), b.facts[0].view), (1, 1, brick::View::Rules));
}

#[test]
fn agents_are_never_given_a_summary() {
    let t = Tree::new(&[
        ("specs/languages.md", TWO),
        ("specs/summaries/fr/feature/inbox.md", "# Titre étranger\n\n- `value`: Phrase étrangère.\n"),
    ]);
    for asked in [
        &["show", "feature/inbox", "--full"][..],
        &["show", "feature/inbox", "--json"],
        &["find", "étrangère"],
        &["find", "inbox"],
        &["list"],
    ] {
        let out = std::process::Command::new(env!("CARGO_BIN_EXE_scrumia-spec")).args(asked).arg("--root").arg(&t.0).output().unwrap();
        let said = String::from_utf8(out.stdout).unwrap();
        assert!(out.status.success() && !said.is_empty() && !said.contains("étrang"), "{asked:?}: {said}");
    }
}

#[test]
fn a_translation_that_cannot_be_trusted_is_not_shown() {
    let texts = ["Wait 10 seconds.", "Read `queue` first.", "Nothing is lost."].map(String::from);
    let read = |said: &str| translate::read(said, &texts);
    let good = read("```json\n[\"Attendre 10 secondes.\", \"Lire `queue` en premier.\", \"Rien n'est perdu.\"]\n```").unwrap();
    assert!(good.iter().all(Option::is_some));
    let bad = read(r#"["Attendre 100 secondes.", "Lire `file` en premier.", "Rien n'est perdu."]"#).unwrap();
    assert_eq!(bad, [None, None, Some("Rien n'est perdu.".into())]);
    assert!(read(r#"["Attendre 10 secondes.", "Rien n'est perdu."]"#).unwrap_err().contains("sentence by sentence"));
    assert!(read("Sorry, no.").is_err());
    assert!(translate::into("French", &texts).is_err());
}

// Preferences

#[test]
fn preferences_live_in_the_persons_own_folder() {
    // A path from the root is not written the same way on every system.
    let (home, chosen) = if cfg!(windows) { ("C:\\ana", "C:\\cfg") } else { ("/home/ana", "/cfg") };
    let at = |vars: &[(&'static str, &'static str)]| {
        let vars = vars.to_vec();
        preferences::path_from(move |n| vars.iter().find(|(k, _)| *k == n).map(|(_, v)| v.into()))
    };
    let own = PathBuf::from(home).join(".config/scrumia/preferences.json");
    assert_eq!(at(&[("HOME", home)]).unwrap(), own);
    assert_eq!(at(&[("HOME", home), ("XDG_CONFIG_HOME", chosen)]).unwrap(), PathBuf::from(chosen).join("scrumia/preferences.json"));
    assert_eq!(at(&[("HOME", home), ("XDG_CONFIG_HOME", "relative")]).unwrap(), own);
    assert!(at(&[]).is_err());
}

#[test]
fn a_brick_that_includes_itself_ends_even_when_its_parameters_grow() {
    let p = project(&[
        ("specs/bricks/mechanism/a.md", "# A\n\n- params: x\n- uses: mechanism/b (x = \"{x}{x}\")\n\n## Rules\n\n- `a`: {x}.\n"),
        ("specs/bricks/mechanism/b.md", "# B\n\n- params: x\n- uses: mechanism/a (x = \"{x}{x}\")\n\n## Rules\n\n- `b`: {x}.\n"),
    ]);
    assert_eq!(p.assemble("mechanism/a").len(), 2);
    assert!(!errors(&p).is_empty());
    let circle =
        "- create `mechanism/c`: C\n- create `mechanism/d`: D\n- use `mechanism/c` -> mechanism/d\n- use `mechanism/d` -> mechanism/c\n";
    let p = project(&[(LOCK, &proposal_file("next", "", circle))]);
    let _ = proposal::tickets(&p, &p.proposals["lock"]);
}

#[test]
fn only_the_text_that_was_read_can_be_decided_on() {
    let t = Tree::new(&[(LOCK, &good())]);
    let mark = proposal::mark(&Project::open(&t.0).unwrap().proposals["lock"]);
    fs::write(t.0.join(LOCK), good().replace("Seen in use.", "Rewritten meanwhile.")).unwrap();
    for refused in
        [act::approve(&t.0, "lock", Some(&mark)).unwrap_err(), act::decide(&t.0, "lock", "declined", "No.", Some(&mark)).unwrap_err()]
    {
        assert!(refused.contains("changed since you read it"), "{refused}");
    }
    let mark = proposal::mark(&Project::open(&t.0).unwrap().proposals["lock"]);
    act::approve(&t.0, "lock", Some(&mark)).unwrap();
}

#[test]
fn a_merge_keeps_the_areas_of_both_sides_and_the_latest_drawing() {
    let area = |names: &[&str]| names.iter().map(|n| format!("- inbox {n} (teal): What {n} is.\n")).collect::<String>();
    let with = |area_of: &str, areas: String, drawing: &str| {
        let brick = INBOX.replace("\n\n## Why", &format!("\n- area: {area_of}\n- sketch: sketches/x.html\n\n## Why"));
        project(&[
            ("specs/bricks/feature/inbox.md", brick.as_str()),
            ("specs/areas.md", &format!("# Areas\n\n{areas}")),
            ("specs/sketches/x.html", drawing),
        ])
    };
    let base = with("One", area(&["One"]), "<p data-rule=\"gone\">a</p>");
    let first = with("One", area(&["One"]), "<p data-rule=\"value\">a</p>");
    let second = with("Two", area(&["One", "Two"]), "<p data-rule=\"gone\">a</p>");
    let found = cross::cross(&base, &first, &second);
    assert!(found.iter().all(|c| !c.message.contains("draws") && !c.message.contains("area")), "{found:?}");
}

#[test]
fn a_colour_is_not_a_ticket_and_none_is_not_a_test() {
    let p = |text: &str| project(&[("specs/bricks/data/x.md", &format!("# X\n\n## Data\n\n- `a`: {text}\n"))]);
    let cites = |text: &str| errors(&p(text)).iter().any(|e| e.contains("cites a ticket"));
    assert!(cites("See #12.") && cites("(#4521)"));
    assert!(!cites("Drawn in #1b2a3c.") && !cites("Drawn in #112233."));
    let fact = |text: &str| brick::Fact { text: text.into(), ..p("x").bricks["data/x"].facts[0].clone() };
    assert!(scrumia_spec::weight::names_a_test(&fact("It holds. Test: `nonexistent_order`.")));
    assert!(scrumia_spec::weight::names_a_test(&fact("It holds. Test: nonelike.")));
    assert!(!scrumia_spec::weight::names_a_test(&fact("It holds. Test: none, seen by eye.")));
}

#[test]
fn choosing_keeps_what_it_does_not_know_and_never_overwrites_what_it_cannot_read() {
    let dir = std::env::temp_dir().join(format!("scrumia-preferences-{}", std::process::id()));
    let file = dir.join("scrumia/preferences.json");
    assert!(preferences::read(&file).unwrap().is_empty());
    preferences::choose(&file, "font", "opendyslexic").unwrap();
    fs::write(&file, r#"{"font":"mono","from_a_later_version":[1]}"#).unwrap();
    let all = preferences::choose(&file, "theme", "dark").unwrap();
    assert_eq!(serde_json::Value::from(all.clone()), serde_json::json!({"font": "mono", "theme": "dark", "from_a_later_version": [1]}));
    assert_eq!(preferences::read(&file).unwrap(), all);
    assert!(preferences::choose(&file, "font", "comic").unwrap_err().contains("opendyslexic"));
    assert!(preferences::choose(&file, "size", "big").is_err());
    assert!(
        preferences::choose(&file, "reading-language", "de").is_ok() && preferences::choose(&file, "reading-language", "interface").is_ok()
    );
    assert!(preferences::choose(&file, "reading-language", "Deutsch").is_err());
    preferences::choose(&file, "module:net:colour", "gold").unwrap();
    assert_eq!(preferences::choose(&file, "module:net:icon", "anchor").unwrap()["module:net:colour"], "gold");
    assert!(preferences::choose(&file, "module:net:colour", "beige").is_err());
    assert!(preferences::choose(&file, "module:net:icon", "no-such-picture").is_err());
    // All of them or none.
    let before = preferences::read(&file).unwrap();
    let both = [("motion".to_string(), "off".to_string()), ("size".to_string(), "big".to_string())];
    assert!(preferences::choose_all(&file, &both).is_err());
    assert_eq!(preferences::read(&file).unwrap(), before);
    assert_eq!(preferences::choose_all(&file, &both[..1]).unwrap()["motion"], "off");
    fs::write(&file, "{ half").unwrap();
    assert!(preferences::choose(&file, "theme", "light").unwrap_err().contains("not a JSON object"));
    assert_eq!(fs::read_to_string(&file).unwrap(), "{ half");
    fs::remove_dir_all(dir).unwrap();
}

// Weight and sketches

#[test]
fn a_feature_weighs_what_it_includes_with_its_own_values() {
    let w = weight::weigh(&project(&[]), "feature/inbox");
    // "Writes to the inbox go through one queue." is 8 words once filled, 7 before.
    assert_eq!(w.parts.iter().map(|p| p.words).collect::<Vec<_>>(), [15, 13]);
    assert_eq!(w.total, 28);
    assert_eq!(w.longest, Some(("feature/inbox.kept-all".into(), 10)));
}

#[test]
fn a_criterion_counts_as_tested_only_when_it_names_an_automated_test() {
    let text = INBOX.to_string() + "- `a`: Given a. Test: `x`.\n- `b`: Given b. Test: none automated.\n";
    let w = weight::weigh(&project(&[("specs/bricks/feature/inbox.md", &text)]), "feature/inbox");
    assert_eq!((w.criteria, w.tested), (3, 1));
    let unmet: Vec<_> = w.checks.iter().filter(|c| !c.met).map(|c| c.what.as_str()).collect();
    assert_eq!(unmet, ["Every criterion names an automated test", "Every rule is proved by a criterion"]);
}

#[test]
fn a_new_project_starts_sound_and_draws_with_our_pencil() {
    let areas = "# The areas of the product\n\n- inbox Orders (violet): From a basket to a parcel.\n";
    let empty = project(&[("specs/areas.md", areas), ("specs/languages.md", "# The languages of the project\n\n- en English (main)\n")]);
    assert!(errors(&empty).is_empty());
    assert!(sketch::page(&empty, "").contains("[data-n]"));
}

#[test]
fn a_sketch_numbers_the_rules_it_draws_and_refuses_unknown_ones() {
    let brick = INBOX.replace("\n\n## Why", "\n- sketch: sketches/x.html\n\n## Why");
    let draw = |html: &str| project(&[("specs/bricks/feature/inbox.md", brick.as_str()), ("specs/sketches/x.html", html)]);
    let p = draw("<p data-rule=\"value\">a</p><p data-rule=\"constraint/queue.kept\">b</p><p data-rule=\"value\">c</p>");
    let s = sketch::sketch(&p, "feature/inbox").unwrap();
    assert_eq!(s.rules, ["feature/inbox.value", "constraint/queue.kept"]);
    assert_eq!(s.html.matches("\" data-n=\"1\"").count(), 2);
    assert!(errors(&p).is_empty());
    assert!(errors(&draw("<p data-rule=\"gone\">a</p>"))[0].contains("draws `gone`"));
}

#[test]
fn the_sizes_of_a_screen_are_known_and_go_with_a_drawing() {
    let with = |head: &str| {
        let brick = INBOX.replace("\n\n## Why", &format!("\n{head}\n\n## Why"));
        project(&[("specs/bricks/feature/inbox.md", brick.as_str()), ("specs/sketches/x.html", "<p>a</p>")])
    };
    let sizes = |head: &str| {
        let s = sketch::sketch(&with(head), "feature/inbox").unwrap();
        s.sizes.iter().map(|s| s.as_str()).collect::<Vec<_>>().join(" ")
    };
    assert_eq!(sizes("- sketch: sketches/x.html"), "phone half computer");
    let two = "- sketch: sketches/x.html\n- sizes: half, computer";
    assert_eq!(sizes(two), "half computer");
    assert!(errors(&with(two)).is_empty());
    assert!(brick::render(&with(two).bricks["feature/inbox"]).contains(two), "written back as it was read");
    for (head, said) in [
        ("- sketch: sketches/x.html\n- sizes: watch", "a size `watch`: expected one of phone, half, computer"),
        ("- sketch: sketches/x.html\n- sizes: computer, half", "lists each once, in this order"),
        ("- sketch: sketches/x.html\n- sizes: half, half", "lists each once, in this order"),
        ("- sizes: half", "says the sizes of a screen it does not draw"),
    ] {
        let found = errors(&with(head));
        assert!(found.iter().any(|e| e.contains(said)), "{said}: {found:?}");
    }
}

#[test]
fn an_exported_page_speaks_to_nobody_and_keeps_the_marks_a_project_writes() {
    let brick = INBOX.replace("\n\n## Why", "\n- sketch: sketches/x.html\n\n## Why");
    let p = project(&[("specs/bricks/feature/inbox.md", brick.as_str()), ("specs/sketches/x.html", "<p>/*SCRIPT*/ and /*ICONS*/null</p>")]);
    assert!(sketch::sketch(&p, "feature/inbox").unwrap().html.contains("default-src 'none'"));
    let page = studio::page(Some(&studio::view(&p, &scrumia_spec::module::Parts::default()))).unwrap();
    assert!(page.contains("/*SCRIPT*/ and /*ICONS*/null"), "a mark written by a project is only text");
    assert!(page.contains("http-equiv=\"Content-Security-Policy\""));
    assert!(!studio::page(None).unwrap().contains("<!--ALONE-->"));
}

// Search

#[test]
fn a_question_finds_bricks_proposals_and_old_specs() {
    let p = project(&[
        (LOCK, &good().replace("state: next", "state: declined")),
        ("features/business/old/index.md", "# Old thing\n\n**Status**: active\n\n## In brief\n\nIt keeps tokens. More.\n"),
        ("features/business/old/business.md", "# Rules\n\n## Expiry\n\nA token expires after an hour.\n"),
    ]);
    assert_eq!(search::find(&p, "when does a token expire", 1)[0].at, "features/business/old/business.md § Expiry");
    let lock = search::find(&p, "lock two processes", 3);
    assert!(lock.iter().any(|h| h.source == "proposal" && h.title.contains("[declined]")));
    assert!(search::find(&p, "zebra", 5).is_empty());
}

#[test]
fn an_old_feature_keeps_its_brief_and_its_links() {
    let p = project(&[
        ("features/business/a/index.md", "# A\n\n**Status**: draft\n\n## In brief\n\nFirst. Second.\n\n## Links\n\n- Consumes: `features/business/a/child/business.md`, `specs/bricks/feature/inbox.md`\n"),
        ("features/business/a/child/index.md", "# Child\n"),
    ]);
    let a = p.legacy.iter().find(|l| l.id == "features/business/a").unwrap();
    assert_eq!((a.status.as_str(), a.brief.as_str()), ("draft", "First."));
    assert_eq!(a.links, ["features/business/a/child", "feature/inbox"]);
}

// Crossing two branches

#[test]
fn branches_that_write_different_facts_do_not_cross() {
    let a = project(&[("specs/bricks/feature/inbox.md", &(INBOX.to_string() + "- `new`: Given a.\n"))]);
    let b = project(&[("specs/bricks/feature/roadmap.md", &(ROADMAP.to_string() + "- `new`: Given b.\n"))]);
    assert_eq!(cross::cross(&project(&[]), &a, &b), []);
}

#[test]
fn contradictions_git_would_merge_are_found() {
    let base = project(&[]);
    let reworded = project(&[("specs/bricks/constraint/queue.md", &QUEUE.replace("not protected", "protected"))]);
    let other = project(&[("specs/bricks/constraint/queue.md", &QUEUE.replace("not protected", "refused"))]);
    let removed = project(&[("specs/bricks/constraint/queue.md", &QUEUE.replace("- `two`: Two processes are not protected.\n", ""))]);
    let say = |a: &Project, b: &Project| cross::cross(&base, a, b).iter().map(|c| c.message.clone()).collect::<Vec<_>>().join("\n");
    assert!(say(&reworded, &other).contains("both sides reword"));
    assert!(say(&removed, &other).contains("one side removes"));
    assert_eq!(cross::cross(&base, &reworded, &reworded), []);

    // One side adds a parameter, the other a new use of the brick without it.
    let param = project(&[
        (
            "specs/bricks/constraint/queue.md",
            &QUEUE.replace("params: store", "params: store, owner").replace("Two processes", "Two of {owner}"),
        ),
        ("specs/bricks/feature/inbox.md", &INBOX.replace("(store", "(owner = \"us\", store")),
        ("specs/bricks/feature/roadmap.md", &ROADMAP.replace("(store", "(owner = \"us\", store")),
    ]);
    let new_use = project(&[(
        "specs/bricks/feature/z.md",
        "# Z\n\n- uses: constraint/queue (store = \"z\")\n\n## Why\n\n- `v`: Why.\n\n## Criteria\n\n- `c`: Given.\n",
    )]);
    assert!(say(&param, &new_use).contains("once merged, feature/z uses constraint/queue without giving `owner`"));
}

#[test]
fn a_change_to_what_the_other_side_relies_on_is_to_be_read_again() {
    let a = project(&[("specs/bricks/constraint/queue.md", &QUEUE.replace("not protected", "protected"))]);
    let b = project(&[("specs/bricks/feature/inbox.md", &(INBOX.to_string() + "- `new`: Given a.\n"))]);
    let found = cross::cross(&project(&[]), &a, &b);
    assert_eq!(found.len(), 1);
    assert!(!found[0].contradiction && found[0].message.contains("feature/inbox"));
    // Beginning to include it counts as much as writing a rule.
    let z = |uses: &str| format!("# Z\n\n{uses}## Why\n\n- `v`: Why.\n\n## Criteria\n\n- `c`: Given.\n");
    let before = project(&[("specs/bricks/feature/z.md", &z(""))]);
    let a = project(&[
        ("specs/bricks/feature/z.md", &z("")),
        ("specs/bricks/constraint/queue.md", &QUEUE.replace("not protected", "protected")),
    ]);
    let b = project(&[("specs/bricks/feature/z.md", &z("- uses: constraint/queue (store = \"z\")\n\n"))]);
    assert!(cross::cross(&before, &a, &b).iter().any(|c| c.message.contains("feature/z")));
}

#[test]
fn a_decision_left_about_a_removed_rule_is_a_contradiction() {
    let a = project(&[("specs/bricks/constraint/queue.md", &QUEUE.replace("- `two`: Two processes are not protected.\n", ""))]);
    let b = project(&[(BELL, &silent().replace("feature/inbox.value", "constraint/queue.two"))]);
    let found = cross::cross(&project(&[]), &a, &b);
    assert!(found.iter().any(|c| c.contradiction && c.message.contains("decision bell is about constraint/queue.two")), "{found:?}");
}

// Command line

#[test]
fn crossing_reads_real_branches() {
    let t = Tree::new(&[]);
    t.git(&["init", "-q", "-b", "main"]);
    t.commit_all();
    for (branch, word) in [("a", "protected"), ("b", "refused")] {
        t.git(&["checkout", "-q", "-b", branch, "main"]);
        t.write("specs/bricks/constraint/queue.md", &QUEUE.replace("not protected", word));
        t.commit_all();
    }
    let (code, out) = t.cli(&["cross", "a", "b"]);
    assert_eq!(code, 1, "{out}");
    assert!(out.contains("contradiction: both sides reword `constraint/queue.two` differently"));
    assert_eq!(t.cli(&["cross", "a", "main"]).0, 0);
    assert_eq!(t.cli(&["cross", "a", "nowhere"]).0, 2);
}

#[test]
fn showing_a_brick_lists_what_it_includes_without_pouring_it_in() {
    let t = Tree::new(&[(LOCK, &good())]);
    let (_, short) = t.cli(&["show", "inbox", "--view", "dev"]);
    let words = Project::open(&t.0).unwrap().bricks["constraint/queue"].words();
    assert!(
        short.lines().any(|l| l.contains("constraint/queue") && l.contains(&format!("{words} words")))
            && !short.contains("Writes to the inbox")
    );
    assert!(short.contains("Not approved, do not build:\n  [next] Protect two processes") && short.contains("Seen in use."));
    let (_, asked) = t.cli(&["show", "inbox", "--view", "dev", "--json"]);
    assert!(
        asked.contains("not_approved_do_not_build") && asked.contains("Seen in use.") && !asked.contains("Writes to the inbox"),
        "{asked}"
    );
    assert!(!short.contains("Questions wait for the person"));
    let (_, full) = t.cli(&["show", "inbox", "--full"]);
    assert!(full.contains("Writes to the inbox go through one queue."));
    let (_, with) = t.cli(&["show", "inbox", "--with", "constraint/queue"]);
    assert!(with.contains("Writes to the inbox"));
}

#[test]
fn the_check_fails_on_an_error_only() {
    assert_eq!(Tree::new(&[]).cli(&["check"]).0, 0);
    assert_eq!(Tree::new(&[("specs/bricks/data/alone.md", "# Alone\n")]).cli(&["check"]).0, 0);
    assert_eq!(Tree::new(&[("specs/bricks/feature/x.md", "# X\n")]).cli(&["check"]).0, 1);
}

// The page

#[test]
fn the_exported_page_carries_its_data_and_cannot_be_broken_by_it() {
    let p = project(&[("specs/bricks/data/x.md", "# X\n\n## Data\n\n- `a`: Shows </script><b>.\n")]);
    let page = studio::page(Some(&studio::view(&p, &Parts::default()))).unwrap();
    assert!(page.contains("\\u003c/script>"));
    assert!(!page.contains("Shows </script>"));
    assert!(studio::page(None).unwrap().contains("window.SNAPSHOT = null"));
}

const BELL: &str = "specs/decisions/bell.md";
fn bell(head: &str) -> String {
    format!("# Does the inbox ring a bell?\n\n- situation: You are writing, and an agent asks something.\n{head}- moment: design\n- about: feature/inbox.value\n\n## Why\n\n- A bell interrupts whoever is thinking.\n\n## Context\n\n- Questions wait and nobody notices.\n\n## Options\n\n- `silent`: No, a number shows how many wait.\n  - for: Nobody is interrupted.\n  - against: Can be missed.\n- `ring`: Yes, a bell rings for each question.\n  - for: Noticed at once.\n  - against: Breaks concentration.\n")
}
fn silent() -> String {
    bell("- state: settled-by-agent\n- answer: silent\n- impact: medium\n- domain: ux\n- settled: 2026-12-24\n")
}

#[test]
fn a_decision_survives_a_round_trip() {
    let (d, problems) = decision::parse("bell", &silent());
    assert_eq!(problems, Vec::<String>::new());
    assert_eq!(decision::parse("bell", &decision::render(&d)), (d, vec![]));
}

#[test]
fn a_decision_that_cannot_be_judged_is_an_error() {
    let wrong = |text: String, expected: &str| {
        let all = errors(&project(&[(BELL, &text)]));
        assert!(all.iter().any(|m| m.contains(expected)), "{expected}: {all:?}");
    };
    wrong(silent().replace("answer: silent", "answer: loud"), "none of its options");
    wrong(silent().replace("- situation: You are writing, and an agent asks something.\n", ""), "no situation");
    wrong(silent().replace("- Questions wait and nobody notices.\n", ""), "no context");
    wrong(silent().replace("- A bell interrupts whoever is thinking.\n", ""), "without a why");
    wrong(silent().split("- `ring`").next().unwrap().to_string(), "not a choice");
    wrong(silent().replace("bell?", "bell"), "question mark");
    wrong(silent().replace("2026-12-24", "yesterday"), "which day");
}

#[test]
fn an_agent_never_signs_for_a_person_nor_settles_what_is_too_heavy() {
    let at = |t: String| errors(&project(&[(BELL, &t)])).join(" ");
    assert!(at(silent().replace("settled-by-agent", "settled-by-person")).contains("their words are missing"));
    assert!(at(silent().replace("impact: medium", "impact: high")).contains("too heavy"));
    for domain in ["legal", "security"] {
        assert!(at(silent().replace("domain: ux", &format!("domain: {domain}"))).contains("too heavy"));
    }
    assert_eq!(at(silent()), "");
}

#[test]
fn a_decision_about_nothing_is_an_error() {
    assert!(errors(&project(&[(BELL, &silent().replace("inbox.value", "inbox.gone"))]))
        .iter()
        .any(|m| m.contains("feature/inbox.gone, which does not exist")));
}

#[test]
fn a_feature_shows_the_decisions_about_what_it_includes() {
    let t = Tree::new(&[(BELL, &silent().replace("feature/inbox.value", "constraint/queue"))]);
    let (code, out) = t.cli(&["show", "inbox"]);
    assert!(code == 0 && out.contains("bell: Does the inbox ring a bell? -> No, a number shows how many wait. [chosen by an agent alone, 2026-12-24; medium impact]"), "{out}");
}

#[test]
fn what_presses_most_comes_first() {
    let open = |impact: &str, more: &str| bell(&format!("- state: open\n- answer: silent\n- impact: {impact}\n- domain: ux\n{more}"));
    let p = project(&[
        (BELL, &silent()),
        ("specs/decisions/low.md", &open("low", "")),
        ("specs/decisions/high.md", &open("high", "")),
        ("specs/decisions/stuck.md", &open("low", "- blocks: yes\n")),
    ]);
    assert_eq!(decision::by_priority(&p).iter().map(|d| d.id.as_str()).collect::<Vec<_>>(), ["stuck", "high", "low", "bell"]);
}

/// By words: what a machine that runs a model would answer is tested in `near.rs`.
fn submit(root: &Path, kind: &str, id: &str, text: &str, seen: &[&str]) -> Result<String, Refused> {
    let compared = |p: &Project| Written::read(root, p, Ok(Model::none()), Patience::None, |_, _| {});
    act::submit(root, kind, id, text, seen, compared)
}

#[test]
fn an_idea_already_settled_is_shown_before_anything_is_written() {
    let t = Tree::new(&[(BELL, &silent())]);
    let idea = "# Ring a bell when a question enters the inbox\n\n- state: undecided\n- reason: Questions wait and nobody notices them.\n- touches: feature/inbox\n";
    let Err(Refused::Look(near, _)) = submit(&t.0, "proposal", "ring", idea, &[]) else { panic!("written without a look") };
    // The records first, then the rules of the specs.
    assert_eq!(near.iter().map(|n| n.id.as_str()).collect::<Vec<_>>(), ["bell", "feature/inbox.value"]);
    assert!(near[0].brief.contains("No, a number shows how many wait."));
    assert!(near[0].brief.contains("chosen by an agent alone, 2026-12-24"));
    assert!(!t.0.join("specs/proposals/ring.md").exists());
    assert!(t.cli(&["decisions", "nobody", "notices"]).1.starts_with("bell (decision)"));
    submit(&t.0, "proposal", "ring", idea, &["bell", "feature/inbox.value"]).unwrap();
    assert!(t.0.join("specs/proposals/ring.md").exists());
}

#[test]
fn an_idea_that_resembles_nothing_goes_through() {
    let t = Tree::new(&[(BELL, &silent())]);
    let idea = "# Export the roadmap as a calendar\n\n- state: undecided\n- reason: Sprints have dates people want beside their meetings.\n- touches: feature/roadmap\n";
    submit(&t.0, "proposal", "calendar", idea, &[]).unwrap();
    assert!(matches!(submit(&t.0, "proposal", "calendar", &idea.replace("dates", "days"), &["calendar"]), Err(Refused::Invalid(_))));
    assert_eq!(t.read("specs/proposals/calendar.md"), idea);
    // A change written today is against today's wording: nothing else to run.
    let change = proposal_file("undecided", "", "- change `constraint/queue.two`: Two processes wait their turn.\n");
    submit(&t.0, "proposal", "turns", &change, &["bell", "calendar"]).unwrap();
    assert!(t.read("specs/proposals/turns.md").contains(&format!("@{}", brick::fingerprint("Two processes are not protected."))));
}

#[test]
fn a_person_confirms_or_answers_otherwise() {
    let t = Tree::new(&[(BELL, &silent())]);
    assert!(act::settle(&t.0, "bell", says("silent", " "), None).is_err());
    assert!(act::settle(&t.0, "bell", says("loud", "x"), None).is_err());
    let d = act::settle(&t.0, "bell", says("silent", "Yes, keep it quiet."), None).unwrap();
    assert_eq!((d.state, d.why.len()), (decision::State::ByPerson, 1));
    assert!(d.why[0].contains("interrupts"));
    let d =
        act::settle(&t.0, "bell", decision::Answer { own: Some("A light blinks."), ..says("", "I look at the screen.") }, None).unwrap();
    assert_eq!(d.chosen().unwrap().text, "A light blinks.");
    assert!(!d.why[0].contains("interrupts"));
    // Another answer of their own leaves the reasons of the first one behind too.
    let d = act::settle(&t.0, "bell", decision::Answer { own: Some("A flag rises."), ..says("", "Seen from afar.") }, None).unwrap();
    assert!(d.why.len() == 1 && d.why[0].contains("Seen from afar"), "{:?}", d.why);
    assert_eq!(errors(&Project::open(&t.0).unwrap()), Vec::<String>::new());
}

#[test]
fn the_message_names_what_changed_and_nothing_else() {
    let t = Tree::new(&[]);
    t.git(&["init", "-q"]);
    t.commit_all();
    t.write(BELL, &silent());
    t.write("specs/bricks/feature/inbox.md", &INBOX.replace("Questions wait for the person.", "Questions wait quietly."));
    let before = Project::at_revision(&t.0, "HEAD").unwrap();
    let now = Project::open(&t.0).unwrap();
    let text = news::brief(&news::between(&before, &now, None), "x");
    assert!(text.contains("bell: Does the inbox") && text.contains("- feature/inbox: reworded value"), "{text}");
    assert!(!text.contains("quietly") && !text.contains("kept-all"), "{text}");
    // Other values, or one brick more, reword the feature without a rule of its own moving.
    let with = |inbox: String| {
        news::between(&project(&[]), &project(&[("specs/bricks/feature/inbox.md", &inbox)]), None)
            .rules
            .remove("feature/inbox")
            .unwrap_or_default()
    };
    assert_eq!(with(INBOX.replace("the inbox", "the tray")), ["includes constraint/queue with other values"]);
    assert_eq!(with(INBOX.replace("- uses: constraint/queue (store = \"the inbox\")\n", "")), ["no longer includes constraint/queue"]);
    assert_eq!(news::between(&before, &now, Some("feature/roadmap")), news::News::default());
    let (code, out) = t.cli(&["changes", "--for", "roadmap"]);
    assert_eq!((code, out.as_str()), (0, "Nothing changed in the specs since the last commit.\n"));
}

#[test]
fn days_become_dates() {
    assert_eq!([0, 11_016, 20_811].map(decision::date), ["1970-01-01", "2000-02-29", "2026-12-24"]);
}

fn module(t: &Tree, name: &str) -> Module {
    Module { name: name.into(), source: "acme/market".into(), version: String::new(), root: t.0.join(name) }
}
const RETRY: &str = "# Retry\n\n- params: call\n- uses: constraint/limit\n\n## Rules\n\n- `thrice`: {call} is tried three times.\n";

/// A module shipping two bricks, one of which includes the other, and a feature that includes it.
fn with_a_module() -> (Tree, Composition) {
    let t = Tree::new(&[
        ("specs/bricks/feature/pay.md", "# Pay\n\n- uses: net:mechanism/retry (call = \"the payment\")\n\n## Why\n\n- `value`: For whoever pays.\n\n## Criteria\n\n- `paid`: Given a card, when it is charged, then it is paid.\n"),
        ("net/bricks/mechanism/retry.md", RETRY),
        ("net/bricks/constraint/limit.md", "# Limit\n\n## Rules\n\n- `ten`: Ten seconds at most.\n"),
        ("net/bricks/data/spare.md", "# Spare\n\nnot in the format\n"),
    ]);
    let modules = vec![module(&t, "net")];
    (t, Composition { modules, ..Composition::default() })
}

#[test]
fn a_brick_of_a_module_is_included_by_name_and_weighed() {
    let (t, c) = with_a_module();
    let p = Project::open_with(&t.0, &c).unwrap();
    assert_eq!(errors(&p), Vec::<String>::new());
    let weighed: Vec<_> = weight::weigh(&p, "feature/pay").parts.into_iter().map(|x| (x.id, x.words)).collect();
    assert_eq!(weighed[1..], [("net:mechanism/retry".to_string(), 6), ("net:constraint/limit".to_string(), 4)]);
    let parts = Parts::default();
    let seen = studio::view(&p, &parts);
    let of = |id: &str| seen.bricks.iter().find(|b| b.id == id);
    assert_eq!((of("net:mechanism/retry").unwrap().kind, of("net:mechanism/retry").unwrap().module), ("mechanism", Some("net")));
    // Offered to whoever writes, absent from the screens until it is included.
    assert!(p.bricks.contains_key("net:data/spare") && of("net:data/spare").is_none());
}

#[test]
fn a_missing_module_is_named_and_its_bricks_are_not_the_projects_to_change() {
    let (t, _) = with_a_module();
    let found = errors(&Project::open_with(&t.0, &Composition::default()).unwrap());
    assert_eq!(
        found,
        [
            "`net` is not declared in `.scrumia/config.yaml`, and rules of it are used here. These features lose its rules: `feature/pay`.",
            "feature/pay uses mechanism/retry from the module net, which is not here"
        ]
    );
    t.write(
        "specs/proposals/other.md",
        "# Other\n\n- state: undecided\n- reason: Because.\n\n## Changes\n\n- add `net:mechanism/retry.more` in Rules: Four times.\n",
    );
    assert!(errors(&Project::open_with(&t.0, &Composition::default()).unwrap())
        .iter()
        .any(|e| e.contains("`net:mechanism/retry` is not a brick")));
}

#[test]
fn a_module_asks_for_parts_and_what_is_unknown_is_said() {
    let t = Tree::new(&[
        ("net/studio.json", r#"{"links": {"Official guide": "https://example.org/guide", "Trap": "javascript:alert(1)"}, "hologram": {}}"#),
        ("broken/studio.json", "{"),
    ]);
    let c = Composition { modules: ["net", "broken", "quiet"].map(|n| module(&t, n)).into(), ..Composition::default() };
    let asked = json!({"links": {"Staging": "https://staging.example.org", "Gone": null}});
    let parts = module::parts(&t.0, &c, &Ok(asked.as_object().unwrap().clone()));
    let links: Vec<_> = parts.links.iter().map(|l| (l.name.as_str(), l.module.as_deref())).collect();
    assert_eq!(links, [("Staging", None), ("Official guide", Some("net"))]);
    assert_eq!(parts.problems.len(), 3, "{:?}", parts.problems);
    for expected in ["`net` asks for `hologram`", "`net` names a link `Trap`", "`broken` asks of the studio is not valid JSON"] {
        assert!(parts.problems.iter().any(|m| m.contains(expected)), "{expected}: {:?}", parts.problems);
    }
}

#[test]
fn a_module_gives_its_look() {
    let t = Tree::new(&[
        ("net/studio.json", r#"{"look": {"icon": "anchor", "colour": "gold"}}"#),
        ("odd/studio.json", r#"{"look": {"icon": "no-such-picture", "colour": "gold"}}"#),
        ("dull/studio.json", r#"{"look": {"icon": "anchor", "colour": "no-such-colour"}}"#),
        ("net/bricks/constraint/limit.md", "# Limit\n\n## Rules\n\n- `kept`: Holds.\n"),
        ("net/summaries/fr/constraint/limit.md", "- `kept`: Tient.\n"),
        (
            "specs/bricks/feature/inbox.md",
            &INBOX.replace("- uses: constraint/queue", "- uses: net:constraint/limit\n- uses: constraint/queue"),
        ),
    ]);
    let c = Composition { modules: ["net", "odd", "dull"].map(|n| module(&t, n)).into(), ..Composition::default() };
    let parts = module::parts(&t.0, &c, &Ok(Default::default()));
    assert_eq!(
        parts.looks.iter().map(|l| (l.module.as_str(), l.icon.as_str(), l.colour.as_str())).collect::<Vec<_>>(),
        [("net", "anchor", "gold")]
    );
    assert!(
        parts.problems.len() == 2
            && parts.problems[0].contains("`odd` gives a `look`")
            && parts.problems[1].contains("`dull` gives a `look`"),
        "{:?}",
        parts.problems
    );
    let p = Project::open_with(&t.0, &c).unwrap();
    assert_eq!(studio::view(&p, &parts).bricks.iter().find(|b| b.id == "net:constraint/limit").unwrap().summaries["fr"][0].text, "Tient.");
    assert!(!check::all(&p).iter().any(|f| f.message.contains("read again")), "its author's business");
}

#[test]
fn a_project_without_modules_is_asked_nothing() {
    let t = Tree::new(&[]);
    let c = module::compose(&t.0);
    assert_eq!(c, Composition::default());
    let parts = module::parts(&t.0, &c, &module::project_settings(&t.0, true));
    // What could be added is offered all the same.
    let kept = Parts {
        offers: offer::official().to_vec(),
        folders: parts.folders.clone(),
        marketplaces: parts.marketplaces.clone(),
        ..Parts::default()
    };
    assert_eq!(parts, kept);
    assert_eq!(parts.marketplaces.len(), 1, "ScrumIA, where the first one comes from");
    assert!(parts.folders.iter().all(|f| f.modules.is_empty()));
}

/// What the library of the composition says of one declaration.
fn bound(source: &str, module: &str, state: State, roots: &[impl AsRef<Path>]) -> Binding {
    Binding {
        key: format!("{source}:{module}"),
        module: module.into(),
        source: source.into(),
        scope: "project-wide".into(),
        state,
        brought_by: None,
        location: "marketplace".into(),
        roots: roots.iter().map(|r| Root { location: Location::Marketplace, root: r.as_ref().into() }).collect(),
        unread: false,
        from: None,
        marketplace: None,
        version: None,
        available: None,
        looked: None,
    }
}

/// A machine with these checkouts and no command at all.
fn bare_machine(t: &Tree, checkouts: Option<&str>) -> Place {
    Place {
        checkouts: checkouts.map(|c| t.0.join(c)),
        shared: None,
        path: "".into(),
        plugins: Some(t.0.join("plugins")),
        ..Place::of(&t.0)
    }
}

/// feature/studio-machine.read-without-a-command
#[test]
fn the_modules_are_read_with_no_command_on_the_machine() {
    let t = Tree::new(&[
        (".scrumia/config.yaml", "modules:\n  tibs245/scrumia:net:\n  acme/market:far:\n"),
        ("modules/net/.claude-plugin/plugin.json", r#"{"name": "net", "version": "1.2.0", "repository": "tibs245/scrumia"}"#),
        ("modules/far/.claude-plugin/plugin.json", r#"{"name": "far", "version": "1.0.0", "repository": "acme/market"}"#),
    ]);
    let c = module::compose_at(&bare_machine(&t, Some("modules")));
    assert_eq!(c.problems, Vec::<String>::new());
    assert_eq!(c.modules.iter().map(|m| (m.name.as_str(), m.version.as_str())).collect::<Vec<_>>(), [("net", "1.2.0")]);
    assert_eq!(c.missing.iter().map(|m| (m.module.as_str(), m.why)).collect::<Vec<_>>(), [("far", Gone::Unread)]);
}

/// feature/studio-machine.silent-claude-blames-no-module
#[test]
fn a_module_is_not_said_absent_when_claude_code_does_not_answer() {
    let t = Tree::new(&[(".scrumia/config.yaml", "modules:\n  tibs245/scrumia:net:\n  local:own:\n")]);
    let c = module::compose_at(&bare_machine(&t, None));
    // Its folder is in the project: Claude Code has no say in that one.
    assert_eq!(c.missing.iter().map(|m| (m.module.as_str(), m.why)).collect::<Vec<_>>(), [("own", Gone::Absent)]);
    let parts = module::parts(&t.0, &c, &Ok(Default::default()));
    let shown: Vec<_> = parts.folders[0].modules.iter().map(|m| (m.module.as_str(), m.state.as_str())).collect();
    assert_eq!(shown, [("net", "unknown"), ("own", "absent")]);
    assert!(matches!(c.problems.as_slice(), [one] if one.contains("Claude Code was not found")), "{:?}", c.problems);
}

#[test]
fn a_module_not_found_here_is_said_once() {
    let row = |module: &str, state: State, roots: &[&str]| bound("acme/market", module, state, roots);
    let c = module::read_rows(vec![
        row("a", State::Resolved, &["/x/a"]),
        row("a", State::Resolved, &["/x/a"]),
        row("b", State::Absent, &[]),
        row("b", State::Absent, &[]),
        row("c", State::Conflict, &["/x/c", "/y/c"]),
    ]);
    assert_eq!(c.modules.iter().map(|m| (m.name.as_str(), m.root.as_path())).collect::<Vec<_>>(), [("a", Path::new("/x/a"))]);
    assert_eq!(c.missing.iter().map(|m| (m.module.as_str(), m.why)).collect::<Vec<_>>(), [("b", Gone::Absent), ("c", Gone::Conflict)]);
}

#[test]
fn a_module_nobody_has_read_does_not_count() {
    let (t, _) = with_a_module();
    let row = |unread: bool| vec![Binding { unread, ..bound("acme/market", "net", State::Resolved, &[t.0.join("net")]) }];
    let c = module::read_rows(row(true));
    assert!(c.modules.is_empty());
    let p = Project::open_with(&t.0, &c).unwrap();
    assert!(!p.bricks.contains_key("net:mechanism/retry"), "agents would be served its text");
    let said = check::all(&p).into_iter().find(|f| f.about == "net").unwrap();
    assert!(said.error && said.message.contains("nobody has read") && said.message.contains("`feature/pay`"), "{}", said.message);
    assert_eq!(module::parts(&t.0, &c, &Ok(Default::default())).unread, ["net"]);
    assert_eq!(module::read_rows(row(false)).modules.len(), 1);
}

#[test]
fn a_marketplace_is_trusted_by_one_line_of_the_configuration() {
    let config = "project:\n  repo: acme/shop   # ours\nmodules:\n  \"acme/market:net\": {}\n";
    let t = Tree::new(&[(".scrumia/config.yaml", config)]);
    let row =
        |source: &str, from: &str, module: &str| Binding { from: Some(from.into()), ..bound(source, module, State::Resolved, &[&t.0]) };
    let c = module::read_rows(vec![row("tibs245/scrumia", "acme/market", "net"), row("acme/shop", "acme/shop", "own")]);
    let all = || {
        let (all, wrong) = setup::marketplaces(&t.0, &c).unwrap();
        (all.into_iter().map(|m| (m.name, m.modules.join(" "), m.trusted)).collect::<Vec<_>>(), wrong.len())
    };
    let says = |scrumia: bool, market: bool| {
        vec![("tibs245/scrumia".to_string(), String::new(), scrumia), ("acme/market".into(), "net".into(), market)]
    };
    assert_eq!(all(), (says(true, false), 0), "under the marketplace it was fetched from, and never the project's own");
    act::trust_marketplace(&t.0, "acme/market", true).unwrap();
    act::trust_marketplace(&t.0, "tibs245/scrumia", false).unwrap();
    assert_eq!(all(), (says(false, true), 0));
    assert!(t.read(".scrumia/config.yaml").starts_with(config), "nothing else moves");
    act::trust_marketplace(&t.0, "acme/market", false).unwrap();
    act::trust_marketplace(&t.0, "tibs245/scrumia", true).unwrap();
    assert_eq!(all(), (says(true, false), 0));
    assert!(!t.read(".scrumia/config.yaml").contains("trusted"), "what goes without saying is not written");
    assert!(act::trust_marketplace(&t.0, "local", true).is_err());
    fs::write(t.0.join(".scrumia/config.yaml"), format!("{config}settings:\n  marketplaces:\n    acme/market: yes\n")).unwrap();
    assert_eq!(all(), (says(true, false), 1), "a level nobody knows trusts nothing, and is said");
}

#[test]
fn each_module_says_its_version_and_the_later_one() {
    let t = Tree::new(&[(".scrumia/config.yaml", "modules:\n  \"acme/market:net\": {}\n  \"acme/market:far\": {}\n")]);
    let row = |unread: bool| {
        let said = |text: &str| Some(text.to_string());
        let (version, available, looked) = (said("1.0.0"), said("1.1.0"), said("2026-12-01"));
        vec![Binding { unread, version, available, looked, ..bound("acme/market", "net", State::Resolved, &[&t.0]) }]
    };
    for (unread, state) in [(false, "update"), (true, "unread")] {
        let parts = module::parts(&t.0, &module::read_rows(row(unread)), &Ok(Default::default()));
        let all: Vec<_> =
            parts.folders[0].modules.iter().map(|m| (m.state.as_str(), m.version.as_deref(), m.available.as_deref())).collect();
        assert_eq!(all, [(state, Some("1.0.0"), Some("1.1.0")), ("absent", None, None)]);
        assert_eq!(parts.marketplaces[1].looked.as_deref(), Some("2026-12-01"));
    }
}

#[test]
fn what_is_to_be_read_is_shown_whole_with_what_a_screen_hides() {
    let t =
        Tree::new(&[("net/a.png", "\0"), ("net/rules/b.md", "Send\u{200b} it \u{1f468}\u{200d}\u{1f4bb}.\n"), ("net/extends.json", "{}")]);
    let moved = |path: &str, is: &'static str| Moved { path: path.into(), is };
    let all = unread::read_rows(vec![composition::Unread {
        key: "acme/market:net".into(),
        module: "net".into(),
        root: t.0.join("net"),
        known: true,
        files: Some(Default::default()),
        changed: vec![moved("a.png", "new"), moved("rules/b.md", "changed"), moved("extends.json", "new")],
        withheld: 0,
        mark: "m".into(),
    }]);
    let texts: Vec<_> = all[0].texts.iter().map(|x| (x.name.as_str(), x.text.as_str(), x.shown, x.changed, x.hides)).collect();
    assert_eq!(
        texts,
        [
            ("extends.json", "{}", true, false, false),
            ("rules/b.md", "Send[U+200B] it \u{1f468}\u{200d}\u{1f4bb}.\n", true, true, true),
            ("a.png", "", false, false, false),
        ]
    );
}

#[test]
fn a_withdrawn_module_names_its_source_and_the_features_that_lose_its_rules() {
    let (t, _) = with_a_module();
    t.write("specs/bricks/mechanism/card.md", "# Card\n\n- uses: net:constraint/limit\n\n## Rules\n\n- `one`: One card.\n");
    t.write("specs/bricks/feature/refund.md", "# Refund\n\n- uses: mechanism/card\n\n## Why\n\n- `v`: For whoever paid.\n\n## Criteria\n\n- `c`: It is given back. Test: none automated.\n");
    let row = |module: &str, state: State| bound("acme/market", module, state, &[] as &[&str]);
    let c = module::read_rows(vec![row("net", State::Withdrawn), row("spare", State::Withdrawn), row("away", State::Absent)]);
    let p = Project::open_with(&t.0, &c).unwrap();
    let lines: Vec<_> = check::all(&p).into_iter().filter(|f| f.about == module::CONFIG).map(|f| (f.error, f.message)).collect();
    let gone = |m: &str| {
        format!(
            "`{m}` was withdrawn: `acme/market` does not publish it. Declare what replaces it, or take it out of `.scrumia/config.yaml`."
        )
    };
    assert_eq!(
        lines,
        [
            (true, gone("net") + " These features lose its rules: `feature/pay`, `feature/refund`."),
            (true, gone("spare")),
            (false, "`away` is not installed on this machine: what it adds does not show.".into()),
        ]
    );
}

#[test]
fn a_list_of_modules_that_could_not_be_read_blames_none() {
    let (t, _) = with_a_module();
    let c = Composition { problems: vec!["No answer.".into()], ..Composition::default() };
    assert_eq!(Project::open_with(&t.0, &c).unwrap().missing, []);
}

fn asks(t: &Tree, project: serde_json::Value, modules: &[(&str, serde_json::Value)]) -> Parts {
    for (name, asked) in modules {
        t.write(&format!("{name}/studio.json"), &asked.to_string());
    }
    let c = Composition { modules: modules.iter().map(|(n, _)| module(t, n)).collect(), ..Composition::default() };
    module::parts(&t.0, &c, &Ok(project.as_object().unwrap().clone()))
}

#[test]
fn a_module_brings_tickets_and_the_project_chooses_how_they_show() {
    let t = Tree::new(&[]);
    let hub = ("hub", json!({"tickets": {"from": "github", "shown": "board"}}));
    let shown = |p: &Parts| p.tickets.clone().map(|t| (t.from, t.shown, t.module));
    let brought = |how: &str| Some(("github".to_string(), how.to_string(), Some("hub".to_string())));
    assert_eq!(shown(&asks(&t, json!({}), std::slice::from_ref(&hub))), brought("board"));
    assert_eq!(shown(&asks(&t, json!({"tickets": {"shown": "sprints"}}), std::slice::from_ref(&hub))), brought("sprints"));
    // A choice without a tracker shows nothing: no module, no view.
    assert_eq!(shown(&asks(&t, json!({"tickets": {"shown": "sprints"}}), &[])), None);
    let odd = asks(&t, json!({}), &[("odd", json!({"tickets": {"from": "pigeons"}}))]);
    assert!(odd.tickets.is_none() && odd.problems.len() == 1 && odd.problems[0].contains("pigeons"), "{odd:?}");
    let two = asks(&t, json!({}), &[hub, ("other", json!({"tickets": {"from": "github"}}))]);
    assert!(two.problems.len() == 1 && two.problems[0].contains("`other` also brings tickets"), "{:?}", two.problems);
}

#[test]
fn maturity_shows_only_with_a_module_that_was_set_up() {
    let t = Tree::new(&[]);
    let offered = json!({"maturity": {"security": {"title": "Security", "asks": "Who may do it?"}}});
    let shown = |p: &Parts| p.maturity.as_ref().map(|m| (m.module.clone(), m.ready, m.aspects.len()));
    // A project that asks for it without the module sees nothing.
    let alone = asks(&t, json!({"maturity": {}}), &[]);
    assert!(alone.maturity.is_none() && alone.problems.is_empty(), "{:?}", alone.problems);
    let asked = asks(&t, json!({}), &[("care", offered)]);
    assert_eq!(shown(&asked), Some(("care".into(), false, 0)));
    let p = Project::open(&t.0).unwrap();
    assert!(studio::view(&p, &alone).maturity.is_none());
    assert!(studio::view(&p, &asked).maturity.unwrap().bricks.is_empty());
}

#[test]
fn pages_are_read_inside_their_own_folder_only() {
    let t = Tree::new(&[
        (
            "net/studio.json",
            r#"{"documentation": {"Guides": "guides", "Again": "guides/a.md", "Out": "../secret", "Gone": "nowhere", "Code": "guides/x.txt"}}"#,
        ),
        ("net/guides/a.md", "---\nk: v\n---\n\n```\n# not this\n```\n\n# The `first` one\n\nA payment is retried.\n"),
        ("net/guides/deep/b.md", "A bare title\n\n# Later\n\nText.\n"),
        ("net/guides/x.txt", "Text."),
        ("net/guides/.hidden/c.md", "# Hidden\n"),
        ("secret/s.md", "# Secret\n"),
        ("docs/own.md", "Not a title, since it ends.\n"),
    ]);
    #[cfg(unix)]
    for (to, at) in [("../../secret/s.md", "net/guides/link.md"), ("../../secret", "net/guides/folder"), ("..", "net/guides/loop")] {
        std::os::unix::fs::symlink(to, t.0.join(at)).unwrap();
    }
    let c = Composition { modules: vec![module(&t, "net")], ..Composition::default() };
    let elsewhere = std::env::temp_dir().display().to_string();
    let asked = json!({"documentation": {"Ours": "docs/own.md", "Taken away": null, "Absolute": elsewhere}});
    let parts = module::parts(&t.0, &c, &Ok(asked.as_object().unwrap().clone()));
    let pages: Vec<_> = parts.pages.iter().map(|p| (p.id.as_str(), p.title.as_str(), p.source.as_str())).collect();
    assert_eq!(
        pages,
        [("docs/own.md", "own", "Ours"), ("net:guides/a.md", "The first one", "Guides"), ("net:guides/deep/b.md", "Later", "Guides")]
    );
    for expected in [
        format!("This project names the documentation `Absolute`: `{elsewhere}` leaves").as_str(),
        "`Out`: `../secret` leaves",
        "`Gone`: `nowhere`",
        "`Code`: `guides/x.txt` is not a Markdown file",
        // The links that lead out, made above where links are had without a special right.
        if cfg!(unix) { "`Guides`: `guides/" } else { "" },
    ] {
        assert!(parts.problems.iter().any(|m| m.contains(expected)), "{expected}: {:?}", parts.problems);
    }
    assert_eq!(parts.problems.len(), if cfg!(unix) { 5 } else { 4 }, "{:?}", parts.problems);
    let hits = documentation::find(&parts.pages, "payment retried", 5);
    assert!(hits.len() == 1 && hits[0].at == "net:guides/a.md" && hits[0].source == "page", "{hits:?}");
}

#[test]
fn a_ticket_belongs_to_the_bricks_it_names_as_its_work() {
    let t = Tree::new(&[("specs/proposals/lock.md", "# Lock it\n\n- state: next\n- reason: Because.\n\n## Changes\n\n- add `constraint/queue.lock` in Rules: One at a time.\n- add `constraint/queue.locked` in Criteria (nominal): Given two writes, when at once, then one waits.\n")]);
    let p = Project::open(&t.0).unwrap();
    let written = proposal::ticket_body(&proposal::tickets(&p, &p.proposals["lock"]).unwrap()[0]);
    assert!(written.contains("- `feature/inbox`"), "{written}");
    // The features to check again are named in it, and are not what it works on.
    assert_eq!(board::named(&written), ["constraint/queue"]);
    assert_eq!(
        board::named(
            "See specs/bricks/feature/inbox.md, `feature/roadmap.ordered` and features/business/dev-flow/qa.md; net:mechanism/retry too."
        ),
        ["feature/inbox", "feature/roadmap", "feature/dev-flow", "net:mechanism/retry"]
    );
    assert_eq!(board::named("The feature/ folder, a feature or/and data / x, https://example.org/data/Report"), Vec::<String>::new());
}

#[test]
fn what_one_proposal_waits_for_is_the_same_asked_alone_or_beside_the_others() {
    let p = Project::open(&std::path::Path::new(env!("CARGO_MANIFEST_DIR")).join("../..")).unwrap();
    let (wrong, sorted) = (proposal::already_wrong(&p), decision::by_priority(&p));
    for x in p.proposals.values() {
        assert_eq!(proposal::blockers(&p, x), proposal::blockers_beside(&p, x, &wrong), "{}", x.id);
    }
    for id in p.bricks.keys() {
        let alone: Vec<_> = decision::of(&p, id).iter().map(|d| &d.id).collect();
        let beside: Vec<_> = decision::among(&p, id, &sorted).iter().map(|d| &d.id).collect();
        assert_eq!(alone, beside, "{id}");
    }
}

/// Written by hand: comments, odd spacing, a list at the edge.
const CONFIGURED: &str = r#"# Ours.
project:
  name: "Shop"   # said aloud

modules:
  "tibs245/scrumia:scrumia-specs":
    params:
      root: "specs/bricks" # never moved
  "tibs245/scrumia:scrumia-github-project":
    params:
      # The board of the team.
      project: "Shop"
      board: { field_id: F }
  "tibs245/scrumia:scrumia-discovery": {}   # kept

apps:
- path: "web"
  name: "web"
  modules: {}
- name: api
  path: api
  modules:
    "tibs245/scrumia:scrumia-tdd": {}
- name: tools

settings:
  studio: {}
"#;

fn differing(before: &str, after: &str) -> Vec<String> {
    let kept: Vec<&str> = before.lines().collect();
    after.lines().filter(|l| !kept.contains(l)).map(Into::into).collect()
}

#[test]
fn a_module_is_placed_by_the_line_that_names_it_and_nothing_else_moves() {
    let t = Tree::new(&[(module::CONFIG, CONFIGURED)]);
    let placed = |m: &str, folders: &[Option<&str>]| {
        let folders: Vec<_> = folders.iter().map(|f| f.map(String::from)).collect();
        setup::placed(&t.0, m, &folders).map(|e| e.written.into_iter().next().map(|(_, text)| text))
    };
    let after = placed("scrumia-rhf", &[Some("web"), Some("tools"), None]).unwrap().unwrap();
    let line = r#""tibs245/scrumia:scrumia-rhf": {}"#;
    assert_eq!(
        differing(CONFIGURED, &after),
        [format!("  {line}"), "  modules:".to_string(), format!("    {line}"), "  modules:".to_string(), format!("    {line}")]
            .into_iter()
            .filter(|l| l != "  modules:")
            .collect::<Vec<_>>()
    );
    assert_eq!(after.lines().count(), CONFIGURED.lines().count() + 4);
    // Where it already is, nothing is written; taken off, its settings go with it and the others stay.
    assert_eq!(placed("scrumia-tdd", &[Some("api")]).unwrap(), None);
    let after = placed("scrumia-tdd", &[]).unwrap().unwrap();
    assert!(after.contains("  path: api\n  modules: {}\n- name: tools"), "{after}");
    let after = placed("scrumia-github-project", &[]).unwrap().unwrap();
    assert!(!after.contains("board"), "{after}");
    assert!(after.contains("never moved\n  \"tibs245/scrumia:scrumia-discovery\": {}   # kept"), "{after}");
    assert!(placed("someone-elses", &[None]).unwrap_err().contains("is not a module of ScrumIA"));
    assert!(placed("scrumia-tdd", &[Some("gone")]).unwrap_err().contains("not a folder"));
    // A project that has no configuration yet gets one.
    let bare = Tree::new(&[]);
    let made = setup::placed(&bare.0, "scrumia-specs", &[None]).unwrap();
    assert_eq!(made.written[0].1, "modules:\n  \"tibs245/scrumia:scrumia-specs\": {}\n");
}

#[test]
fn a_setting_is_written_in_its_place_and_emptied_goes_back_to_its_usual_value() {
    let t = Tree::new(&[(module::CONFIG, CONFIGURED)]);
    let set = |m: &str, folder: Option<&str>, values: Value| {
        setup::set_up(&t.0, m, folder, values.as_object().unwrap()).map(|e| e.written.into_iter().next().map(|(_, text)| text))
    };
    let after = set("scrumia-github-project", None, json!({"project": "Shop: \"2\"", "autonomy.level": "assisted"})).unwrap().unwrap();
    assert_eq!(differing(CONFIGURED, &after), [r#"      project: "Shop: \"2\"""#, "      autonomy:", r#"        level: "assisted""#]);
    let after = set("scrumia-specs", None, json!({"root": null})).unwrap().unwrap();
    assert!(after.contains("scrumia-specs\":\n    params: {}\n"), "{after}");
    let after = set("scrumia-tdd", Some("api"), json!({"ac_mapping": "loose"})).unwrap().unwrap();
    assert!(after.contains("    \"tibs245/scrumia:scrumia-tdd\":\n      params:\n        ac_mapping: \"loose\"\n- name: tools"), "{after}");
    assert_eq!(set("scrumia-specs", None, json!({"root": "specs/bricks"})).unwrap(), None);
    assert!(set("scrumia-tdd", Some("api"), json!({"ac_mapping": "sometimes"})).unwrap_err().contains("does not take"));
    assert!(set("scrumia-tdd", Some("api"), json!({"levels": "x"})).unwrap_err().contains("no setting"));
    assert!(set("scrumia-tdd", Some("web"), json!({"ac_mapping": "loose"})).unwrap_err().contains("not declared there"));
}

#[test]
fn a_file_the_studio_does_not_understand_is_left_alone() {
    for config in [
        "modules: { \"tibs245/scrumia:scrumia-specs\": { params: { root: a } } }\n",
        "modules: &all\n  \"tibs245/scrumia:scrumia-tdd\": {}\napps:\n  - { name: web, modules: *all }\n",
        "modules:\n  a: {}\n  a: {}\n",
    ] {
        let t = Tree::new(&[(module::CONFIG, config)]);
        let refused = setup::placed(&t.0, "scrumia-rhf", &[None]).and_then(|e| e.save(&t.0));
        let now = fs::read_to_string(t.0.join(module::CONFIG)).unwrap();
        assert!(refused.is_ok() || now == config, "{config}");
        assert!(refused.is_err() || now.starts_with(config.lines().next().unwrap()), "{now}");
    }
    let windows = CONFIGURED.replace('\n', "\r\n");
    let t = Tree::new(&[(module::CONFIG, &windows)]);
    let after = &setup::placed(&t.0, "scrumia-rhf", &[None]).unwrap().written[0].1;
    assert_eq!(after.matches("\r\n").count(), after.matches('\n').count());
}

#[test]
fn folders_say_what_runs_where_and_whether_this_machine_has_it() {
    let t = Tree::new(&[(module::CONFIG, CONFIGURED), ("old/studio.json", "{}")]);
    let mine = |name: &str, version: &str| Module {
        name: name.into(),
        source: "tibs245/scrumia".into(),
        version: version.into(),
        root: t.0.join(name),
    };
    let c = Composition {
        modules: vec![mine("scrumia-specs", "999.0.0"), mine("scrumia-discovery", "0.0.1"), module(&t, "old")],
        missing: vec![Missing { module: "scrumia-tdd".into(), source: "tibs245/scrumia".into(), why: Gone::Withdrawn }],
        ..Composition::default()
    };
    let parts = module::parts(&t.0, &c, &Ok(Default::default()));
    let all: Vec<_> = parts
        .folders
        .iter()
        .map(|f| (f.name.as_deref(), f.modules.iter().map(|m| (m.module.as_str(), m.state.as_str(), m.written)).collect::<Vec<_>>()))
        .collect();
    assert_eq!(
        all,
        [
            (
                None,
                vec![
                    ("scrumia-specs", "ready", true),
                    ("scrumia-github-project", "absent", true),
                    ("scrumia-discovery", "update", true),
                    ("old", "ready", false)
                ]
            ),
            (Some("web"), vec![]),
            (Some("api"), vec![("scrumia-tdd", "withdrawn", true)]),
            (Some("tools"), vec![]),
        ]
    );
    assert_eq!(parts.folders[0].modules[1].values["project"], "Shop");
}

/// What each module published here says of itself is whole, and said in French too.
#[test]
fn every_module_of_scrumia_says_what_it_is_for_in_both_languages() {
    let plugins = Path::new(env!("CARGO_MANIFEST_DIR")).join("../../plugins");
    let icons = scrumia_spec::icon::family();
    assert!(offer::official().len() > 20);
    for o in offer::official() {
        let at = plugins.join(&o.module);
        let asked: Value = serde_json::from_str(&fs::read_to_string(at.join("studio.json")).unwrap()).unwrap();
        assert_eq!(offer::read(&o.module, asked.as_object().unwrap()).1, [""; 0]);
        assert!(!o.says.is_empty() && o.group != offer::Group::Other && icons.contains_key(&o.icon), "{}", o.module);
        let said = o.commands.iter().flat_map(|c| [&c.says, &c.with]).chain([&o.says]).chain(o.settings.iter().map(|s| &s.says));
        let said = said.chain(o.settings.iter().flat_map(|s| s.among.iter().map(|a| &a.says).filter(|says| says.contains(' '))));
        for text in said.filter(|t| !t.is_empty()) {
            // `<question>` is the same word in both.
            assert!(o.words["fr"].contains_key(text) || text.starts_with('<'), "{}: `{text}` has no French", o.module);
        }
        for c in &o.commands {
            let name = c.run.rsplit_once(':').unwrap().1;
            let there = at.join(format!("commands/{name}.md")).exists() || at.join(format!("skills/{name}/SKILL.md")).exists();
            assert!(there || at.join("hooks").exists(), "{} is not a command", c.run);
        }
        for s in o.settings.iter().filter(|s| s.kind == offer::Kind::Choice) {
            assert!(s.usual.iter().all(|u| s.among.iter().any(|a| a.value == *u)), "{}: {}", o.module, s.key);
        }
        assert!(offer::holds(o.readme.as_deref().unwrap()) && offer::holds(&o.pages["fr"]));
    }
}

#[test]
fn a_criterion_says_which_rule_it_proves() {
    let with = |criteria: &str| {
        project(&[
            ("specs/bricks/constraint/fair.md", "# Fair\n\n## Why\n\n- `protects`: The customer.\n\n## Rules\n\n- `price`: The price shown is the price paid.\n"),
            ("specs/bricks/feature/pay.md", &format!("# Pay\n\n- uses: constraint/fair\n\n## Why\n\n- `value`: To leave.\n\n## Rules\n\n- `once`: One payment.\n- `total`: The total shows.\n\n## Criteria\n\n{criteria}")),
        ])
    };
    let said =
        |p: &Project| check::bricks(p).into_iter().filter(|f| f.about == "feature/pay").map(|f| (f.error, f.message)).collect::<Vec<_>>();
    let line = "- `paid` (nominal) proves `once`, `constraint/fair.price`: Given a basket, when paid, then once. Test: none automated.\n";
    let p = with(line);
    assert_eq!(said(&p), vec![]);
    assert!(brick::render(&p.bricks["feature/pay"]).ends_with(line), "written as it was read");
    let w = weight::weigh(&p, "feature/pay");
    assert_eq!((w.proved, w.rules), (2, 3), "a rule of an included brick is proved from here too");
    assert!(said(&with(&line.replace("`once`", "`twice`"))).iter().any(|(e, m)| *e && m.contains("feature/pay.twice")));
    assert!(said(&with(&line.replace("`once`", "`value`"))).iter().any(|(e, _)| *e), "a reason is not proved");
    assert!(said(&with(&line.replace(" proves `once`, `constraint/fair.price`", "")))
        .iter()
        .any(|(e, m)| !*e && m.contains("which rule it proves")));
}

#[test]
fn a_feature_gathers_its_parts_and_each_has_one_place() {
    let part = |name: &str, head: &str| {
        (
            format!("specs/bricks/feature/{name}.md"),
            format!("# {name}\n\n- area: Shop\n{head}\n## Why\n\n- `value`: For whoever buys {name}.\n"),
        )
    };
    let seen = |all: Vec<(String, String)>| {
        let p = Project::from_files(&all.into_iter().collect());
        let said: Vec<String> = check::bricks(&p).into_iter().filter(|f| f.error).map(|f| f.message).collect();
        (p, said)
    };
    let (p, said) = seen(vec![
        part("shop", "- part: feature/pay\n- part: feature/find\n"),
        part("pay", "- part: feature/card\n"),
        part("find", ""),
        part("card", ""),
    ]);
    assert_eq!(said, ["feature/card has no Criteria", "feature/find has no Criteria"], "one that only gathers others is proved by them");
    assert_eq!(
        p.flat("feature/shop"),
        [("feature/shop".into(), 0), ("feature/pay".into(), 1), ("feature/card".into(), 2), ("feature/find".into(), 1)]
    );
    assert_eq!(p.part_of("feature/card"), Some("feature/pay"));
    assert!(p.dependents("feature/card").is_empty(), "gathering is not including");
    let text = brick::render(&p.bricks["feature/shop"]);
    assert!(text.contains("- part: feature/pay\n- part: feature/find\n"));

    let (_, said) = seen(vec![
        part("shop", "- part: feature/pay\n- part: feature/gone\n"),
        part("pay", "- part: feature/shop\n"),
        part("find", "- part: feature/pay\n"),
    ]);
    for wrong in ["feature/gone", "has one place", "a part of itself"] {
        assert!(said.iter().any(|m| m.contains(wrong)), "{wrong}: {said:?}");
    }
}

#[test]
fn rules_are_gathered_in_groups_that_have_a_name() {
    let text = "# Pay\n\n## Why\n\n- `value`: To leave.\n\n## Rules\n\n- `loose`: Alone.\n\n### card: Paying by card\n\n- `once`: One payment.\n\n## Screen\n\n### card\n\n- `shown`: The last digits show.\n\n## Criteria\n\n- `paid` proves `once`: Given a card, then once. Test: `x`.\n";
    let (b, problems) = brick::parse("feature/pay", text);
    assert_eq!(problems, Vec::<String>::new());
    assert_eq!(b.fact("shown").unwrap().group.as_deref(), Some("card"));
    assert_eq!((b.fact("loose").unwrap().group.as_deref(), b.fact("paid").unwrap().group.as_deref()), (None, None));
    assert_eq!(brick::render(&b), text);
    for (was, now, why) in [
        ("### card: Paying by card", "### card", "what the group is called"),
        ("## Criteria\n", "## Criteria\n\n### proofs: Proofs\n", "gathers nothing here"),
        ("### card\n", "### card: Otherwise\n", "already called"),
    ] {
        let (_, problems) = brick::parse("feature/pay", &text.replacen(was, now, 1));
        assert!(problems.iter().any(|p| p.contains(why)), "{why}: {problems:?}");
    }

    let french = |words: &str| {
        let p = project(&[
            ("specs/languages.md", "# The languages of the project\n\n- en English (main)\n- fr Français\n"),
            ("specs/bricks/feature/pay.md", text),
            ("specs/summaries/fr/feature/pay.md", &format!("# Payer\n\n{words}- `value, loose, once, shown, paid`: Tout.\n")),
        ]);
        let said: Vec<_> = check::all(&p).into_iter().filter(|f| f.about == "feature/pay").map(|f| f.message).collect();
        (p, said)
    };
    assert!(french("").1.iter().any(|m| m.contains("says nothing of `### card`")));
    let (p, said) = french("- `### card`: Payer par carte: Une seule fois, avec les derniers chiffres.\n\n");
    assert!(said.iter().any(|m| m.contains("the group `card`")), "never compared");
    let read = scrumia_spec::summary::reread(&p, "feature/pay", None).unwrap();
    assert!(read.written[0].1.contains("- `### card` ["));
}

#[test]
fn a_shared_brick_belongs_to_the_closest_feature_above_all_that_use_it() {
    let feature = |head: &str| {
        format!("# F\n\n{head}\n## Why\n\n- `value`: V.\n\n## Criteria\n\n- `c` (limit): Given a, when b, then c. Test: none automated, read by hand.\n")
    };
    let rule = "# R\n\n## Why\n\n- `protects`: P.\n\n## Rules\n\n- `r`: Always.\n";
    let files = |card: &str, other: &str, shared: &str| {
        Tree::new(&[
            ("specs/bricks/feature/shop.md", &feature("- area: Shop\n- part: feature/basket\n- part: feature/card\n")),
            ("specs/bricks/feature/basket.md", &feature("- area: Shop\n- uses: constraint/money\n- uses: constraint/alone\n")),
            ("specs/bricks/feature/card.md", &feature(card)),
            ("specs/bricks/feature/stock.md", &feature(other)),
            ("specs/bricks/constraint/money.md", shared),
            ("specs/bricks/constraint/alone.md", rule),
        ])
    };
    let home = |t: &Tree, id: &str| {
        let p = Project::open(&t.0).unwrap();
        let h = p.homes()[id].clone();
        let said = check::all(&p).iter().filter(|f| f.about == id && f.message.contains("several areas")).count();
        (h.by.len(), h.at, h.area, said)
    };
    let shop = || Some("Shop".to_string());
    let t = files("- area: Shop\n- uses: constraint/money\n", "- area: Stock\n", rule);
    assert_eq!(home(&t, "constraint/alone"), (1, Some("feature/basket".into()), shop(), 0));
    assert_eq!(home(&t, "constraint/money"), (2, Some("feature/shop".into()), shop(), 0));
    // Another feature needs it: it goes up by itself, and nobody moved a file.
    let t = files("- area: Shop\n", "- area: Shop\n- uses: constraint/money\n", rule);
    assert_eq!(home(&t, "constraint/money"), (2, None, shop(), 0));
    let t = files("- area: Shop\n", "- area: Stock\n- uses: constraint/money\n", rule);
    assert_eq!(home(&t, "constraint/money"), (2, None, None, 1));
    let t = files(
        "- area: Shop\n",
        "- area: Stock\n- uses: constraint/money\n",
        &rule.replace("# R\n", "# R\n\n- generic: Every price is written alike.\n"),
    );
    assert_eq!(home(&t, "constraint/money"), (2, None, None, 0));
}
