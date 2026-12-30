//! The configuration as `yq` reads it: `yes` is a word, and only `true` is true.

use serde_json::Value;
use serde_saphyr::options::DuplicateKeyPolicy;
use serde_saphyr::Error;
use std::ops::Range;

pub fn read(text: &str) -> Result<Value, String> {
    let mut text = text.to_string();
    loop {
        let options = serde_saphyr::options! { strict_booleans: true, duplicate_keys: DuplicateKeyPolicy::LastWins };
        let refused = match serde_saphyr::from_str_with_options(&text, options) {
            Ok(value) => return Ok(value),
            Err(refused) => refused,
        };
        // Each turn quotes one more word, so this ends.
        let Some(word) = too_large(&refused, &text) else {
            return Err(refused.to_string().lines().next().unwrap_or_default().to_string());
        };
        text.insert(word.end, '\'');
        text.insert(word.start, '\'');
    }
}

/// Where a word such as `12e45678` is: written like a number, and larger than any this holds. The
/// reader refuses the whole text for it, and only says where; quoted, it is read as the word it is.
fn too_large(refused: &Error, text: &str) -> Option<Range<usize>> {
    let Error::NonFiniteFloat { value, location } = refused.without_snippet() else { return None };
    let start = usize::try_from(location.span().byte_offset()?).ok()?;
    let word = start..start + value.len();
    // `.inf` is a number that was meant. One that is tagged as a number is refused once quoted too,
    // and is then not found here again.
    let is_it = text.get(word.clone()) == Some(value.as_str()) && value.contains(|c: char| c.is_ascii_digit());
    is_it.then_some(word)
}
