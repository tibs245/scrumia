//! What the project wrote: the modules it declares, for itself and for each app.

use crate::json::{given, mapping, plain, text};
use crate::place::Place;
use crate::yaml;
use serde_json::{Map, Value};
use std::path::{Component, Path, PathBuf};

/// Three forms have existed. The first that is there is the one read, so that a half-migrated
/// file never comes to nothing.
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum Shape {
    Modules,
    Extends,
    /// `composition:` and `practices:`.
    Slots,
    /// None of them: nothing is declared.
    Nothing,
}

impl Shape {
    /// The key the modules are read under.
    pub fn key(self) -> &'static str {
        match self {
            Shape::Modules | Shape::Nothing => "modules",
            Shape::Extends => "extends",
            Shape::Slots => "composition",
        }
    }
}

#[derive(Clone, Debug, PartialEq)]
pub struct Declaration {
    /// `<source>:<module>`, or a name alone in the forms that came before.
    pub key: String,
    pub source: String,
    pub module: String,
    pub params: Value,
    /// Comes from a form where a name alone was enough: it is looked for everywhere.
    pub retired: bool,
    /// The declaration of the module that comes with this one; none when the project wrote it.
    pub brought_by: Option<String>,
}

/// `<owner>/<repo>`.
pub(crate) fn is_marketplace(source: &str) -> bool {
    source.split_once('/').is_some_and(|(owner, repo)| !owner.is_empty() && !repo.is_empty() && !repo.contains('/'))
}

impl Declaration {
    fn of(key: &str, params: Value, retired: bool) -> Self {
        let (source, module) = key.rsplit_once(':').unwrap_or(("", key));
        Self { key: key.into(), source: source.into(), module: module.into(), params, retired, brought_by: None }
    }

    /// Says where the module comes from, in the three ways there are.
    pub fn states_a_source(&self) -> bool {
        matches!(self.source.as_str(), "shared" | "local") || is_marketplace(&self.source)
    }

    /// Its key names no module, no source, or one that is none of the three.
    pub fn is_refused(&self) -> bool {
        !self.retired && (self.module.is_empty() || !self.states_a_source())
    }
}

#[derive(Clone, Debug, PartialEq)]
pub struct App {
    pub name: String,
    pub path: String,
    pub modules: Vec<Declaration>,
}

/// Why the composition of a project cannot be read.
#[derive(Clone, Debug, PartialEq)]
pub enum Unreadable {
    Missing(PathBuf),
    NotYaml(PathBuf),
    NotAComposition(PathBuf, Shape),
    /// `apps:` is not a list of apps.
    NotApps(PathBuf),
    /// These settings are something else than names and values.
    NotSettings(String),
}

impl std::fmt::Display for Unreadable {
    fn fmt(&self, f: &mut std::fmt::Formatter<'_>) -> std::fmt::Result {
        match self {
            Self::Missing(file) => write!(f, "no {} — run /scrumia-core:scrumia-init first", file.display()),
            Self::NotYaml(file) => write!(f, "{} is empty or not valid YAML", file.display()),
            Self::NotAComposition(file, shape) => write!(
                f,
                "{}: could not be read as a composition — '{}:' is not in a shape this reads, here or under an app. 'modules:' is a mapping keyed <source>:<module> (ADR-0021); the retired 'extends:' is a list of names; 'composition:' maps a slot to a name. Checked here rather than left to yield nothing: an unreadable file would otherwise answer as the empty composition, which is a legitimate one.",
                file.display(),
                shape.key()
            ),
            Self::NotApps(file) => write!(f, "{}: 'apps:' is not a list of apps, each with its name, its path and its modules", file.display()),
            Self::NotSettings(whose) => write!(f, "{whose} is not a mapping of names and values: no setting is read from it"),
        }
    }
}
impl std::error::Error for Unreadable {}

#[derive(Clone, Debug)]
pub struct Configuration {
    /// As it was named, for what is said of it.
    pub file: PathBuf,
    pub shape: Shape,
    pub project: Vec<Declaration>,
    pub apps: Vec<App>,
    /// What this machine alone sets, and the file that says it.
    pub(crate) local: Map<String, Value>,
    pub local_file: PathBuf,
    pub(crate) whole: Map<String, Value>,
    /// What a person should know of the way it is written.
    pub notes: Vec<String>,
}

