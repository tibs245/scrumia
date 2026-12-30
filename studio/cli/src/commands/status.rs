use super::rules::{answered, misused, usage};
use crate::command::{Call, Command, Does};
use ::composition::report::{self, Look, Names};
use ::composition::Place;
use std::process::ExitCode;

pub const COMMAND: Command = Command {
    name: "status",
    says: "What the composition of this project looks like",
    example: "scrumia status",
    does: Does::Run(run),
    under: &[],
};

const FORMER_USAGE: &str = include_str!("status/former.txt");

fn run(call: Call) -> ExitCode {
    let former = call.called_as.is_some_and(|name| name != "scrumia");
    let (name, names) = if former { ("compose-status.sh", Names::FORMER) } else { ("scrumia status", Names::COMMAND) };
    match call.args.first() {
        Some(_) if former => usage(FORMER_USAGE),
        Some(word) => misused(name, &format!("unexpected word `{word}`")),
        None => answered(name, report::status(&Place::of("".as_ref()), &Look::of_terminal(name), names)),
    }
}
