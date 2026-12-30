use super::rules::{answered, helped, misused, read_here, usage, Words};
use crate::command::{Call, Command, Does};
use ::composition::report::{self, Names};
use ::composition::{accept, today, Refused};
use std::process::ExitCode;

pub const COMMAND: Command = Command {
    name: "modules",
    says: "The modules this project runs, their versions and where they are",
    example: "scrumia modules",
    does: Does::RunWithItsHelp(all),
    under: &[UNREAD, ACCEPT],
};

const UNREAD: Command = Command {
    name: "unread",
    says: "The files of a module a person has to read before it counts",
    example: "scrumia modules unread",
    does: Does::RunWithItsHelp(unread),
    under: &[],
};

const ACCEPT: Command = Command {
    name: "accept",
    says: "Keep the yes of a person who read a module",
    example: "scrumia modules accept acme/tools:acme-review --said \"I read it\"",
    does: Does::RunWithItsHelp(accepted),
    under: &[],
};

const NAME: &str = "scrumia modules";
const JSON: &str = "  --json  the answer as JSON\n";
const ACCEPT_OPTIONS: &str = "  --said <words>  what the person said, which is required
  --seen <mark>   the `mark` of `scrumia modules unread --json`: refused if the module changed since
  --json          the answer as JSON\n";
/// Its former name, and what it answers a wrong question with.
const FORMER: &str = "scrumia-accept-module";
const FORMER_USAGE: &str = "usage: scrumia-accept-module <source>:<module> --said \"<their words>\" [--seen <mark>]\n";

fn all(call: Call) -> ExitCode {
    if let Some(code) = helped(&call, NAME, &COMMAND, JSON) {
        return code;
    }
    match Words::read(call.args, &[], &["--json"], 1) {
        Err(why) => misused(NAME, &why),
        Ok(Words { plain, .. }) if !plain.is_empty() => crate::unknown(NAME, &plain[0]),
        Ok(words) => answered(NAME, read_here(NAME).map(|read| report::modules(&read, words.has("--json"), Names::COMMAND))),
    }
}

fn unread(call: Call) -> ExitCode {
    if let Some(code) = helped(&call, "scrumia modules unread", &UNREAD, JSON) {
        return code;
    }
    match Words::read(call.args, &[], &["--json"], 0) {
        Err(why) => misused("scrumia modules unread", &why),
        Ok(words) => answered(NAME, read_here(NAME).map(|read| report::unread(&read, words.has("--json"), Names::COMMAND))),
    }
}

fn accepted(call: Call) -> ExitCode {
    if let Some(code) = helped(&call, "scrumia modules accept", &ACCEPT, ACCEPT_OPTIONS) {
        return code;
    }
    let former = call.called_as.is_some_and(|name| name != "scrumia");
    let (name, names) = if former { (FORMER, Names::FORMER) } else { ("scrumia modules accept", Names::COMMAND) };
    let wrong = |why: &str| if former { usage(FORMER_USAGE) } else { misused(name, why) };
    let words = match Words::read(call.args, &["--said", "--seen"], if former { &[] } else { &["--json"] }, 1) {
        Ok(words) => words,
        Err(why) => return wrong(&why),
    };
    let Some(key) = words.plain.first().filter(|key| !key.is_empty()) else {
        return wrong("name the module, as `scrumia modules unread` does");
    };
    let said = words.value("--said").unwrap_or_default();
    if said.trim().is_empty() {
        return answered(name, Ok(report::accepted(key, Err::<&str, _>(Refused::NoWords), false, names)));
    }
    let seen = words.value("--seen").filter(|mark| !mark.is_empty());
    answered(name, read_here(name).map(|read| report::accepted(key, accept(&read, key, said, seen, &today()), words.has("--json"), names)))
}
