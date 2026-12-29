use crate::command::{Call, Command, Does};
use std::process::ExitCode;

pub const COMMAND: Command = Command {
    name: "spec",
    says: "Read, check and change the specs, and look at their maturity",
    example: "scrumia spec find refund",
    does: Does::RunWithItsHelp(run),
    under: &[],
};

fn run(call: Call) -> ExitCode {
    scrumia_spec::cli::answer(call.args.into_iter())
}
