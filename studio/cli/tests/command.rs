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

/// A project of its own for each test, with nothing around it but itself.
fn within(test: &str, configuration: &str, args: &[&str]) -> (i32, String, String) {
    let root = std::env::temp_dir().join(format!("scrumia-{test}-{}", std::process::id()));
    std::fs::create_dir_all(root.join(".scrumia")).unwrap();
    std::fs::write(root.join(".scrumia/config.yaml"), configuration).unwrap();
    let mut asked = Command::new(env!("CARGO_BIN_EXE_scrumia"));
    asked.args(args).current_dir(&root);
    for (name, _) in std::env::vars().filter(|(name, _)| name.starts_with("SCRUMIA_")) {
        asked.env_remove(name);
    }
    let out = asked.env("PATH", root.join("programs")).env("CLAUDE_CONFIG_DIR", root.join("claude")).output().unwrap();
    std::fs::remove_dir_all(&root).unwrap();
    (out.status.code().unwrap(), String::from_utf8(out.stdout).unwrap(), String::from_utf8(out.stderr).unwrap())
}

const SHOP: &str = "project: {name: Shop, repo: acme/shop}\nmodules: {\"local:gone\": {params: {root: here}}}\n";

/// mechanism/command-line.one-check-fails, mechanism/command-line.repair-is-named
#[test]
fn the_check_and_the_diagnosis_say_by_their_exit_code_what_they_found() {
    // A module that is declared and absent fails no check, and is what the diagnosis is for.
    let (code, out, _) = within("sound", SHOP, &["check"]);
    assert_eq!(code, 0, "{out}");
    let (code, out, _) = within("absent", SHOP, &["doctor"]);
    assert_eq!(code, 1, "{out}");
    assert!(out.contains("local:gone") && out.contains(".scrumia/modules/gone/"), "{out}");
    let (code, out, _) = within("broken", "modules: [\n", &["check"]);
    assert_eq!(code, 1, "{out}");
    for asked in ["check", "status", "doctor"] {
        let (code, out, why) = told(&[asked, "nope"]);
        assert_eq!((code, out.as_str()), (2, ""));
        assert!(why.contains(&format!("`scrumia {asked} --help`")), "{why}");
        assert!(told(&[asked, "--help"]).1.contains("--json"), "{asked}");
    }
}

/// mechanism/command-line.json-everywhere
#[test]
fn what_answers_answers_in_json_too() {
    let asked: [&[&str]; 8] = [
        &["check"],
        &["doctor"],
        &["status"],
        &["modules"],
        &["modules", "unread"],
        &["rules", "implement"],
        &["rules", "--list"],
        &["settings", "local:gone"],
    ];
    for asked in asked {
        let (_, out, why) = within("json", SHOP, &[asked, &["--json"]].concat());
        assert!(out.starts_with(['{', '[']) && out.trim_end().ends_with(['}', ']']), "{asked:?}: {out}{why}");
    }
    let (_, out, _) = within("report", SHOP, &["status", "--json"]);
    for wanted in ["\"key\": \"local:gone\"", "\"root\": \"here\"", "place it at .scrumia/modules/gone/"] {
        assert!(out.contains(wanted), "{wanted}: {out}");
    }
}

#[test]
fn a_composition_that_cannot_be_read_says_what_to_run_next() {
    for asked in [&["rules", "implement"][..], &["modules"], &["settings"], &["status"], &["ticket", "columns"], &["ticket", "model", "1"]]
    {
        let (code, _, why) = within("unreadable", "modules: [\n", asked);
        assert_eq!(code, 1);
        assert!(why.contains("`scrumia doctor`"), "{why}");
    }
    let (_, _, why) = within("former", "modules: [\n", &["--called-as", "scrumia-extends", "rules", "implement"]);
    assert_eq!(why, "scrumia-extends: .scrumia/config.yaml is empty or not valid YAML\n");
}

#[test]
fn the_yes_of_a_person_is_answered_in_json_and_what_is_refused_all_the_same_is_shown() {
    let root = std::env::temp_dir().join(format!("scrumia-accept-{}", std::process::id()));
    let write = |path: &str, text: &str| {
        let path = root.join(path);
        std::fs::create_dir_all(path.parent().unwrap()).unwrap();
        std::fs::write(path, text).unwrap();
    };
    write(".scrumia/config.yaml", "modules: {acme/tools:review: }\n");
    write("fetched/review/.claude-plugin/plugin.json", r#"{"name": "review", "repository": "acme/tools"}"#);
    write("fetched/review/registers.json", r#"{"review": {"skill": "review"}}"#);
    write("fetched/review/extends.json", r#"{"review": [{"name": "Rule", "read": "../outside.md"}]}"#);
    let run = |args: &[&str]| {
        let mut asked = Command::new(env!("CARGO_BIN_EXE_scrumia"));
        asked.args(args).current_dir(&root).env("SCRUMIA_MODULE_DIR", "fetched").env("CLAUDE_CONFIG_DIR", root.join("claude"));
        asked.output().unwrap()
    };
    let out = run(&["modules", "accept", "acme/tools:review", "--said", "I read it", "--json"]);
    for asked in [&["status"][..], &["status", "--json"], &["doctor"], &["check"]] {
        let all = run(asked);
        let all = String::from_utf8([all.stdout, all.stderr].concat()).unwrap();
        assert!(all.contains("`../outside.md`"), "{asked:?}: {all}");
    }
    let kept = root.join(".scrumia/read-modules.json").is_file();
    std::fs::remove_dir_all(&root).unwrap();
    let said = String::from_utf8(out.stdout).unwrap();
    assert!(kept && said.contains("\"accepted\": \"acme/tools:review\"") && said.contains("read-modules.json"), "{said}");
}

/// mechanism/command-line.json-everywhere
#[test]
fn the_specs_are_read_in_json_too() {
    let root = concat!(env!("CARGO_MANIFEST_DIR"), "/../..");
    let one = "mechanism/command-line";
    let asked: [&[&str]; 14] = [
        &["list"],
        &["find", "tracker"],
        &["show", one],
        &["weigh"],
        &["weigh", one],
        &["state"],
        &["dependents", one],
        &["places"],
        &["icons", "cart"],
        &["journeys"],
        &["sitemap"],
        &["proposals"],
        &["proposal", "check-the-composition-at-session-start"],
        &["check"],
    ];
    for asked in asked {
        let (_, out, why) = told(&[&["spec"], asked, &["--root", root, "--json"]].concat());
        assert!(out.starts_with(['{', '[']) && out.trim_end().ends_with(['}', ']']), "{asked:?}: {out}{why}");
    }
}
