use super::rules::{answered, app, helped, misused, read_here, Words};
use crate::command::{Call, Command, Does};
use ::composition::{report, Configuration, Nest, Place, Unreadable};
use std::process::ExitCode;

pub const COMMAND: Command = Command {
    name: "settings",
    says: "The settings of a module, once every layer is read",
    example: "scrumia settings tibs245/scrumia:scrumia-teams",
    does: Does::RunWithItsHelp(run),
    under: &[],
};

const NAME: &str = "scrumia settings";
const OPTIONS: &str = "  --app <name>             as this app has them
  --path <file>            as the app this file belongs to has them
  --legacy <nest>[=<key>]  also read where they used to be, under `settings:`; may be repeated\n";

fn run(call: Call) -> ExitCode {
    if let Some(code) = helped(&call, NAME, &COMMAND, OPTIONS) {
        return code;
    }
    // Its answer is always JSON, so asking for it changes nothing.
    let words = match Words::read(call.args, &["--app", "--path", "--legacy"], &["--json"], 1) {
        Ok(words) => words,
        Err(why) => return misused(NAME, &why),
    };
    let Some(nests) = words.values("--legacy").map(Nest::read).collect::<Option<Vec<_>>>() else {
        return misused(NAME, "--legacy needs a path: --legacy <nest>[=<key>]");
    };
    let key = words.plain.first().map(String::as_str).unwrap_or_default();
    let answer = read(NAME, |_| key.into()).and_then(|read| report::settings(&read, key, &app(&read, &words, NAME), &nests));
    answered(NAME, answer)
}

/// What the project wrote is enough, unless the module came along with another: only finding the
/// modules says so.
pub(super) fn read(name: &str, key: impl Fn(&Configuration) -> String) -> Result<Configuration, Unreadable> {
    let written = Configuration::read(&Place::of("".as_ref()))?;
    let key = key(&written);
    if !key.is_empty() && !written.declarations().any(|d| d.key == key) {
        return read_here(name).map(|read| read.configuration);
    }
    written.notes.iter().for_each(|note| eprintln!("{name}: {note}"));
    Ok(written)
}
