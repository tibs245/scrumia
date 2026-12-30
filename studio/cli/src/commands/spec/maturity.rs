//! `scrumia-maturity`, the name that also brings the recent bugs: the specs do not know the tracker.

use crate::command::Call;
use ::composition::{on_path, Place};
use ::tracker::{ask, is_composed, Module, Question};
use serde_json::{json, Value};
use std::path::Path;
use std::process::{Command, ExitCode, Stdio};

const NAME: &str = "scrumia-maturity";
const HELP: &str = include_str!("maturity.txt");

pub fn is_asked(call: &Call) -> bool {
    call.called_as.as_deref() == Some(NAME)
}

/// The first word is `maturity`, which the module that publishes the name says.
pub fn answer(words: Vec<String>) -> ExitCode {
    let mut words = words.into_iter().skip(1).peekable();
    if words.next_if(|word| word == "confirm").is_some() {
        return confirm(words.collect());
    }
    let (mut asked, mut brick, mut with_bugs) = (vec!["maturity".to_string()], false, true);
    for word in words {
        match word.as_str() {
            "-h" | "--help" => return crate::say(HELP),
            "--no-bugs" => with_bugs = false,
            "--json" => asked.push(word),
            option if option.starts_with('-') => return wrong(&format!("`{option}` is not an option")),
            _ if brick => return wrong("one brick at a time, or none for all"),
            _ => {
                brick = true;
                asked.push(word);
            }
        }
    }
    let asked = asked.into_iter();
    if !with_bugs {
        return scrumia_spec::cli::answer(asked);
    }
    scrumia_spec::cli::maturity(asked, recent_bugs)
}

/// Or why the tickets could not be read: stability is then unknown, never good.
fn recent_bugs() -> String {
    let place = Place::of("".as_ref());
    match on_path(OTHER, &place.path).filter(|_| !is_composed(&place)) {
        Some(other) => told_by(&other),
        None => ask(&place, Module::Composed, &Question::Bugs { feature: String::new(), recent: true }).text,
    }
}

/// A tracker of another author takes the place of ours by publishing this name.
const OTHER: &str = "scrumia-board";

fn told_by(tracker: &Path) -> String {
    let asked = Command::new(tracker).args(["bugs", "--recent"]).stdin(Stdio::null()).stderr(Stdio::null()).output();
    let said = asked.map(|a| String::from_utf8_lossy(&a.stdout).into_owned()).unwrap_or_default();
    let answer: Value = serde_json::from_str(&said).unwrap_or_default();
    // One that takes `--recent` for a feature finds no bug, which would read as stable.
    if answer["ok"] == false || (answer["ok"] == true && !answer["since"].is_null()) {
        return said;
    }
    json!({"ok": false, "error": format!("{OTHER} did not give the recent bugs. An older one cannot: update its module.")}).to_string()
}

fn confirm(words: Vec<String>) -> ExitCode {
    if words.len() < 2 {
        return wrong("confirm needs a brick and the name of the person");
    }
    scrumia_spec::cli::answer(std::iter::once("confirm".to_string()).chain(words))
}

fn wrong(why: &str) -> ExitCode {
    eprint!("{NAME}: {why}\n{HELP}");
    ExitCode::from(crate::MISUSED)
}
