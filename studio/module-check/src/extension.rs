//! The data by which a module extends others. A file it does not ship is a statement, not a flaw.

use crate::manifest::{is_blank, said};
use crate::outcome::Unread;
use crate::tree::{resolve, Page, Tree};
use crate::{outside, Flaw};
use serde_json::{Map, Value};
use std::fs;

const RULE: &str = "module-anatomy/BR-8";

pub fn flaws(tree: &Tree, pages: &[Page]) -> Result<Vec<Flaw>, Unread> {
    let registers = object(tree, "registers.json", |name, entry| register(tree, pages, name, entry))?;
    let extends = object(tree, "extends.json", |register, rows| directives(tree, register, rows))?;
    let studio = object(tree, "studio.json", |_, _| vec![])?;
    Ok([registers, extends, dependencies(tree)?, studio, bricks(tree)].into_iter().flatten().collect())
}

/// What is wrong with a JSON file, then with each of its entries.
fn object(tree: &Tree, file: &str, entry: impl Fn(&str, &Value) -> Vec<Flaw>) -> Result<Vec<Flaw>, Unread> {
    let path = tree.path(file);
    if !path.is_file() {
        return Ok(vec![]);
    }
    let text = fs::read_to_string(&path).map_err(|why| Unread::File(path, why))?;
    Ok(match serde_json::from_str::<Value>(&text) {
        Ok(Value::Object(fields)) => entries(&fields, entry),
        Ok(_) => vec![Flaw::new(file, RULE, "must be a JSON object")],
        Err(why) => vec![Flaw::new(file, RULE, format!("does not parse as JSON — {why}"))],
    })
}

fn entries(fields: &Map<String, Value>, entry: impl Fn(&str, &Value) -> Vec<Flaw>) -> Vec<Flaw> {
    fields.iter().flat_map(|(name, value)| entry(name, value)).collect()
}

/// What a field states; none when it is absent or blank.
fn stated<'a>(entry: &'a Map<String, Value>, field: &str) -> Option<&'a Value> {
    entry.get(field).filter(|value| !is_blank(value))
}

fn register(tree: &Tree, pages: &[Page], name: &str, entry: &Value) -> Vec<Flaw> {
    let flaw = |message| Flaw::new("registers.json", RULE, message);
    let Value::Object(entry) = entry else {
        return vec![flaw(format!("register `{name}` is not an object with a skill and a purpose"))];
    };
    let skill = match stated(entry, "skill").map(said) {
        None => Some(flaw(format!("register `{name}` names no main skill"))),
        Some(skill) if !tree.path(&format!("skills/{skill}/SKILL.md")).is_file() => {
            Some(flaw(format!("register `{name}` names skill `{skill}`, which this module does not ship")))
        }
        Some(_) => None,
    };
    let purpose = stated(entry, "purpose").is_none().then(|| flaw(format!("register `{name}` states no purpose")));
    // To declare a register is to promise to consult it, from any file: a skill may route the
    // call to a reference.
    let asked = format!("scrumia-extends {name}");
    let promise = (!pages.iter().any(|page| page.text.contains(&asked))).then(|| {
        let message =
            format!("declares the register `{name}`, and no skill it ships runs `{asked}` — the directives are promised and never applied");
        Flaw::new("registers.json", "modular-composition/BR-11", message)
    });
    [skill, purpose, promise].into_iter().flatten().collect()
}

fn directives(tree: &Tree, register: &str, rows: &Value) -> Vec<Flaw> {
    let Value::Array(rows) = rows else {
        return vec![Flaw::new("extends.json", RULE, format!("`{register}` is not an array of directives"))];
    };
    rows.iter().flat_map(|row| directive(tree, register, row)).collect()
}

fn directive(tree: &Tree, register: &str, row: &Value) -> Vec<Flaw> {
    let Value::Object(row) = row else {
        return vec![Flaw::new("extends.json", RULE, format!("`{register}` holds a directive that is not an object"))];
    };
    let label = stated(row, "name").map_or("(unnamed)".into(), said);
    let flaw = |rule, message: String| Flaw::new("extends.json", rule, format!("`{register}` → {label} {message}"));
    let missing = ["name", "summary", "read"].into_iter().filter(|field| stated(row, field).is_none());
    let mut flaws: Vec<Flaw> = missing.map(|field| flaw(RULE, format!("has no {field}"))).collect();
    let Some(read) = stated(row, "read").and_then(Value::as_str) else { return flaws };
    let target = resolve(&tree.path(read));
    if !tree.holds(&target) {
        flaws.push(flaw("modular-composition/BR-7", outside("reads", read)));
    } else if !target.exists() {
        flaws.push(flaw(RULE, format!("reads a file this module does not ship → {read}")));
    } else if register == "convene" && !read.starts_with("agents/") {
        let message = format!("declares a standing role and reads no agent this module ships → {read}");
        flaws.push(flaw("module-anatomy/BR-9", message));
    }
    flaws
}

fn dependencies(tree: &Tree) -> Result<Vec<Flaw>, Unread> {
    const FILE: &str = "dependencies.jsonl";
    if !tree.path(FILE).is_file() {
        return Ok(vec![]);
    }
    let text = tree.text(FILE)?;
    let lines = text.lines().zip(1..).filter(|(line, _)| !line.trim().is_empty());
    Ok(lines.filter_map(|(line, n)| dependency(line, n)).map(|(rule, message)| Flaw::new(FILE, rule, message)).collect())
}

fn dependency(line: &str, n: usize) -> Option<(&'static str, String)> {
    let Ok(record) = serde_json::from_str::<Value>(line) else {
        return Some((RULE, format!("line {n} is not a JSON record — one dependency per line")));
    };
    let Some(name) = record.as_str().or_else(|| record.get("run")?.as_str()) else {
        return Some((RULE, format!("line {n} is neither a published name nor an object carrying one under `run`")));
    };
    // Whether that source publishes the name cannot be seen from one module: `scrumia-extends --check` says it.
    let (source, name) = name.rsplit_once(':').unwrap_or(("", name));
    source.is_empty().then(|| {
        let message = format!(
            "runs `{name}` unqualified — name it <source>:<name>, since PATH is shared with every enabled plugin \
             and a bare name says which command, never whose"
        );
        ("modular-composition/BR-11", message)
    })
}

/// Whether the studio has the parts `studio.json` asks for is the studio's to say.
fn bricks(tree: &Tree) -> Vec<Flaw> {
    let unread = |file: &String| {
        let message = format!("`{file}` is never read — a brick is bricks/<constraint|data|mechanism>/<name>.md");
        Flaw::new(file, RULE, message)
    };
    tree.files_under("bricks").iter().filter(|file| !is_a_brick(file)).map(unread).collect()
}

fn is_a_brick(file: &str) -> bool {
    let mut parts = file.split('/').skip(1);
    let (Some("constraint" | "data" | "mechanism"), Some(name), None) = (parts.next(), parts.next(), parts.next()) else {
        return false;
    };
    let word = |word: &str| !word.is_empty() && word.chars().all(|c| matches!(c, 'a'..='z' | '0'..='9'));
    name.strip_suffix(".md").is_some_and(|name| name.split('-').all(word))
}
