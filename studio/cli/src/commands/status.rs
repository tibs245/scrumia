use crate::command::{Command, Does};

pub const COMMAND: Command = Command {
    name: "status",
    says: "What the composition of this project looks like",
    example: "scrumia status",
    does: Does::NotYet,
    under: &[],
};
