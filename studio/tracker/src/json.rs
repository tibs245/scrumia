//! Reading what GitHub and the project wrote, and writing the answer.

use serde::Serialize;
use serde_json::ser::{PrettyFormatter, Serializer};
use serde_json::Value;

/// A string as it is, anything else as JSON writes it; empty for `null`, `false` and nothing.
pub fn text(value: Option<&Value>) -> String {
    match value {
        None | Some(Value::Null | Value::Bool(false)) => String::new(),
        Some(Value::String(text)) => text.clone(),
        Some(other) => other.to_string(),
    }
}

pub fn list(value: &Value) -> &[Value] {
    value.as_array().map_or(&[], Vec::as_slice)
}

/// The names of the labels of an issue.
pub fn names(labels: &Value) -> Vec<&str> {
    list(labels).iter().filter_map(|label| label["name"].as_str()).collect()
}

/// A number where it is one, since it is typed as a word.
pub fn number(text: &str) -> Value {
    match text {
        "" => Value::Null,
        _ => text.parse::<u64>().map_or_else(|_| text.into(), Into::into),
    }
}

pub fn laid_out(value: &Value, indent: &[u8]) -> String {
    let mut out = vec![];
    // Writing to memory does not fail, and a `Value` is always JSON.
    let _ = value.serialize(&mut Serializer::with_formatter(&mut out, PrettyFormatter::with_indent(indent)));
    out.push(b'\n');
    String::from_utf8_lossy(&out).into_owned()
}
