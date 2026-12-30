#![allow(clippy::unwrap_used, clippy::expect_used)] // 2026-12-30: a test that cannot go on fails here, helpers included.

//! `scrumia detect` under each of its names. How a check by Zod is sorted is tested in the library.

use std::path::{Path, PathBuf};
use std::process::Command;

const VITEST: &[&str] = &["detect", "vitest"];
const FORMER_VITEST: &[&str] = &["--called-as", "detect-vitest.sh", "detect", "vitest"];
const ZOD: &[&str] = &["detect", "zod"];
const FORMER_ZOD: &[&str] = &["--called-as", "detect-boundaries.sh", "detect", "zod"];
const WEB_AUDIENCE: &[&str] = &["detect", "web-audience"];
const FORMER_WEB_AUDIENCE: &[&str] = &["--called-as", "detect-direct-tracker-calls.sh", "detect", "web-audience"];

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

fn told(within: &Path, name: &[&str], args: &[&str]) -> (i32, String, String) {
    let out = Command::new(env!("CARGO_BIN_EXE_scrumia"))
        .args(name)
        .args(args)
        .current_dir(within)
        .env_remove("SCRUMIA_CONFIG")
        .output()
        .unwrap();
    (out.status.code().unwrap(), String::from_utf8(out.stdout).unwrap(), String::from_utf8(out.stderr).unwrap())
}

#[test]
fn vitest_is_found_in_the_project_that_composes_scrumia() {
    let named = ("package.json", r#"{"devDependencies": {"vitest" : "3"}}"#);
    let test = ("src/a.test.tsx", "");
    let config = (".scrumia/config.yaml", "");
    for (name, files, used) in [
        ("vitest-used", &[named, test, config][..], true),
        ("vitest-no-config", &[named, test], true),
        ("vitest-no-test", &[named, config, ("node_modules/b/b.test.ts", "")], false),
        ("vitest-not-named", &[test, config, ("package.json", "{}")], false),
        ("vitest-no-package", &[test, config], false),
    ] {
        let made = folder(name, files);
        let code = if used { 0 } else { 1 };
        assert_eq!(told(&made, FORMER_VITEST, &[]), (code, String::new(), String::new()), "{name}");
        assert_eq!(told(&made, VITEST, &["--json"]), (code, format!("{{\"vitest\": {used}}}\n"), String::new()), "{name}");
        let above = made.parent().unwrap();
        assert_eq!(told(above, VITEST, &[name]).0, code, "{name}");
    }
}

#[cfg(unix)]
#[test]
fn a_folder_that_cannot_be_read_hides_no_test() {
    use std::os::unix::fs::PermissionsExt;
    let made = folder("vitest-closed", &[("package.json", r#"{"devDependencies": {"vitest": "3"}}"#), ("a/x", ""), ("t/a.test.ts", "")]);
    let closed = |mode| std::fs::set_permissions(made.join("a"), PermissionsExt::from_mode(mode)).unwrap();
    closed(0o000);
    // The one who may read everything finds it open.
    let shut = std::fs::read_dir(made.join("a")).is_err();
    let with_a_test = told(&made, FORMER_VITEST, &[]).0;
    std::fs::remove_file(made.join("t/a.test.ts")).unwrap();
    let without = told(&made, FORMER_VITEST, &[]).0;
    closed(0o755);
    assert_eq!((with_a_test, without), (0, if shut { 2 } else { 1 }));
}

#[test]
fn a_check_that_looks_internal_is_told_under_both_names() {
    let made = folder(
        "zod",
        &[("src/a.ts", "S.parse(a)"), ("src/dist/b.ts", "S.parse(b)"), ("src/c.md", "S.parse(c)"), ("d.ts", "S.parse(await fetch(u))")],
    );
    for name in [ZOD, FORMER_ZOD] {
        let (code, out, err) = told(&made, name, &["src"]);
        assert_eq!((code, out.as_str()), (3, "src/a.ts:1\tinternal-suspect\tS.parse(a)\n"));
        assert!(err.contains("Verdicts are heuristic"), "{err}");
        let line = "{\"file\":\"d.ts\",\"line\":1,\"verdict\":\"boundary\",\"heuristic\":true,\"code\":\"S.parse(await fetch(u))\"}\n";
        assert_eq!(told(&made, name, &["--json", "d.ts"]), (0, line.into(), String::new()));
        assert_eq!(told(&made, name, &["src", "nowhere"]).0, 1);
        for wrong in [&[][..], &["--no", "src"], &["--window", "a", "src"]] {
            assert_eq!(told(&made, name, wrong).0, 2, "{wrong:?}");
        }
    }
}

#[test]
fn a_call_outside_the_module_that_owns_the_tracker_is_told() {
    let call = "_paq.push([])";
    let made = folder(
        "audience",
        &[("src/audience/send.ts", call), ("src/page.astro", call), ("src/dist/a.js", call), ("src/a.md", call), ("src/b.ts", "")],
    );
    for name in [WEB_AUDIENCE, FORMER_WEB_AUDIENCE] {
        assert_eq!(told(&made, name, &["--module", "src/audience", "src"]), (3, "src/page.astro\n".into(), String::new()));
        assert_eq!(told(&made, name, &["--module", "src", "src"]), (0, String::new(), String::new()));
        assert_eq!(told(&made, name, &["--queue", "/collect", "--module", "src/audience", "src"]).0, 0);
        assert_eq!(told(&made, name, &["--module", "nowhere", "src"]).0, 1);
        for wrong in [&["src"][..], &["--module", "src"], &["--no"]] {
            assert_eq!(told(&made, name, wrong).0, 2, "{wrong:?}");
        }
    }
    let (_, out, _) = told(&made, WEB_AUDIENCE, &["--json", "--module", "src/audience", "src"]);
    assert_eq!(out.split_whitespace().collect::<String>(), r#"{"outside":["src/page.astro"]}"#);
}

#[test]
fn the_former_names_keep_their_usage() {
    let made = folder("usage", &[]);
    std::fs::create_dir_all(&made).unwrap();
    for (name, usage) in [(FORMER_ZOD, "usage: detect-boundaries.sh "), (FORMER_WEB_AUDIENCE, "usage: detect-direct-tracker-calls.sh ")] {
        let (code, out, err) = told(&made, name, &["--help"]);
        assert!((code, out.as_str()) == (2, "") && err.starts_with(usage), "{err}");
    }
}
