use super::rules::{helped, misused, Words};
use crate::command::{Call, Command, Does};
use ::composition::{Configuration, Place};
use ::tracker::{ask, Answer, Cards, Module, Question, Scope};
use std::process::ExitCode;

mod former;
mod model;

pub const COMMAND: Command = Command {
    name: "ticket",
    says: "The tickets of the project, whatever its tracker",
    example: "scrumia ticket ready",
    does: Does::GroupWithFormerName(former::none_of_them),
    under: &[READ, FIND, MOVE, READY, OVERLAP, EPIC, ISSUES, BUGS, COLUMNS, DOCTOR, model::COMMAND],
};

const READ: Command = Command {
    name: "read",
    says: "The tickets of the board, by column",
    example: "scrumia ticket read",
    does: Does::RunWithItsHelp(|call| answer(call, &READ_ASKED)),
    under: &[],
};

const FIND: Command = Command {
    name: "find",
    says: "One ticket, and where it stands on the board",
    example: "scrumia ticket find 42",
    does: Does::RunWithItsHelp(|call| answer(call, &FIND_ASKED)),
    under: &[],
};

const MOVE: Command = Command {
    name: "move",
    says: "Put a ticket at another step",
    example: "scrumia ticket move 42 in_progress",
    does: Does::RunWithItsHelp(|call| answer(call, &MOVE_ASKED)),
    under: &[],
};

const READY: Command = Command {
    name: "ready",
    says: "The tickets ready for dev",
    example: "scrumia ticket ready",
    does: Does::RunWithItsHelp(|call| answer(call, &READY_ASKED)),
    under: &[],
};

const OVERLAP: Command = Command {
    name: "overlap",
    says: "The tickets of a milestone that would change the same places",
    example: "scrumia ticket overlap --milestone v2",
    does: Does::RunWithItsHelp(|call| answer(call, &OVERLAP_ASKED)),
    under: &[],
};

const EPIC: Command = Command {
    name: "epic",
    says: "An epic and the tickets under it",
    example: "scrumia ticket epic 40",
    does: Does::RunWithItsHelp(|call| answer(call, &EPIC_ASKED)),
    under: &[],
};

const ISSUES: Command = Command {
    name: "issues",
    says: "Tickets looked for by their words, open or closed",
    example: "scrumia ticket issues --search refund",
    does: Does::RunWithItsHelp(|call| answer(call, &ISSUES_ASKED)),
    under: &[],
};

const BUGS: Command = Command {
    name: "bugs",
    says: "The bugs, by feature",
    example: "scrumia ticket bugs --recent",
    does: Does::RunWithItsHelp(|call| answer(call, &BUGS_ASKED)),
    under: &[],
};

const COLUMNS: Command = Command {
    name: "columns",
    says: "The columns of the board and how the tracker names them",
    example: "scrumia ticket columns",
    does: Does::RunWithItsHelp(|call| answer(call, &COLUMNS_ASKED)),
    under: &[],
};

const DOCTOR: Command = Command {
    name: "doctor",
    says: "Whether the tracker answers, and what is missing",
    example: "scrumia ticket doctor",
    does: Does::RunWithItsHelp(|call| answer(call, &DOCTOR_ASKED)),
    under: &[],
};

/// The words one of them takes, and the question they come to.
struct Asked {
    command: &'static Command,
    options: &'static str,
    valued: &'static [&'static str],
    alone: &'static [&'static str],
    /// What each of its plain words is, those that are required first.
    plain: &'static [&'static str],
    required: usize,
    question: fn(&Words) -> Question,
}

fn word(words: &Words, at: usize) -> String {
    words.plain.get(at).cloned().unwrap_or_default()
}

fn value(words: &Words, option: &str) -> String {
    words.value(option).unwrap_or_default().into()
}

const NO_WORDS: Asked =
    Asked { command: &DOCTOR, options: "", valued: &[], alone: &[], plain: &[], required: 0, question: |_| Question::Doctor };

const READ_ASKED: Asked = Asked {
    command: &READ,
    options: "  --query <words>     in the words of GitHub's search, those that are not done without it
  --all               every card, those that are done too
  --milestone <name>  of this sprint alone
  --limit <n>         200 without it
  --bodies            with the text of each, and the colours of the labels\n",
    valued: &["--query", "--milestone", "--limit"],
    alone: &["--all", "--bodies"],
    question: |words| Question::Read(scope(words)),
    ..NO_WORDS
};

