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
