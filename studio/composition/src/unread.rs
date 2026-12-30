//! What a module from elsewhere says is held back until a person has read it, and their yes is
//! kept with the project, file by file.

use crate::composition::Composition;
use crate::configuration::Configuration;
use crate::found::Location;
use crate::json::{mapping, object, pretty, text};
use serde::Serialize;
use serde_json::{json, Map, Value};
use sha1::Sha1;
use sha2::{Digest, Sha256};
use std::path::{Component, Path, PathBuf};

/// Trusted unless the project says otherwise.
const OURS: &str = "tibs245/scrumia";

#[derive(Clone, Debug, PartialEq, Serialize)]
pub struct Unread {
    /// `<source>:<module>`: what the yes is given to.
    pub key: String,
    pub module: String,
    pub root: PathBuf,
    /// It was read once, and has changed since.
    pub known: bool,
    /// The fingerprint of each file; none when one of them cannot be checked, and then nobody
    /// can say yes.
    pub files: Option<Map<String, Value>>,
    /// Only what is new or has moved is asked about.
    pub changed: Vec<Moved>,
    /// How many rules are held back.
    pub withheld: usize,
    /// Goes back with the yes, so that it holds for what was shown.
    pub mark: String,
}

#[derive(Clone, Debug, PartialEq, Serialize)]
pub struct Moved {
    pub path: String,
    /// `new` or `changed`.
    pub is: &'static str,
}

fn hexadecimal(bytes: &[u8]) -> String {
    bytes.iter().map(|b| format!("{b:02x}")).collect()
}

/// Every file of a module by its path, a link counting for what it leads to. None when one
/// cannot be read, or has a name no list of fingerprints can carry.
fn fingerprints(root: &Path) -> Option<Map<String, Value>> {
    let mut files = vec![];
    walk(root, "", &mut files)?;
    files.sort();
    (!files.is_empty()).then(|| files.into_iter().map(|(path, print)| (path, Value::String(print))).collect())
}

fn walk(folder: &Path, under: &str, files: &mut Vec<(String, String)>) -> Option<()> {
    for entry in std::fs::read_dir(folder).ok()? {
        let entry = entry.ok()?;
        let name = entry.file_name().into_string().ok()?;
        // The harness marks what it keeps, and the module has not changed for it.
        if name == ".git" || (under.is_empty() && matches!(name.as_str(), ".in_use" | ".orphaned_at")) {
            continue;
        }
        let path = format!("{under}{name}");
        let kind = entry.file_type().ok()?;
        if kind.is_dir() {
            walk(&entry.path(), &format!("{path}/"), files)?;
        } else if kind.is_file() || kind.is_symlink() {
            if path.contains(['\\', '\n', '\r']) {
                return None;
            }
            files.push((path, hexadecimal(&Sha256::digest(std::fs::read(entry.path()).ok()?))));
        }
    }
    Some(())
}

/// Whether a directive reads one of these files. It has to be written as the list has it: what
/// climbs out, what is left out of the list, and another spelling that a disk takes for the same
/// (`.GIT`) are then all refused alike.
fn is_seen(read: &str, files: &Map<String, Value>) -> bool {
    let mut parts = vec![];
    for part in Path::new(read).components() {
        match (part, part.as_os_str().to_str()) {
            (Component::Normal(_), Some(name)) => parts.push(name),
            (Component::CurDir, _) => {}
            _ => return false,
        }
    }
    files.contains_key(&parts.join("/"))
}

/// Takes away the directives that read something else, and gives what they read.
fn refuse_unseen(extends: &mut Map<String, Value>, files: &Map<String, Value>) -> Vec<String> {
    let mut refused = vec![];
    for rules in extends.values_mut().filter_map(Value::as_array_mut) {
        rules.retain(|rule| {
            let read = text(rule.get("read"), "");
            let kept = read.is_empty() || is_seen(&read, files);
            if !kept {
                refused.push(read);
            }
            kept
        });
    }
    refused
}

/// The name Git would give this list.
fn mark(files: Option<&Map<String, Value>>) -> String {
    let mut files = json!(files);
    files.sort_all_objects();
    let text = format!("{files}\n");
    hexadecimal(&Sha1::digest(format!("blob {}\0{text}", text.len())))
}

/// Whether the modules of a marketplace count without being read. The shared configuration alone
/// says so: nobody reviews the file of a machine.
fn trusts(configuration: &Configuration, source: &str, notes: &mut Vec<String>) -> bool {
    let by_default = source == OURS;
    let all = mapping(configuration.whole.get("settings").and_then(|s| s.get("marketplaces")));
    let said = all.as_ref().map(|all| all.get(source).filter(|s| !matches!(s, Value::Null | Value::Bool(false))));
    match said {
        Some(None) => by_default,
        Some(Some(Value::String(level))) if level.is_empty() => by_default,
        Some(Some(Value::String(level))) if level == "trusted" => true,
        Some(Some(Value::String(level))) if level == "read" => false,
        _ => {
            let file = configuration.file.display();
            notes.push(format!("{file}: `settings.marketplaces` says neither `trusted` nor `read` for `{source}` — its modules are read"));
            false
        }
    }
}

