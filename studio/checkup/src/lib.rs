//! What takes several domains to answer: whether a project may be pushed, and what this machine
//! lacks to run it. Each domain keeps its own rules; here they are only asked, and put together.

mod check;
mod doctor;
mod program;

pub use check::{check, Checked, Part, State};
pub use composition::report::Need;
pub use doctor::{doctor, Diagnosis};
pub use program::Command;

fn laid_out(value: &impl serde::Serialize) -> String {
    serde_json::to_string_pretty(value).unwrap_or_default() + "\n"
}
