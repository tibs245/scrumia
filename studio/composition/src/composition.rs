//! What a project runs on this machine: its declarations, each with the module it leads to.

use crate::binding::{bind, Binding, Bound, State};
use crate::configuration::{is_marketplace, Configuration, Declaration, Unreadable};
use crate::found::{self, Location, Module};
use crate::market::Markets;
use crate::place::Place;
use crate::unread::{self, Unread};
use crate::version::{is_after, is_commit, numbers};
use serde_json::{Map, Value};
use std::path::Path;

/// What concerns the whole project, in the place of an app's name.
pub(crate) const PROJECT_WIDE: &str = "project-wide";

#[derive(Clone, Debug)]
pub struct Composition {
    pub place: Place,
    /// What the project wrote, with the modules that came along with those it names.
    pub configuration: Configuration,
    /// Every module of this machine, declared or not, then the project's own rules.
    pub modules: Vec<Module>,
    /// Those nobody has read since they came or changed.
    pub unread: Vec<Unread>,
    /// Claude Code did not say which modules it installed: one that is absent may well be here.
    pub unlisted: bool,
    /// What a person should know of the way it was read.
    pub notes: Vec<String>,
    markets: Markets,
}

impl Composition {
    pub fn read(place: &Place) -> Result<Self, Unreadable> {
        let configuration = Configuration::read(place)?;
        let mut notes = configuration.notes.clone();
        let (modules, unlisted) = found::all(place, &configuration, &mut notes);
        let markets = Markets::known(place);
        let mut read = Self { place: place.clone(), configuration, modules, unread: vec![], unlisted, notes, markets };
        declare_what_came_along(&mut read.configuration, &read.modules);
        unread::withhold(&mut read);
        Ok(read)
    }

    pub(crate) fn markets(&self) -> &Markets {
        &self.markets
    }

    /// The modules the project runs, for itself then for its apps.
    pub(crate) fn used(&self) -> impl Iterator<Item = &Module> {
        self.configuration.declarations().filter_map(|d| bind(d, &self.modules).used())
    }

    /// One module for each name, for what asks who it is rather than what it says: the one a
    /// declaration leads to, or the first found.
    pub(crate) fn by_name(&self) -> Vec<&Module> {
        let used: Vec<&Path> = self.used().map(|m| m.root.as_path()).collect();
        let mut names: Vec<&str> = self.modules.iter().map(|m| m.name.as_str()).collect();
        names.sort_unstable();
        names.dedup();
        let one = |name: &str| {
            let mut same = self.modules.iter().filter(|m| m.name == name);
            same.clone().find(|m| used.contains(&m.root.as_path())).or_else(|| same.next())
        };
        names.into_iter().filter_map(one).collect()
    }

    /// Every declaration, with what it came to: the project's own, then each app's.
    pub fn bindings(&self) -> Vec<Binding> {
        let whole = self.configuration.project.iter().map(|d| (PROJECT_WIDE, d));
        let apps = self.configuration.apps.iter().flat_map(|a| a.modules.iter().map(|d| (a.name.as_str(), d)));
        whole.chain(apps).map(|(scope, d)| self.told(scope, &bind(d, &self.modules))).collect()
    }

    fn told(&self, scope: &str, bound: &Bound) -> Binding {
        let mut told = bound.told(scope);
        if told.state == State::Absent {
            if let Some(alias) = self.markets.withdrew(&told.source, &told.module) {
                (told.state, told.marketplace) = (State::Withdrawn, Some(alias.into()));
            }
        }
        told
    }

    /// The same, with the version that is here and a later one its marketplace offers.
    pub fn versions(&self) -> Vec<Binding> {
        let mut all = self.bindings();
        for one in all.iter_mut().filter(|b| b.state.is_used()) {
            let Some(at) = one.roots.first() else { continue };
            let stated = self.modules.iter().find(|m| m.root == at.root).map(|m| m.version.clone()).unwrap_or_default();
            // One that states none is in a folder named by its commit.
            let folder = at.root.file_name().map(|n| n.to_string_lossy().into_owned()).filter(|n| is_commit(n));
            let here = Some(stated).filter(|v| !v.is_empty()).or(folder);
            let offers = match at.location {
                Location::Marketplace => self.markets.offers(&one.module, one.from.as_deref().unwrap_or(&one.source), &self.place),
                _ => vec![],
            };
            one.looked = offers.iter().map(|o| o.looked.clone()).filter(|day| !day.is_empty()).max();
            one.available = here.as_ref().and_then(|here| {
                let later = offers.into_iter().map(|o| o.version).filter(|v| !v.is_empty() && is_after(v, here));
                later.max_by_key(|v| numbers(v))
            });
            one.version = here;
        }
        all
    }
}

/// It may be one that a marketplace publishes.
pub(crate) fn is_published(declaration: &Declaration) -> bool {
    declaration.retired || is_marketplace(&declaration.source)
}

/// The keys of the published modules the project runs that none of these answers, those that come
/// with another included.
pub(crate) fn lacking(configuration: &Configuration, modules: &[Module]) -> Vec<String> {
    let mut configuration = configuration.clone();
    declare_what_came_along(&mut configuration, modules);
    let lacks = |d: &&Declaration| is_published(d) && bind(d, modules).roots.is_empty();
    let mut keys: Vec<String> = configuration.declarations().filter(lacks).map(|d| d.key.clone()).collect();
    keys.sort();
    keys.dedup();
    keys
}

/// Declaring a module declares those that come with it, from the same source and in the same
/// scope. What the project declares itself wins.
fn declare_what_came_along(configuration: &mut Configuration, modules: &[Module]) {
    let written = configuration.project.clone();
    grow(&mut configuration.project, &[], modules);
    for app in &mut configuration.apps {
        grow(&mut app.modules, &written, modules);
    }
}

fn grow(declared: &mut Vec<Declaration>, elsewhere: &[Declaration], modules: &[Module]) {
    // Two modules that bring each other end here too: the second time, nothing is new.
    loop {
        let mut new: Vec<Declaration> = vec![];
        for d in declared.iter() {
            for name in bind(d, modules).used().map(|m| m.brings.as_slice()).unwrap_or_default() {
                if declared.iter().chain(elsewhere).chain(&new).any(|known| known.module == *name) {
                    continue;
                }
                let key = if d.retired { name.clone() } else { format!("{}:{name}", d.source) };
                new.push(Declaration {
                    key,
                    source: d.source.clone(),
                    module: name.clone(),
                    params: Value::Object(Map::new()),
                    retired: d.retired,
                    brought_by: Some(d.key.clone()),
                });
            }
        }
        if new.is_empty() {
            return;
        }
        declared.append(&mut new);
    }
}

impl Configuration {
    /// What the project wrote is enough to say the settings of a module, unless it came along with
    /// another: only finding the modules says so. `key` names that module, from what was written.
    pub fn declaring(place: &Place, key: impl Fn(&Self) -> String) -> Result<Self, Unreadable> {
        let written = Self::read(place)?;
        let key = key(&written);
        if key.is_empty() || written.declarations().any(|d| d.key == key) {
            return Ok(written);
        }
        Composition::read(place).map(|read| Self { notes: read.notes, ..read.configuration })
    }
}
