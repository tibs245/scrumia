//! What is missing on this machine, why, and what repairs it.

use crate::laid_out;
use crate::program::Command;
use composition::report::{needs, Names, Need};
use composition::{on_path, Composition, Place};
use serde::Serialize;
use serde_json::Value;
use tracker::{ask, is_composed, Module, Question};

#[derive(Clone, Debug, PartialEq, Serialize)]
pub struct Diagnosis {
    pub ok: bool,
    /// What to repair, the causes before what they bring about.
    pub missing: Vec<Need>,
    /// What is worth knowing and stops nothing.
    pub notes: Vec<String>,
}

pub fn doctor(place: &Place, command: &Command) -> Diagnosis {
    let (own, mut notes) = command.examined(place);
    let mut missing: Vec<Need> = own.into_iter().collect();
    if on_path("git", &place.path).is_none() {
        let why = "no folder of the PATH holds it, and the specs are compared through it";
        missing.push(Need::new("git", why, "install Git: https://git-scm.com/downloads"));
    }
    match Composition::read(place) {
        // Everything else is read from it: a second fault would only be this one again.
        Err(why) => missing.push((&why).into()),
        Ok(read) => {
            missing.extend(needs(&read, Names::COMMAND));
            notes.extend(read.notes);
            tickets(place, &mut missing, &mut notes);
        }
    }
    Diagnosis { ok: missing.is_empty(), missing, notes }
}

const TRACKER: &str = "the tracker";

fn tickets(place: &Place, missing: &mut Vec<Need>, notes: &mut Vec<String>) {
    if !is_composed(place) {
        return notes.push(
            "no module of this project answers `scrumia ticket`; /scrumia-core:scrumia-compose adds one, if it needs tickets".into(),
        );
    }
    let answer = ask(place, Module::Composed, &Question::Doctor);
    // What it says beside its answer was read from the same configuration, and is said already.
    let said: Value = serde_json::from_str(&answer.text).unwrap_or_default();
    if answer.failed {
        let otherwise = format!("correct {}", place.config.display());
        return missing.push(told(said["error"].as_str().unwrap_or("it gave no answer"), &otherwise));
    }
    let resolved = said["checks"]["settings_resolved"] == true;
    let otherwise = if resolved {
        "check that this account can open the board, and that `owner` and `project_number` in `scrumia settings` are its own"
    } else {
        "`scrumia settings` shows what is read"
    };
    let detail = said["detail"].as_str();
    if said["ok"] != true {
        return missing.push(told(detail.unwrap_or("it does not answer"), otherwise));
    }
    // It answers all the same: a token may have a right that `gh` does not list.
    notes.extend(detail.map(Into::into));
    notes.extend(said["automation"]["detail"].as_str().map(Into::into));
}

/// The tracker says why and what to do in one sentence, when it knows what to do.
fn told(sentence: &str, otherwise: &str) -> Need {
    let (why, repair) = sentence.split_once(" — ").unwrap_or((sentence, otherwise));
    Need::new(TRACKER, why, repair)
}

impl Diagnosis {
    /// For a person.
    pub fn text(&self) -> String {
        let verdict = match self.missing.len() {
            0 => "Nothing is missing.\n".into(),
            count => format!("{count} thing(s) to repair\n"),
        };
        let missing: String = self.missing.iter().map(|n| format!("\n{}\n  Why:    {}\n  Repair: {}\n", n.what, n.why, n.repair)).collect();
        let notes: String = self.notes.iter().map(|n| format!("- {n}\n")).collect();
        let notes = if notes.is_empty() { notes } else { format!("\nWorth knowing\n{notes}") };
        format!("{verdict}{missing}{notes}")
    }

    pub fn json(&self) -> String {
        laid_out(self)
    }
}
