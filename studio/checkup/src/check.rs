//! Every check there is, each run whatever the others found.

use crate::laid_out;
use composition::report::{unfounded, unmet, Names, Need};
use composition::{own, Composition, Place, Unreadable};
use module_check::Outcome;
use scrumia_spec::Project;
use serde::Serialize;
use std::path::{Path, PathBuf};

#[derive(Clone, Copy, Debug, PartialEq, Eq, Serialize)]
#[serde(rename_all = "lowercase")]
pub enum State {
    Passed,
    Failed,
    /// The project has nothing for it to look at, which is no fault.
    Skipped,
}

/// One of the checks, and what it came to.
#[derive(Clone, Debug, PartialEq, Serialize)]
pub struct Part {
    pub name: &'static str,
    pub state: State,
    /// Each thing that makes it fail.
    pub problems: Vec<String>,
    /// What is worth knowing and fails nothing.
    pub notes: Vec<String>,
    /// What it looked at, or why it looked at nothing.
    pub about: String,
    /// What to run next, when it failed.
    pub next: Option<String>,
}

#[derive(Clone, Debug, PartialEq, Serialize)]
pub struct Checked {
    pub ok: bool,
    pub checks: Vec<Part>,
}

impl Part {
    fn of(name: &'static str, about: String, problems: Vec<String>, next: &str) -> Self {
        let failed = !problems.is_empty();
        let state = if failed { State::Failed } else { State::Passed };
        Self { name, state, problems, notes: vec![], about, next: failed.then(|| next.into()) }
    }

    fn noting(self, notes: Vec<String>) -> Self {
        Self { notes, ..self }
    }

    fn skipped(name: &'static str, why: &str) -> Self {
        Self { name, state: State::Skipped, problems: vec![], notes: vec![], about: why.into(), next: None }
    }

    fn text(&self) -> String {
        let state = match self.state {
            State::Passed => "passed",
            State::Failed => "FAILED",
            State::Skipped => "skipped",
        };
        let said: String = self.problems.iter().map(|p| format!("  - {p}\n")).collect();
        let notes: String = self.notes.iter().map(|n| format!("  note: {n}\n")).collect();
        let next = self.next.as_ref().map(|n| format!("  Next: `{n}`\n")).unwrap_or_default();
        format!("{:<11}  {state}: {}\n{said}{notes}{next}", self.name, self.about)
    }
}

impl Checked {
    /// For a person: a line for each check, and under it what makes it fail.
    pub fn text(&self) -> String {
        let failed: Vec<&str> = self.checks.iter().filter(|c| c.state == State::Failed).map(|c| c.name).collect();
        let verdict = if failed.is_empty() { "Nothing fails.".into() } else { format!("Failed: {}.", failed.join(", ")) };
        format!("{}\n{verdict}\n", self.checks.iter().map(Part::text).collect::<String>())
    }

    pub fn json(&self) -> String {
        laid_out(self)
    }
}

const COMPOSITION: &str = "composition";
const CLAIMS: &str = "claims";

/// Whether the project may be pushed, as far as its composition can tell.
pub fn check(place: &Place) -> Checked {
    let (composition, claims) = match Composition::read(place) {
        Ok(read) => (composed(&read), claimed(&read)),
        Err(why) => (unreadable(&why), Part::skipped(CLAIMS, "the composition could not be read, so nothing can be held against it")),
    };
    let checks = vec![composition, claims, specs(&place.at(&place.project())), modules(&own(place))];
    Checked { ok: checks.iter().all(|c| c.state != State::Failed), checks }
}

fn unreadable(why: &Unreadable) -> Part {
    Part::of(COMPOSITION, "it could not be read".into(), vec![why.to_string()], "scrumia doctor")
}

fn composed(read: &Composition) -> Part {
    let (harmless, failing): (Vec<Need>, Vec<Need>) = unmet(read, Names::COMMAND).into_iter().partition(|n| n.harmless);
    let lines = |needs: Vec<Need>| needs.into_iter().map(|n| n.line).collect::<Vec<_>>();
    let about = format!("{} module(s) declared", read.configuration.declarations().count());
    let notes = read.notes.iter().cloned().chain(lines(harmless)).collect();
    Part::of(COMPOSITION, about, lines(failing), "scrumia doctor").noting(notes)
}

fn claimed(read: &Composition) -> Part {
    match unfounded(read) {
        Some(wrong) => Part::of(CLAIMS, "what CLAUDE.md says of the modules".into(), wrong, "scrumia modules"),
        None => Part::skipped(CLAIMS, "no CLAUDE.md, so nothing is claimed"),
    }
}

fn specs(root: &Path) -> Part {
    const NAME: &str = "specs";
    const NEXT: &str = "scrumia spec check";
    if !root.join("specs/bricks").is_dir() {
        return Part::skipped(NAME, "no specs/bricks in this project");
    }
    // The engine follows links from the root, which it cannot do from an empty path.
    let project = match std::path::absolute(root).map_err(|e| e.to_string()).and_then(|root| Project::open(&root)) {
        Ok(project) => project,
        Err(why) => return Part::of(NAME, "they could not be read".into(), vec![why], NEXT),
    };
    let (errors, warnings): (Vec<_>, Vec<_>) = scrumia_spec::check::all(&project).into_iter().partition(|f| f.error);
    let notes = match warnings.len() {
        0 => vec![],
        count => vec![format!("{count} warning(s), which `{NEXT}` lists")],
    };
    let about = format!("{} brick(s)", project.bricks.len());
    Part::of(NAME, about, errors.into_iter().map(|f| f.message).collect(), NEXT).noting(notes)
}

/// The modules the project holds. One that is only installed is its author's to correct.
fn modules(all: &[PathBuf]) -> Part {
    const NAME: &str = "modules";
    if all.is_empty() {
        return Part::skipped(NAME, "the project holds no module of its own");
    }
    let found: Vec<(&PathBuf, Vec<String>)> = all.iter().map(|at| (at, flaws(at))).filter(|(_, flaws)| !flaws.is_empty()).collect();
    let next = found.first().map(|(at, _)| format!("scrumia module check {}", at.display())).unwrap_or_default();
    let about = format!("{} module(s) of the project", all.len());
    Part::of(NAME, about, found.into_iter().flat_map(|(_, flaws)| flaws).collect(), &next)
}

fn flaws(at: &Path) -> Vec<String> {
    let outcome = module_check::check(at);
    match &outcome {
        Outcome::Checked { findings, .. } => {
            findings.iter().map(|f| format!("{}: {}: {} ({})", f.module, f.file, f.message, f.rule)).collect()
        }
        _ => outcome.why_not().into_iter().collect(),
    }
}