/// Takes from the modules a person has still to read all they say.
pub(crate) fn withhold(composition: &mut Composition) {
    let kept = object(&composition.place.at(&composition.place.read_modules())).unwrap_or_default();
    let used = composition.used().filter(|m| m.location == Location::Marketplace);
    let mut used: Vec<(PathBuf, String, String)> = used.map(|m| (m.root.clone(), m.name.clone(), m.source.clone())).collect();
    used.sort();
    used.dedup();
    let mut levels: Vec<(String, bool)> = vec![];
    for (root, name, claimed) in used {
        let from = composition.markets().origin(&root, &claimed);
        if !from.is_empty() {
            for m in composition.modules.iter_mut().filter(|m| m.root == root) {
                m.from = Some(from.clone());
            }
            if from == composition.configuration.repository() {
                continue;
            }
            // Asked once for each marketplace, so that a wrong level is said once.
            let known = levels.iter().find(|(source, _)| *source == from).map(|(_, trusted)| *trusted);
            let trusted = known.unwrap_or_else(|| {
                let trusted = trusts(&composition.configuration, &from, &mut composition.notes);
                levels.push((from.clone(), trusted));
                trusted
            });
            if trusted {
                continue;
            }
        }
        let key = format!("{}:{name}", if from.is_empty() { "unknown" } else { &from });
        let was = kept.get(&key).and_then(|k| k.get("files")).and_then(Value::as_object).cloned().unwrap_or_default();
        let files = fingerprints(&root);
        let moved = |(path, print): (&String, &Value)| {
            let before = was.get(path);
            (before != Some(print)).then(|| Moved { path: path.clone(), is: if before.is_some() { "changed" } else { "new" } })
        };
        let changed: Vec<Moved> = files.iter().flatten().filter_map(moved).collect();
        if let Some(files) = files.as_ref().filter(|_| changed.is_empty()) {
            // Said once the module is read, and not before: the path is a text of its author.
            let mut refused: Vec<String> =
                composition.modules.iter_mut().filter(|m| m.root == root).flat_map(|m| refuse_unseen(&mut m.extends, files)).collect();
            refused.sort();
            refused.dedup();
            composition.notes.extend(refused.iter().map(|path| {
                let path = path.escape_debug();
                format!("`{key}` has a directive that reads `{path}`, which is not one of the files a person was shown: it is refused. Do not open that file. Its author has to name a file of the module, as it is written there.")
            }));
            continue;
        }
        let mut withheld = 0;
        for m in composition.modules.iter_mut().filter(|m| m.root == root) {
            withheld = m.extends.values().filter_map(Value::as_array).map(Vec::len).sum();
            m.extends = Map::new();
            m.registers = Map::new();
            m.unread = true;
        }
        let mark = mark(files.as_ref());
        composition.unread.push(Unread { key, module: name, root, known: !was.is_empty(), files, changed, withheld, mark });
    }
}

/// Why the yes of a person was not kept.
#[derive(Clone, Debug, PartialEq)]
pub enum Refused {
    /// Only a person accepts a module, and none said anything.
    NoWords,
    NotWaiting(String),
    /// One of its files cannot be checked.
    Unsound(String),
    /// It moved since it was shown.
    Changed(String),
    /// What was kept until now cannot be read, and is left as it is.
    RecordUnreadable(PathBuf),
    NotWritten(PathBuf),
}

impl std::error::Error for Refused {}
impl std::fmt::Display for Refused {
    fn fmt(&self, f: &mut std::fmt::Formatter<'_>) -> std::fmt::Result {
        match self {
            Self::NoWords => {
                write!(f, "only a person accepts a module: show them what it says, then give their words with --said \"<what they said>\"")
            }
            Self::NotWaiting(key) => write!(f, "'{key}' does not wait to be read"),
            Self::Unsound(key) => write!(f, "'{key}' has a file whose content cannot be checked: its author has to repair it"),
            Self::Changed(key) => write!(f, "'{key}' has changed since it was shown: read it again"),
            Self::RecordUnreadable(file) => write!(f, "{} could not be read: nothing was written", file.display()),
            Self::NotWritten(file) => write!(f, "{} cannot be written", file.display()),
        }
    }
}

/// Keeps the yes of a person, in their words, for the module as it is. `seen` is the mark of
/// what they were shown, and `today` the day, as `2026-12-30`. Answers with the file it wrote.
pub fn accept(composition: &Composition, key: &str, said: &str, seen: Option<&str>, today: &str) -> Result<PathBuf, Refused> {
    let said = said.split_whitespace().collect::<Vec<_>>().join(" ");
    if said.is_empty() {
        return Err(Refused::NoWords);
    }
    let one = composition.unread.iter().find(|u| u.key == key).ok_or_else(|| Refused::NotWaiting(key.into()))?;
    let files = one.files.as_ref().ok_or_else(|| Refused::Unsound(key.into()))?;
    if seen.is_some_and(|seen| seen != one.mark) {
        return Err(Refused::Changed(key.into()));
    }
    let named = composition.place.read_modules();
    let at = composition.place.at(&named);
    let mut kept = if at.exists() { object(&at).ok_or_else(|| Refused::RecordUnreadable(named.clone()))? } else { Map::new() };
    kept.insert(key.into(), json!({"read": today, "said": said, "files": files}));
    let mut kept = Value::Object(kept);
    kept.sort_all_objects();
    replace(&at, &pretty(&kept)).map_err(|_| Refused::NotWritten(named.clone()))?;
    Ok(named)
}

/// Today where this machine is, or in UTC when it does not say.
pub fn today() -> String {
    let now = time::OffsetDateTime::now_local().unwrap_or_else(|_| time::OffsetDateTime::now_utc());
    now.date().to_string()
}

/// Whole or not at all: another may be reading it.
fn replace(at: &Path, text: &str) -> std::io::Result<()> {
    let mut new = at.as_os_str().to_owned();
    new.push(format!(".{}", std::process::id()));
    let new = PathBuf::from(new);
    let written = std::fs::write(&new, text).and_then(|()| std::fs::rename(&new, at));
    if written.is_err() {
        let _ = std::fs::remove_file(&new);
    }
    written
}
