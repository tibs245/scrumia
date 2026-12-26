//! The pictures a brick or an area can carry: one family, so that they read as one hand, and
//! one brick for each, so that a picture says which brick this is.

use crate::brick::{self, Brick};
use crate::project::Project;
use crate::proposal;
use std::collections::BTreeMap;
use std::path::Path;
use std::sync::OnceLock;

/// Name to drawing, from Lucide (`studio/ui/icons-LICENSE.txt`).
pub const FAMILY: &str = include_str!("../../ui/icons.json");

pub fn family() -> &'static BTreeMap<String, String> {
    static READ: OnceLock<BTreeMap<String, String>> = OnceLock::new();
    #[allow(clippy::expect_used)] // 2026-12-26: the file is compiled in, no input reaches it.
    READ.get_or_init(|| serde_json::from_str(FAMILY).expect("invariant: the family is packed with the engine, and a test reads it"))
}

/// The project's own brick that carries this picture. A module's brick is drawn elsewhere, for
/// every project at once: it takes no picture away from this one.
pub fn carrier<'a>(p: &'a Project, icon: &str) -> Option<&'a Brick> {
    p.bricks.values().find(|b| b.module().is_none() && b.icon.as_deref() == Some(icon))
}

/// The pictures nobody carries yet, whose name holds one of the words; all of them without words.
pub fn free(p: &Project, words: &[String]) -> Vec<&'static str> {
    let wanted = |name: &str| words.is_empty() || words.iter().any(|w| name.contains(&w.to_lowercase()));
    family().keys().map(String::as_str).filter(|n| wanted(n) && carrier(p, n).is_none()).collect()
}

/// Gives a brick its picture, in its own file, so that everyone sees the same.
pub fn give(root: &Path, id: &str, icon: &str) -> Result<(), String> {
    let project = Project::open(root)?;
    if let Some((module, _)) = crate::module::split(id) {
        return Err(format!("{id} comes with the module {module}: its icon is changed there."));
    }
    let brick = project.bricks.get(id).ok_or_else(|| format!("{id} does not exist"))?;
    if !family().contains_key(icon) {
        return Err(format!("`{icon}` is not an icon of the studio: `scrumia-spec icons <words>` lists those nobody uses."));
    }
    if let Some(other) = carrier(&project, icon).filter(|b| b.id != id) {
        return Err(format!("`{icon}` is already the icon of {}.", other.id));
    }
    let file = format!("specs/bricks/{id}.md");
    if let Some((_, problem)) = project.unreadable.iter().find(|(f, _)| *f == file) {
        return Err(format!("{file} has to be repaired first: {problem}"));
    }
    proposal::write(&root.join(file), &brick::render(&Brick { icon: Some(icon.into()), ..brick.clone() }))
}
