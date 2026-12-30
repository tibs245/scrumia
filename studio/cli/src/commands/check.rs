use super::rules::{helped, misused, Words};
use crate::command::{Call, Command, Does};
use ::composition::Place;
use std::process::ExitCode;

pub const COMMAND: Command = Command {
    name: "check",
    says: "Everything the composition can check, before a push",
    example: "scrumia check",
    does: Does::RunWithItsHelp(run),
    under: &[],
};

const NAME: &str = "scrumia check";
const OPTIONS: &str = "  --json  the answer as JSON

It checks the composition, what CLAUDE.md claims of it, the specs, and the modules the project
holds. What the project has nothing of is skipped.
Exits 0 when nothing fails, 1 when a check does, 2 when it was asked wrongly.\n";

fn run(call: Call) -> ExitCode {
    if let Some(code) = helped(&call, NAME, &COMMAND, OPTIONS) {
        return code;
    }
    let words = match Words::read(call.args, &[], &["--json"], 0) {
        Ok(words) => words,
        Err(why) => return misused(NAME, &why),
    };
    let checked = ::checkup::check(&Place::of("".as_ref()));
    super::verdict(checked.ok, &if words.has("--json") { checked.json() } else { checked.text() })
}
