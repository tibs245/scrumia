//! The tools of ScrumIA as one command. It reads the words and prints; the libraries know.

mod command;
mod commands;
mod help;
mod launch;

use command::{Call, Does};
use launch::Launch;
use std::process::ExitCode;

/// What the published names expect of a command that was asked wrongly.
const MISUSED: u8 = 2;

/// A reader such as `head` may close the pipe early; that is not a failure.
fn say(text: &str) -> ExitCode {
    let _ = std::io::Write::write_all(&mut std::io::stdout(), text.as_bytes());
    ExitCode::SUCCESS
}

fn main() -> ExitCode {
    let words = match std::env::args_os().skip(1).map(std::ffi::OsString::into_string).collect::<Result<Vec<_>, _>>() {
        Ok(words) => words,
        // Not `MISUSED`: a hook gives the folder of its module, and that code would refuse every write.
        Err(word) => {
            eprintln!("scrumia: {} is not readable text", word.display());
            return ExitCode::FAILURE;
        }
    };
    let launch = match Launch::read(words) {
        Ok(launch) => launch,
        Err(e) => {
            eprintln!("scrumia: {e}");
            return ExitCode::from(MISUSED);
        }
    };
    match launch.refusal(env!("CARGO_PKG_VERSION")) {
        Some(why) => {
            eprintln!("scrumia: {why}");
            ExitCode::FAILURE
        }
        None => answer(launch),
    }
}

fn answer(launch: Launch) -> ExitCode {
    let first = launch.words.first().map_or("--help", String::as_str);
    if help::is_asked(first) {
        return say(&help::whole());
    }
    if matches!(first, "--version" | "-V") {
        return say(concat!("scrumia ", env!("CARGO_PKG_VERSION"), "\n"));
    }
    let (path, rest) = command::find(commands::ALL, &launch.words);
    let names = std::iter::once("scrumia").chain(path.iter().map(|c| c.name)).collect::<Vec<_>>().join(" ");
    let Some(asked) = path.last() else { return unknown(&names, first) };
    let former = launch.by_its_former_name();
    let call = || Call { args: rest.to_vec(), called_from: launch.called_from.clone(), called_as: launch.called_as.clone() };
    match (asked.does, rest.first().map(String::as_str)) {
        (Does::RunWithItsHelp(run), _) => run(call()),
        (Does::Run(run) | Does::GroupWithFormerName(run), _) if former => run(call()),
        (_, Some(word)) if help::is_asked(word) => say(&help::of(&names, asked)),
        (Does::Run(run), _) => run(call()),
        (Does::Group | Does::GroupWithFormerName(_), None) => say(&help::of(&names, asked)),
        (Does::Group | Does::GroupWithFormerName(_), Some(word)) => unknown(&names, word),
        (Does::NotYet, _) => {
            eprintln!("{names}: not available yet");
            ExitCode::FAILURE
        }
    }
}

fn unknown(names: &str, word: &str) -> ExitCode {
    eprintln!("{names}: unknown command `{word}`: `{names} --help` lists them");
    ExitCode::from(MISUSED)
}
