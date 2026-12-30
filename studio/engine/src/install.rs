//! Puts a module on this machine through the person's own Claude Code, for this project alone:
//! what it writes, `.claude/settings.json`, is shared with the team like the rest.

use crate::offer::{self, SOURCE};
use composition::{Composition, Place};
use serde_json::Value;
use std::collections::BTreeSet;
use std::path::Path;

const BASE: &str = "scrumia-core";

fn claude(root: &Path, args: &[&str]) -> Result<String, String> {
    let out = crate::tools::command("claude").current_dir(root).args(args).output().map_err(|_| {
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

fn has_base(root: &Path) -> bool {
    Composition::read(&Place::of(root)).is_ok_and(|c| c.modules.iter().any(|m| m.name == BASE))
}

/// One that fails keeps no other from being installed, and is named.
pub fn install(root: &Path, modules: &[&str]) -> Result<(), String> {
    modules.iter().try_for_each(|m| offer::official_one(m).map(|_| ()))?;
    let known = match market(root)? {
        Some(name) => name,
        None => {
            claude(root, &["plugin", "marketplace", "add", SOURCE, "--scope", "project"])?;
            market(root)?.ok_or("Claude Code does not list the modules of ScrumIA once added.")?
        }
    };
    let one = |m: &str| claude(root, &["plugin", "install", &format!("{m}@{known}"), "--scope", "project"]).map(|_| ());
    // Without its base, a module is on the machine and the agents never hear of it.
    if !modules.contains(&BASE) && !has_base(root) {
        one(BASE)?;
    }
    all_told(modules.iter().filter_map(|m| one(m).err().map(|e| format!("`{m}`: {e}"))).collect())
}
fn all_told(failed: Vec<String>) -> Result<(), String> {
    if failed.is_empty() {
        Ok(())
    } else {
        Err(failed.join(" "))
    }
}

/// A module as Claude Code installed it for this project.
struct Installed {
    module: String,
    id: String,
    scope: String,
}

/// These modules, whatever their marketplace, found by the folder they are read from.
fn installed(root: &Path, modules: &[String]) -> Result<Vec<Installed>, String> {
    let here = crate::module::compose(root).versions;
    let all = listed(root, &["plugin", "list", "--json"])?;
    let is_at = |p: &Value, folder: &Path| {
        let at = |k: &str| p[k].as_str().and_then(|f| Path::new(f).canonicalize().ok()).is_some_and(|f| f == folder);
        ["installPath", "readFromFolder"].iter().any(|k| at(k))
    };
    let one = |module: &String| {
        let folder = here.get(module)?.root.canonicalize().ok()?;
        let p = all.iter().find(|p| p["enabled"] == true && is_at(p, &folder))?;
        let id = p["id"].as_str().filter(|id| !id.starts_with('-') && id.contains('@'))?;
        Some(Installed { module: module.clone(), id: id.into(), scope: p["scope"].as_str().unwrap_or("project").into() })
    };
    Ok(modules.iter().filter_map(one).collect())
}

/// Asks each marketplace these modules come from what it publishes now.
fn ask_again(root: &Path, all: &[Installed]) -> Result<(), String> {
    let markets: BTreeSet<&str> = all.iter().filter_map(|m| Some(m.id.rsplit_once('@')?.1)).filter(|m| !m.starts_with('-')).collect();
    markets.into_iter().try_for_each(|market| claude(root, &["plugin", "marketplace", "update", market]).map(|_| ()))
}

/// Looks for later versions of what this project runs. Nothing is installed.
pub fn look(root: &Path) -> Result<(), String> {
    let modules: Vec<String> = crate::module::compose(root).versions.into_keys().collect();
    let all = installed(root, &modules)?;
    if all.is_empty() {
        return Err("No module here was installed by Claude Code: there is nowhere to look.".into());
    }
    ask_again(root, &all)
}

/// One that fails keeps no other from being updated, and is named.
pub fn update(root: &Path, modules: &[String]) -> Result<(), String> {
    let all = installed(root, modules)?;
    if let Some(module) = modules.iter().find(|m| !all.iter().any(|x| x.module == **m)) {
        return Err(format!("`{module}` was not installed by Claude Code: it is updated where it is."));
    }
    ask_again(root, &all)?;
    let one = |m: &Installed| claude(root, &["plugin", "update", &m.id, "--scope", &m.scope]).err().map(|e| format!("`{}`: {e}", m.module));
    all_told(all.iter().filter_map(one).collect())
}
