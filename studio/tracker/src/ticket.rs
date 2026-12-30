//! What a ticket is called, and what is said of each: `specs/bricks/mechanism/tracker-contract.md`.

use serde_json::{json, Value};

/// GitHub names a ticket by a number, `42` or `#42`. Its own command would take a file or an address in its place.
pub fn number_of(ticket: &str) -> Result<u64, String> {
    ticket.strip_prefix('#').unwrap_or(ticket).parse().map_err(|_| {
        format!("`{ticket}` is no ticket of GitHub, which names each by a number — `scrumia ticket issues --search <words>` finds it")
    })
}

/// The text a ticket is named by, from the number GitHub gives. Null for a draft, which has none.
pub fn id(number: &Value) -> Value {
    number.as_u64().map(|n| n.to_string()).into()
}

pub fn ids<'a>(numbers: impl IntoIterator<Item = &'a Value>) -> Vec<Value> {
    numbers.into_iter().map(id).collect()
}

/// How it is written in a commit, a pull request or a screen.
pub fn shown(number: &Value) -> Value {
    number.as_u64().map(|n| format!("#{n}")).into()
}

/// What GitHub says of one ticket, on a board or not.
pub struct Said<'a> {
    pub number: &'a Value,
    pub title: &'a Value,
    pub kind: &'a Value,
    pub labels: Vec<&'a str>,
    pub state: &'a Value,
    pub reason: &'a Value,
    pub url: &'a Value,
    pub milestone: &'a Value,
    pub due: &'a Value,
}

impl Said<'_> {
    pub fn told(&self) -> Value {
        let (state, reason) = state(self.state, self.reason);
        // A sprint without a date has an empty one in some of its answers.
        let due = self.due.as_str().filter(|due| !due.is_empty());
        json!({
            "id": id(self.number), "shown": shown(self.number), "number": self.number, "title": self.title, "type": self.kind,
            "labels": self.labels, "state": state, "state_reason": reason, "url": self.url, "milestone": self.milestone, "due": due
        })
    }
}

/// Open or closed, and what for. GitHub has a state of its own for a merged pull request, and a
/// reason for a ticket that was opened again.
fn state<'a>(state: &'a Value, reason: &'a Value) -> (Value, Value) {
    if state == "MERGED" {
        return ("CLOSED".into(), "COMPLETED".into());
    }
    let known = ["COMPLETED", "NOT_PLANNED", "DUPLICATE"].iter().any(|r| reason == *r);
    (state.clone(), if known { reason.clone() } else { Value::Null })
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn only_a_number_names_a_ticket_of_github() {
        assert_eq!((number_of("42"), number_of("#42")), (Ok(42), Ok(42)));
        for other in ["SHOP-12", "@/etc/hosts", "https://github.com/acme/shop/issues/4", "-1", ""] {
            assert!(number_of(other).unwrap_err().contains(&format!("`{other}`")), "{other}");
        }
    }

    #[test]
    fn a_ticket_is_open_or_closed_and_nothing_else() {
        for (said, told) in [
            (json!(["OPEN", null]), json!(["OPEN", null])),
            (json!(["OPEN", "REOPENED"]), json!(["OPEN", null])),
            (json!(["CLOSED", "NOT_PLANNED"]), json!(["CLOSED", "NOT_PLANNED"])),
            (json!(["MERGED", null]), json!(["CLOSED", "COMPLETED"])),
        ] {
            let (state, reason) = state(&said[0], &said[1]);
            assert_eq!(json!([state, reason]), told);
        }
    }
}
