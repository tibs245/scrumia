use super::rules::{helped, misused, Words};
use crate::command::{Call, Command, Does};
use ::code::place::Folders;
use ::code::{place, vocabulary, Unanswered};
use std::path::Path;
use std::process::ExitCode;

pub const COMMAND: Command = Command {
    name: "code",
    says: "What the design rules ask of the code of an app",
    example: "scrumia code place studio",
    does: Does::Group,
    under: &[PLACE, VOCABULARY],
};

const PLACE: Command = Command {
    name: "place",
    says: "The files that are not beside what uses them",
    example: "scrumia code place studio",
    does: Does::RunWithItsHelp(placed),
    under: &[],
};

const VOCABULARY: Command = Command {
    name: "vocabulary",
    says: "The words of one language in rules that must hold for all of them",
    example: "scrumia code vocabulary plugins/my-module",
    does: Does::RunWithItsHelp(worded),
    under: &[],
};

const PLACE_NAME: &str = "scrumia code place";
const PLACE_OPTIONS: &str = "  <folder>              the folder of the app; here when none is named
  --generic <folder>    a folder meant for everyone, from that one; may be repeated
  --assembles <folder>  a folder that only puts the others together; may be repeated
  --json                the answer as JSON

Exits 0 when all are in place, 1 when a file is not, 2 when it could not tell.\n";

const VOCABULARY_NAME: &str = "scrumia code vocabulary";
const VOCABULARY_OPTIONS: &str = "  <folder>  the folder of the module that holds the rules; here when none is named
  --json    the answer as JSON

Exits 0 when no word is found, 1 when one is, 2 when it could not tell.\n";

/// The help `scrumia-place` always had; its first lines are what it answers a wrong word with.
const FORMER_HELP: &str = include_str!("code/former.txt");

/// None when the command was asked by its own name.
fn former(call: &Call) -> Option<&str> {
    call.called_as.as_deref().filter(|name| *name != "scrumia")
}

fn placed(call: Call) -> ExitCode {
    if let Some(code) = helped(&call, PLACE_NAME, &PLACE, PLACE_OPTIONS) {
        return code;
    }
    let former = former(&call).map(ToString::to_string);
    let name = former.as_deref().unwrap_or(PLACE_NAME);
    if former.is_some() && call.args.iter().any(|word| matches!(word.as_str(), "-h" | "--help")) {
        return crate::say(FORMER_HELP);
    }
    let words = match Words::read(call.args.into_iter().flat_map(apart).collect(), &["--generic", "--assembles"], &["--json"], 1) {
        Ok(words) => words,
        Err(why) if former.is_some() => {
            let usage = FORMER_HELP.split("\n\n").next().unwrap_or_default();
            eprintln!("{usage}\n{name}: error: {why}");
            return ExitCode::from(crate::MISUSED);
        }
        Err(why) => return misused(name, &why),
    };
    let all = |option| words.values(option).map(Into::into).collect();
    let folders = Folders { generic: all("--generic"), assembles: all("--assembles") };
    let folder = words.plain.first().map_or(".", String::as_str);
    let read = place::check(Path::new(folder), &folders);
    answered(name, read.and_then(|p| Ok((if words.has("--json") { p.json()? } else { p.text() }, p.all_in_place()))))
}

/// `--generic=ui` as `--generic ui`, and nothing for the `--` that may come before the folder.
fn apart(word: String) -> Vec<String> {
    match word.split_once('=') {
        Some((option @ ("--generic" | "--assembles"), folder)) => vec![option.into(), folder.into()],
        _ if word == "--" => vec![],
        _ => vec![word],
    }
}

fn worded(call: Call) -> ExitCode {
    if let Some(name) = former(&call) {
        // It reads the module it is published by, whatever it is given.
        let module = call.called_from.as_deref().unwrap_or(Path::new("."));
        return answered(name, vocabulary::check(module).map(|v| (v.text(name), v.found.is_empty())));
    }
    if let Some(code) = helped(&call, VOCABULARY_NAME, &VOCABULARY, VOCABULARY_OPTIONS) {
        return code;
    }
    let words = match Words::read(call.args, &[], &["--json"], 1) {
        Ok(words) => words,
        Err(why) => return misused(VOCABULARY_NAME, &why),
    };
    let read = vocabulary::check(Path::new(words.plain.first().map_or(".", String::as_str)));
    answered(
        VOCABULARY_NAME,
        read.and_then(|v| {
            let text = match v.found.is_empty() {
                _ if words.has("--json") => v.json()?,
                true => format!("{} files read: no word of one language.\n", v.read),
                false => v.text(VOCABULARY_NAME),
            };
            Ok((text, v.found.is_empty()))
        }),
    )
}

/// The text to print, and whether all is well. Not having been able to tell has its own exit code.
fn answered(name: &str, answer: Result<(String, bool), Unanswered>) -> ExitCode {
    match answer {
        Ok((text, well)) => {
            let _ = crate::say(&text); // Its exit code is that of an answer; the verdict has its own.
            if well {
                ExitCode::SUCCESS
            } else {
                ExitCode::FAILURE
            }
        }
        Err(why) => {
            eprintln!("{name}: {why}");
            ExitCode::from(crate::MISUSED)
        }
    }
}
