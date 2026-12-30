//! GitHub, asked through `gh`, which holds the account of the person.

use serde_json::Value;
use std::process::{Command, Stdio};

pub struct Said {
    pub well: bool,
    pub out: String,
    err: String,
}

pub fn gh(args: &[&str]) -> Said {
    match Command::new("gh").args(args).stdin(Stdio::null()).output() {
        Ok(done) => Said {
            well: done.status.success(),
            out: String::from_utf8_lossy(&done.stdout).into_owned(),
            err: String::from_utf8_lossy(&done.stderr).into_owned(),
        },
        Err(why) => Said { well: false, out: String::new(), err: why.to_string() },
    }
}

/// `values` are `-f name=value`, or `-F` where it is a number.
pub fn graphql(query: &str, values: &[(&str, &str)]) -> Said {
    let query = format!("query={query}");
    let mut args = vec!["api", "graphql", "-f", &query];
    args.extend(values.iter().flat_map(|(kind, value)| [*kind, *value]));
    gh(&args)
}

impl Said {
    /// Both outputs: which one it explains itself on changes with its version.
    pub fn all(&self) -> String {
        format!("{}{}", self.out, self.err).trim_end().into()
    }

    /// Why it refused, without the rest of what it answered.
    pub fn explained(&self) -> String {
        Some(self.err.trim_end()).filter(|err| !err.is_empty()).map_or_else(|| self.all(), Into::into)
    }

    /// Its answer, or why there is none.
    pub fn json(&self) -> Result<Value, String> {
        if !self.well {
            return Err(self.all());
        }
        serde_json::from_str(&self.out).map_err(|_| "not JSON".into())
    }
}