impl Configuration {
    pub fn read(place: &Place) -> Result<Self, Unreadable> {
        let file = place.config.clone();
        let at = place.at(&file);
        if !at.is_file() {
            return Err(Unreadable::Missing(file));
        }
        let not_yaml = || Unreadable::NotYaml(file.clone());
        let said = std::fs::read_to_string(&at).ok().and_then(|text| yaml::read(&text).ok()).ok_or_else(not_yaml)?;
        let not_one = || Unreadable::NotAComposition(file.clone(), Shape::Nothing);
        let whole = if said.is_null() { Map::new() } else { said.as_object().cloned().ok_or_else(not_one)? };

        let shape = if whole.contains_key("modules") {
            Shape::Modules
        } else if whole.contains_key("extends") {
            Shape::Extends
        } else if whole.contains_key("composition") || whole.contains_key("practices") {
            Shape::Slots
        } else {
            Shape::Nothing
        };
        let not_a_composition = || Unreadable::NotAComposition(file.clone(), shape);
        let project = match shape {
            Shape::Modules => keyed(whole.get("modules")),
            Shape::Extends => listed(whole.get("extends")),
            Shape::Slots => mapping(whole.get("composition")).and_then(|slots| named(slots.values())),
            Shape::Nothing => Some(vec![]),
        };
        let project = project.ok_or_else(not_a_composition)?;
        let apps = match given(whole.get("apps")) {
            None => vec![],
            Some(Value::Array(all)) => all.iter().map(app).collect::<Option<_>>().ok_or_else(not_a_composition)?,
            Some(_) => return Err(Unreadable::NotApps(file)),
        };

        let mut read =
            Self { shape, project, apps, local: Map::new(), local_file: place.local.clone(), whole, notes: vec![], file: file.clone() };
        read.take_local(place);
        read.notes.extend(read.on_its_form());
        Ok(read)
    }

    fn take_local(&mut self, place: &Place) {
        let at = place.at(&place.local);
        if !at.is_file() {
            return;
        }
        match std::fs::read_to_string(&at).ok().and_then(|text| yaml::read(&text).ok()) {
            Some(Value::Object(all)) => self.local = all,
            _ => self.notes.push(format!("{} is empty or not a mapping — ignored", place.local.display())),
        }
    }

    /// The project is still written in a form that is going away.
    pub(crate) fn retired(&self) -> Option<String> {
        let file = self.file.display();
        match self.shape {
            Shape::Extends => Some(format!("warning: {file} declares its modules under the retired 'extends:' — read for one more minor, migrate to 'modules:', keyed <source>:<module> (ADR-0021)")),
            Shape::Slots => Some(format!("warning: {file} still uses the retired composition:/practices: keys — read for now, migrate to modules:")),
            Shape::Modules | Shape::Nothing => None,
        }
    }

    fn on_its_form(&self) -> Vec<String> {
        let file = self.file.display();
        let mut notes: Vec<String> = self.retired().into_iter().chain(self.wrong_extra_paths()).collect();
        if self.shape == Shape::Nothing {
            notes.push(format!("warning: {file} declares no 'modules:' — this composition is empty, so every register renders empty"));
        }
        notes.extend(self.refused().map(|key| {
            format!("'{key}' is not a declaration: a module is keyed <source>:<module> — <owner>/<repo>, 'shared' or 'local' (ADR-0021). Nothing resolves for it.")
        }));
        if self.is_empty() && self.shape != Shape::Nothing {
            let key = self.shape.key();
            notes.push(format!(
                "warning: {file} declares no module under '{key}:' — this composition is empty, so every register renders empty"
            ));
        }
        notes
    }

    fn refused(&self) -> impl Iterator<Item = &str> {
        self.declarations().filter(|d| d.is_refused()).map(|d| d.key.as_str())
    }

    pub fn declarations(&self) -> impl Iterator<Item = &Declaration> {
        self.project.iter().chain(self.apps.iter().flat_map(|a| &a.modules))
    }

    pub fn is_empty(&self) -> bool {
        self.declarations().next().is_none()
    }

    /// `<owner>/<repo>` of the project itself, empty when it does not say.
    pub fn repository(&self) -> &str {
        self.of_project("repo")
    }

