//! What `scrumia-board` was asked, in the words its callers already use.

use super::{say, word, Asked, Words};
use crate::command::Call;
use crate::commands::rules::usage;
use ::tracker::{Answer, Module};
use std::process::ExitCode;

pub const NAME: &str = "scrumia-board";
const USAGE: &str = include_str!("former.txt");

pub fn is(call: &Call) -> bool {
    call.called_as.as_deref().is_some_and(|name| name != "scrumia")
}

/// Asked for none of the commands under it, or for one it does not have.
pub fn none_of_them(_: Call) -> ExitCode {
    usage(USAGE)
}

pub fn answer(call: Call, asked: &Asked) -> ExitCode {
    let mut args = call.args;
    // One that takes no option never looked at the words it did not need.
    if asked.valued.is_empty() && asked.alone.is_empty() {
        args.truncate(asked.plain.len());
    }
    // These two alone say, as an answer, that a value is missing.
    let command = asked.command.name;
    if let Some(option) = without_value(&args, asked).filter(|_| ["overlap", "issues"].contains(&command)) {
        return super::print(NAME, &Answer::refused(&format!("{command}: {option} needs a value")));
    }
    let words = match Words::read(args, asked.valued, asked.alone, asked.plain.len()) {
        Ok(words) if (0..asked.required).all(|at| !word(&words, at).is_empty()) => words,
        _ => return usage(USAGE),
    };
    say(NAME, call.called_from.as_deref().map_or(Module::Composed, Module::At), &(asked.question)(&words))
}

/// The option that ends the words where its value was expected.
fn without_value<'a>(args: &'a [String], asked: &Asked) -> Option<&'a str> {
    let mut args = args.iter();
    while let Some(word) = args.next() {
        if !asked.valued.contains(&word.as_str()) {
            return None;
        }
        if args.next().is_none() {
            return Some(word);
        }
    }
    None
}
