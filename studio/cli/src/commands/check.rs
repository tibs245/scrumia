use crate::command::{Command, Does};

pub const COMMAND: Command = Command {
    name: "check",
    says: "Everything the composition can check, before a push",
    example: "scrumia check",
    does: Does::NotYet,
    under: &[],
};