    pub fn name(&self) -> &str {
        self.of_project("name")
    }

    /// What is part of the product and is no app, as `project.extra_paths` lists it.
    pub fn extra_paths(&self) -> Vec<&str> {
        let all = self.whole.get("project").and_then(|p| p.get("extra_paths")).and_then(Value::as_array);
        all.into_iter().flatten().filter_map(Value::as_str).collect()
    }

    /// What `project.extra_paths` says that is not what it takes.
    pub(crate) fn wrong_extra_paths(&self) -> Option<String> {
        let said = self.whole.get("project").and_then(|p| p.get("extra_paths")).filter(|v| !v.is_null())?;
        let inside = |path: &str| {
            let mut depth = 0;
            Path::new(path).components().all(|c| match c {
                Component::Normal(_) => {
                    depth += 1;
                    true
                }
                Component::ParentDir => {
                    depth -= 1;
                    depth >= 0
                }
                Component::CurDir => true,
                Component::RootDir | Component::Prefix(_) => false,
            })
        };
        let good = said.as_array().is_some_and(|all| all.iter().all(|v| v.as_str().is_some_and(inside)));
        (!good).then(|| {
            format!("warning: {}: project.extra_paths takes a list of paths inside the project, such as [docs]", self.file.display())
        })
    }

    fn of_project(&self, key: &str) -> &str {
        self.whole.get("project").and_then(|p| p.get(key)).and_then(Value::as_str).unwrap_or_default()
    }

    /// The key this project declares the module of that name under, wherever it says it comes from;
    /// from `source` when it declares none, or its name alone without one.
    pub fn key_of(&self, name: &str, source: &str) -> String {
        let declared = self.project.iter().filter(|d| !d.retired && d.module == name).map(|d| d.key.as_str()).min();
        match declared {
            Some(key) => key.into(),
            None if source.is_empty() => name.into(),
            None => format!("{source}:{name}"),
        }
    }

    /// The app a file belongs to: the longest path that leads to it, so that a nested app wins
    /// over the one it sits inside.
    pub fn app_of(&self, file: &str) -> Option<&str> {
        let holds =
            |a: &&App| !a.path.is_empty() && file.strip_prefix(&a.path).is_some_and(|rest| rest.is_empty() || rest.starts_with('/'));
        self.apps.iter().filter(holds).max_by_key(|a| a.path.chars().count()).map(|a| a.name.as_str()).filter(|n| !n.is_empty())
    }
}

fn keyed(said: Option<&Value>) -> Option<Vec<Declaration>> {
    let one = |(key, value): (&String, &Value)| match given(Some(value)) {
        None => Some(Declaration::of(key, Value::Object(Map::new()), false)),
        Some(Value::Object(all)) => {
            Some(Declaration::of(key, given(all.get("params")).cloned().unwrap_or_else(|| Value::Object(Map::new())), false))
        }
        Some(_) => None,
    };
    mapping(said)?.iter().map(one).collect()
}

/// Names alone, an empty slot being none.
fn named<'v>(names: impl Iterator<Item = &'v Value>) -> Option<Vec<Declaration>> {
    names.filter(|n| !n.is_null()).map(|n| Some(Declaration::of(n.as_str()?, Value::Object(Map::new()), true))).collect()
}

fn listed(said: Option<&Value>) -> Option<Vec<Declaration>> {
    match given(said) {
        None => Some(vec![]),
        Some(Value::Array(all)) => all.iter().map(|n| Some(Declaration::of(n.as_str()?, Value::Object(Map::new()), true))).collect(),
        Some(_) => None,
    }
}

fn app(said: &Value) -> Option<App> {
    let said = said.as_object()?;
    let modules = if said.contains_key("modules") {
        keyed(said.get("modules"))
    } else if said.contains_key("extends") {
        listed(said.get("extends"))
    } else {
        let practices = match given(said.get("practices")) {
            None => &[][..],
            Some(Value::Array(all)) => all,
            Some(_) => return None,
        };
        named(said.get("implementation").into_iter().chain(practices))
    };
    Some(App {
        name: said.get("name").filter(|n| !n.is_null()).map(plain).unwrap_or_default(),
        path: text(said.get("path"), ""),
        modules: modules?,
    })
}
