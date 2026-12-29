use super::rules::{answered, app, misused, read_here, Words};
use crate::command::{Call, Command, Does};
use ::composition::{report, Nest};
use std::process::ExitCode;

pub const COMMAND: Command = Command {
    name: "settings",
    says: "The settings of a module, once every layer is read",
    example: "scrumia settings tibs245/scrumia:scrumia-teams",
    does: Does::Run(run),
    under: &[],
};

const NAME: &str = "scrumia settings";

fn run(call: Call) -> ExitCode {
    // Its answer is always JSON, so asking for it changes nothing.
    let words = match Words::read(call.args, &["--app", "--path", "--legacy"], &["--json"], 1) {
        Ok(words) => words,
        Err(why) => return misused(NAME, &why),
    };
    let Some(nests) = words.values("--legacy").map(Nest::read).collect::<Option<Vec<_>>>() else {
        return misused(NAME, "--legacy needs a path: --legacy <nest>[=<key>]");
    };
    let key = words.plain.first().map(String::as_str).unwrap_or_default();
    answered(NAME, read_here(NAME).and_then(|read| report::settings(&read, key, &app(&read, &words, NAME), &nests)))
}
