//! The one way `git` is called: it never asks a question nobody could see, and its answers
//! come back whole.

use std::io::{ErrorKind, Write};
use std::path::Path;
use std::process::{Command, Output, Stdio};

/// `input` goes to its standard input, which is otherwise closed.
pub fn call(root: &Path, args: &[&str], input: Option<&[u8]>) -> Result<Output, String> {
    let mut c = quiet(Command::new("git"));
    c.arg("-C").arg(root).args(args).env("GIT_TERMINAL_PROMPT", "0").env("GIT_EDITOR", "true").env("LANGUAGE", "en");
    // `git -C` reads the settings of the project, and only what reaches a server needs ssh.
    if matches!(args.first(), Some(&("fetch" | "push" | "-c"))) {
        if let Some(ssh) = ssh(root) {
            c.env("GIT_SSH_COMMAND", ssh);
        }
    }
    answer(&mut c, input).map_err(|e| {
        if e.kind() == ErrorKind::NotFound {
            "Git is not installed on this machine.".into()
        } else {
            format!("git: {e}")
        }
    })
}

pub fn git(root: &Path, args: &[&str]) -> Result<String, String> {
    let out = call(root, args, None)?;
    if !out.status.success() {
        return Err(format!("git {}: {}", args[0], String::from_utf8_lossy(&out.stderr).trim()));
    }
    String::from_utf8(out.stdout).map_err(|e| format!("git {}: {e}", args[0]))
}

/// A window has no terminal, and on Windows each command would flash one.
pub(crate) fn quiet(mut c: Command) -> Command {
    #[cfg(windows)]
    std::os::windows::process::CommandExt::creation_flags(&mut c, 0x0800_0000);
    c.stdin(Stdio::null());
    c
}

fn answer(c: &mut Command, input: Option<&[u8]>) -> std::io::Result<Output> {
    let Some(input) = input else { return c.output() };
    let mut child = c.stdin(Stdio::piped()).stdout(Stdio::piped()).stderr(Stdio::piped()).spawn()?;
    let to = child.stdin.take();
    std::thread::scope(|s| {
        // Written aside: both sides would wait for each other once a pipe is full.
        s.spawn(move || to.map(|mut to| to.write_all(input)));
        child.wait_with_output()
    })
}

/// None leaves alone a command the person chose, unless it is plain ssh with options of theirs.
fn ssh(root: &Path) -> Option<String> {
    if ["GIT_SSH_COMMAND", "GIT_SSH"].iter().any(|v| std::env::var_os(v).is_some()) {
        return None;
    }
    let theirs = git(root, &["config", "--get", "core.sshCommand"]).unwrap_or_default();
    let theirs = if theirs.trim().is_empty() { "ssh" } else { theirs.trim() };
    let program = theirs.split_whitespace().next()?.trim_matches(['"', '\'']);
    matches!(program.rsplit(['/', '\\']).next(), Some("ssh" | "ssh.exe")).then(|| format!("{theirs} -oBatchMode=yes"))
}

/// The files of a revision under some folders, by path from `root`, in two calls whatever their number.
pub fn files(root: &Path, revision: &str, folders: &[&str], wanted: impl Fn(&str) -> bool) -> Result<Vec<(String, String)>, String> {
    let list = git(root, &[&["ls-tree", "-r", "-z", "--end-of-options", revision, "--"], folders].concat())?;
    let blobs: Vec<(&str, &str)> = list
        .split('\0')
        .filter_map(|line| line.split_once('\t'))
        .filter_map(|(what, path)| what.split_once(" blob ").map(|(_, id)| (id, path)))
        .filter(|(_, path)| wanted(path))
        .collect();
    if blobs.is_empty() {
        return Ok(vec![]);
    }
    let ids: String = blobs.iter().map(|(id, _)| format!("{id}\n")).collect();
    let out = call(root, &["cat-file", "--batch"], Some(ids.as_bytes()))?;
    let mut rest = out.stdout.as_slice();
    blobs.into_iter().map(|(_, path)| next(&mut rest).map(|text| (path.into(), text)).map_err(|e| format!("{path}: {e}"))).collect()
}

/// `<id> blob <size>`, a line end, that many bytes, a line end.
fn next(rest: &mut &[u8]) -> Result<String, String> {
    let short = "git gave no content for it";
    let line = rest.iter().position(|b| *b == b'\n').ok_or(short)?;
    let size: usize = String::from_utf8_lossy(&rest[..line]).rsplit(' ').next().and_then(|n| n.parse().ok()).ok_or(short)?;
    let (from, to) = (line + 1, line + 1 + size);
    let text = rest.get(from..to).ok_or(short)?.to_vec();
    *rest = rest.get(to + 1..).unwrap_or_default();
    String::from_utf8(text).map_err(|e| e.to_string())
}
