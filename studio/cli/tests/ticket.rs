#![cfg(unix)] // `gh` is a shell script here.
#![allow(clippy::unwrap_used, clippy::expect_used)] // 2026-12-30: a test that cannot go on fails here, helpers included.

//! `scrumia ticket` under its two names. What each question answers is tested in
//! plugins/scrumia-github-project/scripts/test_board.sh, and its settings in tools/test_settings_cascade_board.py.

use serde_json::{json, Value};
use std::os::unix::fs::PermissionsExt;
use std::path::{Path, PathBuf};
use std::process::Command;

const NEW: &[&str] = &["ticket"];
const FORMER: &[&str] = &["--called-from", "/none/scrumia-github-project", "--called-as", "scrumia-board", "ticket"];
const COMPOSED: &str = "project: { repo: acme/shop }\nmodules:\n  \"local:scrumia-github-project\": { params: { project_number: 7, board: { field_id: F, options: { Doing: d } } } }\n";
/// Finds the ticket on two boards, and keeps what it is asked to change.
const GH: &str = r#"#!/bin/sh
case "$1 $2" in
  "api graphql") echo '{"data":{"repository":{"issue":{"number":4,"title":"T","projectItems":{"nodes":[{"id":"X","project":{"id":"PX","number":1,"title":"Other"}},{"id":"I","project":{"id":"P","number":7,"title":"Shop"}}]}}}}}' ;;
  "project item-edit") echo "$*" >> "${0%/*}/moved" ;;
  *) echo "not expected: $*" >&2; exit 1 ;;
esac
"#;

/// A project of its own for each test, with a stand-in for GitHub.
fn project(test: &str, configuration: &str) -> PathBuf {
    let root = Path::new(env!("CARGO_TARGET_TMPDIR")).join(format!("ticket-{test}"));
    let _ = std::fs::remove_dir_all(&root);
    std::fs::create_dir_all(root.join(".scrumia")).unwrap();
    std::fs::write(root.join(".scrumia/config.yaml"), configuration).unwrap();
    std::fs::write(root.join("gh"), GH).unwrap();
    std::fs::set_permissions(root.join("gh"), std::fs::Permissions::from_mode(0o755)).unwrap();
    root
}

fn told(project: &Path, name: &[&str], args: &[&str]) -> (i32, String, String) {
    let mut asked = Command::new(env!("CARGO_BIN_EXE_scrumia"));
    asked.args(name).args(args).current_dir(project);
    for (name, _) in std::env::vars().filter(|(name, _)| name.starts_with("SCRUMIA_")) {
        asked.env_remove(name);
    }
    // Only the stand-in: a test never reaches the real board.
    let out = asked.env("PATH", format!("{}:/usr/bin:/bin", project.display())).env("HOME", project).output().unwrap();
    (out.status.code().unwrap(), String::from_utf8(out.stdout).unwrap(), String::from_utf8(out.stderr).unwrap())
}

/// mechanism/command-line.no-module-answers
#[test]
fn without_a_tracker_every_ticket_command_says_so() {
    let without = project("without", "project: { repo: acme/shop }\nmodules: { \"local:other\": {} }\n");
    let asked: [&[&str]; 10] = [
        &["read"],
        &["ready"],
        &["find", "1"],
        &["move", "1", "done"],
        &["overlap", "--milestone", "m"],
        &["epic", "1"],
        &["issues", "--search", "x"],
        &["bugs"],
        &["columns"],
        &["doctor"],
    ];
    for asked in asked {
        let (code, out, _) = told(&without, NEW, asked);
        assert_eq!(code, 1, "{asked:?}");
        assert!(out.starts_with("{\"ok\":false,\"error\":\"this project has no tracker: "), "{asked:?}: {out}");
    }
    assert!(!without.join("moved").exists());
    std::fs::remove_file(without.join("gh")).unwrap();
    let (_, out, _) = told(&without, NEW, &["doctor"]);
    assert!(out.contains("no tracker"), "a `gh` that is missing is not what to repair first: {out}");

    let unsourced = project("unsourced", "project: { repo: acme/shop }\nmodules: { scrumia-github-project: {} }\n");
    let (_, out, err) = told(&unsourced, NEW, &["read"]);
    assert!(out.contains("no tracker") && err.contains("'scrumia-github-project' is not a declaration"), "{out}{err}");
}

