use crate::command::{Call, Command, Does};
use crate::help;
use ::composition::report::{self, Answer, Line, Names};
use ::composition::{Composition, Configuration, Place, Unreadable};
use std::io::Write;
use std::process::ExitCode;

mod former;
mod words;

pub(super) use words::Words;

pub const COMMAND: Command = Command {
    name: "rules",
    says: "The rules that apply to what one is about to do, and the file that holds each",
    example: "scrumia rules implement --app studio",
    does: Does::RunWithItsHelp(run),
    under: &[],
};

const NAME: &str = "scrumia rules";
const OPTIONS: &str = "  --list         every register there is, in the place of one
  --app <name>   with the modules of this app
  --path <file>  with those of the app this file belongs to
  --json         the answer as JSON\n";

fn run(call: Call) -> ExitCode {
    if let Some(code) = helped(&call, NAME, &COMMAND, OPTIONS) {
        return code;
    }
    // `scrumia-extends` asked everything of a composition by one name, each thing by an option.
    if call.called_as.as_deref().is_some_and(|name| name != "scrumia") {
        return former::run(&call.args);
    }
    let words = match Words::read(call.args, &["--app", "--path"], &["--list", "--json"], 1) {
        Ok(words) => words,
        Err(why) => return misused(NAME, &why),
    };
    let asked = words.plain.first();
    if words.has("--list") == asked.is_some() {
        return misused(NAME, "name one register, or ask for all of them with --list");
    }
    answered(
        NAME,
        read_here(NAME).map(|read| match asked {
            Some(register) => {
                let app = app(&read.configuration, &words, NAME);
                report::rules(&read, register, &app, words.has("--json"), Names::COMMAND)
            }
            None => report::registers(&read, words.has("--json")),
        }),
    )
}

/// The help of a command with its options, when it is asked; a former name keeps its own.
pub(super) fn helped(call: &Call, names: &str, command: &Command, options: &str) -> Option<ExitCode> {
    let former = call.called_as.as_deref().is_some_and(|name| name != "scrumia");
    if former || !call.args.iter().any(|word| help::is_asked(word)) {
        return None;
    }
    Some(crate::say(&format!("{}\n{options}", help::of(names, command))))
}

/// The composition of the folder one is in; what it has to say of the way it is written is said.
pub(super) fn read_here(name: &str) -> Result<Composition, Unreadable> {
    let read = Composition::read(&Place::of("".as_ref()))?;
    read.notes.iter().for_each(|note| eprintln!("{name}: {note}"));
    Ok(read)
}

/// The app that is named, or the one a file belongs to; empty for the project as a whole.
pub(super) fn app(read: &Configuration, words: &Words, name: &str) -> String {
    let Some(path) = words.value("--path").filter(|p| !p.is_empty()) else { return words.value("--app").unwrap_or_default().into() };
    let app = read.app_of(path);
    if app.is_none() {
        eprintln!("{name}: no app in {} covers {path} — only the project-wide modules apply", read.file.display());
    }
    app.unwrap_or_default().into()
}

pub(super) fn answered(name: &str, answer: Result<Answer, Unreadable>) -> ExitCode {
    let answer = match answer {
        Ok(answer) => answer,
        Err(why) => {
            // A former name says what it always said.
            let next = if name.starts_with("scrumia ") { ": `scrumia doctor` says how to repair it" } else { "" };
            eprintln!("{name}: {why}{next}");
            return ExitCode::FAILURE;
        }
    };
    let mut out = std::io::stdout().lock();
    for line in &answer.lines {
        // A reader such as `head` may close the pipe early; that is not a failure.
        match line {
            Line::Out(text) => drop(out.write_all(text.as_bytes())),
            Line::Note(text) => eprintln!("{name}: {text}"),
            Line::Beside(text) => eprintln!("{text}"),
        }
    }
    if answer.failed {
        ExitCode::FAILURE
    } else {
        ExitCode::SUCCESS
    }
}

pub(super) fn misused(name: &str, why: &str) -> ExitCode {
    eprintln!("{name}: {why}: `{name} --help` shows how");
    ExitCode::from(crate::MISUSED)
}

/// The usage a former name answers a wrong question with, as it always did.
pub(super) fn usage(text: &str) -> ExitCode {
    eprint!("{text}");
    ExitCode::from(crate::MISUSED)
}
