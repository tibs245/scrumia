//! A sketch is a fragment of HTML. An element that shows a rule says so with
//! `data-rule="<fact>"`, which numbers it and ties it to the sentence it draws.

use crate::brick::Size;
use crate::project::Project;
use serde::Serialize;

#[derive(Clone, Debug, PartialEq, Serialize)]
pub struct Sketch {
    pub html: String,
    /// The rules drawn, as `brick.fact`; the first is number 1.
    pub rules: Vec<String>,
    /// The widths it is to be seen at.
    pub sizes: Vec<Size>,
}

const MARK: &str = "data-rule=\"";

pub fn drawn(html: &str) -> Vec<&str> {
    let mut out = vec![];
    for name in html.split(MARK).skip(1).filter_map(|r| r.split_once('"').map(|(n, _)| n)) {
        if !out.contains(&name) {
            out.push(name);
        }
    }
    out
}

/// A name alone is a fact of the brick itself; `kind/name.fact` is one of a brick it includes.
pub fn resolve(p: &Project, brick: &str, name: &str) -> Option<String> {
    let (id, fact) = name.split_once('.').unwrap_or((brick, name));
    let there = p.assemble(brick).iter().any(|i| i.id == id) && p.bricks.get(id)?.fact(fact).is_some();
    there.then(|| format!("{id}.{fact}"))
}

/// A drawing shows what it holds and asks nothing of anybody: no script, no address outside.
const ALONE: &str =
    "<meta http-equiv=Content-Security-Policy content=\"default-src 'none'; style-src 'unsafe-inline'; img-src data:; font-src data:\">";

/// The pencil of a project that has none of its own.
const PENCIL: &str = include_str!("../../../specs/sketches/pencil.css");

/// A drawing with the pencil's style, ready for a frame.
pub fn page(p: &Project, html: &str) -> String {
    let style = p.sketches.get("sketches/pencil.css").map_or(PENCIL, String::as_str);
    format!("<!doctype html><meta charset=utf-8>{ALONE}<style>{style}</style>{html}")
}

pub fn sketch(p: &Project, brick: &str) -> Option<Sketch> {
    let b = p.bricks.get(brick)?;
    let source = p.sketches.get(b.sketch.as_ref()?)?;
    let sizes = if b.sizes.is_empty() { Size::ALL.to_vec() } else { b.sizes.clone() };
    let names = drawn(source);
    let numbered = names
        .iter()
        .enumerate()
        .fold(source.clone(), |html, (n, name)| html.replace(&format!("{MARK}{name}\""), &format!("{MARK}{name}\" data-n=\"{}\"", n + 1)));
    Some(Sketch {
        html: page(p, &numbered),
        rules: names.iter().map(|n| resolve(p, brick, n).unwrap_or_else(|| n.to_string())).collect(),
        sizes,
    })
}
