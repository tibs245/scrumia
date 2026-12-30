//! The folders the project itself names, in the settings of `scrumia-solid-principles`.

use super::Folders;
use crate::Unanswered;
use composition::{Composition, Configuration, Place, Unreadable};
use serde_json::{Map, Value};
use std::path::Path;

const MODULE: &str = "scrumia-solid-principles";

/// As the app that holds `folder` has them, a path from the top of the repository.
pub fn of(repo: &Path, folder: &str) -> Result<Folders, Unanswered> {
    if !repo.join(".scrumia/config.yaml").is_file() {
        return Ok(Folders::default());
    }
    let Some(settings) = read(repo, folder).map_err(|why| Unanswered(why.to_string()))? else { return Ok(Folders::default()) };
    Ok(Folders { generic: folders(&settings, "generic")?, assembles: folders(&settings, "assembles")? })
}

/// None when the project does not run the module.
fn read(repo: &Path, folder: &str) -> Result<Option<Map<String, Value>>, Unreadable> {
    let place = Place::of(repo);
    let key = |read: &Configuration| read.declarations().find(|d| d.module == MODULE).map(|d| d.key.clone());
    let mut configuration = Configuration::read(&place)?;
    let mut found = key(&configuration);
    if found.is_none() {
        // Another module may bring it, which only finding them says, and that takes longer.
        configuration = Composition::read(&place)?.configuration;
        found = key(&configuration);
    }
    let Some(found) = found else { return Ok(None) };
    let app = configuration.app_of(folder).unwrap_or_default();
    Ok(Some(configuration.settings(&found, app, &[])?.settings))
}

fn folders(settings: &Map<String, Value>, name: &str) -> Result<Vec<String>, Unanswered> {
    let not_a_list = || Unanswered(format!("the `{name}` setting must be a list of folders"));
    match settings.get(name) {
        None | Some(Value::Null | Value::Bool(false)) => Ok(vec![]),
        Some(Value::Array(all)) => all.iter().map(|one| one.as_str().map(Into::into)).collect::<Option<_>>().ok_or_else(not_a_list),
        Some(_) => Err(not_a_list()),
    }
}
