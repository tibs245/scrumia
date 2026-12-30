use super::rules::{helped, misused, Words};
use crate::command::{Call, Command, Does};
use ::checkup::Command as Installed;
use ::composition::Place;
use std::process::ExitCode;

pub const COMMAND: Command = Command {
    name: "doctor",
    says: "What is missing or not found on this machine, why, and how to repair it",
    example: "scrumia doctor",
    does: Does::RunWithItsHelp(run),
    under: &[],
};

const NAME: &str = "scrumia doctor";
const OPTIONS: &str = "  --json  the answer as JSON

It looks for the command itself, Git, the modules the project declares and its tracker, and
changes nothing.
Exits 0 when nothing is missing, 1 when something is to repair, 2 when it was asked wrongly.\n";

fn run(call: Call) -> ExitCode {
    if let Some(code) = helped(&call, NAME, &COMMAND, OPTIONS) {
        return code;
    }
    let words = match Words::read(call.args, &[], &["--json"], 0) {
        Ok(words) => words,
        Err(why) => return misused(NAME, &why),
    };
    let found = ::checkup::doctor(&Place::of("".as_ref()), &Installed::of_environment());
    super::verdict(found.ok, &if words.has("--json") { found.json() } else { found.text() })
}
