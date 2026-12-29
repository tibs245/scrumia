//! Which of two versions comes later. A module that states none is told apart by its commit.

use std::cmp::Ordering;

/// The harness names a folder by the twelve first letters of the commit it was read from.
pub(crate) fn is_commit(text: &str) -> bool {
    text.len() == 12 && text.bytes().all(|b| matches!(b, b'0'..=b'9' | b'a'..=b'f'))
}

/// Its numbers alone: `1.8.0-beta.1` is a trial of `1.8.0`. What is not a number comes first.
pub(crate) fn numbers(version: &str) -> Vec<i64> {
    let core = version.split(['+', '-']).next().unwrap_or_default();
    core.split('.').map(|n| n.parse().unwrap_or(-1)).collect()
}

pub(crate) fn is_after(new: &str, old: &str) -> bool {
    match (is_commit(new), is_commit(old)) {
        (true, true) => new != old,
        (true, false) | (false, true) => false,
        (false, false) => match numbers(new).cmp(&numbers(old)) {
            Ordering::Greater => true,
            Ordering::Less => false,
            // The finished version comes after its trials.
            Ordering::Equal => new != old && old.contains('-'),
        },
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn what_is_later_is_told_by_its_numbers_or_by_its_commit() {
        for (new, old, later) in [
            ("1.10.0", "1.9.0", true),
            ("1.8.0", "1.9.0", false),
            ("1.8.0", "1.8.0-beta.1", true),
            ("1.8.0", "1.8.0", false),
            ("0123456789ab", "ba9876543210", true),
            ("0123456789ab", "1.0.0", false),
        ] {
            assert_eq!(is_after(new, old), later, "{new} after {old}");
        }
    }
}
