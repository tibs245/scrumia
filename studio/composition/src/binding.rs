//! From a declaration to the module it names on this machine.

use crate::configuration::{is_marketplace, Declaration};
use crate::found::{Location, Module};
use serde::Serialize;
use std::path::PathBuf;

#[derive(Clone, Copy, Debug, PartialEq, Eq, Serialize)]
#[serde(rename_all = "lowercase")]
pub enum State {
    Resolved,
    /// A name alone, answered in several places: the narrowest is used, and it is said.
    Shadow,
    /// Two modules answer, and nothing picks between them.
    Conflict,
    Absent,
    /// Its marketplace does not list it any more.
    Withdrawn,
}

impl State {
    pub fn word(self) -> &'static str {
        match self {
            State::Resolved => "resolved",
            State::Shadow => "shadow",
            State::Conflict => "conflict",
            State::Absent => "absent",
            State::Withdrawn => "withdrawn",
        }
    }

    /// The module runs here.
    pub fn is_used(self) -> bool {
        matches!(self, State::Resolved | State::Shadow)
    }
}

/// A declaration, and what it came to.
#[derive(Clone, Debug, PartialEq, Serialize)]
pub struct Binding {
    pub key: String,
    pub module: String,
    pub source: String,
    /// `project-wide`, or the name of an app.
    pub scope: String,
    pub state: State,
    pub brought_by: Option<String>,
    /// Where it was found, or would be.
    pub location: String,
    /// Several when it is a conflict; the one used first when it is a shadow.
    pub roots: Vec<Root>,
    #[serde(skip_serializing_if = "std::ops::Not::not")]
    pub unread: bool,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub from: Option<String>,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub marketplace: Option<String>,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub version: Option<String>,
    /// A later version its marketplace offers.
    #[serde(skip_serializing_if = "Option::is_none")]
    pub available: Option<String>,
    /// The day its marketplace was last asked.
    #[serde(skip_serializing_if = "Option::is_none")]
    pub looked: Option<String>,
}

#[derive(Clone, Debug, PartialEq, Serialize)]
pub struct Root {
    pub location: Location,
    pub root: PathBuf,
}

/// A declaration with the modules that answer it, the narrowest first.
pub(crate) struct Bound<'a> {
    pub declaration: &'a Declaration,
    pub roots: Vec<&'a Module>,
    pub state: State,
}

impl<'a> Bound<'a> {
    /// The module it runs. A conflict runs none.
    pub fn used(&self) -> Option<&'a Module> {
        self.roots.first().copied().filter(|_| self.state.is_used())
    }
}

/// A key is answered in the place its source names, and nowhere else: a manifest cannot know
/// which folder it was checked out into.
fn answers(module: &Module, asked: &Declaration) -> bool {
    module.name == asked.module
        && match asked.source.as_str() {
            _ if asked.retired => true,
            "local" => module.location == Location::Local,
            "shared" => module.location == Location::Shared,
            "" => false,
            source => module.location == Location::Marketplace && module.source == source,
        }
}

pub(crate) fn bind<'a>(declaration: &'a Declaration, modules: &'a [Module]) -> Bound<'a> {
    let mut roots: Vec<&Module> = modules.iter().filter(|m| answers(m, declaration)).collect();
    // One folder reached by two ways is one module, at the narrowest.
    roots.sort_by(|a, b| (&a.root, a.location).cmp(&(&b.root, b.location)));
    roots.dedup_by(|a, b| a.root == b.root);
    roots.sort_by_key(|m| m.location);
    let each_elsewhere = roots.windows(2).all(|w| w[0].location != w[1].location);
    let state = match roots.len() {
        0 => State::Absent,
        1 => State::Resolved,
        _ if declaration.retired && each_elsewhere => State::Shadow,
        _ => State::Conflict,
    };
    Bound { declaration, roots, state }
}

impl Bound<'_> {
    pub fn told(&self, scope: &str) -> Binding {
        let (said, used) = (self.declaration, self.used());
        // What a conflict refused to pick is credited to nowhere, and a key that states no
        // source this knows would have come from nowhere it could name.
        let location = match (self.state, said.source.as_str()) {
            (State::Resolved | State::Shadow, _) => used.map_or("", |m| m.location.word()),
            (State::Conflict, _) => "—",
            _ if said.retired => "any",
            (_, source @ ("local" | "shared")) => source,
            (_, source) if is_marketplace(source) => "marketplace",
            _ => "(none)",
        };
        Binding {
            key: said.key.clone(),
            module: said.module.clone(),
            source: said.source.clone(),
            scope: scope.into(),
            state: self.state,
            brought_by: said.brought_by.clone(),
            location: location.into(),
            roots: self.roots.iter().map(|m| Root { location: m.location, root: m.root.clone() }).collect(),
            unread: used.is_some_and(|m| m.unread),
            from: used.and_then(|m| m.from.clone()),
            marketplace: None,
            version: None,
            available: None,
            looked: None,
        }
    }
}
