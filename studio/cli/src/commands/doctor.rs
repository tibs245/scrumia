use crate::command::{Command, Does};

pub const COMMAND: Command = Command {
    name: "doctor",
    says: "What is missing or not found on this machine, why, and how to repair it",
    example: "scrumia doctor",
    does: Does::NotYet,
    under: &[],
};
