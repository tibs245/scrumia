use crate::command::{Command, Does};

pub const COMMAND: Command = Command {
    name: "modules",
    says: "The modules this project runs, their versions and where they are",
    example: "scrumia modules",
    does: Does::NotYet,
    under: &[UNREAD, ACCEPT],
};

const UNREAD: Command = Command {
    name: "unread",
    says: "The files of a module a person has to read before it counts",
    example: "scrumia modules unread",
    does: Does::NotYet,
    under: &[],
};

const ACCEPT: Command = Command {
    name: "accept",
    says: "Keep the yes of a person who read a module",
    example: "scrumia modules accept acme/tools:acme-review --said \"I read it\"",
    does: Does::NotYet,
    under: &[],
};
