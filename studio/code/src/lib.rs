//! What is asked of the code of an app: where a file belongs, which words it uses, and
//! what it is tested, checked and measured with.

pub mod boundaries;
mod files;
pub mod place;
pub mod tracker_calls;
pub mod vitest;
pub mod vocabulary;

use regex::Regex;

/// Why the question has no answer, which is never a verdict on the code.
#[derive(Clone, Debug, PartialEq, Eq)]
pub struct Unanswered(pub String);

impl std::fmt::Display for Unanswered {
    fn fmt(&self, f: &mut std::fmt::Formatter<'_>) -> std::fmt::Result {
        f.write_str(&self.0)
    }
}
impl std::error::Error for Unanswered {}

#[allow(clippy::expect_used)] // 2026-12-30: every pattern is written in this library, and each is used by its tests.
fn pattern(text: &str) -> Regex {
    Regex::new(text).expect("a pattern of this library is well written")
}

/// Whoever reads this through a pipe may not read it as UTF-8, on Windows above all.
fn json(value: &impl serde::Serialize) -> Result<String, Unanswered> {
    let text = serde_json::to_string_pretty(value).map_err(|e| Unanswered(e.to_string()))?;
    let mut ascii = String::with_capacity(text.len() + 1);
    for c in text.chars() {
        if c.is_ascii() {
            ascii.push(c);
        } else {
            c.encode_utf16(&mut [0; 2]).iter().for_each(|unit| ascii.push_str(&format!("\\u{unit:04x}")));
        }
    }
    Ok(ascii + "\n")
}
