use crate::command::{Command, Does};
use ::composition as _; // Its logic goes there when it is ported.

pub const COMMAND: Command = Command {
    name: "rules",
    says: "The rules that apply to what one is about to do, and the file that holds each",
    example: "scrumia rules implement --app studio",
    does: Does::NotYet,
    under: &[],
};
