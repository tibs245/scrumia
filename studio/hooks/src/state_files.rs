//! The state of a project lives in its tracker: a file that would keep it in the repository is refused.

use crate::{followed, said, slashed, CONFIG};
use std::path::{Path, PathBuf};
use std::process::{Command, Stdio};

const STATE: &[&str] = &[
    "sprint-status.md",
    "sprint_status.md",
    "backlog.md",
    "sprint.md",
    "roadmap-status.md",
    "todo.md",
    "tasks.md",
    "plan.md",
    "progress.md",
    "status.md",
    "board.md",
];
const EXEMPT: &[&str] = &["docs/", ".scrumia/"];

/// Why the write that Claude Code describes is refused; none when it may go on.
pub fn refused(described: &str) -> Option<String> {
    let file = said(&serde_json::from_str(described).ok()?, &["/tool_input/file_path"])?;
    let project = project().filter(|p| p.join(CONFIG).is_file())?;
    let contract = std::fs::read(project.join("CLAUDE.md")).unwrap_or_default(); // Without one, no file is a spec.
    let file = followed(Path::new(&file)).unwrap_or_else(|| file.into());
    let within = slashed(file.strip_prefix(&project).unwrap_or(&file));
    let name = keeps_state(&within, &String::from_utf8_lossy(&contract))?;
    Some(format!(
        "ScrumIA blocks \"{name}\": state lives in the tracker, not in a versioned file.

  - work to do / progress -> open an issue: gh issue create
  - spec-related state    -> see the specs contract in CLAUDE.md

Not state? Rename it, or place it under docs/ or .scrumia/ (exempt).
"
    ))
}

/// The root of the repository one is in, links followed.
fn project() -> Option<PathBuf> {
    let asked = Command::new("git").args(["rev-parse", "--show-toplevel"]).stdin(Stdio::null()).output().ok()?;
    let said = String::from_utf8(asked.stdout).ok().filter(|_| asked.status.success())?;
    Path::new(said.trim_end_matches(['\n', '\r'])).canonicalize().ok()
}

/// The name of this file of the project, when it is one that keeps its state.
fn keeps_state(within: &str, contract: &str) -> Option<String> {
    let name = within.rsplit('/').next()?.to_ascii_lowercase();
    let spec = specs(contract).is_some_and(|specs| within.strip_prefix(&format!("{specs}/")).is_some_and(|rest| rest.contains('/')));
    let exempt = spec || EXEMPT.iter().any(|folder| within.starts_with(folder));
    (STATE.contains(&name.as_str()) && !exempt).then_some(name)
}

/// The folder of the specs where each is named after its feature: `feature/backlog.md` is then one.
fn specs(contract: &str) -> Option<&str> {
    contract.lines().find(|line| line.strip_prefix("feature_index:").is_some_and(|index| index.contains("<name>.md")))?;
    let root = contract.lines().find_map(|line| line.strip_prefix("specs_root:")?.split_whitespace().next())?;
    let root = root.strip_prefix("./").unwrap_or(root);
    let root = root.strip_suffix('/').unwrap_or(root);
    // Summaries, journeys and decisions sit beside the bricks.
    Some(root.strip_suffix("/bricks").unwrap_or(root)).filter(|root| !root.is_empty())
}

#[cfg(test)]
mod tests {
    use super::*;

    const COMPOSED: &str = "specs_root: ./specs/bricks/\nfeature_index: feature/<name>.md\n";
    const FORMER: &str = "specs_root: features/\nfeature_index: index.md\n";

    #[test]
    fn a_file_that_keeps_state_is_known_by_its_name_and_its_place() {
        for (within, contract, kept) in [
            ("backlog.md", COMPOSED, true),
            ("src/TODO.md", "", true),
            ("specs/status.md", COMPOSED, true),
            ("specs/bricks/feature/backlog.md", COMPOSED, false),
            ("specs/summaries/en/feature/board.md", COMPOSED, false),
            ("specs/bricks/feature/backlog.md", "", true),
            ("features/business/pay/status.md", FORMER, true),
            ("docs/notes/TODO.md", "", false),
            (".scrumia/plan.md", "", false),
            ("src/docs/plan.md", "", true),
            ("my-backlog.md", "", false),
        ] {
            assert_eq!(keeps_state(within, contract).is_some(), kept, "{within}");
        }
    }

    #[test]
    fn what_cannot_be_read_is_not_refused() {
        for described in ["", "not json", "{}", r#"{"tool_input": "backlog.md"}"#, r#"{"tool_input": {"file_path": 3}}"#] {
            assert_eq!(refused(described), None, "{described}");
        }
    }
}
