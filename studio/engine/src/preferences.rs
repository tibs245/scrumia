//! What one person likes to read with. It lives in their own configuration folder, so it
//! follows them from project to project and no repository ever holds it.

use serde_json::{Map, Value};
use std::ffi::OsString;
use std::path::{Path, PathBuf};

/// Those of the areas come last: a person may want one of them for a kind all the same.
const COLOURS: &[&str] = &["teal", "red", "blue", "ink", "violet", "gold", "pink", "green", "slate"];

/// The first value of each is what holds before anything is chosen, but for the four colours.
pub const CHOICES: [(&str, &[&str]); 11] = [
    ("language", &["system", "en", "fr"]),
    ("font", &["standard", "mono", "opendyslexic", "system"]),
    ("theme", &["system", "light", "dark"]),
    ("feature-colour", COLOURS),
    ("constraint-colour", COLOURS),
    ("data-colour", COLOURS),
    ("mechanism-colour", COLOURS),
    ("feature-symbol", &["flag", "star", "window", "🎯", "✨"]),
    ("constraint-symbol", &["octagon", "lock", "shield", "⛔", "📏"]),
    ("data-symbol", &["cylinder", "grid", "sheet", "🗄️", "📦"]),
    ("mechanism-symbol", &["gear", "bolt", "play", "⚙️", "🔁"]),
];

pub fn path() -> Result<PathBuf, String> {
    path_from(|name| std::env::var_os(name).filter(|v| !v.is_empty()))
}

pub fn path_from(var: impl Fn(&str) -> Option<OsString>) -> Result<PathBuf, String> {
    let folder = var("XDG_CONFIG_HOME")
        .map(PathBuf::from)
        .filter(|p| p.is_absolute())
        .or_else(|| var("APPDATA").map(PathBuf::from))
        .or_else(|| var("HOME").map(|h| Path::new(&h).join(".config")))
        .ok_or("no folder for personal settings: neither XDG_CONFIG_HOME, APPDATA nor HOME is set")?;
    Ok(folder.join("scrumia").join("preferences.json"))
}

/// No file means nothing was chosen. A file that cannot be read is an error, never a default:
/// the next choice would otherwise overwrite what the person wrote in it.
pub fn read(path: &Path) -> Result<Map<String, Value>, String> {
    let at = path.display();
    match std::fs::read_to_string(path) {
        Err(e) if e.kind() == std::io::ErrorKind::NotFound => Ok(Map::new()),
        Err(e) => Err(format!("{at}: {e}")),
        Ok(text) => serde_json::from_str(&text).map_err(|e| format!("{at} is not a JSON object: {e}")),
    }
}

/// Changes one choice and keeps every other key, those of another version included.
pub fn choose(path: &Path, name: &str, value: &str) -> Result<Map<String, Value>, String> {
    let (_, allowed) = CHOICES.iter().find(|(n, _)| *n == name).ok_or_else(|| format!("no preference is called `{name}`"))?;
    if !allowed.contains(&value) {
        return Err(format!("`{name}` is one of {}, not `{value}`", allowed.join(", ")));
    }
    let mut all = read(path)?;
    all.insert(name.into(), value.into());
    let text = serde_json::to_string_pretty(&all).map_err(|e| e.to_string())? + "\n";
    let written = path.parent().map_or(Ok(()), std::fs::create_dir_all).and_then(|()| std::fs::write(path, text));
    written.map_err(|e| format!("{}: {e}", path.display()))?;
    Ok(all)
}
