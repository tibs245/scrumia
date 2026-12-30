//! Once an agent wrote to its memory, the question of where that belongs.

use crate::{said, slashed, CONFIG};
use serde_json::{json, Value};
use std::path::{Path, PathBuf};

/// What Claude Code gives a hook beside the call it describes.
pub struct Session {
    /// The folder the process is in.
    pub here: PathBuf,
    /// The project, when Claude Code names it.
    pub project: Option<PathBuf>,
}

/// The answer that reaches the agent, for the write that Claude Code describes; none when it asks
/// nothing. A plain text would reach the transcript alone.
pub fn reminder(described: &str, session: &Session) -> Option<String> {
    let call: Value = serde_json::from_str(described).ok()?;
    let file = said(&call, &["/tool_response/filePath", "/tool_input/file_path"])?;
    let within = said(&call, &["/cwd"]).map_or_else(|| session.here.clone(), PathBuf::from);
    let absolute = Path::new(&file).is_absolute();
    let file = if absolute { file } else { slashed(&within.join(file)) };
    if !is_an_entry(&slashed(Path::new(&file))) {
        return None;
    }
    // The destinations are a composition's: outside one there is nothing to be told.
    let project = session.here.join(session.project.as_ref().unwrap_or(&within)).canonicalize().ok()?;
    project.ancestors().find(|folder| folder.join(CONFIG).is_file())?;
    let context = format!(
        "Agent memory was just written: {file}

The write stands — this is a reminder, not a gate. Run `scrumia-place` on that path:
it reads the entry itself and returns one destination, and one of its answers is that
memory was the right one."
    );
    let answer = json!({"hookSpecificOutput": {"hookEventName": "PostToolUse", "additionalContext": context}});
    serde_json::to_string_pretty(&answer).ok().map(|text| text + "\n")
}

/// The path says only whether to ask, never what the entry is worth. An index leads to entries and
/// is none.
fn is_an_entry(file: &str) -> bool {
    let after = |folder: &str| file.split_once(folder).map(|(_, rest)| rest);
    let role = after("/.claude/agent-memory/").is_some_and(|rest| rest != "MEMORY.md" && !rest.ends_with("/MEMORY.md"));
    let machine = after("/.claude/projects/").is_some_and(|rest| rest.contains("/memory/") && !rest.ends_with("/memory/MEMORY.md"));
    role || machine
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn an_entry_is_known_by_its_path_on_both_surfaces() {
        for (file, entry) in [
            ("/p/.claude/agent-memory/tech/a.md", true),
            ("/h/.claude/projects/-p/memory/a.md", true),
            ("/p/.claude/agent-memory/MEMORY.md", false),
            ("/p/.claude/agent-memory/tech/MEMORY.md", false),
            ("/h/.claude/projects/-p/memory/MEMORY.md", false),
            ("/h/.claude/projects/-p/todos/a.md", false),
            ("/p/docs/memory/a.md", false),
        ] {
            assert_eq!(is_an_entry(file), entry, "{file}");
        }
    }
}
