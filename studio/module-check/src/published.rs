//! The names under `bin/`, by which another module reaches this one.

use crate::outcome::Unread;
use crate::tree::{can_run, is_hidden, Tree};
use crate::Flaw;
use std::fs;

pub fn flaws(tree: &Tree) -> Result<Vec<Flaw>, Unread> {
    let folder = tree.path("bin");
    let unread = |why| Unread::File(folder.clone(), why);
    let entries = match folder.is_dir() {
        true => fs::read_dir(&folder).and_then(Iterator::collect::<Result<Vec<_>, _>>).map_err(unread)?,
        false => vec![],
    };
    if entries.is_empty() {
        // Only a bin/ that is there is put on PATH, and git keeps no empty one.
        return Ok(vec![Flaw::new(
            "bin/",
            "module-anatomy/BR-7",
            "no bin/ folder, so the installed module is never found — add bin/.gitkeep when it publishes no name",
        )]);
    }
    // A folder is no flaw: the module's own scripts may read from bin/lib/.
    let flaw = |entry: &fs::DirEntry| {
        let (path, file) = (entry.path(), format!("bin/{}", entry.file_name().to_string_lossy()));
        if path.is_symlink() && !path.exists() {
            let message = "a published name resolving nowhere — a name on PATH that cannot run, and the caller cannot see why";
            Some(Flaw::new(&file, "modular-composition/BR-7", message))
        } else if path.is_file() && !can_run(&path) {
            Some(Flaw::new(&file, "module-anatomy/BR-7", "not executable (chmod +x) — a name on PATH that cannot run"))
        } else {
            None
        }
    };
    Ok(entries.iter().filter(|entry| !is_hidden(&entry.file_name())).filter_map(flaw).collect())
}
