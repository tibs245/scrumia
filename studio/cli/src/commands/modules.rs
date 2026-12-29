use super::rules::{answered, misused, read_here, usage, Words};
use crate::command::{Call, Command, Does};
use ::composition::report::{self, Names};
use ::composition::{accept, Refused};
use std::process::ExitCode;

pub const COMMAND: Command = Command {
    name: "modules",
    says: "The modules this project runs, their versions and where they are",
    example: "scrumia modules",
    does: Does::Run(all),
    under: &[UNREAD, ACCEPT],
};

const UNREAD: Command = Command {
    name: "unread",
    says: "The files of a module a person has to read before it counts",
    example: "scrumia modules unread",
    does: Does::Run(unread),
    under: &[],
};

const ACCEPT: Command = Command {
    name: "accept",
    says: "Keep the yes of a person who read a module",
    example: "scrumia modules accept acme/tools:acme-review --said \"I read it\"",
    does: Does::Run(accepted),
    under: &[],
};

const NAME: &str = "scrumia modules";
/// Its former name, and what it answers a wrong question with.
const FORMER: &str = "scrumia-accept-module";
const FORMER_USAGE: &str = "usage: scrumia-accept-module <source>:<module> --said \"<their words>\" [--seen <mark>]\n";

fn all(call: Call) -> ExitCode {
    match Words::read(call.args, &[], &["--json"], 0) {
        Err(why) => misused(NAME, &why),
        Ok(words) => answered(NAME, read_here(NAME).map(|read| report::modules(&read, words.has("--json"), Names::COMMAND))),
    }
}

fn unread(call: Call) -> ExitCode {
    match Words::read(call.args, &[], &["--json"], 0) {
        Err(why) => misused("scrumia modules unread", &why),
        Ok(words) => answered(NAME, read_here(NAME).map(|read| report::unread(&read, words.has("--json"), Names::COMMAND))),
    }
}

fn accepted(call: Call) -> ExitCode {
    let former = call.called_as.is_some_and(|name| name != "scrumia");
    let (name, names) = if former { (FORMER, Names::FORMER) } else { ("scrumia modules accept", Names::COMMAND) };
    let wrong = |why: &str| if former { usage(FORMER_USAGE) } else { misused(name, why) };
    let words = match Words::read(call.args, &["--said", "--seen"], &[], 1) {
        Ok(words) => words,
        Err(why) => return wrong(&why),
    };
    let Some(key) = words.plain.first().filter(|key| !key.is_empty()) else {
        return wrong("name the module, as `scrumia modules unread` does");
    };
    let said = words.value("--said").unwrap_or_default();
    if said.trim().is_empty() {
        return answered(name, Ok(report::accepted(key, Err::<&str, _>(Refused::NoWords), names)));
    }
    let seen = words.value("--seen").filter(|mark| !mark.is_empty());
    answered(name, read_here(name).map(|read| report::accepted(key, accept(&read, key, said, seen, &today()), names)))
}

fn today() -> String {
    let now = std::time::SystemTime::now().duration_since(std::time::UNIX_EPOCH).map_or(0, |d| d.as_secs());
    scrumia_spec::decision::date((now / 86_400) as i64)
}
