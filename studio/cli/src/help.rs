//! The help, written from the commands themselves: none can be missing from it.

use crate::command::Command;
use crate::commands;

pub fn is_asked(word: &str) -> bool {
    matches!(word, "help" | "--help" | "-h")
}

pub fn whole() -> String {
    format!(
        "scrumia <command>: the tools of ScrumIA\n\n{}\n`scrumia <command> --help` says more of one; `scrumia --version` says which version this is.\n",
        list(commands::ALL)
    )
}

/// Of one command, by the names that lead to it.
pub fn of(names: &str, command: &Command) -> String {
    let own = format!("{names}: {}\n\n  {}\n", command.says, command.example);
    if command.under.is_empty() {
        return own;
    }
    format!("{own}\n{}", list(command.under))
}

fn list(commands: &[Command]) -> String {
    let width = commands.iter().map(|c| c.name.len()).max().unwrap_or(0);
    commands.iter().map(|c| format!("  {:width$}  {}{}\n  {:width$}  {}\n", c.name, c.says, under(c), "", c.example)).collect()
}

fn under(command: &Command) -> String {
    if command.under.is_empty() {
        return String::new();
    }
    format!(" ({})", command.under.iter().map(|c| c.name).collect::<Vec<_>>().join(", "))
}
