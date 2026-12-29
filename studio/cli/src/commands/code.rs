use crate::command::{Command, Does};
use ::code as _; // Its logic goes there when it is ported.

pub const COMMAND: Command = Command {
    name: "code",
    says: "What the design rules ask of the code of an app",
    example: "scrumia code place studio",
    does: Does::Group,
    under: &[PLACE, VOCABULARY],
};

const PLACE: Command = Command {
    name: "place",
    says: "The files that are not beside what uses them",
    example: "scrumia code place studio",
    does: Does::NotYet,
    under: &[],
};

const VOCABULARY: Command = Command {
    name: "vocabulary",
    says: "The words of one language in rules that must hold for all of them",
    example: "scrumia code vocabulary",
    does: Does::NotYet,
    under: &[],
};
