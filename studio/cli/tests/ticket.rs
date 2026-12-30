#![cfg(unix)] // `gh` is a shell script here.
#![allow(clippy::unwrap_used, clippy::expect_used)] // 2026-12-30: a test that cannot go on fails here, helpers included.

//! `scrumia ticket` under its two names. What each question answers is tested in
//! plugins/scrumia-github-project/scripts/test_board.sh, and its settings in tools/test_settings_cascade_board.py.

use std::os::unix::fs::PermissionsExt;
use std::path::{Path, PathBuf};
use std::process::Command;

const NEW: &[&str] = &["ticket"];
const FORMER: &[&str] = &["--called-from", "/none/scrumia-github-project", "--called-as", "scrumia-board", "ticket"];
const COMPOSED: &str = "project: { repo: acme/shop }\nmodules:\n  \"local:scrumia-github-project\": { params: { project_number: 7, board: { field_id: F, options: { Doing: d } } } }\n";
/// Finds the ticket on two boards, and keeps what it is asked to change.
const GH: &str = r#"#!/bin/sh
case "$1 $2" in
  "api graphql") echo '{"data":{"repository":{"issue":{"title":"T","projectItems":{"nodes":[{"id":"X","project":{"id":"PX","number":1,"title":"Other"}},{"id":"I","project":{"id":"P","number":7,"title":"Shop"}}]}}}}}' ;;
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
    assert_eq!(out, "{\n  \"ok\": true,\n  \"issue\": 4,\n  \"moved_to\": \"doing\",\n  \"item_id\": \"I\"\n}\n");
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
