//! What the hooks of the modules say of a file an agent is about to write, or has just written.
//!
//! Both have nothing to say of what they cannot read: a session never breaks over a hook.

pub mod memory_write;
pub mod state_files;

use serde_json::Value;
use std::path::{Path, PathBuf};

const CONFIG: &str = ".scrumia/config.yaml";

/// The text at one of these places, the first that has one.
fn said(call: &Value, places: &[&str]) -> Option<String> {
    places.iter().find_map(|at| call.pointer(at)?.as_str()).filter(|text| !text.is_empty()).map(Into::into)
}

/// Written with `/`, as a rule on paths is.
fn slashed(path: &Path) -> String {
    let text = path.to_string_lossy();
    if cfg!(windows) {
        text.replace('\\', "/")
    } else {
        text.into_owned()
    }
}

/// Where a file is once links are followed, whether or not it and its last folders exist yet.
fn followed(file: &Path) -> Option<PathBuf> {
    file.ancestors().skip(1).find_map(|above| {
        let above_or_here = if above.as_os_str().is_empty() { Path::new(".") } else { above };
        Some(above_or_here.canonicalize().ok()?.join(file.strip_prefix(above).ok()?))
    })
}
