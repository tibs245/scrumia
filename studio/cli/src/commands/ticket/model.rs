use super::{former, Question};
use crate::command::{Call, Command, Does};
use crate::commands::rules::{answered, helped, misused, usage, Words};
use crate::commands::settings;
use ::composition::{signed, Configuration, Place};
use ::model_choice::{answer, refusal, Asked};
use ::tracker::{ask, Module};
use std::process::ExitCode;

pub const COMMAND: Command = Command {
    name: "model",
    says: "The model a ticket runs on",
    example: "scrumia ticket model 42",
    does: Does::RunWithItsHelp(run),
    under: &[],
};

const NAME: &str = "scrumia ticket model";
const OPTIONS: &str = "  --scope <size>  S, M, L or XL, in the place of a ticket
  --risk <risk>   low, medium, high or critical, with --scope\n";
const FORMER: &str = "scrumia-pick-model";
const FORMER_USAGE: &str = include_str!("model/former.txt");

/// The module the policy belongs to, when none says it is the one asked.
const MODULE: (&str, &str) = ("scrumia-teams", "tibs245/scrumia");

fn run(call: Call) -> ExitCode {
    // The board never had this one: it has a former name of its own.
    if call.called_as.as_deref() == Some(former::NAME) {
        return former::none_of_them(call);
    }
    if let Some(code) = helped(&call, NAME, &COMMAND, OPTIONS) {
        return code;
    }
    let former = call.called_as.as_deref().is_some_and(|name| name != "scrumia");
    let (name, reader) = if former { (FORMER, "scrumia-extends") } else { (NAME, "scrumia settings") };
    // Its answer is always JSON, so asking for it changes nothing.
    let alone: &[&str] = if former { &[] } else { &["--json"] };
    let asked = match Words::read(call.args, &["--scope", "--risk"], alone, 1).and_then(|words| read(&words)) {
        Ok(asked) => asked,
        Err(_) if former => return usage(FORMER_USAGE),
        Err(why) => return misused(name, &why),
    };
    // Only a module that publishes a name of its own for this is the one whose policy it is.
    let (module, source) = call.called_from.filter(|_| former).map(|root| signed(&root)).unwrap_or((MODULE.0.into(), MODULE.1.into()));
    let key = |read: &Configuration| read.key_of(&module, &source);
    match settings::read(reader, key) {
        Ok(read) => answered(name, Ok(answer(&read, &key(&read), &asked, reader, find))),
        Err(why) => {
            let _ = crate::say(&refusal(&why.into())); // A refusal has its own exit code.
            if !former {
                eprintln!("{NAME}: `scrumia doctor` says how to repair the configuration");
            }
            ExitCode::FAILURE
        }
    }
}

fn read(words: &Words) -> Result<Asked, String> {
    let ticket = words.plain.first().cloned();
    let value = |option| words.value(option).unwrap_or_default().to_string();
    let asked = Asked { ticket, scope: value("--scope"), risk: value("--risk") };
    // An empty one comes from a variable that was never set, and is not a ticket nobody named.
    if asked.ticket.as_ref().map_or(asked.scope.is_empty(), String::is_empty) {
        return Err("name a ticket, or a size with --scope".into());
    }
    Ok(asked)
}

/// The ticket as the tracker of the project gives it, in JSON.
fn find(ticket: &str) -> String {
    ask(&Place::of("".as_ref()), Module::Composed, &Question::Find { ticket: ticket.into() }).text
}
