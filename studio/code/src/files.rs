//! The files of a folder.

use crate::Unanswered;
use std::path::Path;

/// Those under a folder, from it and written with `/`, in order. A link is not followed, and a
/// folder with one of these names is not entered.
pub(crate) fn under(folder: &Path, skipped: &[&str]) -> Result<Vec<String>, Unanswered> {
    let mut files = vec![];
    listed(folder, "", skipped, &mut files, &mut Err)?;
    Ok(files)
}

/// Whether one of the same files is so. A folder that cannot be read matters only when none is.
pub(crate) fn any_under(folder: &Path, skipped: &[&str], is_so: impl Fn(&str) -> bool) -> Result<bool, Unanswered> {
    let (mut files, mut missed) = (vec![], None);
    let mut go_on = |why| {
        missed.get_or_insert(why);
        Ok(())
    };
    listed(folder, "", skipped, &mut files, &mut go_on)?;
    match missed {
        Some(why) if !files.iter().any(|file| is_so(file)) => Err(why),
        _ => Ok(files.iter().any(|file| is_so(file))),
    }
}

type Missed<'a> = &'a mut dyn FnMut(Unanswered) -> Result<(), Unanswered>;

/// `missed` says whether to go on past a folder that cannot be read.
fn listed(folder: &Path, inside: &str, skipped: &[&str], files: &mut Vec<String>, missed: Missed) -> Result<(), Unanswered> {
    let not_read = |e: std::io::Error| Unanswered(format!("{} could not be read: {e}", folder.join(inside).display()));
    let mut entries = match std::fs::read_dir(folder.join(inside)).and_then(Iterator::collect::<Result<Vec<_>, _>>) {
        Ok(entries) => entries,
        Err(why) => return missed(not_read(why)),
    };
    entries.sort_by_key(std::fs::DirEntry::file_name);
    for entry in entries {
        let kind = entry.file_type().map_err(not_read)?;
        let name = entry.file_name().to_string_lossy().into_owned();
        let entered = kind.is_dir() && !skipped.contains(&name.as_str());
        let path = if inside.is_empty() { name } else { format!("{inside}/{name}") };
        if entered {
            listed(folder, &path, skipped, files, missed)?;
        } else if kind.is_file() {
            files.push(path);
        }
    }
    Ok(())
}

/// The same files as somebody who named the folder writes them.
pub(crate) fn named(folder: &str, file: &str) -> String {
    format!("{}/{file}", folder.trim_end_matches('/'))
}

/// A file that is not all UTF-8 is still read.
pub(crate) fn text(file: &Path) -> Result<String, Unanswered> {
    let read = std::fs::read(file).map_err(|e| Unanswered(format!("{} could not be read: {e}", file.display())))?;
    Ok(String::from_utf8_lossy(&read).into_owned())
}
