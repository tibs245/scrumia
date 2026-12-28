//! The one way `git` is called: it never asks a question nobody could see, and its answers
//! come back whole.

use std::collections::BTreeMap;
use std::io::{ErrorKind, Write};
use std::path::{Path, PathBuf};
use std::process::{Command, Output, Stdio};

/// `input` goes to its standard input, which is otherwise closed. No hook runs.
pub fn call(root: &Path, args: &[&str], input: Option<&[u8]>) -> Result<Output, String> {
    run(root, args, input, false)
}

/// With the hooks of the project: only for what a person asked, once they trust them.
pub(crate) fn run(root: &Path, args: &[&str], input: Option<&[u8]>, hooks: bool) -> Result<Output, String> {
    let mut c = quiet(Command::new("git"));
    guard(&mut c, hooks);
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
        let said = String::from_utf8_lossy(&out.stderr);
        // A Mac answers to the name of git before it has it, and offers to install it.
        if said.contains("xcode-select") || said.contains("xcrun: error") {
            return Err("Git is not installed on this machine.".into());
        }
        return Err(format!("git {}: {}", args[0], said.trim()));
    }
    String::from_utf8(out.stdout).map_err(|e| format!("git {}: {e}", args[0]))
}

/// A window has no terminal, and on Windows each command would flash one.
pub(crate) fn quiet(mut c: Command) -> Command {
    guarded(&mut c);
    #[cfg(windows)]
    std::os::windows::process::CommandExt::creation_flags(&mut c, 0x0800_0000);
    c.stdin(Stdio::null());
    c
}

/// Reading a project must not run what it carries: a repository hidden in one of its folders, a
/// file watcher named in its settings, or a hook, since even asking for the changes runs one. Said through the environment, so that git obeys it
/// under every command called from here, the modules' and `gh` included.
pub(crate) fn guarded(c: &mut Command) {
    guard(c, false);
}

fn guard(c: &mut Command, hooks: bool) {
    let already: usize = std::env::var("GIT_CONFIG_COUNT").ok().and_then(|n| n.parse().ok()).unwrap_or(0);
    let ours = [("safe.bareRepository", "explicit"), ("core.fsmonitor", "false"), ("core.hooksPath", "/dev/null")];
    let ours = &ours[..if hooks { 2 } else { 3 }];
    for (n, (key, value)) in ours.iter().enumerate() {
        c.env(format!("GIT_CONFIG_KEY_{}", already + n), key).env(format!("GIT_CONFIG_VALUE_{}", already + n), value);
    }
    c.env("GIT_CONFIG_COUNT", (already + ours.len()).to_string());
}

/// Something git would run in this one repository: the value of a setting, or the text of a hook.
#[derive(Clone, Debug, PartialEq)]
pub struct Script {
    pub name: String,
    pub text: String,
    /// False when `text` only says which file it was, because nobody could read it on a screen.
    pub shown: bool,
}

/// What git would run here because of this repository. A clone brings none: they are the person's
/// own, or they came with a folder somebody else made.
pub fn scripts(root: &Path) -> Vec<Script> {
    let runs = |key: &str| {
        let part: Vec<&str> = key.split('.').collect();
        matches!(
            (part[0], part[part.len() - 1]),
            ("core", "sshcommand" | "hookspath" | "gitproxy" | "askpass")
                | ("filter", "clean" | "smudge" | "process")
                | ("diff", "external" | "command" | "textconv")
                | ("merge", "driver")
                | ("gpg", "program")
                | ("credential", "helper")
                | ("remote", "uploadpack" | "receivepack" | "vcs")
                | ("protocol", "allow")
        )
    };
    let mut out: BTreeMap<String, Script> = BTreeMap::new();
    let named = git(root, &["config", "--local", "--includes", "-z", "--list"]).unwrap_or_default();
    for (key, value) in named.split('\0').filter(|l| !l.is_empty()).map(|l| l.split_once('\n').unwrap_or((l, ""))) {
        if runs(&key.to_lowercase()) {
            // Said several times, each counts.
            let one = out.entry(key.into()).or_insert_with(|| Script { name: key.into(), text: String::new(), shown: true });
            one.text += value;
            one.text.push('\n');
        }
    }
    if let Some((at, own)) = hooks(root) {
        let named = own.map_or("hooks".into(), |p| p.to_string_lossy().replace('\\', "/"));
        // At the top of the repository, the folders beside a hook are the project.
        read(root, &at, &named, if named.is_empty() { DEEP } else { 0 }, &mut out);
    }
    out.into_values().collect()
}

