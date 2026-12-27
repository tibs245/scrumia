//! Puts a module on this machine through the person's own Claude Code, for this project alone:
//! what it writes, `.claude/settings.json`, is shared with the team like the rest.

use crate::offer::{self, SOURCE};
use serde_json::Value;
use std::path::Path;
use std::process::Command;

const BASE: &str = "scrumia-core";

fn claude(root: &Path, args: &[&str]) -> Result<String, String> {
    let mut c = Command::new("claude");
    crate::git::guarded(&mut c);
    let out = c.current_dir(root).args(args).output().map_err(|_| {
        "Claude Code was not found on this machine: it is what installs a module. Install it from https://claude.com/claude-code, then try again."
            .to_string()
    })?;
    let said = |b: &[u8]| String::from_utf8_lossy(b).trim().to_string();
    if out.status.success() {
        return Ok(said(&out.stdout));
    }
    let why = [said(&out.stderr), said(&out.stdout)].into_iter().find(|s| !s.is_empty()).unwrap_or_default();
    Err(format!("Claude Code did not do it: {why}"))
}
fn listed(root: &Path, args: &[&str]) -> Result<Vec<Value>, String> {
    serde_json::from_str(&claude(root, args)?).map_err(|e| format!("Claude Code gave a list that could not be read: {e}"))
}

/// What this machine calls the place ScrumIA publishes in, once it knows it.
fn market(root: &Path) -> Result<Option<String>, String> {
    let all = listed(root, &["plugin", "marketplace", "list", "--json"])?;
    let ours = |m: &&Value| m["repo"].as_str().is_some_and(|r| r.eq_ignore_ascii_case(SOURCE));
    Ok(all.iter().find(ours).and_then(|m| m["name"].as_str()).map(Into::into))
}

pub fn install(root: &Path, module: &str) -> Result<(), String> {
    offer::official_one(module)?;
    let known = match market(root)? {
        Some(name) => name,
        None => {
            claude(root, &["plugin", "marketplace", "add", SOURCE, "--scope", "project"])?;
            market(root)?.ok_or("Claude Code does not list the modules of ScrumIA once added.")?
        }
    };
    let one = |m: &str| claude(root, &["plugin", "install", &format!("{m}@{known}"), "--scope", "project"]).map(|_| ());
    // Without its base, a module is on the machine and nobody finds it.
    if module != BASE && crate::module::run("scrumia-extends", BASE, root, &["--help"], &[]).is_err() {
        one(BASE)?;
    }
    one(module)
}

pub fn update(root: &Path, module: &str) -> Result<(), String> {
    offer::official_one(module)?;
    let known = market(root)?.ok_or_else(|| format!("`{module}` was not installed by Claude Code: it is updated where it is."))?;
    let id = format!("{module}@{known}");
    let all = listed(root, &["plugin", "list", "--json"])?;
    let here = all.iter().find(|p| p["id"] == *id && p["enabled"] == true);
    let scope = here.and_then(|p| p["scope"].as_str()).unwrap_or("project");
    claude(root, &["plugin", "marketplace", "update", &known])?;
    claude(root, &["plugin", "update", &id, "--scope", scope]).map(|_| ())
}
