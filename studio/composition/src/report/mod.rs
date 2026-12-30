//! The same answers written for whoever reads a terminal: each function gives one [`Answer`], and
//! none of them prints. The data they say is what [`crate::Composition`] gives.

mod check;
mod claims;
mod modules;
mod needs;
mod rules;
mod settings;
mod status;
mod unread;

pub use check::check;
pub use claims::{claims, unfounded};
pub use modules::modules;
pub use needs::{needs, unmet, Need};
pub use rules::{registers, rules};
pub use settings::settings;
pub use status::{status, status_as_json, told_of_modules, Look};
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

    /// Fails the check that says it, unless what it is about is used all the same.
    fn need(&mut self, need: Need) {
        if need.harmless {
            self.note(need.line);
        } else {
            self.beside(need.line);
        }
    }

    fn fail(mut self, why: impl Into<String>) -> Self {
        self.note(why);
        self.failed = true;
        self
    }
}
