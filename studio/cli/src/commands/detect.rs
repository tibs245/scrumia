use super::rules::{helped, misused, usage, Words};
use crate::command::{Call, Command, Does};
use ::code::{boundaries, tracker_calls, vitest, Unanswered};
use ::composition::Place;
use std::path::PathBuf;
use std::process::ExitCode;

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
    does: Does::RunWithItsHelp(tested),
    under: &[],
};

const ZOD: Command = Command {
    name: "zod",
    says: "The checks by Zod that are not where data enters",
    example: "scrumia detect zod src",
    does: Does::RunWithItsHelp(checked),
    under: &[],
};

const WEB_AUDIENCE: Command = Command {
    name: "web-audience",
    says: "The files that call the audience tracker outside its own module",
    example: "scrumia detect web-audience --module src/audience src",
    does: Does::RunWithItsHelp(measured),
    under: &[],
};

const VITEST_NAME: &str = "scrumia detect vitest";
const VITEST_OPTIONS: &str = "  <folder>  the folder of the app; the project when none is named
  --json    the answer as JSON

Exits 0 when Vitest is in its package.json and it has a test, 1 when not, 2 when it could not tell.\n";

const ZOD_NAME: &str = "scrumia detect zod";
const ZOD_OPTIONS: &str = "  <path>...     the files and folders to read
  --window <n>  how many lines above a check the entry of the data is looked for; 25 without it
  --json        one JSON object on each line

It reads text and follows no value: a check it suspects is one to look at.
Exits 0 when all are where data enters, 1 when it could not tell, 2 when asked wrongly, 3 when one is not.\n";
const FORMER_ZOD: &str = include_str!("detect/boundaries.txt");

const WEB_AUDIENCE_NAME: &str = "scrumia detect web-audience";
const WEB_AUDIENCE_OPTIONS: &str = "  <folder>           the folder of the sources
  --module <folder>  the one module that may call the tracker
  --queue <name>     what a call holds; _paq without it
  --json             the answer as JSON

It reads text: a call by another name is not found.
Exits 0 when no file is outside, 1 when it could not tell, 2 when asked wrongly, 3 when one is.\n";
const FORMER_WEB_AUDIENCE: &str = include_str!("detect/tracker.txt");

/// What was asked to be found is there.
const FOUND: u8 = 3;

/// The former name without the end of its file, as it signs what it says.
fn former(call: &Call) -> Option<String> {
    let name = call.called_as.as_deref().filter(|name| *name != "scrumia")?;
    Some(name.trim_end_matches(".sh").into())
}

fn tested(call: Call) -> ExitCode {
    if let Some(code) = helped(&call, VITEST_NAME, &VITEST, VITEST_OPTIONS) {
        return code;
    }
    // It was always asked without a word, and answers by its exit code alone.
    let former = former(&call);
    let words = match Words::read(if former.is_some() { vec![] } else { call.args }, &[], &["--json"], 1) {
        Ok(words) => words,
        Err(why) => return misused(VITEST_NAME, &why),
    };
    match vitest::used(&words.plain.first().map_or_else(here, Into::into)) {
        Err(why) => not_told(former.as_deref().unwrap_or(VITEST_NAME), &why, crate::MISUSED),
        Ok(used) => {
            let text = match used {
                _ if former.is_some() => String::new(),
                _ if words.has("--json") => format!("{{\"vitest\": {used}}}\n"),
                true => "Tested with Vitest.\n".into(),
                false => "Not tested with Vitest.\n".into(),
            };
            told(&text, if used { 0 } else { 1 })
        }
    }
}

/// The project whose configuration is read, or the folder one is in.
fn here() -> PathBuf {
    let place = Place::of("".as_ref());
    if place.config.is_file() {
        place.project()
    } else {
        ".".into()
    }
}

fn checked(call: Call) -> ExitCode {
    if let Some(code) = helped(&call, ZOD_NAME, &ZOD, ZOD_OPTIONS) {
        return code;
    }
    let former = former(&call);
    let wrong = |why: &str| if former.is_some() { usage(FORMER_ZOD) } else { misused(ZOD_NAME, why) };
    let words = match Words::read(call.args, &["--window"], &["--json"], usize::MAX) {
        Ok(words) => words,
        Err(why) => return wrong(&why),
    };
    if words.plain.is_empty() {
        return wrong("name a file or a folder");
    }
    let Ok(window) = words.value("--window").map_or(Ok(boundaries::WINDOW), str::parse) else {
        return wrong("--window takes a number of lines");
    };
    let json = words.has("--json");
    let read = boundaries::sorted(&words.plain, window);
    match read.and_then(|all| Ok((if json { boundaries::json(&all)? } else { boundaries::text(&all) }, boundaries::any_suspect(&all)))) {
        Err(why) => not_told(former.as_deref().unwrap_or(ZOD_NAME), &why, 1),
        Ok((text, false)) => told(&text, 0),
        Ok((text, true)) => {
            let code = told(&text, FOUND);
            if !json {
                eprintln!("\nVerdicts are heuristic. An \"internal-suspect\" call may cross a boundary\nthrough a helper this script cannot follow — verify before removing it.");
            }
            code
        }
    }
}

fn measured(call: Call) -> ExitCode {
    if let Some(code) = helped(&call, WEB_AUDIENCE_NAME, &WEB_AUDIENCE, WEB_AUDIENCE_OPTIONS) {
        return code;
    }
    let former = former(&call);
    let wrong = |why: &str| if former.is_some() { usage(FORMER_WEB_AUDIENCE) } else { misused(WEB_AUDIENCE_NAME, why) };
    // The former name took the last folder of several, and knew no `--json`.
    let (alone, most): (&[&str], usize) = if former.is_some() { (&[], usize::MAX) } else { (&["--json"], 1) };
    let words = match Words::read(call.args, &["--module", "--queue"], alone, most) {
        Ok(words) => words,
        Err(why) => return wrong(&why),
    };
    let given = |word: Option<&str>| word.filter(|w| !w.is_empty()).map(ToString::to_string);
    let Some(module) = given(words.value("--module")) else { return wrong("name the module that owns the tracker, with --module") };
    let Some(root) = given(words.plain.last().map(String::as_str)) else { return wrong("name the folder of the sources") };
    let outside = tracker_calls::outside(&module, &root, words.value("--queue").unwrap_or(tracker_calls::QUEUE));
    let text =
        |all: &[String]| if words.has("--json") { tracker_calls::json(all) } else { Ok(all.iter().map(|f| format!("{f}\n")).collect()) };
    match outside.and_then(|all| Ok((text(&all)?, all.is_empty()))) {
        Err(why) => not_told(former.as_deref().unwrap_or(WEB_AUDIENCE_NAME), &why, 1),
        Ok((text, none)) => told(&text, if none { 0 } else { FOUND }),
    }
}

fn told(text: &str, code: u8) -> ExitCode {
    let _ = crate::say(text); // Its exit code is that of an answer; the verdict has its own.
    ExitCode::from(code)
}

fn not_told(name: &str, why: &Unanswered, code: u8) -> ExitCode {
    eprintln!("{name}: {why}");
    ExitCode::from(code)
}
