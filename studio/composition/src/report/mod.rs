//! The same answers written for whoever reads a terminal: each function gives one [`Answer`], and
//! none of them prints. The data they say is what [`crate::Composition`] gives.

mod check;
mod claims;
mod modules;
mod rules;
mod settings;
mod status;
mod unread;

pub use check::check;
pub use claims::claims;
pub use modules::modules;
pub use rules::{registers, rules};
pub use settings::settings;
pub use status::{status, Look};
pub use unread::{accepted, unread};

/// What is asked for next, by the name the person knows the command under.
#[derive(Clone, Copy, Debug)]
pub struct Names {
    /// Lists the registers.
    pub registers: &'static str,
    /// Lists what waits to be read.
    pub unread: &'static str,
    /// Keeps the yes of a person.
    pub accept: &'static str,
}

impl Names {
    pub const COMMAND: Names =
        Names { registers: "scrumia rules --list", unread: "scrumia modules unread", accept: "scrumia modules accept" };
    /// The names `scrumia-core` publishes, which existed before the command.
    pub const FORMER: Names =
        Names { registers: "scrumia-extends --list", unread: "scrumia-extends --unread", accept: "scrumia-accept-module" };
}

#[derive(Clone, Debug, PartialEq)]
pub enum Line {
    /// The answer itself.
    Out(String),
    /// Said beside it, under the name of the command.
    Note(String),
    /// Said beside it, as it is.
    Beside(String),
}

/// What is said, in the order it is, and how it ends.
#[derive(Clone, Debug, Default, PartialEq)]
pub struct Answer {
    pub lines: Vec<Line>,
    pub failed: bool,
}

impl Answer {
    fn out(&mut self, text: impl Into<String>) {
        self.lines.push(Line::Out(text.into()));
    }

    fn note(&mut self, text: impl Into<String>) {
        self.lines.push(Line::Note(text.into()));
    }

    fn beside(&mut self, text: impl Into<String>) {
        self.lines.push(Line::Beside(text.into()));
    }

    fn fail(mut self, why: impl Into<String>) -> Self {
        self.note(why);
        self.failed = true;
        self
    }
}

/// A line for each declaration that asks for one, said once however many scopes repeat it.
fn once(lines: impl Iterator<Item = String>) -> Vec<String> {
    lines.fold(vec![], |mut all, line| {
        if !all.contains(&line) {
            all.push(line);
        }
        all
    })
}

use crate::binding::{Binding, State};

fn places(binding: &Binding) -> String {
    binding.roots.iter().map(|r| format!("{} {}", r.location.word(), r.root.display())).collect::<Vec<_>>().join(", ")
}

/// Loud wherever it is met, and fatal at the check alone: a table made shorter without a word
/// is the silent failure, and a session stopped by a module it never needed is the other one.
fn conflicts(all: &[Binding]) -> Vec<String> {
    let said = |b: &Binding| {
        let (key, count) = (&b.key, b.roots.len());
        format!("`{key}` is answered by {count} different modules — {} — so it binds neither and contributes no directive. Nothing picks between them.", places(b))
    };
    once(all.iter().filter(|b| b.state == State::Conflict).map(said))
}

fn shadows(all: &[Binding]) -> Vec<String> {
    let said = |b: &Binding| {
        let used = b.roots.first().map_or("", |r| r.location.word());
        format!(
            "`{}` names no location, and {} answer it: {}. The narrowest is used — {used}. Key it <source>:<module> to say so.",
            b.key,
            b.roots.len(),
            places(b)
        )
    };
    once(all.iter().filter(|b| b.state == State::Shadow).map(said))
}

fn withdrawn(all: &[Binding]) -> Vec<String> {
    let said = |b: &Binding| {
        let alias = b.marketplace.as_deref()?;
        let cure = match &b.brought_by {
            Some(by) => format!("`{by}` brings it: update that module."),
            None => format!("Declare what its changelog names in its place, or take the key out of the configuration, then `claude plugin uninstall {}@{alias}`.", b.module),
        };
        Some(format!("`{}` is withdrawn: the marketplace `{alias}`, as this machine last fetched it, does not publish it. {cure} If the listing is old, `claude plugin marketplace update {alias}` first.", b.key))
    };
    once(all.iter().filter(|b| b.state == State::Withdrawn).filter_map(said))
}