const FIND_ASKED: Asked =
    Asked { command: &FIND, plain: &["ticket"], required: 1, question: |words| Question::Find { ticket: word(words, 0) }, ..NO_WORDS };

const MOVE_ASKED: Asked = Asked {
    command: &MOVE,
    options: "  The step is backlog, ready, selected, in_progress, in_review or done, or a column by its name\n",
    plain: &["ticket", "step"],
    required: 2,
    question: |words| Question::Move { ticket: word(words, 0), step: word(words, 1) },
    ..NO_WORDS
};

const READY_ASKED: Asked = Asked {
    command: &READY,
    options: "  --milestone <name>  of this sprint alone\n",
    valued: &["--milestone"],
    question: |words| Question::Ready { milestone: value(words, "--milestone") },
    ..NO_WORDS
};

const OVERLAP_ASKED: Asked = Asked {
    command: &OVERLAP,
    options: "  --milestone <name>  required, and may be repeated; run it from the root of the project\n",
    valued: &["--milestone"],
    question: |words| Question::Overlap { milestones: words.values("--milestone").map(Into::into).collect() },
    ..NO_WORDS
};

const EPIC_ASKED: Asked =
    Asked { command: &EPIC, plain: &["ticket"], required: 1, question: |words| Question::Epic { ticket: word(words, 0) }, ..NO_WORDS };

const ISSUES_ASKED: Asked = Asked {
    command: &ISSUES,
    options: "  --search <words>  required
  --limit <n>       30 without it\n",
    valued: &["--search", "--limit"],
    question: |words| Question::Issues { terms: value(words, "--search"), limit: words.value("--limit").unwrap_or("30").into() },
    ..NO_WORDS
};

const BUGS_ASKED: Asked = Asked {
    command: &BUGS,
    options: "  <feature>  of this one alone
  --recent   those of the last 120 hours, open or closed, with their impact and probability\n",
    alone: &["--recent"],
    plain: &["feature"],
    question: |words| Question::Bugs { feature: word(words, 0), recent: words.has("--recent") },
    ..NO_WORDS
};

const COLUMNS_ASKED: Asked = Asked { command: &COLUMNS, question: |_| Question::Columns, ..NO_WORDS };

const DOCTOR_ASKED: Asked = NO_WORDS;

fn scope(words: &Words) -> Scope {
    let usual = Scope::default();
    Scope {
        cards: match words.last_of(&["--query", "--all"]) {
            None => usual.cards,
            Some("") => Cards::All,
            Some(query) => Cards::Matching(query.into()),
        },
        milestone: value(words, "--milestone"),
        limit: words.value("--limit").map_or(usual.limit, Into::into),
        bodies: words.has("--bodies"),
    }
}

fn answer(call: Call, asked: &Asked) -> ExitCode {
    let name = format!("scrumia ticket {}", asked.command.name);
    // Its answer is always JSON, so asking for it changes nothing.
    let options = format!("{}  --json  the answer is always JSON\n", asked.options);
    if let Some(code) = helped(&call, &name, asked.command, &options) {
        return code;
    }
    if former::is(&call) {
        return former::answer(call, asked);
    }
    let alone = [asked.alone, &["--json"]].concat();
    let words = match Words::read(call.args, asked.valued, &alone, asked.plain.len()) {
        Ok(words) => words,
        Err(why) => return misused(&name, &why),
    };
    if let Some(missing) = asked.plain[..asked.required].iter().enumerate().find(|(at, _)| word(&words, *at).is_empty()) {
        return misused(&name, &format!("name the {}", missing.1));
    }
    let place = Place::of("".as_ref());
    let answer = ask(&place, Module::Composed, &(asked.question)(&words));
    let code = print(&name, &answer);
    if answer.failed && Configuration::read(&place).is_err() {
        eprintln!("{name}: `scrumia doctor` says how to repair the configuration");
    }
    code
}

fn say(name: &str, module: Module, question: &Question) -> ExitCode {
    print(name, &ask(&Place::of("".as_ref()), module, question))
}

fn print(name: &str, answer: &Answer) -> ExitCode {
    answer.notes.iter().for_each(|note| eprintln!("{name}: {note}"));
    let said = crate::say(&answer.text);
    if answer.failed {
        ExitCode::FAILURE
    } else {
        said
    }
}
