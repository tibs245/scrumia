//! What the tracker says of one ticket.

use crate::Refused;
use serde::{Deserialize, Deserializer};
use serde_json::Value;

#[derive(Clone, Debug, Default, PartialEq, Deserialize)]
pub struct Ticket {
    pub id: String,
    pub shown: String,
    /// Its number, which GitHub alone gives. What another tracker puts there is its own affair.
    #[serde(default, deserialize_with = "number")]
    pub issue: Option<u64>,
    #[serde(default)]
    pub title: String,
    /// Where its size and its risk are. An answer without them is not a ticket without labels.
    pub labels: Vec<String>,
}

fn number<'de, D: Deserializer<'de>>(from: D) -> Result<Option<u64>, D::Error> {
    Value::deserialize(from).map(|said| said.as_u64())
}

impl Ticket {
    /// What the tracker answered for `asked`. One that could not be read is never taken for one without labels.
    pub fn read(asked: &str, answer: &str) -> Result<Self, Refused> {
        let unread = |why: String| Refused::UnreadTicket(asked.into(), why);
        let not_one = |e: serde_json::Error| unread(format!("the tracker answered something else than a ticket ({e})"));
        let said: Value = serde_json::from_str(answer).map_err(not_one)?;
        if said["ok"] == false {
            return Err(unread(said["error"].as_str().unwrap_or("the tracker did not say why").into()));
        }
        serde_json::from_value(said).map_err(not_one)
    }
}
