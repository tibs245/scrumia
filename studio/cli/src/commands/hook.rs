//! A hook answers with nothing and exits 0 whenever it has nothing to say, or cannot tell.

use crate::command::{Call, Command, Does};
use ::hooks::{memory_write, state_files};
use std::io::Read;
use std::process::ExitCode;

pub const COMMAND: Command = Command {
    name: "hook",
    says: "What the hooks of the modules run; a person has no use for it",
    example: "scrumia hook state-files",
    does: Does::Group,
    under: &[MEMORY_WRITE, STATE_FILES],
};

const MEMORY_WRITE: Command = Command {
    name: "memory-write",
    says: "Says where a thing learned belongs, when an agent writes to its memory",
    example: "scrumia hook memory-write",
    does: Does::Run(remind),
    under: &[],
};

const STATE_FILES: Command = Command {
    name: "state-files",
    says: "Refuses a file that would keep the state of the project in the repository",
    example: "scrumia hook state-files",
    does: Does::Run(guard),
    under: &[],
};

/// Claude Code holds back a call for this exit code alone, and shows the agent why.
const REFUSED: u8 = 2;

/// The call Claude Code describes; empty when it cannot be read.
fn described() -> String {
    let mut read = vec![];
    let _ = std::io::stdin().read_to_end(&mut read); // What is missing makes it unreadable, which says nothing.
    String::from_utf8_lossy(&read).into_owned()
}

fn remind(_: Call) -> ExitCode {
    let project = std::env::var_os("CLAUDE_PROJECT_DIR").filter(|p| !p.is_empty()).map(Into::into);
    let session = memory_write::Session { here: std::env::current_dir().unwrap_or_default(), project };
    memory_write::reminder(&described(), &session).map_or(ExitCode::SUCCESS, |text| crate::say(&text))
}

fn guard(_: Call) -> ExitCode {
    let Some(why) = state_files::refused(&described()) else { return ExitCode::SUCCESS };
    eprint!("{why}");
    ExitCode::from(REFUSED)
}
