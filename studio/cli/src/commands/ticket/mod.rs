mod model;

use crate::command::{Command, Does};
use ::tracker as _; // Its logic goes there when it is ported.

pub const COMMAND: Command = Command {
    name: "ticket",
    says: "The tickets of the project, whatever its tracker",
    example: "scrumia ticket ready",
    does: Does::Group,
    under: &[READ, FIND, MOVE, READY, OVERLAP, EPIC, ISSUES, BUGS, COLUMNS, DOCTOR, model::COMMAND],
};

const READ: Command =
    Command { name: "read", says: "The tickets of the board, by column", example: "scrumia ticket read", does: Does::NotYet, under: &[] };

const FIND: Command = Command {
    name: "find",
    says: "One ticket, and where it stands on the board",
    example: "scrumia ticket find 42",
    does: Does::NotYet,
    under: &[],
};

const MOVE: Command = Command {
    name: "move",
    says: "Put a ticket at another step",
    example: "scrumia ticket move 42 in_progress",
    does: Does::NotYet,
    under: &[],
};

const READY: Command =
    Command { name: "ready", says: "The tickets that can start now", example: "scrumia ticket ready", does: Does::NotYet, under: &[] };

const OVERLAP: Command = Command {
    name: "overlap",
    says: "The tickets of a milestone that would change the same places",
    example: "scrumia ticket overlap --milestone v2",
    does: Does::NotYet,
    under: &[],
};

const EPIC: Command =
    Command { name: "epic", says: "An epic and the tickets under it", example: "scrumia ticket epic 40", does: Does::NotYet, under: &[] };

const ISSUES: Command = Command {
    name: "issues",
    says: "Tickets looked for by their words, open or closed",
    example: "scrumia ticket issues --search refund",
    does: Does::NotYet,
    under: &[],
};

const BUGS: Command =
    Command { name: "bugs", says: "The bugs, by feature", example: "scrumia ticket bugs --recent", does: Does::NotYet, under: &[] };

const COLUMNS: Command = Command {
    name: "columns",
    says: "The columns of the board and how the tracker names them",
    example: "scrumia ticket columns",
    does: Does::NotYet,
    under: &[],
};

const DOCTOR: Command = Command {
    name: "doctor",
    says: "Whether the tracker answers, and what is missing",
    example: "scrumia ticket doctor",
    does: Does::NotYet,
    under: &[],
};
