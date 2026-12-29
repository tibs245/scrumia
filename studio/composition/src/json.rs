//! Reading JSON somebody else wrote: nothing is taken for granted.

use serde_json::{Map, Value};
use std::path::Path;

/// What is there, `null` and `false` counting as nothing.
pub(crate) fn given(value: Option<&Value>) -> Option<&Value> {
    value.filter(|v| !matches!(v, Value::Null | Value::Bool(false)))
}

/// A mapping, empty when nothing is said; none when something else is.
pub(crate) fn mapping(value: Option<&Value>) -> Option<Map<String, Value>> {
    match given(value) {
        None => Some(Map::new()),
        Some(Value::Object(all)) => Some(all.clone()),
        Some(_) => None,
    }
}

pub(crate) fn text(value: Option<&Value>, otherwise: &str) -> String {
    match given(value) {
        None => otherwise.into(),
        Some(v) => plain(v),
    }
}

/// A string as it is, anything else as JSON writes it.
pub(crate) fn plain(value: &Value) -> String {
    value.as_str().map_or_else(|| value.to_string(), Into::into)
}

pub(crate) fn read(path: &Path) -> Option<Value> {
    serde_json::from_slice(&std::fs::read(path).ok()?).ok()
}

pub(crate) fn object(path: &Path) -> Option<Map<String, Value>> {
    match read(path)? {
        Value::Object(all) => Some(all),
        _ => None,
    }
}

/// The second over the first, key by key. A list is replaced, never added to.
pub(crate) fn over(under: &mut Map<String, Value>, by: Map<String, Value>) {
    for (key, value) in by {
        match (under.get_mut(&key), value) {
            (Some(Value::Object(below)), Value::Object(above)) => over(below, above),
            (_, value) => {
                under.insert(key, value);
            }
        }
    }
}

pub(crate) fn pretty(value: &impl serde::Serialize) -> String {
    serde_json::to_string_pretty(value).unwrap_or_default() + "\n"
}

/// What follows `scheme://host/`.
fn within_host(address: &str) -> Option<&str> {
    let (scheme, rest) = address.split_once("://")?;
    let known = !scheme.is_empty() && scheme.chars().all(|c| c.is_ascii_lowercase() || c == '+');
    rest.split_once('/').filter(|(host, _)| known && !host.is_empty()).map(|(_, path)| path)
}

/// What follows `user@host:`.
fn within_account(address: &str) -> Option<&str> {
    let (user, rest) = address.split_once('@')?;
    let (host, path) = rest.split_once(':')?;
    (![user, host].iter().any(|part| part.is_empty() || part.contains('/'))).then_some(path)
}

/// `<owner>/<repo>` from where a marketplace was fetched.
pub(crate) fn repository(address: &str) -> String {
    let path = within_host(address).or_else(|| within_account(address)).unwrap_or(address);
    let path = path.strip_suffix('/').unwrap_or(path);
    path.strip_suffix(".git").unwrap_or(path).into()
}

/// The same from the address a manifest claims, which is a page or a bare name: a module that
/// writes `git@…` there states no source.
pub(crate) fn claimed(address: &str) -> String {
    let path = within_host(address).unwrap_or(address);
    let path = path.strip_suffix(".git").unwrap_or(path);
    path.strip_suffix('/').unwrap_or(path).into()
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn a_repository_is_named_whatever_its_address() {
        for address in [
            "acme/market",
            "https://github.com/acme/market",
            "https://github.com/acme/market.git",
            "git+https://github.com/acme/market/",
            "git@example.org:acme/market.git",
        ] {
            assert_eq!(repository(address), "acme/market", "{address}");
        }
    }

    #[test]
    fn a_list_is_replaced_and_a_mapping_is_joined() {
        let of = |text: &str| serde_json::from_str::<Map<String, Value>>(text).unwrap();
        let mut under = of(r#"{"a": {"b": 1, "c": [1, 2]}, "d": 1}"#);
        over(&mut under, of(r#"{"a": {"c": [3]}, "d": {"e": 2}}"#));
        assert_eq!(under, of(r#"{"a": {"b": 1, "c": [3]}, "d": {"e": 2}}"#));
    }
}
