//! Which board it is, as the settings of the tracker module say it.

use crate::json::text;
use crate::{Module, Notes};
use composition::report::{self, Line};
use composition::{signed, Composition, Configuration, Nest, Place, Unreadable};
use serde_json::{Map, Value};

/// The module this library answers for, and where it is published.
const MODULE: &str = "scrumia-github-project";
const PUBLISHED: &str = "tibs245/scrumia:scrumia-github-project";
/// Where its settings used to be, under `settings:`.
const FORMER_NEST: &str = "tracker";
/// What a ticket goes through, in this order.
const STEPS: [&str; 6] = ["backlog", "ready", "selected", "in_progress", "in_review", "done"];

pub struct Repository {
    /// `<owner>/<name>`.
    pub path: String,
    pub owner: String,
    pub name: String,
}

#[derive(Debug, Default)]
pub struct Board {
    /// A person's board can follow the repository of an organization.
    pub owner: String,
    /// Empty when no layer says it, as the field below.
    pub number: String,
    pub field: String,
    said: Map<String, Value>,
}

pub struct Settings {
    pub repository: Repository,
    resolved: Result<Board, String>,
}

impl Settings {
    pub fn read(place: &Place, module: Module, notes: &mut Notes) -> Result<Self, String> {
        match module {
            Module::At(root) => {
                let repository = Repository::read(place)?;
                let resolved = match Configuration::read(place) {
                    Ok(read) => {
                        let (name, source) = signed(root);
                        let key = read.key_of(&name, &source);
                        let resolved = Board::read(&read, &key, &repository);
                        // Its callers were always told which layers answered.
                        let from = report::settings(&read, &key, "", &nests()).map(|a| a.lines).unwrap_or_default();
                        notes.extend(read.notes);
                        notes.extend(from.into_iter().filter_map(|line| if let Line::Note(note) = line { Some(note) } else { None }));
                        resolved
                    }
                    Err(why) => Err(unresolved(MODULE, &why)),
                };
                Ok(Self { repository, resolved })
            }
            Module::Composed => match composed(place) {
                Ok((mut read, key)) => {
                    // They may say why a tracker that is written there is not one.
                    notes.append(&mut read.notes);
                    // Before anything a tracker would need: a project that has none lacks nothing of it.
                    let key = key.ok_or_else(|| no_tracker(place))?;
                    let repository = Repository::read(place)?;
                    let resolved = Board::read(&read, &key, &repository);
                    Ok(Self { repository, resolved })
                }
                Err(why) => Ok(Self { repository: Repository::read(place)?, resolved: Err(unresolved(MODULE, &why)) }),
            },
        }
    }

    /// The board, or why nothing can be asked of it: running on values nobody chose would answer
    /// from whatever card is found.
    pub fn board(&self) -> Result<&Board, String> {
        self.resolved.as_ref().map_err(Clone::clone)
    }
}

fn nests() -> Vec<Nest> {
    Nest::read(FORMER_NEST).into_iter().collect()
}

fn unresolved(key: &str, why: &Unreadable) -> String {
    format!("settings for {key} are unresolved, and this command will not run on its own defaults: {why}. Run `scrumia settings {key}` to see what it reports, or `scrumia modules` for a module that is missing")
}

fn no_tracker(place: &Place) -> String {
    format!(
        "this project has no tracker: no module in {} answers `scrumia ticket` — run /scrumia-core:scrumia-compose to add one",
        place.config.display()
    )
}

pub fn is_composed(place: &Place) -> bool {
    composed(place).is_ok_and(|(_, key)| key.is_some())
}

/// The configuration, and the key the tracker is under when it composes one.
fn composed(place: &Place) -> Result<(Configuration, Option<String>), Unreadable> {
    let key = |read: &Configuration| {
        let declared = read.project.iter().filter(|d| d.module == MODULE && !d.is_refused()).min_by_key(|d| &d.key)?;
        // A name alone says no source, and what a machine sets is under the whole key.
        Some(if declared.retired { PUBLISHED.into() } else { declared.key.clone() })
    };
    let written = Configuration::read(place)?;
    if let Some(key) = key(&written) {
        return Ok((written, Some(key)));
    }
    // It may come along with a module that is declared, which only finding the modules says.
    let read = Composition::read(place)?.configuration;
    let key = key(&read);
    Ok((read, key))
}

