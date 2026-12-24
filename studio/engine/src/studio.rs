//! Everything the screens draw, computed once so the window and the exported page show
//! exactly the same thing.

use crate::brick::{Fact, Use, KINDS, VIEWS};
use crate::check::{self, Finding};
use crate::legacy::Legacy;
use crate::project::{Included, Project};
use crate::proposal::{self, Ticket, Written};
use serde::Serialize;

#[derive(Serialize)]
pub struct Studio<'a> {
    pub kinds: [&'static str; 4],
    pub views: [&'static str; 7],
    pub bricks: Vec<BrickView<'a>>,
    pub legacy: &'a [Legacy],
    pub proposals: Vec<ProposalView<'a>>,
    pub findings: Vec<Finding>,
}

#[derive(Serialize)]
pub struct BrickView<'a> {
    pub id: &'a str,
    pub kind: &'a str,
    pub title: &'a str,
    pub params: &'a [String],
    pub uses: &'a [Use],
    pub facts: &'a [Fact],
    pub words: usize,
    pub sketch: Option<String>,
    pub includes: Vec<Included>,
    pub used_by: Vec<&'a str>,
    pub reaches: Vec<String>,
    pub proposals: Vec<&'a str>,
}

#[derive(Serialize)]
pub struct ProposalView<'a> {
    pub id: &'a str,
    pub title: &'a str,
    pub state: &'a str,
    pub reason: &'a str,
    pub questions: &'a [String],
    pub touches: &'a [String],
    pub bricks: Vec<String>,
    pub changes: Vec<Written>,
    pub blockers: Vec<String>,
    pub recheck: Vec<String>,
    pub tickets: Vec<Ticket>,
}

pub fn view(p: &Project) -> Studio<'_> {
    Studio {
        kinds: KINDS,
        views: VIEWS,
        legacy: &p.legacy,
        findings: check::all(p),
        bricks: p
            .bricks
            .values()
            .map(|b| BrickView {
                id: &b.id,
                kind: b.kind(),
                title: &b.title,
                params: &b.params,
                uses: &b.uses,
                facts: &b.facts,
                words: b.words(),
                sketch: b.sketch.as_ref().and_then(|s| sketch(p, s)),
                includes: p.assemble(&b.id).into_iter().skip(1).collect(),
                used_by: p.direct_dependents(&b.id),
                reaches: p.dependents(&b.id).into_iter().map(|(d, _)| d).collect(),
                proposals: p.proposals.values().filter(|x| x.bricks().contains(&b.id)).map(|x| x.id.as_str()).collect(),
            })
            .collect(),
        proposals: p
            .proposals
            .values()
            .map(|x| ProposalView {
                id: &x.id,
                title: &x.title,
                state: &x.state,
                reason: &x.reason,
                questions: &x.questions,
                touches: &x.touches,
                bricks: x.bricks().into_iter().collect(),
                changes: x.changes.iter().map(|c| proposal::written(p, c)).collect(),
                blockers: proposal::blockers(p, x),
                recheck: p.dependent_features(&x.bricks()).into_iter().collect(),
                tickets: proposal::tickets(p, x).unwrap_or_default(),
            })
            .collect(),
    }
}

/// The sketch with the shared pencil style put in, so it stands alone in a frame.
fn sketch(p: &Project, name: &str) -> Option<String> {
    let html = p.sketches.get(name)?;
    let style = p.sketches.get("sketches/pencil.css").map(String::as_str).unwrap_or("");
    Some(format!("<!doctype html><meta charset=utf-8><style>{style}</style>{html}"))
}

const INDEX: &str = include_str!("../../ui/index.html");
const STYLE: &str = include_str!("../../ui/style.css");
const SCRIPT: &str = include_str!("../../ui/app.js");
const TOKENS: &str = include_str!("../../../design/tokens.css");

const FONTS: [(&str, &[u8]); 3] = [
    ("Sora", include_bytes!("../../../site/assets/fonts/sora-latin.woff2")),
    ("Source Sans 3", include_bytes!("../../../site/assets/fonts/source-sans-3-latin.woff2")),
    ("JetBrains Mono", include_bytes!("../../../site/assets/fonts/jetbrains-mono-latin.woff2")),
];

fn fonts() -> String {
    FONTS
        .iter()
        .map(|(name, bytes)| {
            format!("@font-face{{font-family:\"{name}\";font-weight:200 800;src:url(data:font/woff2;base64,{}) format(\"woff2\")}}\n", base64(bytes))
        })
        .collect()
}

fn base64(bytes: &[u8]) -> String {
    const ALPHABET: &[u8; 64] = b"ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
    let mut out = String::with_capacity(bytes.len().div_ceil(3) * 4);
    for chunk in bytes.chunks(3) {
        let n = chunk.iter().fold(0u32, |n, b| n << 8 | u32::from(*b)) << (8 * (3 - chunk.len()));
        for i in 0..4 {
            out.push(if i <= chunk.len() { ALPHABET[(n >> (18 - 6 * i)) as usize & 63] as char } else { '=' });
        }
    }
    out
}

/// The interface as one page. With a snapshot it opens anywhere, read only; without, it
/// waits for the window to answer.
pub fn page(snapshot: Option<&Studio>) -> Result<String, String> {
    let data = match snapshot {
        // `<` cannot close the script element it sits in once it is escaped.
        Some(s) => serde_json::to_string(s).map_err(|e| e.to_string())?.replace('<', "\\u003c"),
        None => "null".into(),
    };
    Ok(INDEX
        .replace("/*FONTS*/", &fonts())
        .replace("/*TOKENS*/", TOKENS)
        .replace("/*STYLE*/", STYLE)
        .replace("/*SCRIPT*/", SCRIPT)
        .replace("/*SNAPSHOT*/null", &data))
}

#[cfg(test)]
mod tests {
    #[test]
    fn base64_pads_what_is_left_over() {
        for (text, expected) in [("", ""), ("f", "Zg=="), ("fo", "Zm8="), ("foo", "Zm9v"), ("foobar", "Zm9vYmFy")] {
            assert_eq!(super::base64(text.as_bytes()), expected);
        }
    }
}
