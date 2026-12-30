//! What is wrong with a composition on this machine, and what repairs each. The check says it in
//! the line its callers always had; a diagnosis takes it apart.

use super::unread::waiting;
use super::Names;
use crate::binding::{Binding, State};
use crate::composition::Composition;
use crate::configuration::{is_marketplace, Unreadable};
use crate::installed::Installed;
use crate::program;
use serde::Serialize;

/// One thing that is missing or wrong.
#[derive(Clone, Debug, PartialEq, Serialize)]
pub struct Need {
    pub what: String,
    pub why: String,
    pub repair: String,
    /// All of it in one line, as the check says it.
    #[serde(skip)]
    pub line: String,
    /// It is used all the same, so it is said and fails nothing.
    #[serde(skip)]
    pub harmless: bool,
}

impl Need {
    pub fn new(what: impl Into<String>, why: impl Into<String>, repair: impl Into<String>) -> Self {
        let (what, why, repair) = (what.into(), why.into(), repair.into());
        let line = format!("{why} — {repair}");
        Self { what, why, repair, line, harmless: false }
    }

    /// The line says it in other words than the two parts.
    pub(super) fn said(self, line: impl Into<String>) -> Self {
        Self { line: line.into(), ..self }
    }

    fn harmless(self) -> Self {
        Self { harmless: true, ..self }
    }
}

impl From<&Unreadable> for Need {
    fn from(why: &Unreadable) -> Self {
        let (what, repair) = match why {
            Unreadable::Missing(file) => {
                return Self::new(
                    file.display().to_string(),
                    "this folder has no such file",
                    "run /scrumia-core:scrumia-init, or go to the folder of the project",
                );
            }
            Unreadable::NotYaml(file) => (file.display().to_string(), "correct the file, or take back its last good version from Git"),
            Unreadable::NotAComposition(file, _) => {
                (file.display().to_string(), "write `modules:` as a mapping keyed <source>:<module>; /scrumia-core:scrumia-compose does it")
            }
            Unreadable::NotApps(file) => {
                (file.display().to_string(), "write `apps:` as a list, each with its `name`, its `path` and its `modules`")
            }
            Unreadable::NotSettings(whose) => (whose.clone(), "write it as names and values"),
        };
        Self::new(what, why.to_string(), repair)
    }
}

/// One for each declaration that asks for it, said once however many scopes repeat it.
fn once(all: impl Iterator<Item = Need>) -> Vec<Need> {
    all.fold(vec![], |mut all, one| {
        if !all.contains(&one) {
            all.push(one);
        }
        all
    })
}

fn places(binding: &Binding) -> String {
    binding.roots.iter().map(|r| format!("{} {}", r.location.word(), r.root.display())).collect::<Vec<_>>().join(", ")
}

/// Loud wherever it is met, and fatal at the check alone: a table made shorter without a word
/// is the silent failure, and a session stopped by a module it never needed is the other one.
pub(super) fn conflicts(all: &[Binding]) -> Vec<Need> {
    let said = |b: &Binding| {
        let (key, count) = (&b.key, b.roots.len());
        let why =
            format!("`{key}` is answered by {count} different modules — {} — so it binds neither and contributes no directive.", places(b));
        let line = format!("{why} Nothing picks between them.");
        Need::new(key, why, "keep one of them: uninstall or remove the other, then restart the session").said(line)
    };
    once(all.iter().filter(|b| b.state == State::Conflict).map(said))
}

pub(super) fn shadows(all: &[Binding]) -> Vec<Need> {
    let said = |b: &Binding| {
        let used = b.roots.first().map_or("", |r| r.location.word());
        let why = format!("`{}` names no location, and {} answer it: {}. The narrowest is used — {used}.", b.key, b.roots.len(), places(b));
        let repair = "Key it <source>:<module> to say so.";
        let line = format!("{why} {repair}");
        Need::new(&b.key, why, repair).said(line).harmless()
    };
    once(all.iter().filter(|b| b.state == State::Shadow).map(said))
}

pub(super) fn withdrawn(all: &[Binding]) -> Vec<Need> {
    let said = |b: &Binding| {
        let alias = b.marketplace.as_deref()?;
        let cure = match &b.brought_by {
            Some(by) => format!("`{by}` brings it: update that module."),
            None => format!("Declare what its changelog names in its place, or take the key out of the configuration, then `claude plugin uninstall {}@{alias}`.", b.module),
        };
        let why = format!("`{}` is withdrawn: the marketplace `{alias}`, as this machine last fetched it, does not publish it.", b.key);
        let repair = format!("{cure} If the listing is old, `claude plugin marketplace update {alias}` first.");
        let line = format!("{why} {repair}");
        Some(Need::new(&b.key, why, repair).said(line))
    };
    once(all.iter().filter(|b| b.state == State::Withdrawn).filter_map(said))
}

/// What the modules need and do not get, in the order the check says it.
pub fn unmet(composition: &Composition, names: Names) -> Vec<Need> {
    let all = composition.bindings();
    let mut needs = [conflicts(&all), withdrawn(&all), waiting(composition, names), shadows(&all)].concat();
    commands(composition, &mut needs);
    registers(composition, &mut needs);
    needs
}

