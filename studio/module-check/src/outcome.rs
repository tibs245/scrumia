//! What the check answers, and how it is written.

use serde::Serialize;
use std::fmt;
use std::path::PathBuf;

#[derive(Serialize, Debug, PartialEq, Eq)]
pub struct Finding {
    pub module: String,
    pub file: String,
    pub rule: &'static str,
    pub message: String,
}

pub enum Outcome {
    Checked { module: String, findings: Vec<Finding> },
    NotAModule { at: PathBuf },
    Failed { module: String, why: Unread },
}

/// Why a module could not be read to its end.
#[derive(Debug)]
pub enum Unread {
    File(PathBuf, std::io::Error),
    Manifest(PathBuf, String),
    ManifestIsNoObject(PathBuf),
}

impl fmt::Display for Unread {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        let named = |path: &PathBuf| path.strip_prefix(".").unwrap_or(path).display().to_string();
        match self {
            Self::File(path, why) => write!(f, "could not read the module — {}: {why}", named(path)),
            Self::Manifest(path, why) => write!(f, "{}: could not be read — {why}", named(path)),
            Self::ManifestIsNoObject(path) => write!(f, "{}: is not a JSON object", named(path)),
        }
    }
}

impl std::error::Error for Unread {}

/// Four fields and no fifth: the audit of a module answers in this same shape.
#[derive(Serialize)]
struct Envelope<'a> {
    ok: bool,
    state: &'static str,
    module: Option<&'a str>,
    findings: &'a [Finding],
}

impl Outcome {
    pub fn state(&self) -> &'static str {
        match self {
            Self::Checked { findings, .. } if findings.is_empty() => "clean",
            Self::Checked { .. } => "findings",
            Self::NotAModule { .. } => "not_a_module",
            Self::Failed { .. } => "error",
        }
    }

    /// Why there is no verdict; none when there is one.
    pub fn why_not(&self) -> Option<String> {
        match self {
            Self::Checked { .. } => None,
            Self::NotAModule { at } => Some(format!("{}: not a module — it carries no {}", at.display(), crate::manifest::FILE)),
            Self::Failed { why, .. } => Some(why.to_string()),
        }
    }

    /// For a person; empty when there is no verdict.
    pub fn text(&self) -> String {
        let Self::Checked { module, findings } = self else { return String::new() };
        if findings.is_empty() {
            return format!("{module} — no findings\n");
        }
        let by_file: String = findings
            .chunk_by(|a, b| a.file == b.file)
            .map(|of_one| {
                let lines: String = of_one.iter().map(|f| format!("    {}  {}\n", f.rule, f.message)).collect();
                format!("  {}\n{lines}", of_one[0].file)
            })
            .collect();
        format!("{module} — {} finding(s)\n\n{by_file}", findings.len())
    }

    pub fn json(&self) -> Result<String, serde_json::Error> {
        let (module, findings) = match self {
            Self::Checked { module, findings } => (Some(module.as_str()), findings.as_slice()),
            Self::NotAModule { .. } => (None, [].as_slice()),
            Self::Failed { module, .. } => (Some(module.as_str()), [].as_slice()),
        };
        let envelope = Envelope { ok: matches!(self, Self::Checked { .. }), state: self.state(), module, findings };
        serde_json::to_string_pretty(&envelope).map(|text| in_ascii(&text) + "\n")
    }
}

/// Whoever reads this through a pipe may not read it as UTF-8, on Windows above all.
fn in_ascii(json: &str) -> String {
    let mut units = [0; 2];
    json.chars()
        .map(|c| match c {
            '\n' | ' '..='~' => c.to_string(),
            _ => c.encode_utf16(&mut units).iter().map(|unit| format!("\\u{unit:04x}")).collect(),
        })
        .collect()
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn the_json_is_the_same_value_written_in_ascii() {
        let message = "a → b — 🦀 \u{7f} \"quoted\"\n".to_string();
        let finding = Finding { module: "m".into(), file: "é.md".into(), rule: "r/BR-1", message: message.clone() };
        let text = Outcome::Checked { module: "m".into(), findings: vec![finding] }.json().unwrap();
        assert!(text.is_ascii());
        let read: serde_json::Value = serde_json::from_str(&text).unwrap();
        assert_eq!(read["findings"][0]["message"], message);
        assert_eq!(read["findings"][0]["file"], "é.md");
    }
}
