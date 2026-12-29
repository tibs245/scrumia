use crate::command::{Command, Does};

pub const COMMAND: Command = Command {
    name: "settings",
    says: "The settings of a module, once every layer is read",
    example: "scrumia settings tibs245/scrumia:scrumia-teams",
    does: Does::NotYet,
    under: &[],
};
