//! The command line: one function per command, and the list that names them.

mod read;
mod verify;
mod write;

use crate::index::Patience;
use crate::maturity::Recent;
use crate::model::Model;
use crate::near::Written;
use crate::project::find_root;
use crate::{module, proposal, Project};
use std::io::Write;
use std::path::PathBuf;
use std::process::ExitCode;
use std::time::Duration;

/// A reader such as `head` may close the pipe early; that is not a failure.
macro_rules! put {
    ($($arg:tt)*) => {{ let _ = std::io::Write::write_fmt(&mut std::io::stdout(), format_args!($($arg)*)); }};
}
macro_rules! say {
    () => { $crate::cli::put!("\n") };
    ($($arg:tt)*) => {{ $crate::cli::put!($($arg)*); $crate::cli::put!("\n") }};
}
use {put, say};

const HELP: &str = "scrumia-spec <command> [--root <dir>] [--json]

Read
  find <words…>                  the few sentences that answer, in both formats
  near <words…>                  what already says the same, even in other words: three decisions or
                                 proposals, then five of everything else
  duplicates [<brick>]           sentences of the specs that may be one, the closest first
  index                          have the model read what it has not read yet; `near` and `submit` do
                                 it too, for a minute and a half at most
  show <brick> [--view <v>]      a brick, and the list of what it includes with sizes
       --with <id,id> | --full     add some of the included bricks, or all of them
       --flat                      read the features it is made of too, one after the other
       views: product, dev, screen, test
  list                           every brick, one line each
  weigh [<brick>]                words once everything it includes is brought in
  state [<feature>]              how far each feature is, what its next step lacks, what it still owes
  dependents <brick>             what a change to it reaches, and through what
  places [<brick>]               where each shared brick belongs, worked out from what uses it
  contracts <openapi|graphql>    the contracts and their data, written for that technology

Find one's way
  journeys [<name>]              who goes through the screens, and what for; with a name, step by step
  sitemap                        the screens from where people arrive, then what nothing leads to

Propose
  proposals [<state>]            what was thought of: undecided, next, later, declined
  proposal <id>                  one proposal, what it changes, what blocks it
  stamp <id>                     record the wording a new proposal was written against
  decide <id> <state> <reason…>  move a proposal, with the reason
  tickets <id>                   the tickets it would open
  approve <id> --said <their words>
                                 once a person said yes: write it into the specs, delete it, print its tickets

Draw
  icons [<words…>]               the pictures no brick carries yet, by name
  icon <brick> <name>            give a brick its picture, in its own file

Look further (optional: nothing here is an error, a step or a debt)
  maturity [<brick>] [--bugs <file|->]
                                 the aspects looked at, the spec risks and the stability, once the module
                                 scrumia-maturity is set up; `scrumia-maturity` gives it the bugs
  confirm <brick> <who…>         a person agrees with what is assessed of a brick, as it reads today

Sum up
  languages                      where each language of the project stands: what is missing, what to read again
  reread <brick|areas|navigation> [--language <l>]
                                 say its summaries were compared with its rules, in every language or one

Decide
  decisions [<words…>]           one line each, the most pressing first; with words, the five nearest
  decision <id>                  the question, the answer, why, and the choices compared
  submit <decision|proposal> <id> <file|->  [--seen <id,id>]
                                 take in a new one; what resembles it is shown first
  also <id> <other words…>       a duplicate was noticed too late: keep the words that missed it
  settle <id> <option> --said <their words> [--own <answer>] [--by <GitHub account>]
                                 a person settles it; --own when they chose none of the options
  deciders                       who decides on what, and from which impact
  archive <id>, unarchive <id>   put away a decision that holds no more; take it out again
  changes [--since <rev>] [--for <brick>]
                                 what to tell agents at work: names only, since the last commit

Check
  check                          everything wrong; fails when there is an error
  cross <a> <b> [--base <rev>]   contradictions between two branches
  branch [<name>]                what a branch changes in the specs of the main one, by name, and
                                 what waits for a person there; the current one when none is named
  export <file>                  the studio as one read-only page";

pub struct Args {
    pub words: Vec<String>,
    pub options: Vec<(String, String)>,
    pub json: bool,
    pub full: bool,
    pub flat: bool,
}

impl Args {
    fn parse(mut it: impl Iterator<Item = String>) -> Result<Self, String> {
        let mut a = Args { words: vec![], options: vec![], json: false, full: false, flat: false };
        while let Some(w) = it.next() {
            match w.as_str() {
                "--json" => a.json = true,
                "--full" => a.full = true,
                "--flat" => a.flat = true,
                "--root" | "--view" | "--with" | "--base" | "--seen" | "--said" | "--own" | "--by" | "--since" | "--for" | "--language"
                | "--bugs" => {
                    let v = it.next().ok_or(format!("{w} needs a value"))?;
                    a.options.push((w, v));
                }
                _ if w.starts_with("--") && w != "--help" => return Err(format!("unknown option {w}")),
                _ => a.words.push(w),
            }
        }
        Ok(a)
    }
    pub fn option(&self, name: &str) -> Option<&str> {
        self.options.iter().find(|(n, _)| n == name).map(|(_, v)| v.as_str())
    }
    pub fn word(&self, at: usize, what: &str) -> Result<&str, String> {
        self.words.get(at).map(String::as_str).ok_or(format!("{what} expected"))
    }
}

/// Nobody waits longer for an answer. What was read is kept, and the next command goes on.
pub const A_WHILE: Patience = Patience::For(Duration::from_secs(90));

