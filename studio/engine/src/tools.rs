//! The commands of this machine the studio relies on: where they are, how they are started, and
//! which are missing. A window opened with a click does not know what a terminal knows.

use crate::git::quiet;
use serde::Serialize;
use std::ffi::{OsStr, OsString};
use std::path::{Path, PathBuf};
use std::process::Command;
use std::time::Duration;

/// How long a person's shell may take to say where their commands are, before the window opens without it.
const PATIENCE: Duration = Duration::from_secs(3);
/// What a system gives a program opened with a click, and nothing of what the person installed.
const BARE: [&str; 6] = ["/usr/bin", "/bin", "/usr/sbin", "/sbin", "/usr/local/bin", "/usr/local/sbin"];
const OLDEST_GIT: (u32, u32) = (2, 38);

#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize)]
#[serde(rename_all = "kebab-case")]
pub enum State {
    Ready,
    Absent,
    /// There, and too old for what is asked of it.
    Old,
}

/// One command, as this machine has it.
#[derive(Debug, Clone, Serialize)]
pub struct Tool {
    pub name: &'static str,
    pub state: State,
    pub version: Option<String>,
    /// What to type in a terminal to have it; none where a site explains it better.
    pub cure: Option<&'static str>,
}

/// Lets this process find what the person installed. Called once, before anything else runs.
pub fn reach() {
    let now = std::env::var_os("PATH").unwrap_or_default();
    if let Ok(all) = std::env::join_paths(widened(&now, usual(), said_by_shell)) {
        std::env::set_var("PATH", all);
    }
}

