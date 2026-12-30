//! What a JavaScript or TypeScript file imports, as it writes it.

use regex::{Captures, Regex};
use std::sync::LazyLock;

/// Strings are matched along with comments, so that `//` in a string opens no comment and an
/// import written in a comment or a string is not one. `\\.` steps over escapes in a regex.
static TOKEN: LazyLock<Regex> =
    LazyLock::new(|| crate::pattern(r#"(?s)\\.|//[^\n]*|/\*.*?\*/|'(?:\\.|[^'\\\n])*'|"(?:\\.|[^"\\\n])*"|`(?:\\.|[^`\\])*`"#));
/// A string is replaced by its number between two `\0`.
static IMPORT: LazyLock<Regex> = LazyLock::new(|| crate::pattern(r"(?:from|import|(?:import|require)\s*\()\s*\x00(\d+)\x00"));

pub fn of(source: &str) -> Vec<String> {
    let mut strings = vec![];
    let plain = source.replace('\0', " ");
    let code = TOKEN.replace_all(&plain, |found: &Captures| {
        let token = &found[0];
        if !token.starts_with(['\'', '"', '`']) {
            return " ".to_string();
        }
        strings.push(token[1..token.len() - 1].to_string());
        format!("\0{}\0", strings.len() - 1)
    });
    // `Array.from('…')` and `reimport '…'` import nothing.
    let is_a_word = |at: usize| !code[..at].ends_with(|c: char| c.is_alphanumeric() || matches!(c, '_' | '.' | '$'));
    let numbers = IMPORT.captures_iter(&code).filter(|found| found.get(0).is_some_and(|all| is_a_word(all.start())));
    numbers.filter_map(|found| strings.get(found[1].parse::<usize>().ok()?).cloned()).collect()
}

/// JSON as a `tsconfig.json` writes it, without its comments.
pub fn without_comments(text: &str) -> String {
    let kept = |found: &Captures| if found[0].starts_with(['/']) { " ".into() } else { found[0].to_string() };
    TOKEN.replace_all(text, kept).into_owned()
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn only_a_word_of_its_own_imports() {
        assert_eq!(of("Array.from('a'); reimport('b'); $import('c'); x\nimport 'd'"), ["d"]);
    }

    #[test]
    fn a_quote_in_a_regex_opens_no_string() {
        assert_eq!(of(r"const quote = /\'/; import 'a'"), ["a"]);
    }
}
