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
const OLDEST_GIT: &str = "2.38";
/// How to have `scrumia` on each system: the lines below are its own.
pub const INSTALLING: &str = "https://github.com/tibs245/scrumia/blob/main/docs/studio.md#installing-it";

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
    /// The oldest version that does, where one is asked.
    pub oldest: Option<&'static str>,
    /// The page that says more than the line to type.
    pub page: Option<&'static str>,
}

/// Lets this process find what the person installed. Called once, before anything else runs.
pub fn reach() {
    let now = std::env::var_os("PATH").unwrap_or_default();
    if let Ok(all) = std::env::join_paths(widened(&now, usual(), said_by_shell)) {
        std::env::set_var("PATH", all);
    }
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
    quiet(if cfg!(windows) { on_windows(name, &std::env::var_os("PATH").unwrap_or_default()) } else { Command::new(name) })
}

/// Windows starts an `.exe` by its name alone, and `claude` may be a `.cmd`.
fn on_windows(name: &str, path: &OsStr) -> Command {
    let folders: Vec<PathBuf> = std::env::split_paths(path).collect();
    let there = |end: &&str| folders.iter().map(|d| d.join(format!("{name}.{end}"))).find(|p| p.is_file());
    Command::new(["exe", "cmd", "bat"].iter().find_map(there).unwrap_or_else(|| name.into()))
}

/// What a person can type here to have a command.
fn cure(name: &str) -> Option<&'static str> {
    let (mac, windows, linux) = match name {
        "scrumia" => return install_line(std::env::consts::OS, std::env::consts::ARCH),
        "git" => ("xcode-select --install", "winget install --id Git.Git -e", None),
        _ => (
            "curl -fsSL https://claude.ai/install.sh | bash",
            "irm https://claude.ai/install.ps1 | iex",
            Some("curl -fsSL https://claude.ai/install.sh | bash"),
        ),
    };
    match std::env::consts::OS {
        "macos" => Some(mac),
        "windows" => Some(windows),
        _ => linux,
    }
}

/// Word for word what `docs/studio.md` gives: a test holds them together.
fn install_line(os: &str, arch: &str) -> Option<&'static str> {
    Some(match (os, arch) {
        ("linux", "x86_64") => "mkdir -p ~/.local/bin && curl -fsSL https://github.com/tibs245/scrumia/releases/latest/download/scrumia-linux-x64.tar.gz | tar -xz -C ~/.local/bin",
        ("linux", "aarch64") => "mkdir -p ~/.local/bin && curl -fsSL https://github.com/tibs245/scrumia/releases/latest/download/scrumia-linux-arm64.tar.gz | tar -xz -C ~/.local/bin",
        ("macos", _) => "mkdir -p ~/.local/bin && curl -fsSL https://github.com/tibs245/scrumia/releases/latest/download/scrumia-macos-universal.tar.gz | tar -xz -C ~/.local/bin",
        ("windows", _) => r"mkdir -Force $HOME\.local\bin | Out-Null; curl.exe -fsSLo $env:TEMP\scrumia.zip https://github.com/tibs245/scrumia/releases/latest/download/scrumia-windows-x64.zip; if ($?) { Expand-Archive -Force $env:TEMP\scrumia.zip $HOME\.local\bin }",
        _ => return None,
    })
}

/// The `scrumia` a module would start: the first that is compiled, since modules publish scripts of that name.
fn scrumia() -> Option<PathBuf> {
    let path = std::env::var_os("PATH").unwrap_or_default();
    let named = std::env::var_os("SCRUMIA_BIN").map(PathBuf::from);
    // The usual folders again: the first installation may have made one since the studio opened.
    let folders = std::env::split_paths(&path).chain(usual());
    named.into_iter().chain(folders.map(|d| d.join(format!("scrumia{}", std::env::consts::EXE_SUFFIX)))).find(|p| compiled(p))
}

fn compiled(at: &Path) -> bool {
    let mut start = [0; 2];
    at.is_file() && std::fs::File::open(at).and_then(|mut f| std::io::Read::read_exact(&mut f, &mut start)).is_ok() && start != *b"#!"
}

fn says(mut asked: Command, args: &[&str]) -> Option<String> {
    let out = asked.current_dir(std::env::temp_dir()).args(args).output().ok()?;
    out.status.success().then(|| String::from_utf8_lossy(&out.stdout).trim().to_string())
}