#[test]
fn the_composed_tracker_answers_whatever_its_source() {
    let here = project("composed", COMPOSED);
    let (code, out, err) = told(&here, NEW, &["move", "4", "doing"]);
    assert_eq!(
        (code, err.as_str()),
        (0, "scrumia ticket move: column 'doing' matched case-insensitively — config and board disagree on casing\n")
    );
    assert_eq!(out, "{\n  \"ok\": true,\n  \"id\": \"4\",\n  \"shown\": \"#4\",\n  \"issue\": 4,\n  \"moved_to\": \"Doing\",\n  \"item_id\": \"I\"\n}\n");
    let moved = std::fs::read_to_string(here.join("moved")).unwrap();
    assert_eq!(moved, "project item-edit --project-id P --id I --field-id F --single-select-option-id d\n");
}

/// mechanism/settings-cascade.diagnostic-still-runs
#[test]
fn doctor_says_what_is_wrong_with_a_composition_that_cannot_be_read() {
    let broken = project("broken", "project: { repo: acme/shop }\nmodules: [a]\n");
    for name in [NEW, FORMER] {
        let (code, out, _) = told(&broken, name, &["doctor"]);
        assert_eq!(code, 0, "{out}");
        assert!(out.contains("\"settings_resolved\": false") && out.contains("are unresolved"), "{out}");
        assert_eq!(told(&broken, name, &["read"]).0, 1);
    }
}

#[test]
fn the_former_name_keeps_its_help_and_its_refusals() {
    let here = project("former", COMPOSED);
    let (code, out, usage) = told(&here, FORMER, &[]);
    assert_eq!((code, out.as_str()), (2, ""));
    assert!(usage.starts_with("scrumia-board <command> [args]\n"), "{usage}");
    for asked in
        [&["--help"][..], &["refund"], &["find"], &["move", "4"], &["read", "x"], &["read", "--help"], &["bugs", "a", "b"], &["model", "4"]]
    {
        assert_eq!(told(&here, FORMER, asked), (2, String::new(), usage.clone()), "{asked:?}");
    }
    // They waited for ever before.
    for asked in [&["read", "--query"][..], &["read", "--limit"], &["ready", "--milestone"]] {
        assert_eq!(told(&here, FORMER, asked).0, 2, "{asked:?}");
    }
    let refused = |why: &str| (1, format!("{{\"ok\":false,\"error\":\"{why}\"}}\n"), String::new());
    assert_eq!(told(&here, FORMER, &["issues", "--search"]), refused("issues: --search needs a value"));
    assert_eq!(told(&here, FORMER, &["overlap", "--milestone"]), refused("overlap: --milestone needs a value"));
    // A word it does not need never stopped it.
    assert_eq!(told(&here, FORMER, &["find", "4", "please"]).0, 0);
}

#[test]
fn the_new_name_answers_as_every_command_does() {
    let here = project("new", COMPOSED);
    let (code, out, err) = told(&here, NEW, &["refund"]);
    assert_eq!(
        (code, out.as_str(), err.as_str()),
        (2, "", "scrumia ticket: unknown command `refund`: `scrumia ticket --help` lists them\n")
    );
    let (code, help, _) = told(&here, NEW, &["read", "--help"]);
    assert!(code == 0 && help.contains("--query <words>"), "{help}");
    for (asked, why) in [
        (&["read", "--query"][..], "--query needs a value"),
        (&["find"], "name the ticket"),
        (&["move", "4"], "name the step"),
        (&["find", "4", "please"], "unexpected word `please`"),
    ] {
        let name = format!("scrumia ticket {}", asked[0]);
        assert_eq!(told(&here, NEW, asked), (2, String::new(), format!("{name}: {why}: `{name} --help` shows how\n")), "{asked:?}");
    }
}

