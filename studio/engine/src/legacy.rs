//! The per-feature format (`features/**`), read only. A project converts one feature at a
//! time, so what is not converted yet has to stay findable and visible on the map.

use crate::project::Files;
use serde::Serialize;

#[derive(Clone, Debug, Serialize)]
pub struct Legacy {
    pub id: String,
    pub title: String,
    pub status: String,
    pub brief: String,
    pub words: usize,
    /// Features and bricks its index names.
    pub links: Vec<String>,
    #[serde(skip)]
    pub sections: Vec<Section>,
}

#[derive(Clone, Debug)]
pub struct Section {
    pub file: String,
    pub heading: String,
    pub text: String,
}

pub fn read(files: &Files) -> Vec<Legacy> {
    let ids: Vec<&str> = files
        .keys()
        .filter_map(|p| p.strip_suffix("/index.md"))
        .filter(|d| d.starts_with("features/"))
        .collect();
    ids.iter()
        .map(|id| {
            let index = &files[&format!("{id}/index.md")];
            let own: Vec<(&String, &String)> = files
                .iter()
                .filter(|(p, _)| p.rsplit_once('/').is_some_and(|(dir, _)| dir == *id))
                .collect();
            Legacy {
                id: id.to_string(),
                title: index.lines().find_map(|l| l.strip_prefix("# ")).unwrap_or(id).trim().into(),
                status: index.lines().find_map(|l| l.strip_prefix("**Status**:")).unwrap_or("").trim().into(),
                brief: brief(index),
                words: own.iter().map(|(_, t)| t.split_whitespace().count()).sum(),
                links: links(index, id, &ids),
                sections: own.iter().filter(|(p, _)| !p.ends_with("CHANGELOG.md")).flat_map(|(p, t)| sections(p, t)).collect(),
            }
        })
        .collect()
}

fn brief(index: &str) -> String {
    let body = index.split_once("## In brief").map(|(_, r)| r).unwrap_or("");
    let body = body.split("\n## ").next().unwrap_or("").split_whitespace().collect::<Vec<_>>().join(" ");
    match body.split_once(". ") {
        Some((first, _)) => format!("{first}."),
        None => body,
    }
}

fn links(index: &str, own: &str, ids: &[&str]) -> Vec<String> {
    let mut out: Vec<String> = vec![];
    let word = |c: char| c.is_alphanumeric() || c == '/' || c == '-' || c == '_';
    for token in index.split(|c| !word(c)).map(|t| t.trim_matches('/')) {
        // The longest feature the token names: `features/business/x/child/business` is the child's.
        let feature = ids.iter().filter(|i| token == **i || token.starts_with(&format!("{i}/"))).max_by_key(|i| i.len());
        let target = match feature {
            Some(f) => f.to_string(),
            None => match token.split_once("specs/bricks/") {
                Some((_, id)) => id.to_string(),
                None => continue,
            },
        };
        if target != own && !out.contains(&target) {
            out.push(target);
        }
    }
    out
}

fn sections(file: &str, text: &str) -> Vec<Section> {
    let mut out: Vec<Section> = vec![];
    for line in text.lines() {
        if line.starts_with('#') {
            out.push(Section { file: file.into(), heading: line.trim_start_matches('#').trim().into(), text: String::new() });
        } else if let Some(s) = out.last_mut() {
            s.text += line;
            s.text.push('\n');
        }
    }
    out.retain(|s| !s.text.trim().is_empty());
    out
}
