//! Whether the names the modules publish find this command, looked for where they look.

use composition::report::Need;
use composition::{all_on_path, runs, Place};
use std::io::Read;
use std::path::{Path, PathBuf};

const PROGRAM: &str = "scrumia";

/// What the environment says of the command, so that nothing below asks it.
#[derive(Clone, Debug, Default)]
pub struct Command {
    /// `SCRUMIA_BIN`.
    pub named: Option<PathBuf>,
    /// The folder where Cargo puts what it installs.
    pub cargo: Option<PathBuf>,
    /// The one that is running.
    pub running: Option<PathBuf>,
}

impl Command {
    pub fn of_environment() -> Self {
        let set = |name: &str| std::env::var_os(name).filter(|v| !v.is_empty()).map(PathBuf::from);
        let cargo = set("CARGO_HOME").or_else(|| std::env::home_dir().map(|home| home.join(".cargo")));
        Self { named: set("SCRUMIA_BIN"), cargo: cargo.map(|c| c.join("bin")), running: std::env::current_exe().ok() }
    }

    /// What is missing for the published names to find it, and what is only worth knowing.
    pub(crate) fn examined(&self, place: &Place) -> (Option<Need>, Vec<String>) {
        let named = self.named.iter().filter(|p| is_compiled(p)).cloned();
        let on_path = all_on_path(PROGRAM, &place.path).into_iter().filter(|p| is_compiled(p));
        let cargo = self.cargo.iter().flat_map(|folder| all_on_path(PROGRAM, folder.as_os_str())).filter(|p| is_compiled(p));
        let found = named.chain(on_path).chain(cargo).next();
        let mut notes = vec![];
        if let Some(named) = self.named.as_ref().filter(|p| !is_compiled(p)) {
            notes.push(format!("SCRUMIA_BIN is {}, which is not a program built for this machine: it is passed over", named.display()));
        }
        let Some(found) = found else {
            let at = self.running.as_ref().map_or("it".into(), |p| p.display().to_string());
            let why = "no folder of the PATH holds the command, so the names the modules publish do not find it";
            return (Some(Need::new(PROGRAM, why, format!("put {at} in a folder of the PATH, or point SCRUMIA_BIN at it"))), notes);
        };
        let same = |a: &Path, b: &Path| a.canonicalize().ok() == b.canonicalize().ok();
        if let Some(running) = self.running.as_ref().filter(|running| !same(running, &found)) {
            notes.push(format!("the names the modules publish run {}, and this is {}", found.display(), running.display()));
        }
        (None, notes)
    }
}

/// A published name is a script called `scrumia` too, and it is not what it looks for.
fn is_compiled(at: &Path) -> bool {
    let mut start = [0; 2];
    runs(at) && !std::fs::File::open(at).and_then(|mut f| f.read_exact(&mut start)).is_ok_and(|()| start == *b"#!")
}
