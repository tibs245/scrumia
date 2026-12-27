//! Everything the screens draw, computed once so the window and the exported page show
//! exactly the same thing.

use crate::area::Area;
use crate::board::Tickets;
use crate::brick::{Effect, Fact, Group, Move, Overwrite, Use, View, KINDS};
use crate::check::{self, Finding};
use crate::decision::{self, Decision};
use crate::documentation::Page;
use crate::fresh::Fresh;
use crate::hand;
use crate::language::Language;
use crate::legacy::Legacy;
use crate::maturity::{self, Measured};
use crate::module::{Link, Look, Parts};
use crate::navigation::{self, JourneyView, Screen};
use crate::offer::Offer;
use crate::person::{self, Person};
use crate::project::{Home, Project};
use crate::proposal::{self, Ticket, Written};
use crate::schema::{self, Circle};
use crate::setup::{Folder, Marketplace};
use crate::shape::{self, Field, Shape};
use crate::sketch::{self, Sketch};
use crate::standing::{self, Standing};
use crate::summary::{self, AreaWords, LineView};
use crate::weight::{self, Weight};
use serde::Serialize;
use std::collections::BTreeMap;

#[derive(Serialize)]
pub struct Studio<'a> {
    pub kinds: [&'static str; KINDS.len()],
    pub views: &'static [View],
    pub bricks: Vec<BrickView<'a>>,
    /// Words of the middle feature, to say what "big" is here.
    pub middle: usize,
    pub areas: &'a [Area],
    /// What the areas are called, by language.
    pub area_words: BTreeMap<&'a str, BTreeMap<&'a str, [&'a str; 2]>>,
    /// By language, then by the sentence as the project writes it: journeys, drawings, titles.
    pub words: BTreeMap<&'a str, BTreeMap<&'a str, &'a str>>,
    pub deciders: &'a [Person],
    pub languages: Vec<Language>,
    pub legacy: &'a [Legacy],
    /// The most pressing first.
    pub decisions: Vec<DecisionView<'a>>,
    pub proposals: Vec<ProposalView<'a>>,
    pub journeys: Vec<JourneyView<'a>>,
    pub screens: Vec<Screen<'a>>,
    pub findings: Vec<Finding>,
    pub links: &'a [Link],
    /// Where tickets are read from. They are never in here: reading them reaches the network.
    pub tickets: Option<&'a Tickets>,
    pub pages: &'a [Page],
    pub looks: &'a [Look],
    pub modules: &'a [String],
    /// They wait for a person to read them.
    pub unread: &'a [String],
    pub offers: &'a [Offer],
    pub folders: &'a [Folder],
    pub marketplaces: &'a [Marketplace],
    /// Optional, whole: no finding, no step and no debt comes from it.
    pub maturity: Option<Measured<'a>>,
    pub circles: Vec<Circle>,
    pub fresh: &'a Fresh,
}

#[derive(Serialize)]
pub struct BrickView<'a> {
    /// Says which text of it is on screen: only that one can be written over.
    pub mark: String,
    pub id: &'a str,
    pub kind: &'a str,
    /// The module that ships it; none for the project's own.
    pub module: Option<&'a str>,
    pub title: &'a str,
    pub icon: Option<&'a str>,
    pub area: Option<&'a str>,
    /// The features it is made of, and the one it is a part of.
    pub parts: &'a [String],
    pub part_of: Option<&'a str>,
    pub groups: &'a [Group],
    /// By language: what each group is called, and what it holds.
    pub group_words: BTreeMap<&'a str, BTreeMap<&'a str, [&'a str; 2]>>,
    pub generic: Option<&'a str>,
    /// Where it belongs today; none for a feature, and for what nothing uses.
    pub home: Option<Home>,
    pub params: &'a [String],
    pub uses: &'a [Use],
    pub overwrites: &'a [Overwrite],
    pub leads: &'a [Move],
    pub reached: Option<&'a str>,
    pub facts: &'a [Fact],
    /// Its lines that carry a type, read.
    pub fields: Vec<Field<'a>>,
    /// The type of a kind of data that is one value.
    pub shape: Option<Shape>,
    pub effect: Option<Effect>,
    pub provided: &'a [String],
    pub called: &'a [String],
    pub implemented: &'a [String],
    pub draft: Option<&'a str>,
    pub obsolete: Option<&'a str>,
    pub debts: &'a [String],
    /// How far it is; none for a shared brick, which is as far as those that use it.
    pub standing: Option<Standing>,
    /// By language, as the summaries: none in the one it is written in.
    pub titles: BTreeMap<&'a str, &'a str>,
    pub summaries: BTreeMap<&'a str, Vec<LineView<'a>>>,
    pub sketch: Option<Sketch>,
    pub weight: Weight,
    pub used_by: Vec<&'a str>,
    pub reaches: Vec<String>,
    pub proposals: Vec<&'a str>,
    pub decisions: Vec<&'a str>,
}

#[derive(Serialize)]
pub struct DecisionView<'a> {
    #[serde(flatten)]
    pub decision: &'a Decision,
    pub mark: String,
    /// The accounts it is for.
    pub asked: Vec<&'a str>,
    pub drawn: Option<String>,
    pub reach: Vec<String>,
}