/// The first number with a dot in what a command says of itself.
fn version(said: &str) -> Option<String> {
    let word = said
        .split_whitespace()
        .map(|w| w.trim_start_matches('v'))
        .find(|w| w.starts_with(|c: char| c.is_ascii_digit()) && w.contains('.'))?;
    Some(word.trim_end_matches([',', ')']).to_string())
}

pub(crate) fn is_older(version: &str, than: &str) -> bool {
    let numbers = |v: &str| v.split('.').map_while(|x| x.parse::<u32>().ok()).collect::<Vec<_>>();
    numbers(version) < numbers(than)
}

/// Every command the studio may run, and the one the agents need, asked now: a person installs one and comes back.
pub fn all() -> Vec<Tool> {
    let one = |name: &'static str| {
        let (oldest, page, asked) = match name {
            "git" => (Some(OLDEST_GIT), None, Some(command(name))),
            // The studio and the command come out together, under one version.
            "scrumia" => (Some(env!("CARGO_PKG_VERSION")), Some(INSTALLING), scrumia().map(|p| quiet(Command::new(p)))),
            _ => (None, None, Some(command(name))),
        };
        let said = asked.and_then(|c| says(c, &["--version"]));
        let version = said.as_deref().and_then(version);
        let mut tool = Tool { name, state: State::Ready, version, cure: None, oldest, page };
        if said.is_none() {
            tool.state = State::Absent;
        } else if tool.version.as_deref().zip(oldest).is_some_and(|(v, o)| is_older(v, o)) {
            tool.state = State::Old;
        }
        tool.cure = cure(name).filter(|_| tool.state != State::Ready);
        tool
    };
    std::thread::scope(|s| {
        let asked = ["git", "claude", "scrumia"].map(|name| s.spawn(move || one(name)));
        asked.into_iter().filter_map(|a| a.join().ok()).collect()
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
    fn a_command_that_npm_installed_is_started() {
        let at = std::env::temp_dir().join(format!("tools-{}", std::process::id()));
        std::fs::create_dir_all(&at).unwrap();
        std::fs::write(at.join("as-npm-does.cmd"), "@echo heard %1\r\n").unwrap();
        let out = on_windows("as-npm-does", at.as_os_str()).arg("it").output().unwrap();
        assert_eq!(String::from_utf8_lossy(&out.stdout).trim(), "heard it");
        std::fs::remove_dir_all(at).unwrap();
    }

    #[test]
    fn a_version_is_read_and_an_old_git_is_told() {
        for (said, wanted) in [("git version 2.50.1 (Apple Git-155)", "2.50.1"), ("2.1.358 (Claude Code)", "2.1.358")] {
            assert_eq!(version(said).as_deref(), Some(wanted));
        }
        let is_old = |git| is_older(git, OLDEST_GIT);
        assert!(is_old("2.37.9") && !is_old("2.38.0") && !is_old("3.0.1"));
    }

    #[test]
    fn a_command_older_than_what_is_needed_is_told() {
        assert_eq!(version("scrumia 1.1.0").as_deref(), Some("1.1.0"));
        for (has, old) in [("1.0.9", true), ("1.9.0", true), ("1.10.0", false), ("1.10.1", false), ("2.0.0", false)] {
            assert_eq!(is_older(has, "1.10.0"), old, "{has}");
        }
    }

    #[test]
    fn the_script_of_a_module_is_not_the_command() {
        let at = std::env::temp_dir().join(format!("tools-scrumia-{}", std::process::id()));
        std::fs::create_dir_all(&at).unwrap();
        let script = at.join("scrumia");
        std::fs::write(&script, "#!/usr/bin/env bash\n").unwrap();
        let program = std::env::current_exe().unwrap();
        assert!(!compiled(&script) && !compiled(&at) && !compiled(&at.join("absent")));
        assert_eq!([script, program.clone()].into_iter().find(|p| compiled(p)), Some(program));
        std::fs::remove_dir_all(at).unwrap();
    }

    #[test]
    fn the_line_to_type_is_the_one_of_the_installation_page() {
        let page = include_str!("../../../docs/studio.md");
        let all = [("linux", "x86_64"), ("linux", "aarch64"), ("macos", "aarch64"), ("windows", "x86_64")];
        let lines = all.map(|(os, arch)| install_line(os, arch).unwrap());
        for line in lines {
            assert!(page.lines().any(|l| l == line), "{line}");
        }
        assert_ne!(lines[0], lines[1]);
        assert_eq!(install_line("linux", "riscv64"), None);
    }
}
