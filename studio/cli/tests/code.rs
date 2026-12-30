#![allow(clippy::unwrap_used, clippy::expect_used)] // 2026-12-30: a test that cannot go on fails here, helpers included.

//! `scrumia code` under each of its names. What the checks find is tested in tools/test_place.py and
//! tools/test_functional_programming.py.

use std::path::{Path, PathBuf};
use std::process::Command;

const PLACE: &[&str] = &["code", "place"];
const FORMER_PLACE: &[&str] = &["--called-as", "scrumia-place", "code", "place"];
const VOCABULARY: &[&str] = &["code", "vocabulary"];

fn told(name: &[&str], args: &[&str]) -> (i32, String, String) {
    let out = Command::new(env!("CARGO_BIN_EXE_scrumia")).args(name).args(args).output().unwrap();
    (out.status.code().unwrap(), String::from_utf8(out.stdout).unwrap(), String::from_utf8(out.stderr).unwrap())
}

/// A folder with these files, new at each run.
fn folder(name: &str, files: &[(&str, &str)]) -> PathBuf {
    let made = Path::new(env!("CARGO_TARGET_TMPDIR")).join(name);
    let _ = std::fs::remove_dir_all(&made);
    for (file, text) in files {
        let file = made.join(file);
        std::fs::create_dir_all(file.parent().unwrap()).unwrap();
        std::fs::write(file, text).unwrap();
    }
    made
}

#[test]
fn the_former_name_of_place_keeps_its_help_and_its_usage() {
    let (code, help, err) = told(FORMER_PLACE, &["--help"]);
    assert_eq!((code, err.as_str()), (0, ""));
    assert!(help.starts_with("usage: scrumia-place [-h]"), "{help}");
    let (code, out, err) = told(FORMER_PLACE, &["--no"]);
    assert_eq!((code, out.as_str()), (2, ""));
    assert!(err.starts_with("usage: scrumia-place [-h]") && err.ends_with("scrumia-place: error: unknown option `--no`\n"), "{err}");
}

#[test]
fn both_names_of_place_give_one_verdict() {
    let files = [("a/x.ts", ""), ("b/é.ts", "import '../a/x';"), ("ui/y.ts", ""), ("b/u.ts", "import '../ui/y';")];
    let made = folder("place", &files);
    assert!(Command::new("git").args(["init", "-q"]).current_dir(&made).status().unwrap().success());
    let asked = [made.to_str().unwrap(), "--generic=ui", "--json"];
    let new = told(PLACE, &asked);
    assert_eq!((new.0, new.2.as_str()), (1, ""));
    assert!(new.1.contains(r#""move_to": "b""#) && new.1.contains(r"b/\u00e9.ts") && !new.1.contains("ui/y.ts"), "{}", new.1);
    assert_eq!(told(FORMER_PLACE, &asked), new);
    assert_eq!(told(FORMER_PLACE, &["--generic", "ui", "--json", "--", asked[0]]), new);
}

#[test]
fn an_unknown_folder_is_not_a_verdict() {
    for (name, called) in [(PLACE, "scrumia code place"), (FORMER_PLACE, "scrumia-place"), (VOCABULARY, "scrumia code vocabulary")] {
        assert_eq!(told(name, &["nowhere"]), (2, String::new(), format!("{called}: nowhere is not a folder\n")));
    }
}

#[test]
fn a_configuration_that_cannot_be_followed_is_no_verdict() {
    for (name, config, why) in [("circle", r#"{"extends": "./tsconfig"}"#, "extends itself"), ("list", "[]", "could not be read")] {
        let made = folder(name, &[("tsconfig.json", config), ("a.ts", "")]);
        assert!(Command::new("git").args(["init", "-q"]).current_dir(&made).status().unwrap().success());
        let (code, _, err) = told(PLACE, &[made.to_str().unwrap()]);
        assert!(code == 2 && err.contains(&format!("tsconfig.json {why}")), "{code} {err}");
    }
}

#[test]
fn the_former_name_of_vocabulary_reads_the_module_it_comes_from() {
    let drift = "A rule.\n\nVerified in: Rust, Kotlin\n`Promise.resolve`\n";
    let made = folder("words", &[("rules/a.md", drift), ("README.md", "async"), ("skills/a/SKILL.md", "async")]);
    let module = made.to_str().unwrap();
    let former = ["--called-from", module, "--called-as", "scrumia-functional-programming-check-vocabulary", "code", "vocabulary"];
    let (code, out, _) = told(&former, &["whatever"]);
    assert_eq!(code, 1);
    assert!(out.starts_with("rules/a.md:4: vocabulary drift — pattern "), "{out}");
    assert!(out.contains("→ `Promise.resolve`\nscrumia-functional-programming-check-vocabulary: 1 violation(s)"), "{out}");
    let (code, json, _) = told(VOCABULARY, &[module, "--json"]);
    assert!(code == 1 && json.contains(r#""line": 4"#) && json.contains(r#""read": 1"#), "{json}");
}

#[test]
fn a_module_with_no_word_of_one_language_says_so_by_its_new_name_alone() {
    let made = folder("neutral", &[("rules/a.md", "A rule.\n")]);
    let module = made.to_str().unwrap();
    assert_eq!(told(VOCABULARY, &[module]), (0, "1 files read: no word of one language.\n".into(), String::new()));
    let former = ["--called-from", module, "--called-as", "scrumia-functional-programming-check-vocabulary", "code", "vocabulary"];
    assert_eq!(told(&former, &[]), (0, String::new(), String::new()));
}
