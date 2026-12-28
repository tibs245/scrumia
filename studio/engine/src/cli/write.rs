//! What changes the files of the project.

use super::{get_proposal, json, one, read::print_near, say, Call, Done, A_WHILE};
use scrumia_spec::decision::Answer;
use scrumia_spec::submit::Refused;
use scrumia_spec::{act, edit, fresh, module, proposal, studio, summary, Project};
use std::path::Path;
use std::process::ExitCode;

pub fn icon(c: &Call) -> Done {
    let project = &c.project()?;
    let id = one(project, c.a.word(1, "a brick")?)?;
    act::give_icon(&c.root, &id, c.a.word(2, "the name of an icon")?)?;
    say!("{id} carries `{}`.", c.a.word(2, "the name of an icon")?);
    Ok(())
}

pub fn reread(c: &Call) -> Done {
    let project = &c.project()?;
    let wanted = c.a.word(1, "a brick")?;
    let id = if wanted == summary::AREAS || wanted == summary::NAVIGATION { wanted.to_string() } else { one(project, wanted)? };
    for file in act::reread(&c.root, &id, c.a.option("--language"))? {
        say!("{file}");
    }
    Ok(())
}

pub fn confirm(c: &Call) -> Done {
    let id = one(&c.project()?, c.a.word(1, "a brick")?)?;
    for file in act::confirm(&c.root, &id, &c.a.words[2..].join(" "))? {
        say!("{file}");
    }
    Ok(())
}

pub fn settle(c: &Call) -> Done {
    let d = act::settle(
        &c.root,
        c.a.word(1, "a decision")?,
        Answer {
            option: c.a.words.get(2).map(String::as_str).unwrap_or(""),
            own: c.a.option("--own"),
            said: c.a.option("--said").unwrap_or(""),
            by: c.a.option("--by"),
        },
        None,
    )?;
    say!("{}\nWrite what it changes into the bricks it names: {}", d.brief(), d.about.join(", "));
    Ok(())
}

pub fn archive(c: &Call) -> Done {
    let id = c.a.word(1, "a decision")?;
    act::archive(&c.root, id, true, None)?;
    say!("{id} is put away. It asks and answers nothing any more; `scrumia-spec unarchive {id}` takes it out again.");
    Ok(())
}

pub fn unarchive(c: &Call) -> Done {
    let id = c.a.word(1, "a decision")?;
    act::archive(&c.root, id, false, None)?;
    say!("{id} counts again.");
    Ok(())
}

pub fn stamp(c: &Call) -> Done {
    say!("{} is written against today's specs.", act::stamp(&c.root, c.a.word(1, "a proposal")?)?.id);
    Ok(())
}

pub fn decide(c: &Call) -> Done {
    let p = act::decide(&c.root, c.a.word(1, "a proposal")?, c.a.word(2, "a state")?, &c.a.words[3..].join(" "), None)?;
    say!("{} is now {}.", p.id, p.state);
    Ok(())
}

pub fn tickets(c: &Call) -> Done {
    let project = &c.project()?;
    print_tickets(&proposal::tickets(project, get_proposal(project, &c.a)?)?, c.a.json)
}

pub fn approve(c: &Call) -> Done {
    let id = c.a.word(1, "a proposal")?;
    // The studio has a person's click; an agent has only what the person told it.
    let said = c.a.option("--said").unwrap_or("").split_whitespace().collect::<Vec<_>>().join(" ");
    if said.is_empty() {
        return Err("only a person approves a proposal: ask them, then give their words with `--said \"<what they said>\"`".into());
    }
    let mut tickets = act::approve(&c.root, id, None)?;
    tickets.iter_mut().for_each(|t| t.said = Some(said.clone()));
    print_tickets(&tickets, c.a.json)
}

fn print_tickets(tickets: &[proposal::Ticket], as_json: bool) -> Result<(), String> {
    if as_json {
        return json(&tickets);
    }
    for t in tickets {
        say!("# {}\n\n{}\n---\n", t.title, proposal::ticket_body(t));
    }
    say!("{} ticket(s). Nothing was sent to the tracker.", tickets.len());
    Ok(())
}

pub fn submit(c: &Call) -> Result<ExitCode, String> {
    let a = &c.a;
    let (kind, id, from) = (a.word(1, "decision or proposal")?, a.word(2, "a name")?, a.word(3, "a file, or - for the standard input")?);
    let text = if from == "-" { std::io::read_to_string(std::io::stdin()) } else { std::fs::read_to_string(from) }
        .map_err(|e| format!("{from}: {e}"))?;
    let seen: Vec<&str> = a.option("--seen").map(|s| s.split(',').map(str::trim).collect()).unwrap_or_default();
    match act::submit(&c.root, kind, id, &text, &seen, |p| c.written(p, A_WHILE)) {
        Ok(file) => {
            say!("{file}");
            Ok(ExitCode::SUCCESS)
        }
        Err(Refused::Invalid(all)) => Err(all.join("\n")),
        Err(Refused::Look(near, how)) => {
            say!("Not written yet. This is what is nearest among what is already there:\n");
            print_near(&near, &how);
            let all: Vec<&str> = near.iter().map(|n| n.id.as_str()).chain(seen).collect();
            say!("\nRead them: `scrumia-spec decision <id>`, `proposal <id>`, or `show <brick>` for a rule.");
            say!("The same thing, for reasons that still hold: stop here, and `scrumia-spec also <id> \"<your words>\"` so that it is noticed sooner.");
            say!("Another thing, or a reason they did not weigh: say so in yours, and submit again with\n  --seen \"{}\"", all.join(","));
            Ok(ExitCode::FAILURE)
        }
    }
}

pub fn also(c: &Call) -> Done {
    let id = c.a.word(1, "a decision or a proposal")?;
    say!("{}", act::say_otherwise(&c.root, id, &c.a.words[2..].join(" "))?);
    Ok(())
}

pub fn export(c: &Call) -> Done {
    let file = c.a.word(1, "a file")?;
    let composition = module::compose(&c.root);
    let mut parts = module::parts(&c.root, &composition, &module::project_settings(&c.root, false));
    let project = Project::open_with(&c.root, &composition)?;
    parts.fresh = fresh::read(&c.root, &project);
    edit::write(Path::new(file), &studio::page(Some(&studio::view(&project, &parts)))?)?;
    say!("{file}");
    Ok(())
}