fn commands(composition: &Composition, needs: &mut Vec<Need>) {
    let modules = composition.by_name();
    for m in &modules {
        for entry in &m.runs {
            // `PATH` is one list for every plugin: a name alone says which command, never whose.
            let (wanted, name) = entry.rsplit_once(':').unwrap_or(("", entry));
            let who = &m.name;
            if !entry.contains(':') {
                let why = format!("{who} declares running '{name}' unqualified");
                needs.push(Need::new(name, why, "name it <source>:<name>, since PATH is shared with every enabled plugin").harmless());
            }
            let publisher = modules.iter().find(|p| !p.is_project() && program::runs(&p.root.join("bin").join(name)));
            let Some(publisher) = publisher else {
                if program::on_path(name, &composition.place.path).is_none() {
                    let why = format!("{who} declares running '{name}', which is neither on PATH nor published by an installed module");
                    needs.push(Need::new(name, why, "enable the module that publishes it, then restart the session"));
                } else if !wanted.is_empty() {
                    let why = format!("{who} runs '{name}' from '{wanted}': on PATH, published by no installed module");
                    needs.push(Need::new(name, why, "the source cannot be checked here").harmless());
                }
                continue;
            };
            let (by, source) = (&publisher.name, &publisher.source);
            if wanted.is_empty() || source == wanted {
                continue;
            }
            if source.is_empty() {
                let why = format!("{who} runs '{name}' from '{wanted}': published by {by}, which declares no repository");
                needs.push(Need::new(name, why, "the source cannot be checked").harmless());
            } else {
                let why = format!(
                    "{who} declares running '{wanted}:{name}', but the '{name}' it would reach is published by {by}, from '{source}'"
                );
                let line = format!("{why} — a name on PATH is first-come, so this is a different command wearing the same name");
                let repair = format!("enable the module of '{wanted}' that publishes '{name}', and disable {by}, then restart the session");
                needs.push(Need::new(name, why, repair).said(line));
            }
        }
    }
}

fn registers(composition: &Composition, needs: &mut Vec<Need>) {
    // Rules for a register nobody opens are never printed, and nothing else would say so.
    for m in composition.by_name() {
        let mut registers: Vec<&String> = m.extends.keys().collect();
        registers.sort_unstable();
        for register in registers.into_iter().filter(|r| !composition.is_open(r)) {
            let why = format!("{} extends the register '{register}', which no installed module opens", m.name);
            let line = format!("{why} — those directives reach nothing");
            let repair = if composition.bindings().iter().any(|b| b.state == State::Absent) {
                "bring the missing modules here first: one of them may open it".to_string()
            } else {
                format!("add the module that opens it, or correct the name in the `extends.json` of {}", m.name)
            };
            needs.push(Need::new(&m.name, why, repair).said(line));
        }
    }
    for register in composition.registers().iter().filter(|r| r.opened_by.len() > 1) {
        let by = register.opened_by.iter().map(|o| o.module.as_str()).collect::<Vec<_>>().join(" and ");
        let why = format!("the register `{}` is opened by {by}", register.name);
        let line = format!("{why} — nothing decides which main skill consumes it");
        needs.push(Need::new(&register.name, why, "keep one of these modules").said(line));
    }
}

/// Everything to repair in a composition: what is declared and is not here, which the check lets
/// pass, then what the check fails on.
pub fn needs(composition: &Composition, names: Names) -> Vec<Need> {
    let refused = composition.configuration.declarations().filter(|d| d.is_refused()).map(|d| {
        let why = "it is not a declaration: nothing says which module it is, or where it comes from";
        Need::new(&d.key, why, "key it <source>:<module> — <owner>/<repo>, 'shared' or 'local'")
    });
    let mut needs = once(refused);
    needs.extend(absent(composition));
    needs.extend(unmet(composition, names).into_iter().filter(|n| !n.harmless));
    needs
}

/// The modules nothing answers, each with what brings it here. When Claude Code does not say what
/// it installed, that comes before each module it would have named.
fn absent(composition: &Composition) -> Vec<Need> {
    let all = composition.bindings();
    let here = all.iter().filter(|b| b.state == State::Absent && !b.module.is_empty());
    let (published, own): (Vec<&Binding>, Vec<&Binding>) =
        here.filter(|b| b.location != "(none)").partition(|b| is_marketplace(&b.source) || b.location == "any");
    let place = &composition.place;
    let mut needs: Vec<Need> =
        own.into_iter().map(|b| Need::new(&b.key, "it is not on this machine", Installed::cure(place, &b.key))).collect();
    if published.is_empty() {
        return once(needs.into_iter());
    }
    let listed = if composition.unlisted { None } else { Installed::read(place) };
    let Some(installed) = listed else {
        let which = published.iter().map(|b| format!("`{}`", b.key)).collect::<Vec<_>>().join(", ");
        let why = format!("`claude plugin list --json` did not answer, so nothing says whether these are installed: {which}");
        needs.push(Need::new("Claude Code", why, "install Claude Code, or put `claude` on the PATH, then run `scrumia doctor` again"));
        return once(needs.into_iter());
    };
    needs.extend(published.into_iter().map(|b| match installed.of(place, &b.module) {
        None => Need::new(&b.key, "Claude Code has not installed it for this project, or has it disabled", Installed::cure(place, &b.key)),
        Some(false) => Need::new(&b.key, "Claude Code has it on its list, and its folder is gone", Installed::cure(place, &b.key)),
        Some(true) => Need::new(
            &b.key,
            "it is installed, and this session does not have it, or its manifest names another repository",
            "restart the session; if it stays missing, update the module with `claude plugin update`",
        ),
    }));
    once(needs.into_iter())
}
