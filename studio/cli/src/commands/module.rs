use crate::command::{Command, Does};
use ::module_check as _; // Its logic goes there when it is ported.

pub const COMMAND: Command = Command {
    name: "module",
    says: "What one needs to write a module",
    example: "scrumia module check plugins/my-module",
    does: Does::Group,
    under: &[CHECK],
};

const CHECK: Command = Command {
    name: "check",
    says: "Whether a module has the anatomy every module has",
    example: "scrumia module check plugins/my-module",
    does: Does::NotYet,
    under: &[],
};
