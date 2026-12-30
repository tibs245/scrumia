//! What the tracker says of one ticket.

use crate::Refused;
use composition::Configuration;
use serde::Deserialize;
use std::process::{Command, Stdio};

#[derive(Clone, Debug, Default, PartialEq)]
pub struct Ticket {
    pub number: u64,
    pub title: String,
    pub labels: Vec<String>,
}

#[derive(Deserialize)]
struct Issue {
    title: String,
    labels: Vec<Label>,
}

#[derive(Deserialize)]
struct Label {
    name: String,
}

impl Ticket {
    /// Asked to GitHub's own command. One that cannot be read is never taken for one without labels.
    pub fn read(configuration: &Configuration, number: u64) -> Result<Self, Refused> {
        let repository = configuration.repository();
        if repository.is_empty() {
            return Err(Refused::NoRepository(configuration.file.display().to_string()));
        }
        let unread = |why: String| Refused::UnreadTicket(number, why);
        let out = Command::new("gh")
            .args(["issue", "view", &number.to_string(), "--repo", repository, "--json", "labels,title"])
            .stdin(Stdio::null())
            .output()
            .map_err(|e| if e.kind() == std::io::ErrorKind::NotFound { Refused::NoTrackerCommand } else { unread(e.to_string()) })?;
        if !out.status.success() {
            return Err(unread(String::from_utf8_lossy(&[out.stdout, out.stderr].concat()).trim_end().into()));
        }
        let issue: Issue =
            serde_json::from_slice(&out.stdout).map_err(|e| unread(format!("gh answered something else than a ticket ({e})")))?;
        Ok(Self { number, title: issue.title, labels: issue.labels.into_iter().map(|l| l.name).collect() })
    }
}
