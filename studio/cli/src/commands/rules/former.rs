//! What `scrumia-extends` was asked, in the words its callers already use.

use super::{answered, read_here, usage};
use ::composition::report::{self, Names};
use ::composition::Nest;
use std::path::Path;
use std::process::ExitCode;

const NAME: &str = "scrumia-extends";
const USAGE: &str = include_str!("former.txt");

#[derive(Default, PartialEq)]
enum Asked {
    #[default]
    Register,
    List,
    Modules,
    Check,
    Unread,
    Claims,
    Settings,
}

#[derive(Default)]
struct Words {
    asked: Asked,
    register: String,
    app: String,
    path: String,
    json: bool,
    key: String,
    file: String,
    nests: Vec<Nest>,
}

enum Wrong {
    Usage,
    Because(String),
}

fn read(args: &[String]) -> Result<Words, Wrong> {
    let mut words = Words::default();
    let mut args = args.iter().peekable();
    if args.peek().is_none() {
        return Err(Wrong::Usage);
    }
    while let Some(word) = args.next() {
        match word.as_str() {
            "--list" => words.asked = Asked::List,
            "--modules" => words.asked = Asked::Modules,
            "--check" => words.asked = Asked::Check,
            "--unread" => words.asked = Asked::Unread,
            "--json" => words.json = true,
            // The word after these two is theirs unless it is an option.
            "--claims" => {
                words.asked = Asked::Claims;
                args.next_if(|w| !w.starts_with('-')).into_iter().for_each(|w| words.file.clone_from(w));
            }
            "--settings" => {
                words.asked = Asked::Settings;
                args.next_if(|w| !w.starts_with('-')).into_iter().for_each(|w| words.key.clone_from(w));
            }
            "--legacy" => {
                let nest = Nest::read(args.next().ok_or(Wrong::Usage)?);
                words.nests.push(nest.ok_or_else(|| Wrong::Because("--legacy needs a path: --legacy <nest>[=<key>]".into()))?);
            }
            "--app" => words.app.clone_from(args.next().ok_or(Wrong::Usage)?),
            "--path" => words.path.clone_from(args.next().ok_or(Wrong::Usage)?),
            "-h" | "--help" => return Err(Wrong::Usage),
            option if option.starts_with('-') => return Err(Wrong::Because(format!("unknown option: {option}"))),
            register if words.register.is_empty() => words.register = register.into(),
            _ => return Err(Wrong::Usage),
        }
    }
    if !words.nests.is_empty() && words.asked != Asked::Settings {
        return Err(Wrong::Because("--legacy applies to --settings only".into()));
    }
    Ok(words)
}

pub fn run(args: &[String]) -> ExitCode {
    let mut words = match read(args) {
        Ok(words) => words,
        Err(Wrong::Usage) => return usage(USAGE),
        Err(Wrong::Because(why)) => {
            eprintln!("{NAME}: {why}");
            return ExitCode::FAILURE;
        }
    };
    let read = match read_here(NAME) {
        Ok(read) => read,
        Err(why) => return answered(NAME, Err(why)),
    };
    if !words.path.is_empty() {
        words.app = read.configuration.app_of(&words.path).unwrap_or_default().into();
        if words.app.is_empty() {
            let file = read.configuration.file.display();
            eprintln!("{NAME}: no app in {file} covers {} — only the project-wide modules apply", words.path);
        }
    }
    if (words.asked == Asked::Register) == words.register.is_empty() {
        return usage(USAGE);
    }
    let names = Names::FORMER;
    answered(
        NAME,
        match words.asked {
            Asked::Register => Ok(report::rules(&read, &words.register, &words.app, words.json, names)),
            // It was always drawn, whatever was asked of its form.
            Asked::List => Ok(report::registers(&read, false)),
            Asked::Modules => Ok(report::modules(&read, words.json, names)),
            Asked::Check => Ok(report::check(&read, names)),
            Asked::Unread => Ok(report::unread(&read, words.json, names)),
            Asked::Claims => Ok(report::claims(&read, Some(Path::new(&words.file)).filter(|f| !f.as_os_str().is_empty()))),
            Asked::Settings => report::settings(&read.configuration, &words.key, &words.app, &words.nests),
        },
    )
}
