use crate::command::{Command, Does};

pub const COMMAND: Command = Command {
    name: "detect",
    says: "Whether a project uses something a rule is about",
    example: "scrumia detect vitest",
    does: Does::Group,
    under: &[VITEST, ZOD, WEB_AUDIENCE],
};

const VITEST: Command = Command {
    name: "vitest",
    says: "Whether an app is tested with Vitest",
    example: "scrumia detect vitest",
    does: Does::NotYet,
    under: &[],
};

const ZOD: Command = Command {
    name: "zod",
    says: "The checks by Zod that are not where data enters",
    example: "scrumia detect zod src",
    does: Does::NotYet,
    under: &[],
};

const WEB_AUDIENCE: Command = Command {
    name: "web-audience",
    says: "The files that call the audience tracker outside its own module",
    example: "scrumia detect web-audience --module src/audience src",
    does: Does::NotYet,
    under: &[],
};
