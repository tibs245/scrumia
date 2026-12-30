//! The other programs of this machine: whether they are there, and what they answer.

use std::ffi::OsStr;
use std::path::{Path, PathBuf};
use std::process::Command;

/// Whether this machine can start it.
pub fn runs(file: &Path) -> bool {
    #[cfg(unix)]
    {
        use std::os::unix::fs::PermissionsExt;
        file.metadata().is_ok_and(|m| m.is_file() && m.permissions().mode() & 0o111 != 0)
    }
    #[cfg(not(unix))]
    file.is_file()
}

/// Windows starts what ends in one of these, and keeps a script of the same name beside them.
const ENDS: &[&str] = if cfg!(windows) { &[".exe", ".cmd", ".bat", ""] } else { &[""] };

/// Where a program of this name is, as this machine would start it.
pub fn on_path(name: &str, path: &OsStr) -> Option<PathBuf> {
    all_on_path(name, path).into_iter().next()
}

/// Every program of this name, the one this machine would start first.
pub fn all_on_path(name: &str, path: &OsStr) -> Vec<PathBuf> {
    let named = |dir: PathBuf| ENDS.iter().map(move |end| dir.join(format!("{name}{end}")));
    std::env::split_paths(path).flat_map(named).filter(|p| runs(p)).collect()
}

/// What it wrote, once it ended well.
pub(crate) fn answer(program: &Path, args: &[&str], path: &OsStr, within: &Path) -> Option<String> {
    let mut asked = Command::new(program);
    asked.args(args).env("PATH", path).stdin(std::process::Stdio::null());
    if !within.as_os_str().is_empty() {
        asked.current_dir(within);
    }
    #[cfg(windows)]
    {
        const NO_WINDOW: u32 = 0x0800_0000;
        std::os::windows::process::CommandExt::creation_flags(&mut asked, NO_WINDOW);
    }
    let out = asked.output().ok().filter(|o| o.status.success())?;
    String::from_utf8(out.stdout).ok()
}