pub type Done = Result<(), String>;

/// What a command is given: it opens of the project what it needs.
pub struct Call {
    pub root: PathBuf,
    pub a: Args,
}

impl Call {
    fn new(a: Args) -> Result<Self, String> {
        let here = std::env::current_dir().map_err(|e| e.to_string())?;
        let root = match a.option("--root") {
            Some(r) => r.into(),
            None => find_root(&here).ok_or("no specs/bricks here or above")?,
        };
        Ok(Self { root, a })
    }
    pub fn project(&self) -> Result<Project, String> {
        Project::open(&self.root)
    }
    /// To read one brick. Named in full and written here, it does not wait for the list of modules.
    pub fn around(&self, word: &str) -> Result<Project, String> {
        let project = self.project()?;
        if project.bricks.get(word).is_some_and(|b| b.module().is_none()) {
            return Ok(project);
        }
        self.offered()
    }
    /// Everything written, to be compared. The progress is told apart from the answer.
    pub fn written(&self, project: &Project, patience: Patience) -> Written {
        let told = |done: usize, all: usize| {
            // A line for each batch would fill the memory of the agent that called.
            if done % 500 < crate::model::AT_ONCE {
                let _ = writeln!(std::io::stderr(), "The model has read {done} of {all} sentences.");
            }
        };
        Written::read(&self.root, project, Model::of(&self.root), patience, told)
    }
    /// What a reader may choose from: these also name the bricks nobody includes yet.
    pub fn offered(&self) -> Result<Project, String> {
        Project::open_with(&self.root, &module::compose(&self.root))
    }
}

/// What one is told and how it ends, for the words that follow the name of the command.
pub fn answer(words: impl Iterator<Item = String>) -> ExitCode {
    ended(Args::parse(words).and_then(run))
}

/// The same for `maturity`, with the recent bugs as the tracker gives them. They are asked for
/// once it is known that something is measured here.
pub fn maturity(words: impl Iterator<Item = String>, bugs: impl FnOnce() -> String) -> ExitCode {
    let told = |a| read::maturity(&Call::new(a)?, || Ok(Recent::read(&bugs())));
    ended(Args::parse(words).and_then(told).map(|()| ExitCode::SUCCESS))
}

fn ended(answer: Result<ExitCode, String>) -> ExitCode {
    answer.unwrap_or_else(|e| {
        eprintln!("scrumia-spec: {e}");
        ExitCode::from(2)
    })
}

fn run(a: Args) -> Result<ExitCode, String> {
    let command = a.words.first().cloned().unwrap_or("help".into());
    if matches!(command.as_str(), "help" | "--help" | "-h") {
        say!("{HELP}");
        return Ok(ExitCode::SUCCESS);
    }
    let c = &Call::new(a)?;
    // These say by their exit code what they found.
    match command.as_str() {
        "check" => return verify::all(c),
        "cross" => return verify::crossed(c),
        "submit" => return write::submit(c),
        _ => {}
    }
    match command.as_str() {
        "find" => read::find(c),
        "near" => read::near(c),
        "duplicates" => read::duplicates(c),
        "index" => read::index(c),
        "also" => write::also(c),
        "list" => read::list(c),
        "show" => read::show(c),
        "weigh" => read::weigh(c),
        "state" => read::state(c),
        "maturity" => read::maturity(c, || read::recent(c)),
        "confirm" => write::confirm(c),
        "dependents" => read::dependents(c),
        "places" => read::places(c),
        "contracts" => read::contracts(c),
        "journeys" => read::journeys(c),
        "sitemap" => read::sitemap(c),
        "proposals" => read::proposals(c),
        "proposal" => read::one_proposal(c),
        "decisions" => read::decisions(c),
        "decision" => read::one_decision(c),
        "changes" => read::changes(c),
        "icons" => read::icons(c),
        "languages" => read::languages(c),
        "icon" => write::icon(c),
        "reread" => write::reread(c),
        "settle" => write::settle(c),
        "archive" => write::archive(c),
        "unarchive" => write::unarchive(c),
        "deciders" => read::deciders(c),
        "stamp" => write::stamp(c),
        "decide" => write::decide(c),
        "tickets" => write::tickets(c),
        "approve" => write::approve(c),
        "export" => write::export(c),
        "branch" => verify::changed_by_a_branch(c),
        other => Err(format!("unknown command `{other}`\n\n{HELP}")),
    }?;
    Ok(ExitCode::SUCCESS)
}

fn json<T: serde::Serialize>(value: &T) -> Result<(), String> {
    say!("{}", serde_json::to_string_pretty(value).map_err(|e| e.to_string())?);
    Ok(())
}

fn one(project: &Project, wanted: &str) -> Result<String, String> {
    let mut found = project.resolve(wanted);
    match found.len() {
        1 => Ok(found.remove(0)),
        0 => Err(format!("no brick `{wanted}`: try `scrumia-spec find {wanted}`")),
        _ => Err(format!("`{wanted}` is several bricks: {}", found.join(", "))),
    }
}

fn get_proposal<'a>(project: &'a Project, a: &Args) -> Result<&'a proposal::Proposal, String> {
    let id = a.word(1, "a proposal")?;
    project.proposals.get(id).ok_or(format!("no proposal `{id}`"))
}

fn clip(text: &str, words: usize) -> String {
    let all: Vec<&str> = text.split_whitespace().collect();
    if all.len() <= words {
        return all.join(" ");
    }
    format!("{} … ({} words)", all[..words].join(" "), all.len())
}
