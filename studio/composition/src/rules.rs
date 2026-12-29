//! The rules the modules of a project bring to a register, and the registers there are.

use crate::binding::bind;
use crate::composition::Composition;
use crate::found::{Location, Module};
use crate::json::{given, text};
use serde::Serialize;
use serde_json::Value;
use std::path::{Path, PathBuf};

/// The order is the precedence: what the project says itself, then what the app runs, then what
/// everyone runs. No module ranks itself.
#[derive(Clone, Copy)]
enum Scope {
    ProjectLocal,
    App,
    ProjectWide,
}

impl Scope {
    fn word(self) -> &'static str {
        ["project-local", "app", "project-wide"][self as usize]
    }
}

#[derive(Clone, Debug, PartialEq, Serialize)]
pub struct Rule {
    pub scope: u8,
    pub scope_name: &'static str,
    pub module: String,
    pub declared_as: String,
    /// What the key says; `location` is what was found.
    pub source: String,
    pub location: Location,
    pub root: PathBuf,
    pub name: String,
    #[serde(rename = "type")]
    pub kind: String,
    pub when: String,
    pub summary: String,
    /// The file to open, from the root of its module; empty when there is none.
    pub read: String,
}

#[derive(Clone, Debug, PartialEq, Serialize)]
pub struct Register {
    pub name: String,
    /// Several when two modules open it, which `--check` refuses; none when nobody does.
    pub opened_by: Vec<Opened>,
    /// How many modules bring rules to it.
    pub extended_by: usize,
}

#[derive(Clone, Debug, PartialEq, Serialize)]
pub struct Opened {
    pub module: String,
    pub skill: Option<String>,
    pub purpose: String,
}

fn rules_of(module: &Module, register: &str, scope: Scope, key: &str, source: &str) -> Vec<Rule> {
    let said = module.extends.get(register).and_then(Value::as_array).map(Vec::as_slice).unwrap_or_default();
    let one = |rule: &Value| Rule {
        scope: scope as u8,
        scope_name: scope.word(),
        module: module.name.clone(),
        declared_as: key.into(),
        source: source.into(),
        location: module.location,
        root: module.root.clone(),
        name: text(rule.get("name"), "(unnamed)"),
        kind: text(rule.get("type"), "norm"),
        when: text(rule.get("when"), "required"),
        summary: text(rule.get("summary"), ""),
        read: text(rule.get("read"), ""),
    };
    said.iter().filter(|r| r.is_object()).map(one).collect()
}

impl Composition {
    /// What applies to a unit of work, in the order it counts. `app` is empty outside any app.
    pub fn rules(&self, register: &str, app: &str) -> Vec<Rule> {
        let configuration = &self.configuration;
        let of_app = configuration.apps.iter().find(|a| !app.is_empty() && a.name == app).map(|a| a.modules.as_slice()).unwrap_or_default();
        let mut taken: Vec<&Path> = vec![];
        let mut rules = vec![];
        for d in of_app {
            if let Some(m) = bind(d, &self.modules).used() {
                taken.push(&m.root);
                rules.extend(rules_of(m, register, Scope::App, &d.key, &d.source));
            }
        }
        for d in &configuration.project {
            if let Some(m) = bind(d, &self.modules).used().filter(|m| !taken.contains(&m.root.as_path())) {
                rules.extend(rules_of(m, register, Scope::ProjectWide, &d.key, &d.source));
            }
        }
        for m in self.modules.iter().filter(|m| m.is_project()) {
            rules.extend(rules_of(m, register, Scope::ProjectLocal, &m.name, ""));
        }
        rules.sort_by(|a, b| (a.scope, a.when != "required", &a.module, &a.name).cmp(&(b.scope, b.when != "required", &b.module, &b.name)));
        rules
    }

    pub fn is_open(&self, register: &str) -> bool {
        self.by_name().iter().any(|m| m.registers.get(register).is_some_and(|r| !r.is_null()))
    }

    /// Those a module opens, and those one brings rules to without anybody opening them.
    pub fn registers(&self) -> Vec<Register> {
        let modules = self.by_name();
        let mut names: Vec<&String> = modules.iter().flat_map(|m| m.registers.keys().chain(m.extends.keys())).collect();
        names.sort_unstable();
        names.dedup();
        let opened = |name: &String| {
            let by = |m: &&Module| {
                let said = m.registers.get(name)?;
                let skill = given(said.get("skill")).map(crate::json::plain);
                Some(Opened { module: m.name.clone(), skill, purpose: text(said.get("purpose"), "") })
            };
            modules.iter().filter_map(by).collect()
        };
        let one = |name: &String| Register {
            name: name.clone(),
            opened_by: opened(name),
            extended_by: modules.iter().filter(|m| m.extends.contains_key(name)).count(),
        };
        names.into_iter().map(one).collect()
    }
}
