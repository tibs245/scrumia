use super::rules::{answered, helped, misused, usage, Words};
use crate::command::{Call, Command, Does};
use ::composition::report::{self, Look, Names};
use ::composition::Place;
use std::process::ExitCode;

pub const COMMAND: Command = Command {
    name: "status",
    says: "What the composition of this project looks like",
    example: "scrumia status",
    does: Does::RunWithItsHelp(run),
    under: &[],
};

const NAME: &str = "scrumia status";
const JSON: &str = "  --json  the answer as JSON, with what is missing here under `notes`\n";
const FORMER_USAGE: &str = include_str!("status/former.txt");

fn run(call: Call) -> ExitCode {
    if let Some(code) = helped(&call, NAME, &COMMAND, JSON) {
        return code;
    }
    let place = Place::of("".as_ref());
    let drawn = |name: &str, names| answered(name, report::status(&place, &Look::of_terminal(name), names));
    if call.called_as.is_some_and(|name| name != "scrumia") {
        return if call.args.is_empty() { drawn("compose-status.sh", Names::FORMER) } else { usage(FORMER_USAGE) };
    }
    match Words::read(call.args, &[], &["--json"], 0) {
        Err(why) => misused(NAME, &why),
        Ok(words) if words.has("--json") => answered(NAME, report::status_as_json(&place)),
        Ok(_) => {
            // A configuration that cannot be read is said by the report itself.
            report::told_of_modules(&place).unwrap_or_default().iter().for_each(|note| eprintln!("{NAME}: {note}"));
            drawn(NAME, Names::COMMAND)
        }
    }
}
