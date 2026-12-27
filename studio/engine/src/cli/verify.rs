//! What looks for faults, and fails when it finds one.

use super::{json, put, say, Call, Done};
use scrumia_spec::project::git;
use scrumia_spec::{branch, check, cross, Project};
use std::process::ExitCode;

pub fn all(c: &Call) -> Result<ExitCode, String> {
    let project = &c.project()?;
    let findings = check::all(project);
    let errors = findings.iter().filter(|f| f.error).count();
    if c.a.json {
        json(&findings)?;
    } else {
        for f in &findings {
            say!("{}: {}", if f.error { "error" } else { "warning" }, f.message);
        }
        say!(
            "{} bricks, {} decisions, {} proposals, {errors} error(s), {} warning(s)",
            project.bricks.len(),
            project.decisions.len(),
            project.proposals.len(),
            findings.len() - errors
        );
    }
    Ok(if errors > 0 { ExitCode::FAILURE } else { ExitCode::SUCCESS })
}

pub fn crossed(c: &Call) -> Result<ExitCode, String> {
    let (root, a) = (&c.root, &c.a);
    let (left, right) = (a.word(1, "a branch")?, a.word(2, "a second branch")?);
    let base = match a.option("--base") {
        Some(b) => b.to_string(),
        None => git(root, &["merge-base", "--end-of-options", left, right])?.trim().to_string(),
    };
    let at = |r: &str| Project::at_revision(root, r);
    let clashes = cross::cross(&at(&base)?, &at(left)?, &at(right)?);
    if a.json {
        json(&clashes)?;
    } else if clashes.is_empty() {
        say!("Nothing crosses.");
    } else {
        for c in &clashes {
            say!("{}: {}", if c.contradiction { "contradiction" } else { "read again" }, c.message);
        }
    }
    Ok(if clashes.iter().any(|c| c.contradiction) { ExitCode::FAILURE } else { ExitCode::SUCCESS })
}

pub fn changed_by_a_branch(c: &Call) -> Done {
    let view = branch::read(&c.root, c.a.words.get(1).map(String::as_str), None)?;
    if c.a.json {
        return json(&view);
    }
    put!("{}", branch::brief(&view));
    Ok(())
}
