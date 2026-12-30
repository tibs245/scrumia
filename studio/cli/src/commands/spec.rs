use crate::command::{Call, Command, Does};
use std::process::ExitCode;

mod maturity;

pub const COMMAND: Command = Command {
    name: "spec",
    says: "Read, check and change the specs, and look at their maturity",
    example: "scrumia spec find refund",
    does: Does::RunWithItsHelp(run),
    under: &[],
};

fn run(call: Call) -> ExitCode {
    if maturity::is_asked(&call) {
        return maturity::answer(call.args);
    }
    scrumia_spec::cli::answer(call.args.into_iter())
}
