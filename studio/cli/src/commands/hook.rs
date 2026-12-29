use crate::command::{Command, Does};

pub const COMMAND: Command = Command {
    name: "hook",
    says: "What the hooks of the modules run; a person has no use for it",
    example: "scrumia hook state-files",
    does: Does::Group,
    under: &[MEMORY_WRITE, STATE_FILES],
};

const MEMORY_WRITE: Command = Command {
    name: "memory-write",
    says: "Says where a thing learned belongs, when an agent writes to its memory",
    example: "scrumia hook memory-write",
    does: Does::NotYet,
    under: &[],
};

const STATE_FILES: Command = Command {
    name: "state-files",
    says: "Refuses a file that would keep the state of the project in the repository",
    example: "scrumia hook state-files",
    does: Does::NotYet,
    under: &[],
};
