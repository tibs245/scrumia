use crate::command::{Call, Command, Does};
use ::module_check::Outcome;
use std::path::Path;
use std::process::ExitCode;

pub const COMMAND: Command = Command {
    name: "module",
    says: "What one needs to write a module",
    example: "scrumia module check plugins/my-module",
    does: Does::GroupWithFormerName(former),
    under: &[CHECK],
};

const CHECK: Command = Command {
    name: "check",
    says: "Whether a module has the anatomy every module has",
    example: "scrumia module check plugins/my-module",
    does: Does::RunWithItsHelp(check),
    under: &[],
};

const FORMER: &str = "scrumia-module";
const MISUSED: u8 = 2;

fn is_former(call: &Call) -> bool {
    call.called_as.as_deref() == Some(FORMER)
}

/// `scrumia-module`, asked for none of the commands under it, or for one it does not have.
fn former(call: Call) -> ExitCode {
    let why = match call.args.first().map(String::as_str) {
        None | Some("-h" | "--help") => String::new(),
        Some(word) => format!("{FORMER}: unknown command: {word}\n"),
    };
    eprint!("{why}{}", usage("scrumia-module check"));
    ExitCode::from(MISUSED)
}

fn usage(asked: &str) -> String {
    format!(
        "{asked} [<path>]     # judge one module; defaults to the working directory
{asked} --json       # the same verdict, unrendered

Exits 0 clean, 1 the tool failed, 2 bad usage, 3 findings, 4 not a module.
A non-zero exit is not a finding: read `state`, never the length of `findings`.
"
    )
}

enum Asked {
    Help,
    Check { at: Option<String>, json: bool },
}

fn read(args: Vec<String>) -> Result<Asked, String> {
    let (mut at, mut json) = (None, false);
    for arg in args {
        match arg.as_str() {
            "--json" => json = true,
            "-h" | "--help" => return Ok(Asked::Help),
            option if option.starts_with('-') => return Err(format!("unknown option: {option}")),
            _ if at.is_some() => return Err("one module at a time — checking many is the caller's loop".into()),
            _ => at = Some(arg),
        }
    }
    Ok(Asked::Check { at, json })
}

fn check(call: Call) -> ExitCode {
    let former = is_former(&call);
    let (own, asked) = if former { (FORMER, "scrumia-module check") } else { ("scrumia module check", "scrumia module check") };
    match read(call.args) {
        Ok(Asked::Check { at, json }) => answer(own, &::module_check::check(Path::new(at.as_deref().unwrap_or("."))), json),
        Ok(Asked::Help) if !former => crate::say(&usage(asked)),
        Ok(Asked::Help) => {
            eprint!("{}", usage(asked));
            ExitCode::from(MISUSED)
        }
        Err(why) => {
            eprint!("{own}: {why}\n{}", usage(asked));
            ExitCode::from(MISUSED)
        }
    }
}

fn answer(own: &str, outcome: &Outcome, json: bool) -> ExitCode {
    if let Some(why) = outcome.why_not() {
        eprintln!("{own}: {why}");
    }
    let text = match if json { outcome.json() } else { Ok(outcome.text()) } {
        Ok(text) => text,
        Err(why) => {
            eprintln!("{own}: {why}");
            return ExitCode::FAILURE;
        }
    };
    let _ = crate::say(&text); // Its exit code is that of an answer; the verdict has its own.
    match outcome {
        Outcome::Checked { findings, .. } if findings.is_empty() => ExitCode::SUCCESS,
        Outcome::Checked { .. } => ExitCode::from(3),
        Outcome::NotAModule { .. } => ExitCode::from(4),
        Outcome::Failed { .. } => ExitCode::FAILURE,
    }
}