#[derive(Serialize)]
pub struct ProposalView<'a> {
    pub mark: String,
    pub id: &'a str,
    pub title: &'a str,
    pub state: crate::proposal::State,
    pub reason: &'a str,
    pub questions: &'a [String],
    pub touches: &'a [String],
    pub bricks: Vec<String>,
    pub changes: Vec<Written>,
    pub blockers: Vec<String>,
    pub recheck: Vec<String>,
    pub tickets: Vec<Ticket>,
}

fn said(w: &AreaWords) -> (&str, [&str; 2]) {
    (&w.area, [&w.name, &w.text])
}

fn words(p: &Project) -> BTreeMap<&str, BTreeMap<&str, &str>> {
    let mut out: BTreeMap<&str, BTreeMap<&str, &str>> = p.phrases.keys().map(|l| (l.as_str(), summary::said_of_navigation(p, l))).collect();
    for (lang, said) in &p.wordings {
        out.entry(lang).or_default().extend(said.iter().map(|(s, t)| (s.as_str(), t.as_str())));
    }
    out
}

pub fn view<'a>(p: &'a Project, parts: &'a Parts) -> Studio<'a> {
    let homes = p.homes();
    let (wrong, sorted) = (proposal::already_wrong(p), decision::by_priority(p));
    let found = check::all(p);
    let standings = standing::all(p, &found);
    let lost = parts.maturity.as_ref().map(|c| maturity::lost_areas(p, c)).unwrap_or_default();
    let asked = parts.problems.iter().cloned().chain(lost);
    let asked = asked.map(|message| Finding { error: false, about: crate::module::CONFIG.into(), message });
    Studio {
        kinds: KINDS,
        views: View::ALL,
        middle: weight::middle(p),
        areas: &p.areas,
        area_words: p.area_words.iter().map(|(l, all)| (l.as_str(), all.iter().map(said).collect())).collect(),
        words: words(p),
        deciders: &p.deciders,
        languages: summary::languages(p),
        legacy: &p.legacy,
        findings: found.into_iter().chain(asked).collect(),
        journeys: navigation::journeys(p),
        screens: navigation::screens(p),
        links: &parts.links,
        tickets: parts.tickets.as_ref(),
        pages: &parts.pages,
        looks: &parts.looks,
        modules: &parts.modules,
        unread: &parts.unread,
        offers: &parts.offers,
        folders: &parts.folders,
        marketplaces: &parts.marketplaces,
        maturity: parts.maturity.as_ref().map(|c| maturity::measure(p, c)),
        circles: schema::circles(p),
        fresh: &parts.fresh,
        bricks: p
            .bricks
            .values()
            .filter(|b| p.is_reached(&b.id))
            .map(|b| BrickView {
                mark: hand::mark(p, b),
                id: &b.id,
                kind: b.kind(),
                module: b.module(),
                title: &b.title,
                icon: b.icon.as_deref(),
                area: b.area.as_deref(),
                parts: &b.parts,
                part_of: p.part_of(&b.id),
                groups: &b.groups,
                group_words: summary::groups(p, b),
                generic: b.generic.as_deref(),
                home: homes.get(b.id.as_str()).cloned(),
                params: &b.params,
                uses: &b.uses,
                overwrites: &b.overwrites,
                leads: &b.leads,
                reached: b.reached.as_deref(),
                facts: &b.facts,
                fields: shape::fields(b),
                shape: b.shape.as_deref().and_then(|s| shape::read(s).ok()).map(|t| t.shape),
                effect: b.effect,
                provided: &b.provided,
                called: &b.called,
                implemented: &b.implemented,
                draft: b.draft.as_deref(),
                obsolete: b.obsolete.as_deref(),
                debts: &b.debts,
                standing: standings.get(&b.id).cloned(),
                titles: summary::titles(p, b),
                summaries: summary::of(p, b),
                sketch: sketch::sketch(p, &b.id),
                weight: weight::weigh(p, &b.id),
                used_by: p.direct_dependents(&b.id),
                reaches: p.dependents(&b.id).into_iter().map(|(d, _)| d).collect(),
                proposals: p
                    .proposals
                    .values()
                    .filter(|x| x.bricks().contains(&b.id) || x.touches.contains(&b.id))
                    .map(|x| x.id.as_str())
                    .collect(),
                decisions: decision::among(p, &b.id, &sorted).into_iter().map(|d| d.id.as_str()).collect(),
            })
            .collect(),
        // Those put away come last: a screen that does not ask for them stops before.
        decisions: sorted
            .iter()
            .copied()
            .chain(decision::archived(p))
            .map(|d| DecisionView {
                decision: d,
                mark: decision::mark(d),
                asked: person::asked(&p.deciders, d),
                drawn: decision::drawing(p, d),
                reach: decision::reach(p, d).into_iter().collect(),
            })
            .collect(),
        proposals: p
            .proposals
            .values()
            .map(|x| ProposalView {
                mark: proposal::mark(x),
                id: &x.id,
                title: &x.title,
                state: x.state,
                reason: &x.reason,
                questions: &x.questions,
                touches: &x.touches,
                bricks: x.bricks().into_iter().collect(),
                changes: x.changes.iter().map(|c| proposal::written(p, c)).collect(),
                blockers: proposal::blockers_beside(p, x, &wrong),
                recheck: p.dependent_features(&x.bricks()).into_iter().collect(),
                tickets: proposal::tickets(p, x).unwrap_or_default(),
            })
            .collect(),
    }
}

