//! Changes one line of a file people write by hand, and leaves the others as they are: their
//! comments, their order and their spacing. What is written is read back before it is given: a
//! file this does not understand is refused, never damaged.

use serde_json::{Map, Value};

/// One step down into the file.
#[derive(Clone, Copy, Debug, PartialEq)]
pub enum At<'a> {
    Key(&'a str),
    /// In a list, the item that carries this `name`.
    Named(&'a str),
}
use At::{Key, Named};

pub fn read(text: &str) -> Result<Value, String> {
    serde_saphyr::from_str(text).map_err(|e| e.to_string().lines().next().unwrap_or_default().to_string())
}

/// The text with a value put at the end of a path, or with that key taken away. A mapping that
/// is not there yet is made on the way; an item of a list is not.
pub fn changed(text: &str, path: &[At], value: Option<&Value>) -> Result<String, String> {
    let mut expected = read(text)?;
    if !apply(&mut expected, path, value) {
        return Ok(text.into());
    }
    let by_hand = || "This file is written in a way the studio does not change: do it by hand.".to_string();
    let end = if text.contains("\r\n") { "\r\n" } else { "\n" };
    let mut lines: Vec<String> = text.lines().map(Into::into).collect();
    match value {
        Some(v) => put(&mut lines, path, v),
        None => take_away(&mut lines, path),
    }
    .ok_or_else(by_hand)?;
    let out = lines.join(end) + end;
    if read(&out).is_ok_and(|now| now == expected) {
        Ok(out)
    } else {
        Err(by_hand())
    }
}

/// The same change on what the file says. False when there is nothing to change.
fn apply(root: &mut Value, path: &[At], value: Option<&Value>) -> bool {
    let Some((last, before)) = path.split_last() else { return false };
    let mut here = root;
    for step in before {
        if here.is_null() && value.is_some() {
            *here = Value::Object(Map::new());
        }
        let next = match step {
            Key(k) if value.is_some() && here.is_object() => here.as_object_mut().map(|o| o.entry(*k).or_insert(Value::Null)),
            Key(k) => here.get_mut(*k),
            Named(n) => here.as_array_mut().and_then(|all| all.iter_mut().find(|x| x["name"] == *n)),
        };
        let Some(next) = next else { return false };
        here = next;
    }
    let Key(key) = last else { return false };
    if here.is_null() && value.is_some() {
        *here = Value::Object(Map::new());
    }
    let Some(all) = here.as_object_mut() else { return false };
    match value {
        Some(v) if all.get(*key) == Some(v) => false,
        Some(v) => {
            all.insert((*key).into(), v.clone());
            true
        }
        None => all.shift_remove(*key).is_some(),
    }
}

/// A key as it is written: its line, how far it stands, where its value starts, and the lines under it.
#[derive(Debug)]
struct Node {
    line: usize,
    indent: usize,
    value: usize,
    end: usize,
}

/// How far a line stands from the edge, for a line that says something.
fn indent(line: &str) -> Option<usize> {
    let said = line.trim_start();
    (!said.is_empty() && !said.starts_with('#') && line != "---").then(|| line.len() - said.len())
}

/// The key a line starts with, and where what follows its colon begins.
fn key(line: &str, from: usize) -> Option<(String, usize)> {
    let said = &line[from..];
    let (name, after) = if said.starts_with('"') {
        let close = said.char_indices().skip(1).scan(false, |escaped, (i, c)| {
            let ends = c == '"' && !*escaped;
            *escaped = c == '\\' && !*escaped;
            Some((i, ends))
        });
        let close = close.filter(|(_, ends)| *ends).map(|(i, _)| i).next()? + 1;
        (serde_json::from_str(&said[..close]).ok()?, close)
    } else if let Some(rest) = said.strip_prefix('\'') {
        let close = rest.find('\'')?;
        (rest[..close].to_string(), close + 2)
    } else {
        let colon = said.match_indices(':').map(|(i, _)| i).find(|i| said[i + 1..].is_empty() || said[i + 1..].starts_with(' '))?;
        (said[..colon].trim_end().to_string(), colon)
    };
    let rest = said[after..].trim_start();
    rest.starts_with(':').then(|| (name, line.len() - rest.len() + 1))
}

/// Up to where the lines standing further than `than` go, comments that follow them left out.
fn end_of(lines: &[String], from: usize, to: usize, than: usize, list_too: bool) -> usize {
    let mut end = from;
    for (i, line) in lines.iter().enumerate().take(to).skip(from) {
        match indent(line) {
            None => {}
            Some(n) if n > than || (list_too && n == than && line[n..].starts_with('-')) => end = i + 1,
            Some(_) => break,
        }
    }
    end
}

/// Looks a path up. An item of a list loses its dash on the way: it then reads like any mapping.
fn find(lines: &mut [String], path: &[At]) -> Option<Node> {
    let (mut from, mut to, mut found) = (0, lines.len(), None);
    for step in path {
        let at = (from..to).find_map(|i| indent(&lines[i]))?;
        let mine: Vec<usize> = (from..to).filter(|i| indent(&lines[*i]) == Some(at)).collect();
        let node = match step {
            Key(k) => mine.iter().find_map(|i| {
                let (name, value) = key(&lines[*i], at).filter(|(name, _)| name == k)?;
                let _ = name;
                Some(Node { line: *i, indent: at, value, end: end_of(lines, i + 1, to, at, true) })
            })?,
            Named(n) => {
                let dashes: Vec<usize> = mine.into_iter().filter(|i| lines[*i][at..].starts_with("- ")).collect();
                dashes.iter().find_map(|i| {
                    let end = end_of(lines, i + 1, to, at, false);
                    let dashed = lines[*i].clone();
                    lines[*i].replace_range(at..=at, " ");
                    let inner = indent(&lines[*i])?;
                    let named = (*i..end)
                        .filter(|j| indent(&lines[*j]) == Some(inner))
                        .any(|j| key(&lines[j], inner).is_some_and(|(k, v)| k == "name" && read(&lines[j][v..]).is_ok_and(|x| x == **n)));
                    if !named {
                        lines[*i] = dashed;
                    }
                    named.then_some(Node { line: *i, indent: at, value: 0, end })
                })?
            }
        };
        (from, to) = (if node.value == 0 { node.line } else { node.line + 1 }, node.end);
        found = Some(node);
    }
    found
}

/// What a line gives as a value, and the comment that follows it.
fn cut(line: &str, value: usize) -> (&str, &str) {
    let rest = &line[value..];
    let (mut quote, mut before) = (None, ' ');
    for (i, c) in rest.char_indices() {
        match (quote, c) {
            (None, '#') if before == ' ' => return (rest[..i].trim(), &rest[i..]),
            (None, '"' | '\'') => quote = Some(c),
            (Some(q), _) if q == c && before != '\\' => quote = None,
            _ => {}
        }
        before = c;
    }
    (rest.trim(), "")
}

fn give(line: &mut String, value: usize, text: &str) {
    let (_, comment) = cut(line, value);
    let comment = if comment.is_empty() { String::new() } else { format!("  {comment}") };
    let gap = if text.is_empty() { "" } else { " " };
    *line = format!("{}{gap}{text}{comment}", &line[..value]);
}

fn written(value: &Value) -> String {
    match value {
        Value::Null => "null".into(),
        // A string is quoted as in JSON, which YAML reads the same.
        other => other.to_string(),
    }
}
fn named(key: &str) -> String {
    let plain = !key.is_empty() && key.chars().all(|c| c.is_ascii_alphanumeric() || c == '_' || c == '-') && !key.starts_with('-');
    if plain {
        key.into()
    } else {
        Value::from(key).to_string()
    }
}

/// The lines as they are looked through, one item of a list at a time; what is written goes to both.
fn put(lines: &mut Vec<String>, path: &[At], value: &Value) -> Option<()> {
    let mut seen = lines.clone();
    if let Some(node) = find(&mut seen, path) {
        if node.end > node.line + 1 {
            return None;
        }
        give(lines.get_mut(node.line)?, node.value, &written(value));
        return Some(());
    }
    let (last, before) = path.split_last()?;
    let Key(name) = last else { return None };
    let (at, far) = if before.is_empty() {
        let end = seen.iter().rposition(|l| indent(l).is_some()).map_or(seen.len(), |i| i + 1);
        (end, 0)
    } else {
        let mut seen = lines.clone();
        let parent = match find(&mut seen, before) {
            Some(node) => node,
            None => {
                if matches!(before.last(), Some(Named(_))) {
                    return None;
                }
                put(lines, before, &Value::Object(Map::new()))?;
                seen.clone_from(lines);
                find(&mut seen, before)?
            }
        };
        let first = if parent.value == 0 { parent.line } else { parent.line + 1 };
        match (first..parent.end).find_map(|i| indent(&seen[i])) {
            Some(far) => (parent.end, far),
            None if matches!(cut(&seen[parent.line], parent.value).0, "" | "{}" | "~" | "null") => {
                give(lines.get_mut(parent.line)?, parent.value, "");
                (parent.line + 1, parent.indent + 2)
            }
            None => return None,
        }
    };
    lines.insert(at, format!("{}{}: {}", " ".repeat(far), named(name), written(value)));
    Some(())
}

fn take_away(lines: &mut Vec<String>, path: &[At]) -> Option<()> {
    let node = find(&mut lines.clone(), path)?;
    lines.drain(node.line..node.end.max(node.line + 1));
    let before = &path[..path.len() - 1];
    if before.is_empty() {
        return Some(());
    }
    let mut seen = lines.clone();
    let parent = find(&mut seen, before)?;
    // Emptied, it stays a mapping, not nothing.
    if parent.value > 0 && parent.end <= parent.line + 1 && cut(&seen[parent.line], parent.value).0.is_empty() {
        give(lines.get_mut(parent.line)?, parent.value, "{}");
    }
    Some(())
}
