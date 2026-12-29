use crate::command::{Command, Does};
use ::model_choice as _; // Its logic goes there when it is ported.

pub const COMMAND: Command =
    Command { name: "model", says: "The model a ticket runs on", example: "scrumia ticket model 42", does: Does::NotYet, under: &[] };