impl Repository {
    /// Read apart from the composition, which may be broken when somebody asks what is.
    fn read(place: &Place) -> Result<Self, String> {
        let at = place.root.join(&place.config);
        if !at.is_file() {
            return Err(Unreadable::Missing(place.config.clone()).to_string());
        }
        let said = std::fs::read_to_string(&at).ok().and_then(|text| composition::yaml::read(&text).ok());
        let said = said.ok_or_else(|| Unreadable::NotYaml(place.config.clone()).to_string())?;
        let path = text(said.get("project").and_then(|p| p.get("repo")));
        if path.is_empty() {
            return Err(format!("project.repo missing from {}", place.config.display()));
        }
        let part = |found: Option<&str>| found.unwrap_or_default().to_string();
        Ok(Self { owner: part(path.split('/').next()), name: part(path.rsplit('/').next()), path })
    }
}

impl Board {
    pub fn unknown(repository: &Repository) -> Self {
        Self { owner: repository.owner.clone(), ..Self::default() }
    }

    fn read(configuration: &Configuration, key: &str, repository: &Repository) -> Result<Self, String> {
        let settings = configuration.settings(key, "", &nests()).map_err(|why| unresolved(key, &why))?.settings;
        let board = |name: &str| settings.get("board").and_then(|b| b.get(name));
        let owner = text(settings.get("owner"));
        Ok(Self {
            owner: if owner.is_empty() { repository.owner.clone() } else { owner },
            number: text(settings.get("project_number")),
            field: text(board("field_id")),
            said: settings,
        })
    }

    pub fn needed_number(&self) -> Result<&str, String> {
        if self.number.is_empty() {
            return Err("no project_number in the resolved settings for this module — no layer of the cascade carries it; run scrumia-project-setup".into());
        }
        Ok(&self.number)
    }

    fn part(&self, name: &str) -> Option<&Map<String, Value>> {
        self.said.get("board")?.get(name)?.as_object()
    }

    /// Skills name a step, `in_progress`, and boards a column, `IN PROGRESS`: without this, using
    /// an existing board would mean renaming its columns.
    pub fn column_of(&self, step: &str) -> String {
        let named = text(self.part("flow").and_then(|flow| flow.get(step)));
        let named = if named.is_empty() { step.into() } else { named };
        // A board set up before a step existed has the column and not its name.
        match named.as_str() {
            "backlog" => "Backlog".into(),
            "ready" => "Ready for dev".into(),
            "selected" => "To dev".into(),
            _ => named,
        }
    }

    /// The column of what is finished, by the name GitHub gives it on a new board when none is said.
    pub fn done(&self) -> String {
        Some(self.column_of("done")).filter(|named| named != "done").unwrap_or_else(|| "Done".into())
    }

    /// The step a column stands for. One the project wrote comes before one that is only assumed.
    pub fn step_of(&self, column: &str) -> Option<&'static str> {
        let flow = self.part("flow");
        let is_written = |step: &str| !text(flow.and_then(|flow| flow.get(step))).is_empty();
        let named =
            |written: bool| STEPS.into_iter().find(|step| is_written(step) == written && self.column_of(step).eq_ignore_ascii_case(column));
        named(true).or_else(|| named(false))
    }

    /// The column as the board names it, and the identifier GitHub gave it.
    pub fn option_of(&self, column: &str, notes: &mut Notes) -> Result<(String, String), String> {
        let none = Map::new();
        let options = self.part("options").unwrap_or(&none);
        let exact = text(options.get(column));
        if !exact.is_empty() {
            return Ok((column.into(), exact));
        }
        // GitHub ships `In Progress`; a board made by hand may read `IN PROGRESS`.
        let near = options.iter().find(|(name, _)| name.eq_ignore_ascii_case(column)).map(|(name, id)| (name.clone(), text(Some(id))));
        if let Some(near) = near.filter(|(_, id)| !id.is_empty()) {
            notes.push(format!("column '{column}' matched case-insensitively — config and board disagree on casing"));
            return Ok(near);
        }
        let mut known: Vec<&str> = options.keys().map(String::as_str).collect();
        known.sort_unstable();
        Err(format!("column '{column}' has no option id in the resolved settings — known: {}", known.join(", ")))
    }

    /// The columns in the order the board has them.
    pub fn order(&self) -> Value {
        match self.said.get("columns") {
            Some(columns) if !matches!(columns, Value::Null | Value::Bool(false)) => columns.clone(),
            _ => self.part("options").map(|all| all.keys().cloned().collect::<Vec<_>>()).unwrap_or_default().into(),
        }
    }
}