/// Where the hooks are, and that place from the top of the repository when it is among its files.
/// None outside git, where an empty answer would name the folder itself.
fn hooks(root: &Path) -> Option<(PathBuf, Option<PathBuf>)> {
    let said = |args: &[&str]| {
        let out = run(root, args, None, true).ok().filter(|o| o.status.success())?;
        Some(String::from_utf8_lossy(&out.stdout).trim_end_matches(['\r', '\n']).to_string())
    };
    let mut at = root.join(said(&["rev-parse", "--git-path", "hooks"])?).canonicalize().ok()?;
    // Husky's own folder only calls the scripts beside it.
    if at.file_name().is_some_and(|n| n == "_") {
        at.pop();
    }
    let top = PathBuf::from(said(&["rev-parse", "--show-toplevel"])?).canonicalize().ok();
    let own = top.and_then(|top| at.strip_prefix(top).ok().map(PathBuf::from)).filter(|p| !p.starts_with(".git"));
    // Hooks the person keeps for all their projects are theirs, not this one's.
    let shared = own.is_none()
        && said(&["config", "--get", "core.hooksPath"]).is_some()
        && said(&["config", "--local", "--includes", "--get", "core.hooksPath"]).is_none();
    (!shared).then_some((at, own))
}

/// Whether going from one revision to the other brings other hooks, which git would then run at once.
pub fn brings_scripts(root: &Path, from: &str, to: &str) -> bool {
    let Some((_, Some(own))) = hooks(root) else { return false };
    let own = own.to_string_lossy().replace('\\', "/");
    // At the top itself, every file is beside a hook.
    let own = if own.is_empty() { ".".into() } else { own };
    let top = git(root, &["rev-parse", "--show-toplevel"]).map(|t| PathBuf::from(t.trim_end_matches(['\r', '\n'])));
    let same = top.and_then(|top| call(&top, &["--literal-pathspecs", "diff-tree", "--quiet", from, to, "--", &own], None));
    !same.is_ok_and(|o| o.status.success())
}

const DEEP: usize = 4;

fn read(root: &Path, at: &Path, named: &str, deep: usize, out: &mut BTreeMap<String, Script>) {
    for f in std::fs::read_dir(at).into_iter().flatten().flatten() {
        let (path, file) = (f.path(), f.file_name().to_string_lossy().into_owned());
        let name = format!("{named}/{file}").trim_start_matches('/').to_string();
        if path.is_dir() {
            if deep < DEEP {
                read(root, &path, &name, deep + 1, out);
            }
            continue;
        }
        if file.ends_with(".sample") {
            continue;
        }
        let bytes = std::fs::read(&path);
        let text = bytes.as_ref().ok().filter(|b| b.len() <= 64 * 1024 && !b.contains(&0)).and_then(|b| String::from_utf8(b.clone()).ok());
        let shown = text.is_some();
        let text = text.unwrap_or_else(|| match &bytes {
            Ok(b) => {
                call(root, &["hash-object", "--stdin"], Some(b)).map_or_else(|e| e, |o| String::from_utf8_lossy(&o.stdout).trim().into())
            }
            Err(e) => e.to_string(),
        });
        out.insert(name.clone(), Script { name, text, shown });
    }
}

pub(crate) fn answer(c: &mut Command, input: Option<&[u8]>) -> std::io::Result<Output> {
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
