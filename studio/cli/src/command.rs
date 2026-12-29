//! What a command is, and how the words typed lead to one.

use std::path::PathBuf;
use std::process::ExitCode;

/// One command, described where it is written: the help and the dispatch read it from there.
pub struct Command {
    pub name: &'static str,
    /// What one gets from it, in one line.
    pub says: &'static str,
    pub example: &'static str,
    pub does: Does,
    pub under: &'static [Command],
}

#[derive(Clone, Copy)]
pub enum Does {
    /// Nothing by itself: it is asked for one of the commands under it.
    Group,
    /// The same, but the former name it is also asked by keeps its own help and refusals, given here.
    GroupWithFormerName(fn(Call) -> ExitCode),
    /// Its tool is not ported yet.
    NotYet,
    /// Its help is written here, unless it was asked by its former name, which keeps its own.
    #[allow(dead_code)] // 2026-12-30: for the tools with no command under them, none of which is ported yet.
    Run(fn(Call) -> ExitCode),
    /// The same, with a help of its own whatever the name.
    RunWithItsHelp(fn(Call) -> ExitCode),
}

/// What a command is given.
pub struct Call {
    /// The words after its own name.
    pub args: Vec<String>,
    /// The module whose published name was run; none when the binary was run directly.
    #[allow(dead_code)] // 2026-12-29: for the tools that look around the module, none of which is ported yet.
    pub called_from: Option<PathBuf>,
    /// That name, such as `scrumia-module`: `scrumia` itself when the module published that one.
    pub called_as: Option<String>,
}

/// The commands these words go through, the one asked for last, and the words left for it.
pub fn find<'w>(all: &'static [Command], words: &'w [String]) -> (Vec<&'static Command>, &'w [String]) {
    let (mut among, mut path, mut rest) = (all, vec![], words);
    while let Some((first, after)) = rest.split_first() {
        let Some(found) = among.iter().find(|c| c.name == first) else { break };
        path.push(found);
        (among, rest) = (found.under, after);
    }
    (path, rest)
}
