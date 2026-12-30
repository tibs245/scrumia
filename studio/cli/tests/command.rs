#![allow(clippy::unwrap_used, clippy::expect_used)] // 2026-12-29: a test that cannot go on fails here, helpers included.

//! What anyone who starts `scrumia` relies on: its help, its exit codes, and which module called it.

use std::process::{Command, Output};

fn scrumia(args: &[&str]) -> Output {
    Command::new(env!("CARGO_BIN_EXE_scrumia")).args(args).output().unwrap()
}

fn told(args: &[&str]) -> (i32, String, String) {
    let out = scrumia(args);
    (out.status.code().unwrap(), String::from_utf8(out.stdout).unwrap(), String::from_utf8(out.stderr).unwrap())
}

/// The commands a help lists, each with the example written under it.
fn listed(help: &str) -> Vec<(&str, &str)> {
    let lines: Vec<&str> = help.lines().collect();
    let name = |line: &str| line.starts_with("  ") && !line.starts_with("   ") && line.trim().contains("  ");
    lines.windows(2).filter(|w| name(w[0])).map(|w| (w[0].split_whitespace().next().unwrap(), w[1].trim())).collect()
}

/// Every command and what is under it. `spec` answers with the help of its own engine.
const TREE: &[(&str, &[&str])] = &[
    ("rules", &[]),
    ("modules", &["unread", "accept"]),
    ("settings", &[]),
    ("check", &[]),
    ("status", &[]),
    ("doctor", &[]),
    ("spec", &[]),
    ("ticket", &["read", "find", "move", "ready", "overlap", "epic", "issues", "bugs", "columns", "doctor", "model"]),
    ("module", &["check"]),
    ("code", &["place", "vocabulary"]),
    ("detect", &["vitest", "zod", "web-audience"]),
    ("hook", &["memory-write", "state-files"]),
];

/// mechanism/command-line.found-from-the-help
#[test]
fn every_command_is_in_the_help_of_what_it_is_under_with_an_example() {
    let (code, whole, _) = told(&["--help"]);
    assert_eq!(code, 0);
    let all = listed(&whole);
    assert_eq!(all.iter().map(|(n, _)| *n).collect::<Vec<_>>(), TREE.iter().map(|(n, _)| *n).collect::<Vec<_>>());
    for ((name, example), (_, under)) in all.iter().zip(TREE) {
        assert!(example.starts_with(&format!("scrumia {name}")), "{name}: {example}");
        if under.is_empty() {
            continue;
        }
        let (code, help, _) = told(&[name, "--help"]);
        assert_eq!(code, 0, "{name}");
        let below = listed(&help);
        assert_eq!(below.iter().map(|(n, _)| n).collect::<Vec<_>>(), under.iter().collect::<Vec<_>>(), "{help}");
        for (sub, example) in below {
            assert!(example.starts_with(&format!("scrumia {name} {sub}")), "{name} {sub}: {example}");
        }
    }
}

#[test]
fn the_help_is_what_one_gets_without_a_word() {
    assert_eq!(told(&[]), told(&["--help"]));
}

#[test]
fn an_unknown_command_is_refused_with_what_to_run() {
    for (asked, next) in [(&["refund"][..], "scrumia --help"), (&["ticket", "refund"], "scrumia ticket --help")] {
        let (code, out, err) = told(asked);
        assert_eq!((code, out.as_str()), (2, ""));
        assert!(err.contains("`refund`") && err.contains(next), "{err}");
    }
}

/// mechanism/command-line.older-binary-refuses
#[test]
fn an_older_binary_refuses_and_says_how_to_update() {
    let (code, out, err) = told(&["--called-from", "/somewhere/scrumia-core", "--needs", "9999.0.0", "spec", "help"]);
    assert_eq!((code, out.as_str()), (1, ""));
    for wanted in ["scrumia-core", "9999.0.0", env!("CARGO_PKG_VERSION"), "releases/latest", "cargo install"] {
        assert!(err.contains(wanted), "{wanted}: {err}");
    }
    let (code, _, _) = told(&["--called-from", "/somewhere/scrumia-core", "--needs", env!("CARGO_PKG_VERSION"), "spec", "help"]);
    assert_eq!(code, 0);
}

/// mechanism/command-line.spec-under-both-names
#[test]
fn spec_answers_with_the_engine() {
    let root = concat!(env!("CARGO_MANIFEST_DIR"), "/../..");
    let (code, out, _) = told(&["spec", "list", "--root", root]);
    assert_eq!(code, 0);
    assert!(out.contains("mechanism/command-line"), "{out}");
    let (code, _, err) = told(&["spec", "refund", "--root", root]);
    assert_eq!(code, 2);
    assert!(err.starts_with("scrumia-spec: unknown command `refund`"), "{err}");
}

/// mechanism/read-a-module-first.no-home: Windows leaves `HOME` unset, and the project must not be asked
/// in its place where its modules come from.
#[test]
fn a_project_does_not_vouch_for_its_modules_when_there_is_no_home() {
    let root = std::env::temp_dir().join(format!("scrumia-no-home-{}", std::process::id()));
    let write = |path: &str, text: &str| {
        let path = root.join(path);
        std::fs::create_dir_all(path.parent().unwrap()).unwrap();
        std::fs::write(path, text).unwrap();
    };
    write(".scrumia/config.yaml", "modules: {acme/tools:review: }\n");
    write(".claude/plugins/known_marketplaces.json", r#"{"mine": {"source": {"repo": "tibs245/scrumia"}}}"#);
    write(".claude/plugins/cache/mine/review/.claude-plugin/plugin.json", r#"{"name": "review", "repository": "acme/tools"}"#);
    let out = Command::new(env!("CARGO_BIN_EXE_scrumia"))
        .args(["modules", "unread"])
        .current_dir(&root)
        .env("SCRUMIA_MODULE_DIR", ".claude/plugins/cache/mine")
        .env_remove("HOME")
        .env_remove("CLAUDE_CONFIG_DIR")
        .env_remove("CLAUDE_CODE_PLUGIN_CACHE_DIR")
        .output()
        .unwrap();
    std::fs::remove_dir_all(&root).unwrap();
    assert!(String::from_utf8(out.stdout).unwrap().contains("## acme/tools:review"));
}

/// `scrumia modules` answers by itself, and is still refused like any command that has others under it.
#[test]
fn a_word_that_is_no_command_is_refused_in_the_same_words() {
    let (code, _, why) = told(&["modules", "nope"]);
    assert_eq!((code, why.as_str()), (2, "scrumia modules: unknown command `nope`: `scrumia modules --help` lists them\n"));
    let (code, _, why) = told(&["rules", "implement", "nope"]);
    assert_eq!((code, why.as_str()), (2, "scrumia rules: unexpected word `nope`: `scrumia rules --help` shows how\n"));
}