/// Where the reader that comes with the studio is, for the script that passes for `jq`.
const LENT: &str = "SCRUMIA_JQ";
/// Windows cannot open what a bash hands over as `<(…)`: it is written in a file for the time of the call.
const AS_JQ: &str = r#"#!/usr/bin/env bash
# Written by ScrumIA Studio, for itself: a reader of JSON and YAML it brings, under the name its modules ask for.
[ "${OS:-}" = Windows_NT ] || exec "$SCRUMIA_JQ" "$@"
all=(); kept=()
for a; do
  case $a in
    /dev/fd/*|/proc/*/fd/*) f=$(mktemp); cat "$a" >"$f"; kept+=("$f"); a=$(cygpath -m "$f");;
  esac
  all+=("$a")
done
"$SCRUMIA_JQ" "${all[@]}"; code=$?
[ ${#kept[@]} -eq 0 ] || rm -f "${kept[@]}"
exit $code
"#;
const AS_YQ: &str = r#"#!/usr/bin/env bash
# Written by ScrumIA Studio, for itself: as its modules ask it, `yq -o=json . <file>`.
exec jq --from yaml "$2" "$3"
"#;

/// Puts the reader that comes with the studio where the modules look for `jq` and `yq`, so nobody
/// has to install them. What the person has comes first, except on Windows, where the usual `jq`
/// ends its lines in a way a bash does not understand. Only this process sees it.
pub fn lend(reader: &Path, shelf: &Path) -> std::io::Result<()> {
    std::fs::create_dir_all(shelf)?;
    for (name, text) in [("jq", AS_JQ), ("yq", AS_YQ)] {
        let at = shelf.join(name);
        if std::fs::read(&at).is_ok_and(|now| now == text.as_bytes()) {
            continue;
        }
        // Another window may be running it: it is replaced whole, never written over.
        let new = shelf.join(format!("{name}.{}", std::process::id()));
        std::fs::write(&new, text)?;
        #[cfg(unix)]
        std::fs::set_permissions(&new, std::os::unix::fs::PermissionsExt::from_mode(0o755))?;
        std::fs::rename(&new, &at)?;
    }
    let now = std::env::var_os("PATH").unwrap_or_default();
    let mut all: Vec<PathBuf> = std::env::split_paths(&now).filter(|p| p != shelf).collect();
    all.insert(if cfg!(windows) { 0 } else { all.len() }, shelf.into());
    std::env::set_var("PATH", std::env::join_paths(all).map_err(std::io::Error::other)?);
    std::env::set_var(LENT, reader);
    Ok(())
}

/// The shell is asked only when the system gave nothing but its own folders: its order then counts first.
fn widened(now: &OsStr, usual: Vec<PathBuf>, shell: impl Fn() -> Option<OsString>) -> Vec<PathBuf> {
    let now: Vec<PathBuf> = std::env::split_paths(now).filter(|p| !p.as_os_str().is_empty()).collect();
    let bare = cfg!(unix) && now.iter().all(|p| BARE.iter().any(|b| p == Path::new(b)));
    let first = if bare { shell() } else { None };
    let first = first.iter().flat_map(std::env::split_paths).filter(|p| p.is_absolute());
    let mut all: Vec<PathBuf> = vec![];
    for p in first.chain(now).chain(usual.into_iter().filter(|p| p.is_dir())) {
        if !all.contains(&p) {
            all.push(p);
        }
    }
    all
}

/// Where these commands are usually put, by whoever installs them.
fn usual() -> Vec<PathBuf> {
    let home = std::env::home_dir().unwrap_or_default();
    let under = |name: &str, end: &str| std::env::var_os(name).map(|d| PathBuf::from(d).join(end));
    if cfg!(windows) {
        let all = [
            under("ProgramFiles", "Git/cmd"),
            under("LOCALAPPDATA", "Programs/Git/cmd"),
            under("ProgramFiles", "GitHub CLI"),
            under("LOCALAPPDATA", "Microsoft/WinGet/Links"),
            under("APPDATA", "npm"),
        ];
        return all.into_iter().flatten().chain([home.join(".local/bin")]).collect();
    }
    let own = [".local/bin", ".claude/local", ".npm-global/bin", ".volta/bin", ".bun/bin", ".cargo/bin"].map(|d| home.join(d));
    let shared = ["/opt/homebrew/bin", "/usr/local/bin", "/home/linuxbrew/.linuxbrew/bin", "/snap/bin"].map(PathBuf::from);
    own.into_iter().chain(shared).collect()
}

/// What a terminal of this person would search. Their own start files may print anything around it.
fn said_by_shell() -> Option<OsString> {
    const MARK: &str = "__scrumia_path__";
    let shell = std::env::var_os("SHELL").filter(|s| Path::new(s).is_absolute())?;
    let (tell, hear) = std::sync::mpsc::channel();
    let mut child = quiet(Command::new(shell))
        .args(["-ilc", &format!("printf '%s' {MARK} \"$PATH\" {MARK}")])
        .stdin(std::process::Stdio::null())
        .stdout(std::process::Stdio::piped())
        .stderr(std::process::Stdio::null())
        .spawn()
        .ok()?;
    let mut from = child.stdout.take()?;
    std::thread::spawn(move || {
        let mut said = vec![];
        let _ = std::io::Read::read_to_end(&mut from, &mut said);
        let _ = tell.send(said);
    });
    let said = hear.recv_timeout(PATIENCE);
    if said.is_err() {
        let _ = child.kill();
    }
    let _ = child.wait();
    let said = String::from_utf8(said.ok()?).ok()?;
    said.split(MARK).nth(1).filter(|p| !p.is_empty()).map(Into::into)
}

/// A command by its name, ready to run without a window of its own. What is not there fails when
/// it is started, as usual.
pub(crate) fn command(name: &str) -> Command {
    command_in(name, &std::env::var_os("PATH").unwrap_or_default())
}

/// The same, looked for in these folders.
pub(crate) fn command_in(name: &str, path: &OsStr) -> Command {
    let mut c = if cfg!(windows) { on_windows(name, path) } else { Command::new(name) };
    c.env("PATH", path);
    quiet(c)
}

/// Windows starts an `.exe` by its name alone. `claude` may be a `.cmd`, and what a module
/// publishes is a script, which the `bash` that comes with Git reads.
fn on_windows(name: &str, path: &OsStr) -> Command {
    let folders: Vec<PathBuf> = std::env::split_paths(path).collect();
    let there = |file: String| folders.iter().map(|d| d.join(&file)).find(|p| p.is_file());
    if let Some(found) = ["exe", "cmd", "bat"].iter().find_map(|end| there(format!("{name}.{end}"))) {
        return Command::new(found);
    }
    match (there(name.into()), bash(&folders)) {
        (Some(script), Some(bash)) => {
            let mut c = Command::new(bash);
            c.arg(script);
            c
        }
        _ => Command::new(name),
    }
}

/// Git's own, never the one of Windows, which opens another system.
fn bash(folders: &[PathBuf]) -> Option<PathBuf> {
    let named = std::env::var_os("CLAUDE_CODE_GIT_BASH_PATH").map(PathBuf::from);
    let beside =
        folders.iter().filter(|d| d.join("git.exe").is_file()).flat_map(|d| d.ancestors().skip(1).take(2)).map(|d| d.join("bin/bash.exe"));
    named.into_iter().chain(beside).find(|p| p.is_file())
}

/// What a person can type here to have a command.
fn cure(name: &str) -> Option<&'static str> {
    let (mac, windows, linux) = match name {
        "git" => ("xcode-select --install", "winget install --id Git.Git -e", None),
        "claude" => (
            "curl -fsSL https://claude.ai/install.sh | bash",
            "irm https://claude.ai/install.ps1 | iex",
            Some("curl -fsSL https://claude.ai/install.sh | bash"),
        ),
        "jq" => ("brew install jq", "winget install --id jqlang.jq -e", None),
        _ => ("brew install yq", "winget install --id MikeFarah.yq -e", None),
    };
    match std::env::consts::OS {
        "macos" => Some(mac),
        "windows" => Some(windows),
        _ => linux,
    }
}

fn says(name: &str, args: &[&str]) -> Option<String> {
    let out = command(name).current_dir(std::env::temp_dir()).args(args).output().ok()?;
    out.status.success().then(|| String::from_utf8_lossy(&out.stdout).trim().to_string())
}

/// The first number with a dot in what a command says of itself.
fn version(said: &str) -> Option<String> {
    let word = said
        .split_whitespace()
        .map(|w| w.trim_start_matches(['v', 'j', 'q', '-']))
        .find(|w| w.starts_with(|c: char| c.is_ascii_digit()) && w.contains('.'))?;
    Some(word.trim_end_matches([',', ')']).to_string())
}

fn is_old(git: &str) -> bool {
    let mut n = git.split('.').map_while(|x| x.parse::<u32>().ok());
    matches!((n.next(), n.next()), (Some(a), Some(b)) if (a, b) < OLDEST_GIT)
}

/// Every command the studio may run, asked now: a person installs one and comes back.
pub fn all() -> Vec<Tool> {
    let one = |name: &'static str| {
        let said = says(name, &["--version"]);
        let version = said.as_deref().and_then(version);
        let mut tool = Tool { name, state: State::Ready, version, cure: None };
        if said.is_none() {
            tool.state = State::Absent;
        } else if name == "git" && tool.version.as_deref().is_some_and(is_old) {
            tool.state = State::Old;
        }
        tool.cure = cure(name).filter(|_| tool.state != State::Ready);
        tool
    };
    if std::env::var_os(LENT).is_some() {
        return ["git", "claude"].map(one).into();
    }
    // Reading the modules takes either of two readers: the second is asked for only when both are missing.
    let yaml = |t: &Tool| t.name != "yq" || t.state == State::Ready || says("python3", &["-c", "import yaml"]).is_none();
    std::thread::scope(|s| {
        let asked = ["git", "claude", "jq", "yq"].map(|name| s.spawn(move || one(name)));
        asked.into_iter().filter_map(|a| a.join().ok()).filter(yaml).collect()
    })
}

#[cfg(test)]
mod tests {
    use super::*;

    fn path(all: &[&str]) -> OsString {
        std::env::join_paths(all).unwrap()
    }

    #[test]
    #[cfg(unix)]
    fn a_window_opened_with_a_click_finds_what_a_terminal_finds() {
        let here = std::env::temp_dir();
        let shell = || Some(path(&["/opt/person/bin", "/usr/bin"]));
        let all = widened(&path(&["/usr/bin", "/bin"]), vec![here.clone(), "/not/there".into()], shell);
        assert_eq!(all, ["/opt/person/bin".into(), "/usr/bin".into(), "/bin".into(), here]);
    }

    #[test]
    #[cfg(unix)]
    fn a_window_opened_from_a_terminal_keeps_its_order_and_asks_nothing() {
        let all = widened(&path(&["/opt/person/bin", "/usr/bin"]), vec!["/bin".into()], || panic!("the shell is asked for nothing"));
        assert_eq!(all, [PathBuf::from("/opt/person/bin"), "/usr/bin".into(), "/bin".into()]);
    }

    #[test]
    #[cfg(unix)]
    fn the_shell_of_the_person_says_where_its_commands_are() {
        if std::env::var_os("SHELL").is_some() {
            let said = said_by_shell().expect("the shell of this machine says nothing");
            assert!(std::env::split_paths(&said).any(|p| p == Path::new("/usr/bin")), "{said:?}");
        }
    }

    #[test]
    #[cfg(windows)]
    fn a_script_of_a_module_is_read_by_the_bash_of_git() {
        let at = std::env::temp_dir().join(format!("tools-{}", std::process::id()));
        std::fs::create_dir_all(&at).unwrap();
        std::fs::write(at.join("of-a-module"), "#!/usr/bin/env bash\nprintf 'heard %s' \"$1\"\n").unwrap();
        std::fs::write(at.join("as-npm-does.cmd"), "@echo heard %1\r\n").unwrap();
        let mut folders = vec![at.clone()];
        folders.extend(std::env::split_paths(&std::env::var_os("PATH").unwrap()));
        let all = std::env::join_paths(folders).unwrap();
        for name in ["of-a-module", "as-npm-does"] {
            let out = command_in(name, &all).arg("it").output().unwrap();
            assert_eq!(String::from_utf8_lossy(&out.stdout).trim(), "heard it", "{name}");
        }
        std::fs::remove_dir_all(at).unwrap();
    }

    #[test]
    fn a_version_is_read_and_an_old_git_is_told() {
        for (said, wanted) in [
            ("git version 2.50.1 (Apple Git-155)", "2.50.1"),
            ("jq-1.7.1", "1.7.1"),
            ("2.1.358 (Claude Code)", "2.1.358"),
            ("yq (https://github.com/mikefarah/yq/) version v4.44.3", "4.44.3"),
        ] {
            assert_eq!(version(said).as_deref(), Some(wanted));
        }
        assert!(is_old("2.37.9") && !is_old("2.38.0") && !is_old("3.0.1"));
    }
}