const INDEX: &str = include_str!("../../ui/index.html");
/// Both are written by `build.rs`.
const STYLE: &str = include_str!(concat!(env!("OUT_DIR"), "/ui/studio.css"));
const SCRIPT: &str = include_str!(concat!(env!("OUT_DIR"), "/ui/studio.js"));
const TOKENS: &str = include_str!("../../../design/tokens.css");

const FONTS: [(&str, &str, &[u8]); 5] = [
    ("Sora", "200 800", include_bytes!("../../../site/assets/fonts/sora-latin.woff2")),
    ("Source Sans 3", "200 800", include_bytes!("../../../site/assets/fonts/source-sans-3-latin.woff2")),
    ("JetBrains Mono", "200 800", include_bytes!("../../../site/assets/fonts/jetbrains-mono-latin.woff2")),
    ("OpenDyslexic", "400", include_bytes!("../../ui/fonts/opendyslexic-latin-400-normal.woff2")),
    ("OpenDyslexic", "700", include_bytes!("../../ui/fonts/opendyslexic-latin-700-normal.woff2")),
];

fn fonts() -> String {
    FONTS
        .iter()
        .map(|(name, weight, bytes)| {
            format!(
                "@font-face{{font-family:\"{name}\";font-weight:{weight};src:url(data:font/woff2;base64,{}) format(\"woff2\")}}\n",
                base64(bytes)
            )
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

const ALONE: &str = "<meta http-equiv=\"Content-Security-Policy\" content=\"default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data:; font-src data:; frame-src 'self' about:; base-uri 'none'; form-action 'none'\">";

/// The interface as one page. With a snapshot it opens anywhere, read only; without, it
/// waits for the window to answer.
pub fn page(snapshot: Option<&Studio>) -> Result<String, String> {
    let data = match snapshot {
        // `<` cannot close the script element it sits in once it is escaped.
        Some(s) => serde_json::to_string(s).map_err(|e| e.to_string())?.replace('<', "\\u003c"),
        None => "null".into(),
    };
    // The window has its own rule; a file is opened anywhere, and still speaks to nobody.
    let alone = if snapshot.is_some() { ALONE } else { "" };
    let (icons, script) = (crate::icon::FAMILY.replace('<', "\\u003c"), SCRIPT.replace("</script", "<\\/script"));
    let fonts = fonts();
    let parts = [
        ("<!--ALONE-->", alone),
        ("/*FONTS*/", &fonts),
        ("/*TOKENS*/", TOKENS),
        ("/*STYLE*/", STYLE),
        ("/*SNAPSHOT*/null", &data),
        ("/*ICONS*/null", &icons),
        // Unable to close the element it sits in: a library may well name it.
        ("/*SCRIPT*/", &script),
    ];
    // Cut at each mark in turn, never searched twice: a project may write one of these marks.
    let (mut out, mut rest) = (String::new(), INDEX);
    for (mark, text) in parts {
        let (before, after) = rest.split_once(mark).ok_or_else(|| format!("the page has no {mark}"))?;
        out.push_str(before);
        out.push_str(text);
        rest = after;
    }
    Ok(out + rest)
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
