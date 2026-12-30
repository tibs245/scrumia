#![allow(clippy::unwrap_used, clippy::expect_used)] // 2026-12-30: a test that cannot go on fails here, helpers included.

//! `scrumia hook`, as Claude Code runs it: a call described on its input. More is asked of both in
//! `test_place_hook.sh` and `test_board.sh`, which do not run on Windows.

use std::io::Write;
use std::path::{Path, PathBuf};
use std::process::{Command, Stdio};

/// A repository composed with ScrumIA, new at each run.
fn project(name: &str) -> PathBuf {
    let made = Path::new(env!("CARGO_TARGET_TMPDIR")).join(name);
    let _ = std::fs::remove_dir_all(&made);
    std::fs::create_dir_all(made.join(".scrumia")).unwrap();
    std::fs::write(made.join(".scrumia/config.yaml"), "").unwrap();
    assert!(Command::new("git").args(["init", "-q"]).current_dir(&made).status().unwrap().success());
    made
}

fn told(within: &Path, hook: &str, described: &str) -> (i32, String, String) {
    let mut asked = Command::new(env!("CARGO_BIN_EXE_scrumia"));
    asked.args(["hook", hook]).current_dir(within).env_remove("CLAUDE_PROJECT_DIR");
    let mut run = asked.stdin(Stdio::piped()).stdout(Stdio::piped()).stderr(Stdio::piped()).spawn().unwrap();
    run.stdin.take().unwrap().write_all(described.as_bytes()).unwrap();
    let out = run.wait_with_output().unwrap();
    (out.status.code().unwrap(), String::from_utf8(out.stdout).unwrap(), String::from_utf8(out.stderr).unwrap())
}

fn writing(file: &Path) -> String {
    serde_json::json!({"tool_input": {"file_path": file}}).to_string()
}

#[test]
fn a_file_that_keeps_the_state_of_the_project_is_refused() {
    let at = project("state-files");
    let (code, out, err) = told(&at, "state-files", &writing(&at.join("Backlog.md")));
    assert_eq!((code, out.as_str()), (2, ""));
    assert!(err.starts_with("ScrumIA blocks \"backlog.md\": state lives in the tracker"), "{err}");
    // The folder it goes to may not be there yet.
    for file in ["docs/not/there/plan.md", ".scrumia/plan.md", "src/a.md"] {
        assert_eq!(told(&at, "state-files", &writing(&at.join(file))), (0, String::new(), String::new()), "{file}");
    }
    assert_eq!(told(&at, "state-files", "not json"), (0, String::new(), String::new()));
    std::fs::remove_file(at.join(".scrumia/config.yaml")).unwrap();
    assert_eq!(told(&at, "state-files", &writing(&at.join("backlog.md"))).0, 0);
}

/// Claude Code would take 2 for a refusal of every write.
#[cfg(unix)]
#[test]
fn a_module_in_a_folder_that_is_no_text_holds_nothing_back() {
    use std::os::unix::ffi::OsStrExt;
    let folder = std::ffi::OsStr::from_bytes(b"/modules/\xff");
    let mut asked = Command::new(env!("CARGO_BIN_EXE_scrumia"));
    let out = asked.arg("--called-from").arg(folder).args(["hook", "state-files"]).stdin(Stdio::null()).output().unwrap();
    assert_eq!(out.status.code(), Some(1), "{}", String::from_utf8_lossy(&out.stderr));
}

#[test]
fn a_note_to_memory_draws_a_reminder_and_nothing_else_does() {
    let at = project("memory-write");
    let note = at.join(".claude").join("agent-memory").join("tech").join("a.md");
    let (code, out, err) = told(&at, "memory-write", &writing(&note));
    assert_eq!((code, err.as_str()), (0, ""));
    let answer: serde_json::Value = serde_json::from_str(&out).unwrap();
    let context = answer["hookSpecificOutput"]["additionalContext"].as_str().unwrap();
    assert!(context.contains(note.to_str().unwrap()) && context.contains("scrumia-place"), "{context}");
    for file in [note.with_file_name("MEMORY.md"), at.join("src/a.md")] {
        assert_eq!(told(&at, "memory-write", &writing(&file)), (0, String::new(), String::new()), "{}", file.display());
    }
}