/// mechanism/read-the-github-board.right-board-of-two
#[test]
fn both_names_give_one_answer_from_the_configured_board() {
    let here = project("both", COMPOSED);
    let new = told(&here, NEW, &["find", "4"]);
    assert!(new.1.contains("\"item_id\": \"I\""), "{new:?}");
    assert_eq!(told(&here, NEW, &["find", "4", "--json"]), new);
    let former = told(&here, FORMER, &["find", "4"]);
    assert_eq!((former.0, former.1), (new.0, new.1));

    // Declared twice, it is the same one for both.
    let first = "modules:\n  \"zed/z:scrumia-github-project\": { params: { project_number: 1 } }\n";
    let two = project("two", &COMPOSED.replace("modules:\n", first).replace("local:", "acme/a:"));
    let new = told(&two, NEW, &["find", "4"]);
    assert!(new.1.contains("\"item_id\": \"I\""), "{new:?}");
    assert_eq!(told(&two, FORMER, &["find", "4"]).1, new.1);
}

/// mechanism/command-line.no-tracker-is-no-fault. Here and not beside the diagnosis: `gh` is started from the `PATH` of the process.
#[test]
fn the_diagnosis_counts_a_tracker_that_does_not_answer_and_only_says_a_right_that_is_not_listed() {
    let shop = project("diagnosis", COMPOSED);
    std::fs::create_dir_all(shop.join(".scrumia/modules/scrumia-github-project/.claude-plugin")).unwrap();
    let manifest = r#"{"name": "scrumia-github-project"}"#;
    std::fs::write(shop.join(".scrumia/modules/scrumia-github-project/.claude-plugin/plugin.json"), manifest).unwrap();
    std::fs::write(shop.join("gh"), "#!/bin/sh\nexit 0\n").unwrap();
    let (_, out, _) = told(&shop, &["doctor"], &[]);
    assert!(!out.contains("the tracker") && out.contains("- gh lacks the 'project' scope"), "{out}");
    std::fs::write(shop.join("gh"), "#!/bin/sh\nexit 1\n").unwrap();
    let (code, out, _) = told(&shop, &["doctor"], &[]);
    assert_eq!(code, 1);
    assert!(out.contains("\nthe tracker\n") && out.contains("Repair: run: gh auth login"), "{out}");
}

/// A project on the shipped tracker, where GitHub gives these answers: some words of the call, and what is answered.
fn answering(test: &str, board: &str, answers: &[(&str, &str)]) -> PathBuf {
    let modules = format!(
        "  \"tibs245/scrumia:scrumia-github-project\": {{ params: {{ project_number: 7, board: {{ field_id: F, {board} }} }} }}
  \"tibs245/scrumia:scrumia-teams\": {{ params: {{ execution: {{ unlabeled: haiku, matrix: {{ S: {{ critical: opus }} }} }} }} }}\n"
    );
    let root = project(test, &format!("project: {{ repo: acme/shop }}\nmodules:\n{modules}"));
    let mut script = String::from("#!/bin/sh\necho \"$*\" >> \"${0%/*}/asked\"\ncase \"$*\" in\n");
    for (at, (words, answer)) in answers.iter().enumerate() {
        std::fs::write(root.join(format!("answer-{at}")), answer).unwrap();
        // GitHub's own command fails as soon as one thing was refused, and prints what it has all the same.
        let ends = if answer.contains("\"errors\"") { "echo 'gh: refused' >&2; exit 1" } else { "exit 0" };
        script += &format!("  *\"{words}\"*) cat \"${{0%/*}}/answer-{at}\"; {ends} ;;\n");
    }
    script += "  *) echo \"gh: not expected: $*\" >&2; exit 1 ;;\nesac\n";
    std::fs::write(root.join("gh"), script).unwrap();
    root
}

