//! Every command, one file each. A tool is ported in its own file: nothing here changes.

mod check;
mod code;
mod detect;
mod doctor;
mod hook;
mod module;
mod modules;
mod rules;
mod settings;
mod spec;
mod status;
mod ticket;

use crate::command::Command;
use std::process::ExitCode;

pub const ALL: &[Command] = &[
    rules::COMMAND,
    modules::COMMAND,
    settings::COMMAND,
    check::COMMAND,
    status::COMMAND,
    doctor::COMMAND,
    spec::COMMAND,
    ticket::COMMAND,
    module::COMMAND,
    code::COMMAND,
    detect::COMMAND,
    hook::COMMAND,
];

/// An answer that says by its exit code whether all is well.
fn verdict(well: bool, text: &str) -> ExitCode {
    let said = crate::say(text);
    if well {
        said
    } else {
        ExitCode::FAILURE
    }
}
