//! The tickets of a project, as the board of its tracker keeps them: GitHub Projects, asked
//! through `gh`. It is the only place that reads and moves cards, because each question has a
//! trap that gives a wrong answer shaped like a right one:
//! `plugins/scrumia-github-project/skills/scrumia-status/references/projects-v2.md`.
//!
//! A [`Question`] goes in, an [`Answer`] comes out, as JSON whatever happens.
//!
//! ```no_run
//! use tracker::{ask, Module, Question};
//! let place = composition::Place::of(std::path::Path::new("/a/project"));
//! let answer = ask(&place, Module::Composed, &Question::Find { ticket: "42".into() });
//! ```

mod bugs;
mod card;
mod doctor;
mod epic;
mod footprint;
mod gh;
mod issues;
mod json;
mod overlap;
mod read;
mod settings;

use composition::Place;
use serde_json::{json, Value};
use settings::Settings;
use std::path::Path;

pub use read::Scope;

/// Whose settings say which board it is.
#[derive(Clone, Copy, Debug)]
pub enum Module<'a> {
    /// The module in this folder: the name it publishes was run.
    At(&'a Path),
    /// The tracker the project composed, which has to be there.
    Composed,
}

#[derive(Clone, Debug)]
pub enum Question {
    Doctor,
    Columns,
    Find { ticket: String },
    Move { ticket: String, step: String },
    Read(Scope),
    Ready { milestone: String },
    Overlap { milestones: Vec<String> },
    Epic { ticket: String },
    Issues { terms: String, limit: String },
    Bugs { feature: String, recent: bool },
}

#[derive(Clone, Debug, PartialEq)]
pub struct Answer {
    /// One JSON object.
    pub text: String,
    /// What a person should know beside it.
    pub notes: Vec<String>,
    pub failed: bool,
}

impl Answer {
    pub fn refused(why: &str) -> Self {
        Self { text: format!("{}\n", json!({"ok": false, "error": why})), notes: vec![], failed: true }
    }
}

/// What is said beside an answer, in the order it came up.
type Notes = Vec<String>;

/// Whether the project composes the tracker this library answers for.
pub fn is_composed(place: &Place) -> bool {
    settings::is_composed(place)
}

pub fn ask(place: &Place, module: Module, question: &Question) -> Answer {
    let mut notes = vec![];
    match answer(place, module, question, &mut notes) {
        Ok(text) => Answer { text, notes, failed: false },
        Err(why) => Answer { notes, ..Answer::refused(&why) },
    }
}

fn answer(place: &Place, module: Module, question: &Question, notes: &mut Notes) -> Result<String, String> {
    let settings = Settings::read(place, module, notes)?;
    composition::on_path("gh", &place.path).ok_or("gh not found — install the GitHub CLI")?;
    let repository = &settings.repository;
    let said: Value = match question {
        // The one question an unresolved composition does not stop: it is asked to find out.
        Question::Doctor => doctor::examined(&settings),
        // Neither reads the board, so nothing of what the settings say of it is missed.
        Question::Issues { terms, limit } => issues::found(repository, terms, limit)?,
        Question::Bugs { feature, recent } => bugs::counted(repository, feature, *recent)?,
        // Laid out as it always was.
        Question::Overlap { milestones } => {
            settings.board()?;
            return Ok(json::laid_out(&overlap::crossed(repository, milestones)?, b" "));
        }
        Question::Epic { ticket } => {
            settings.board()?;
            epic::told(repository, ticket)?
        }
        Question::Columns => card::columns(settings.board()?)?,
        Question::Find { ticket } => card::find(repository, settings.board()?, ticket, notes)?.told(),
        Question::Move { ticket, step } => card::moved(repository, settings.board()?, ticket, step, notes)?,
        Question::Read(scope) => read::read(repository, settings.board()?, scope, notes)?,
        Question::Ready { milestone } => read::read(repository, settings.board()?, &Scope::ready(settings.board()?, milestone), notes)?,
    };
    Ok(json::laid_out(&said, b"  "))
}
