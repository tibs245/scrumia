#![allow(clippy::unwrap_used, clippy::expect_used)] // 2026-12-29: a test that cannot go on fails here, helpers included.

//! `scrumia module` under its two names. What the check itself finds is tested in tools/test_module_check.py.

use std::process::Command;

const NEW: &[&str] = &["module"];
const FORMER: &[&str] = &["--called-as", "scrumia-module", "module"];

fn told(name: &[&str], args: &[&str]) -> (i32, String, String) {
    let out = Command::new(env!("CARGO_BIN_EXE_scrumia")).args(name).args(args).output().unwrap();
    (out.status.code().unwrap(), String::from_utf8(out.stdout).unwrap(), String::from_utf8(out.stderr).unwrap())
}

#[test]
fn the_former_name_keeps_its_help_and_its_refusals() {
    let (code, out, usage) = told(FORMER, &[]);
    assert_eq!((code, out.as_str()), (2, ""));
    assert!(usage.starts_with("scrumia-module check [<path>]     # judge one module; defaults to the working directory\n"), "{usage}");
    for asked in [&["--help"][..], &["-h"], &["check", "--help"], &["check", "a", "-h"]] {
        assert_eq!(told(FORMER, asked), (2, String::new(), usage.clone()), "{asked:?}");
    }
    for (asked, why) in [
        (&["refund"][..], "unknown command: refund"),
        (&["help"], "unknown command: help"),
        (&["check", "--no"], "unknown option: --no"),
        (&["check", "a", "b"], "one module at a time — checking many is the caller's loop"),
    ] {
        assert_eq!(told(FORMER, asked), (2, String::new(), format!("scrumia-module: {why}\n{usage}")), "{asked:?}");
    }
}

#[test]
fn the_new_name_answers_as_every_command_does() {
    let help = told(NEW, &["--help"]);
    assert_eq!(told(NEW, &[]), help);
    assert_eq!((help.0, help.2.as_str()), (0, ""));
    let (code, out, err) = told(NEW, &["refund"]);
    assert_eq!(
        (code, out.as_str(), err.as_str()),
        (2, "", "scrumia module: unknown command `refund`: `scrumia module --help` lists them\n")
    );
    let (code, usage, err) = told(NEW, &["check", "--help"]);
    assert_eq!((code, err.as_str()), (0, ""));
    assert!(usage.starts_with("scrumia module check [<path>] "), "{usage}");
    let (code, _, err) = told(NEW, &["check", "--no"]);
    assert_eq!((code, err), (2, format!("scrumia module check: unknown option: --no\n{usage}")));
}

#[test]
fn both_names_give_one_verdict() {
    let module = concat!(env!("CARGO_MANIFEST_DIR"), "/../../plugins/scrumia-core");
    let new = told(NEW, &["check", module, "--json"]);
    assert!(new.1.contains("\"module\": \"scrumia-core\""), "{new:?}");
    assert_eq!(told(FORMER, &["check", module, "--json"]), new);
    let (code, out, err) = told(NEW, &["check", env!("CARGO_MANIFEST_DIR")]);
    assert_eq!((code, out.as_str()), (4, ""));
    assert!(err.contains("not a module"), "{err}");
}