const ISSUE: &str = r#""number":4,"title":"Refund","state":"OPEN","body":"Why","milestone":{"title":"v2"},"labels":{"nodes":[{"name":"scope/S"},{"name":"risk/critical"}]}"#;

fn issue(cards: &str) -> String {
    format!(r#"{{"data":{{"repository":{{"issue":{{{ISSUE},"projectItems":{{"nodes":[{cards}]}}}}}}}}}}"#)
}

fn json(text: &str) -> Value {
    serde_json::from_str(text).unwrap_or_else(|why| panic!("{why}: {text}"))
}

/// The answer, which has to be one.
fn read(project: &Path, args: &[&str]) -> Value {
    let (code, out, err) = told(project, NEW, args);
    assert_eq!(code, 0, "{args:?}: {out}{err}");
    json(&out)
}

/// The first criterion of the ticket: mechanism/tracker-contract.answer-to-find
#[test]
fn find_tells_a_card_without_a_status_from_a_ticket_without_a_card() {
    let card = |status: &str| format!(r#"{{"id":"I","project":{{"id":"P","number":7,"title":"Shop"}},"fieldValueByName":{status}}}"#);
    let elsewhere = r#"{"id":"X","project":{"id":"PX","number":1,"title":"Other"},"fieldValueByName":{"name":"Done"}}"#;
    for (test, cards, found, status) in [
        ("placed", format!("{elsewhere},{}", card(r#"{"name":"Doing"}"#)), json!(true), json!("Doing")),
        ("unplaced", card("null"), json!(true), Value::Null),
        ("no-card", elsewhere.into(), json!(false), Value::Null),
    ] {
        let here = answering(test, "options: { Doing: d }", &[("projectItems", &issue(&cards))]);
        let said = read(&here, &["find", "4"]);
        assert_eq!((&said["found"], &said["status"]), (&found, &status), "{said}");
        let rest = json!([
            said["ok"],
            said["id"],
            said["shown"],
            said["issue"],
            said["title"],
            said["state"],
            said["labels"],
            said["milestone"],
            said["body"]
        ]);
        assert_eq!(rest, json!([true, "4", "#4", 4, "Refund", "OPEN", ["scope/S", "risk/critical"], "v2", "Why"]));
    }
}

#[test]
fn a_ticket_whose_board_cannot_be_read_is_still_given() {
    let refused = r#"{"errors":[{"type":"INSUFFICIENT_SCOPES","message":"no"}]}"#;
    let alone = format!(r#"{{"data":{{"repository":{{"issue":{{{ISSUE}}}}}}}}}"#);
    let here = answering("unread-board", "options: { Doing: d }", &[("projectItems", refused), ("api graphql", &alone)]);
    let (code, out, err) = told(&here, NEW, &["find", "4"]);
    let said = json(&out);
    assert_eq!((code, &said["found"], &said["status"], &said["labels"][0]), (0, &Value::Null, &Value::Null, &json!("scope/S")), "{out}");
    assert!(err.contains("the board could not be read"), "{err}");
    assert_eq!(read(&here, &["model", "4"])["model"], "opus", "the right to read the board is not needed to choose a model");
    let (code, out, _) = told(&here, NEW, &["move", "4", "Doing"]);
    assert!(code == 1 && out.contains("issue #4 is not moved, since the board could not be read"), "{out}");

    // The card is given and its status refused: that is not a card nobody placed.
    let hidden = issue(r#"{"id":"I","project":{"id":"P","number":7,"title":"Shop"},"fieldValueByName":null}"#);
    let hidden = hidden.replacen('{', r#"{"errors":[{"type":"FORBIDDEN"}],"#, 1);
    let said = read(&answering("hidden-status", "", &[("api graphql", &hidden)]), &["find", "#4"]);
    assert_eq!((&said["found"], &said["id"]), (&Value::Null, &json!("4")), "{said}");

    // Without a board in the settings, one of the ticket's would be taken for it.
    let any = issue(r#"{"id":"X","project":{"id":"PX","number":1,"title":"Other"},"fieldValueByName":{"name":"Done"}}"#);
    let boardless = answering("boardless", "", &[("projectItems", &any)]);
    let said = std::fs::read_to_string(boardless.join(".scrumia/config.yaml")).unwrap().replace("project_number: 7, ", "");
    std::fs::write(boardless.join(".scrumia/config.yaml"), said).unwrap();
    let said = read(&boardless, &["find", "4"]);
    assert_eq!((&said["found"], &said["status"]), (&Value::Null, &Value::Null), "{said}");
}

/// feature/execution-policy.unread-ticket-no-model
#[test]
fn the_model_is_chosen_from_what_the_tracker_answers() {
    let here = answering("model", "options: { Doing: d }", &[("number=4", &issue(""))]);
    let said = read(&here, &["model", "4"]);
    let told_of = json!([said["id"], said["shown"], said["issue"], said["title"], said["scope"], said["risk"], said["model"]]);
    assert_eq!(told_of, json!(["4", "#4", 4, "Refund", "S", "critical", "opus"]));
    let asked = std::fs::read_to_string(here.join("asked")).unwrap();
    assert!(!asked.contains("issue view") && asked.lines().count() == 1, "{asked}");

    let refused = |project: &Path, name: &[&str], ticket: &str| {
        let (code, out, _) = told(project, name, &["model", ticket][usize::from(name.contains(&"model"))..]);
        assert_eq!(code, 1, "{out}");
        assert!(json(&out).get("model").is_none(), "{out}");
        out
    };
    // A name that is no number reaches the tracker, which alone knows what its tickets are called.
    let former = &["--called-from", "/none/scrumia-teams", "--called-as", "scrumia-pick-model", "ticket", "model"];
    for name in [NEW, former] {
        assert!(refused(&here, name, "SHOP-12").contains("`SHOP-12` is no ticket of GitHub"));
    }
    let gone = r#"{"data":{"repository":{"issue":null}},"errors":[{"type":"NOT_FOUND"}]}"#;
    assert!(refused(&answering("gone", "", &[("api graphql", gone)]), NEW, "9").contains("gh: refused"));
    let (code, _, err) = told(&here, NEW, &["model", "", "--scope", "S"]);
    assert!(code == 2 && err.contains("name a ticket"), "{err}");

    let teams = "project: { name: shop }\nmodules:\n  \"tibs245/scrumia:scrumia-teams\": { params: { execution: { matrix: { S: { critical: opus } } } } }\n";
    let without = project("model-without-tracker", teams);
    let out = refused(&without, NEW, "SHOP-12");
    assert!(out.contains("this project has no tracker") && !out.to_lowercase().contains("github"), "{out}");
    assert_eq!(read(&without, &["model", "--scope", "S", "--risk", "critical"])["model"], "opus");
}

const BOARD: &str = r#"{"totalCount":4,"items":[
  {"content":{"number":4,"type":"Issue","url":"u/4"},"title":"A","status":"INBOX","labels":["bug"],"milestone":{"title":"v2","dueOn":""}},
  {"content":{"number":5,"type":"PullRequest","url":"u/5"},"title":"B","status":"Shipped it","labels":[]},
  {"content":{"number":6,"type":"Issue","url":"u/6"},"title":"C","status":"On hold","labels":[]},
  {"content":{"type":"DraftIssue"},"title":"D","labels":[]}]}"#;
const STATES: &str = r#"{"data":{"repository":{"a":{"number":4,"state":"OPEN","stateReason":"REOPENED"},"b":{"number":5,"state":"MERGED"},"c":{"number":6,"state":"OPEN"}}}}"#;

/// mechanism/tracker-contract.answer-to-read, options
#[test]
fn the_board_is_read_by_step_and_by_sprint() {
    let columns = "flow: { backlog: Inbox, done: Shipped it }, options: { INBOX: i, Ready for dev: r, Shipped it: s }";
    let here = answering("steps", columns, &[("project item-list", BOARD), ("api graphql", STATES)]);
    let said = read(&here, &["read", "--milestone", "v2"]);
    let columns: Vec<Value> = said["columns"].as_array().unwrap().iter().map(|c| json!([c["status"], c["step"]])).collect();
    assert_eq!(
        columns,
        [json!(["(no status)", null]), json!(["INBOX", "backlog"]), json!(["On hold", null]), json!(["Shipped it", "done"])]
    );
    for (asked, query) in [
        (&["read", "--milestone", "v2"][..], json!(r#"-status:"Shipped it" milestone:"v2""#)),
        (&["read", "--all", "--milestone", "v2"], json!(r#"milestone:"v2""#)),
        (&["read", "--query", "label:bug", "--milestone", "v2"], json!(r#"label:bug milestone:"v2""#)),
        (&["ready", "--milestone", "v2"], json!(r#"status:"Ready for dev" milestone:"v2""#)),
        (&["read", "--all"], Value::Null),
    ] {
        assert_eq!(read(&here, asked)["query"], query, "{asked:?}");
    }
    let ticket = |column: usize| said["columns"][column]["items"][0].clone();
    let four = json!({"id": "4", "shown": "#4", "number": 4, "title": "A", "type": "Issue", "labels": ["bug"], "state": "OPEN",
                      "state_reason": null, "url": "u/4", "milestone": "v2", "due": null});
    assert_eq!(ticket(1), four);
    assert_eq!(json!([ticket(3)["state"], ticket(3)["state_reason"]]), json!(["CLOSED", "COMPLETED"]), "merged");
    assert_eq!(json!([ticket(0)["id"], ticket(0)["shown"]]), json!([null, null]), "a draft has no name");

    let partial = r#"{"data":{"repository":{"a":{"number":4,"state":"OPEN"},"b":null,"c":null}},"errors":[]}"#;
    let partial = answering("some-states", "options: { INBOX: i }", &[("project item-list", BOARD), ("api graphql", partial)]);
    let (code, _, err) = told(&partial, NEW, &["read", "--all"]);
    assert!(code == 0 && err.contains("the state of 2 ticket(s) could not be read"), "{err}");

    let blind = answering("stateless", "options: { INBOX: i }", &[("project item-list", BOARD)]);
    let (code, out, _) = told(&blind, NEW, &["read", "--all"]);
    assert!(code == 1 && out.contains("the state of the issues could not be read"), "{out}");
}

/// mechanism/github-ticket-lifecycle.flow-steps
#[test]
fn a_ticket_is_moved_to_the_backlog_by_its_step() {
    let card = issue(r#"{"id":"I","project":{"id":"P","number":7,"title":"Shop"},"fieldValueByName":null}"#);
    for (test, board, column) in [
        ("backlog", "options: { Backlog: b }", "Backlog"),
        ("backlog-named", "flow: { backlog: Inbox }, options: { INBOX: b, Backlog: other }", "INBOX"),
    ] {
        let here = answering(test, board, &[("api graphql", &card), ("--single-select-option-id b", "")]);
        let said = read(&here, &["move", "4", "backlog"]);
        assert_eq!(json!([said["id"], said["issue"], said["moved_to"]]), json!(["4", 4, column]));
    }
}

/// mechanism/tracker-contract.older-shipped-one-answers
#[test]
fn the_shipped_tracker_answers_when_its_folder_is_absent_or_declares_nothing() {
    let here = answering("older", "options: { INBOX: i }", &[("project item-list", BOARD), ("api graphql", STATES)]);
    let absent = read(&here, &["read", "--all"]);
    let module = here.join(".scrumia/modules/scrumia-github-project");
    std::fs::create_dir_all(module.join(".claude-plugin")).unwrap();
    std::fs::write(module.join(".claude-plugin/plugin.json"), r#"{"name": "scrumia-github-project", "version": "0.5.0"}"#).unwrap();
    assert_eq!(read(&here, &["read", "--all"]), absent);
    let known = |c: &Value| json!([c["status"], c["count"], c["items"][0]["number"], c["items"][0]["title"]]);
    let columns: Vec<Value> = absent["columns"].as_array().unwrap().iter().map(known).collect();
    assert_eq!(
        columns,
        [
            json!(["(no status)", 1, null, "D"]),
            json!(["INBOX", 1, 4, "A"]),
            json!(["On hold", 1, 6, "C"]),
            json!(["Shipped it", 1, 5, "B"])
        ]
    );
    assert_eq!(json!([absent["ok"], absent["count"], absent["total_matching"], absent["order"]]), json!([true, 4, 4, ["INBOX"]]));
}

/// mechanism/tracker-contract: answer-to-epic, answer-to-issues, answer-to-bugs, answer-to-overlap
#[test]
fn every_answer_names_a_ticket_by_its_id_and_keeps_its_number() {
    let listed = r#"[{"number":4,"title":"feature/pay","state":"OPEN","url":"u","labels":[],"body":""},{"number":5,"title":"B","state":"OPEN","url":"u","labels":[],"body":""}]"#;
    let bugs = r#"[{"number":4,"title":"feature/pay","html_url":"u","labels":[{"name":"bug"}]},{"number":5,"title":"B","html_url":"u","labels":[{"name":"bug"}]}]"#;
    let under = r#"{"data":{"repository":{"issue":{"subIssues":{"nodes":[{"number":5,"title":"B","state":"CLOSED","stateReason":"COMPLETED","url":"u","milestone":null,"labels":{"nodes":[]}}]}}}}}"#;
    let epic = r#"{"number":4,"title":"E","state":"OPEN","milestone":null,"labels":[],"subIssuesSummary":{"total":1,"completed":1,"percentCompleted":100},"parent":null}"#;
    let here = answering(
        "ids",
        "options: { INBOX: i }",
        &[("issue list", listed), ("api repos", bugs), ("issue view", epic), ("api graphql", under)],
    );
    let named = |ticket: &Value| json!([ticket["id"], ticket["shown"], ticket["number"]]);

    assert_eq!(named(&read(&here, &["issues", "--search", "pay"])["issues"][0]), json!(["4", "#4", 4]));
    let said = read(&here, &["bugs"]);
    assert_eq!(named(&said["bugs"][1]), json!(["5", "#5", 5]));
    assert_eq!(json!([said["by_feature"][0]["tickets"], said["unnamed"]]), json!([["4"], ["5"]]));
    let said = read(&here, &["overlap", "--milestone", "v2"]);
    assert_eq!(json!([said["tickets"], said["findings"][0]["tickets"], said["truncated"]]), json!([["4", "5"], ["4"], false]));
    assert_eq!(named(&said["details"][0]), json!(["4", "#4", 4]));
    let said = read(&here, &["epic", "4"]);
    assert_eq!(named(&said["epic"]), json!(["4", "#4", 4]));
    let five = json!({"id": "5", "shown": "#5", "number": 5, "title": "B", "type": "Issue", "labels": [], "state": "CLOSED",
                      "state_reason": "COMPLETED", "url": "u", "milestone": null, "due": null});
    assert_eq!(said["sub_issues"], json!([five]));

    let alone = answering("epic-unread", "options: { INBOX: i }", &[("issue view", epic)]);
    let (code, out, _) = told(&alone, NEW, &["epic", "4"]);
    assert!(code == 1 && out.contains("the tickets under issue #4 could not be read"), "{out}");
}
