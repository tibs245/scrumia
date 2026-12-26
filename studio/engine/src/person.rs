//! Who decides, and on what: `specs/deciders.md`, one line per GitHub account,
//! ``- `<account>`: product, ux (from medium)``. It says whom to ask and locks nothing.

use crate::decision::{Decision, Domain, Impact};
use crate::edit::Edits;
use serde::{Deserialize, Serialize};

pub const PATH: &str = "specs/deciders.md";
const ALL: &str = "all";
const FORM: &str = "expected ``- `<GitHub account>`: product, ux (from medium)``, or `all` for every domain";

#[derive(Clone, Debug, PartialEq, Serialize, Deserialize)]
pub struct Person {
    /// Their GitHub account.
    pub login: String,
    /// None listed: every domain.
    pub domains: Vec<Domain>,
    /// The lightest impact they are asked about.
    pub from: Impact,
}

impl Person {
    pub fn is_asked(&self, d: &Decision) -> bool {
        // The heaviest comes first.
        (self.domains.is_empty() || self.domains.contains(&d.domain)) && d.impact <= self.from
    }
}

pub fn is_login(s: &str) -> bool {
    let plain = s.chars().all(|c| c.is_ascii_alphanumeric() || c == '-');
    plain && (1..=39).contains(&s.len()) && !s.starts_with('-') && !s.ends_with('-')
}

pub fn parse(source: &str) -> (Vec<Person>, Vec<String>) {
    let (mut all, mut problems): (Vec<Person>, _) = (vec![], vec![]);
    for (n, line) in source.lines().enumerate().filter(|(_, l)| !l.trim().is_empty() && !l.starts_with("# ")) {
        match one(line) {
            Ok(p) if all.iter().any(|x| x.login.eq_ignore_ascii_case(&p.login)) => {
                problems.push(format!("line {}: `{}` is written twice", n + 1, p.login))
            }
            Ok(p) => all.push(p),
            Err(e) => problems.push(format!("line {}: {e}", n + 1)),
        }
    }
    (all, problems)
}

fn one(line: &str) -> Result<Person, String> {
    let (login, rest) = line.strip_prefix("- ").and_then(crate::brick::backticked).ok_or(FORM)?;
    let said = rest.strip_prefix(':').map(str::trim).filter(|s| !s.is_empty()).ok_or(FORM)?;
    if !is_login(login) {
        return Err(format!("`{login}` is not a GitHub account"));
    }
    let (domains, from) = match said.split_once('(') {
        Some((d, f)) => (d.trim(), f.strip_prefix("from ").and_then(|f| f.strip_suffix(')')).ok_or(FORM)?),
        None => (said, "low"),
    };
    let domains = match domains {
        ALL => vec![],
        some => some.split(',').map(|d| Domain::read("domain", d.trim())).collect::<Result<_, _>>()?,
    };
    Ok(Person { login: login.into(), domains, from: Impact::read("impact", from)? })
}

/// Those a decision is for; none when nobody said so.
pub fn asked<'a>(all: &'a [Person], d: &Decision) -> Vec<&'a str> {
    all.iter().filter(|p| p.is_asked(d)).map(|p| p.login.as_str()).collect()
}

pub fn written(all: &[Person]) -> Result<Edits, String> {
    let line = |p: &Person| {
        let domains = p.domains.iter().map(ToString::to_string).collect::<Vec<_>>().join(", ");
        let from = if p.from == Impact::Low { String::new() } else { format!(" (from {})", p.from) };
        format!("- `{}`: {}{from}\n", p.login, if domains.is_empty() { ALL } else { &domains })
    };
    let text = format!("# Who decides\n\n{}", all.iter().map(line).collect::<String>());
    match parse(&text).1.first() {
        // Without the line: whoever filled a form in saw none.
        Some(problem) => Err(problem.split_once(": ").map_or(problem.as_str(), |(_, m)| m).into()),
        None => Ok(Edits::one(PATH.into(), text)),
    }
}
