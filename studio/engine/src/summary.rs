//! The short reading of a brick, one file per language: `specs/summaries/<language>/<kind>/<name>.md`.
//! Each line says in plain words what one or several rules say, and carries the fingerprint
//! of what it was written against: its rules, and in a translation the sentence of the main
//! language too. Once one of them moves, the line is known to be old.

use crate::area::Area;
use crate::brick::{backticked, fingerprint, is_name, Brick};
use crate::edit::Edits;
use crate::language::{self, Language};
use crate::project::Project;
use serde::Serialize;
use std::collections::{BTreeMap, BTreeSet};

pub const FOLDER: &str = "specs/summaries/";
/// What the names of the areas are kept under, beside the bricks.
pub const AREAS: &str = "areas";
/// What the journeys and the moves between screens are translated under, beside the bricks.
pub const NAVIGATION: &str = "navigation";

#[derive(Clone, Debug, PartialEq)]
pub struct Line {
    pub facts: Vec<String>,
    pub read: Option<String>,
    pub text: String,
}

#[derive(Clone, Debug, Default, PartialEq)]
pub struct Summary {
    /// The title in this language, and the fingerprint of the one it translates.
    pub title: Option<(Option<String>, String)>,
    /// What each group of rules is called, and what it holds in one sentence.
    pub groups: Vec<AreaWords>,
    pub lines: Vec<Line>,
}

#[derive(Clone, Debug, PartialEq)]
pub struct AreaWords {
    pub area: String,
    pub read: Option<String>,
    pub name: String,
    pub text: String,
}

/// One sentence of a journey, or of a move from a screen to another, in a translation.
#[derive(Clone, Debug, PartialEq)]
pub struct Phrase {
    pub at: String,
    pub read: Option<String>,
    pub text: String,
}

#[derive(Debug, PartialEq, Serialize)]
pub struct LineView<'a> {
    pub facts: &'a [String],
    pub text: &'a str,
    pub old: bool,
}

/// Where one language stands: what is up to date, what has to be read again, what is missing.
#[derive(Debug, PartialEq, Serialize)]
pub struct State {
    #[serde(flatten)]
    pub language: Language,
    pub done: usize,
    pub again: Vec<String>,
    pub missing: Vec<String>,
}

/// Brick, then language.
pub type Summaries = BTreeMap<String, BTreeMap<String, Summary>>;

/// `fr/feature/inbox` out of the path of a summary.
pub fn place(path: &str) -> Option<(&str, &str)> {
    path.strip_prefix(FOLDER)?.strip_suffix(".md")?.split_once('/').filter(|(l, _)| language::is_code(l))
}

pub fn parse(source: &str) -> (Summary, Vec<String>) {
    let (mut out, mut problems, mut seen) = (Summary::default(), vec![], BTreeSet::new());
    for (n, text) in source.lines().enumerate().filter(|(_, l)| !l.trim().is_empty()) {
        if let Some(title) = text.strip_prefix("# ").filter(|_| out == Summary::default()) {
            out.title = Some(marked_title(title));
            continue;
        }
        if let Some(w) = group(text) {
            if out.groups.iter().any(|g| g.area == w.area) {
                problems.push(format!("line {}: the group `{}` is summed up twice", n + 1, w.area));
            }
            out.groups.push(w);
            continue;
        }
        match one(text) {
            Some(l) => {
                for f in l.facts.iter().filter(|f| !seen.insert((*f).clone())) {
                    problems.push(format!("line {}: `{f}` is summed up twice", n + 1));
                }
                out.lines.push(l);
            }
            None => problems.push(format!("line {}: expected ``- `<rule>, <rule>`: <what they say>``", n + 1)),
        }
    }
    (out, problems)
}

fn marked_title(s: &str) -> (Option<String>, String) {
    let marked = s
        .trim()
        .strip_suffix(']')
        .and_then(|r| r.rsplit_once(" ["))
        .filter(|(_, m)| m.len() == 8 && m.chars().all(|c| c.is_ascii_hexdigit()));
    marked.map_or((None, s.trim().into()), |(title, mark)| (Some(mark.into()), title.trim().into()))
}

/// `` `name` [mark]: text ``
fn entry(line: &str) -> Option<(&str, Option<String>, &str)> {
    let (names, rest) = backticked(line.strip_prefix("- ")?)?;
    let (read, rest) = match rest.strip_prefix('[') {
        Some(r) => r.split_once(']').map(|(mark, rest)| (Some(mark.to_string()), rest))?,
        None => (None, rest),
    };
    let text = rest.strip_prefix(':')?.trim();
    (!text.is_empty()).then_some((names, read, text))
}

fn one(line: &str) -> Option<Line> {
    let (names, read, text) = entry(line)?;
    let facts: Vec<String> = names.split(',').map(|n| n.trim().to_string()).collect();
    facts.iter().all(|f| is_name(f)).then(|| Line { facts, read, text: text.into() })
}

/// `` - `### sharing` [mark]: Its name: what it holds ``, written as the heading it is in the brick.
fn group(line: &str) -> Option<AreaWords> {
    let (name, read, said) = entry(line)?;
    let area = name.strip_prefix("### ").filter(|n| is_name(n))?;
    let (name, text) = said.split_once(": ")?;
    Some(AreaWords { area: area.into(), read, name: name.trim().into(), text: text.trim().into() })
}

pub fn parse_areas(source: &str) -> (Vec<AreaWords>, Vec<String>) {
    let (mut out, mut problems) = (vec![], vec![]);
    for (n, line) in source.lines().enumerate().filter(|(_, l)| !l.trim().is_empty()) {
        match entry(line).and_then(|(area, read, said)| said.split_once(": ").map(|(name, text)| (area, read, name, text))) {
            Some((area, read, name, text)) => {
                out.push(AreaWords { area: area.into(), read, name: name.trim().into(), text: text.trim().into() })
            }
            None => problems.push(format!("line {}: expected ``- `<area>`: <its name>: <what it covers>``", n + 1)),
        }
    }
    (out, problems)
}

pub fn parse_phrases(source: &str) -> (Vec<Phrase>, Vec<String>) {
    let (mut out, mut problems): (Vec<Phrase>, _) = (vec![], vec![]);
    for (n, line) in source.lines().enumerate().filter(|(_, l)| !l.trim().is_empty()) {
        match entry(line) {
            Some((at, ..)) if out.iter().any(|x| x.at == at) => problems.push(format!("line {}: `{at}` is written twice", n + 1)),
            Some((at, read, text)) => out.push(Phrase { at: at.into(), read, text: text.into() }),
            None => problems.push(format!(
                "line {}: expected ``- `<journey>.title`: <its words>`` or ``- `<feature> > <feature>`: <the move>``",
                n + 1
            )),
        }
    }
    (out, problems)
}

/// Every sentence of the project's navigation, and where it is written.
pub fn phrases(p: &Project) -> Vec<(String, &str)> {
    let journeys = p.journeys.values().flat_map(|j| {
        let own = [("title", &j.title), ("who", &j.who), ("goal", &j.goal)].map(|(k, text)| (format!("{}.{k}", j.id), text.as_str()));
        let aside = j.detours.iter().flat_map(|d| {
            let here = format!("{} {}", j.id, d.name);
            let steps = d.steps.iter().map(|s| (format!("{here} {}", s.name()), s.text.as_str())).collect::<Vec<_>>();
            std::iter::once((format!("{here}.when"), d.when.as_str())).chain(steps)
        });
        own.into_iter().chain(j.steps.iter().map(|s| (format!("{} {}", j.id, s.name()), s.text.as_str()))).chain(aside)
    });
    let moves = p
        .bricks
        .values()
        .filter(|b| b.module().is_none())
        .flat_map(|b| b.leads.iter().map(|m| (format!("{} > {}", b.id, m.id), m.by.as_str())));
    journeys.chain(moves).collect()
}

/// The words of a language, by the sentence they translate: the same one is said the same way everywhere.
pub fn said_of_navigation<'a>(p: &'a Project, lang: &str) -> BTreeMap<&'a str, &'a str> {
    let written = p.phrases.get(lang).map(Vec::as_slice).unwrap_or_default();
    phrases(p).into_iter().filter_map(|(at, source)| Some((source, written.iter().find(|x| x.at == at)?.text.as_str()))).collect()
}

fn mark(read: &Option<String>) -> String {
    read.as_ref().map(|r| format!(" [{r}]")).unwrap_or_default()
}

pub(crate) fn render(s: &Summary) -> String {
    let title = s.title.as_ref().map(|(read, t)| format!("# {t}{}\n\n", mark(read))).unwrap_or_default();
    let groups = s.groups.iter().map(|w| format!("- `### {}`{}: {}: {}\n", w.area, mark(&w.read), w.name, w.text)).collect::<String>();
    let apart = if groups.is_empty() || s.lines.is_empty() { "" } else { "\n" };
    title
        + &groups
        + apart
        + &s.lines.iter().map(|l| format!("- `{}`{}: {}\n", l.facts.join(", "), mark(&l.read), l.text)).collect::<String>()
}

pub(crate) fn render_area(w: &AreaWords) -> String {
    format!("- `{}`{}: {}: {}\n", w.area, mark(&w.read), w.name, w.text)
}

/// The summary a translation in `lang` follows: none for the main language itself.
pub(crate) fn followed<'a>(p: &'a Project, id: &str, lang: &str) -> Option<&'a Summary> {
    let main = p.languages.iter().find(|l| l.main).filter(|l| l.code != lang)?;
    p.summaries.get(id)?.get(&main.code)
}

/// None once one of the rules is gone.
pub(crate) fn wording(b: &Brick, l: &Line, main: Option<&Summary>) -> Option<String> {
    let mut texts: Vec<&str> = l.facts.iter().map(|f| b.fact(f).map(|x| x.text.as_str())).collect::<Option<_>>()?;
    if let Some(m) = main {
        // The two languages may group the rules differently: every main sentence on one of them counts.
        texts.extend(m.lines.iter().filter(|x| x.facts.iter().any(|f| l.facts.contains(f))).map(|x| x.text.as_str()));
    }
    Some(fingerprint(&texts.join("\n")))
}

fn is_old(p: &Project, b: &Brick, lang: &str, l: &Line) -> bool {
    // Whether a module keeps its own up to date is its author's business.
    b.module().is_none() && (l.read.is_none() || l.read != wording(b, l, followed(p, &b.id, lang)))
}

fn title_is_old(b: &Brick, s: &Summary) -> bool {
    s.title.as_ref().is_some_and(|(read, _)| *read != Some(fingerprint(&b.title)))
}

/// What a group is called, and in a translation the sentence it follows; none once it is gone.
pub(crate) fn group_mark(b: &Brick, name: &str, main: Option<&Summary>) -> Option<String> {
    let g = b.groups.iter().find(|g| g.name == name)?;
    let said = main.and_then(|m| m.groups.iter().find(|w| w.area == name)).map_or("", |w| w.text.as_str());
    Some(fingerprint(&format!("{}\n{said}", g.title)))
}

fn group_is_old(p: &Project, b: &Brick, lang: &str, w: &AreaWords) -> bool {
    b.module().is_none() && (w.read.is_none() || w.read != group_mark(b, &w.area, followed(p, &b.id, lang)))
}

/// What each group is called and holds, by language.
pub fn groups<'a>(p: &'a Project, b: &Brick) -> BTreeMap<&'a str, BTreeMap<&'a str, [&'a str; 2]>> {
    let said = |s: &'a Summary| s.groups.iter().map(|w| (w.area.as_str(), [w.name.as_str(), w.text.as_str()])).collect::<BTreeMap<_, _>>();
    p.summaries.get(&b.id).into_iter().flatten().filter(|(_, s)| !s.groups.is_empty()).map(|(l, s)| (l.as_str(), said(s))).collect()
}

pub(crate) fn area_mark(a: &Area) -> String {
    fingerprint(&format!("{}\n{}", a.name, a.text))
}

pub fn of<'a>(p: &'a Project, b: &'a Brick) -> BTreeMap<&'a str, Vec<LineView<'a>>> {
    let view = |lang: &str, l: &'a Line| LineView { facts: &l.facts, text: &l.text, old: is_old(p, b, lang, l) };
    p.summaries.get(&b.id).into_iter().flatten().map(|(lang, s)| (lang.as_str(), s.lines.iter().map(|l| view(lang, l)).collect())).collect()
}

pub fn titles<'a>(p: &'a Project, b: &Brick) -> BTreeMap<&'a str, &'a str> {
    p.summaries.get(&b.id).into_iter().flatten().filter_map(|(lang, s)| Some((lang.as_str(), s.title.as_ref()?.1.as_str()))).collect()
}

/// The languages a reader may choose from: those listed, else those somebody wrote in.
pub fn languages(p: &Project) -> Vec<Language> {
    if !p.languages.is_empty() {
        return p.languages.clone();
    }
    let found: BTreeSet<&String> = p.summaries.values().flat_map(BTreeMap::keys).collect();
    found.into_iter().map(|c| Language { code: c.clone(), name: c.clone(), main: false }).collect()
}

pub fn states(p: &Project) -> Vec<State> {
    let own = || p.bricks.values().filter(|b| b.module().is_none());
    p.languages
        .iter()
        .map(|language| {
            let mut s = State { language: language.clone(), done: 0, again: vec![], missing: vec![] };
            let mut put = |id: &str, whole: bool, old: bool| match (whole, old) {
                (false, _) => s.missing.push(id.into()),
                (_, true) => s.again.push(id.into()),
                // The count is one of bricks: the areas only show when they need someone.
                _ => s.done += (id != AREAS && id != NAVIGATION) as usize,
            };
            for b in own() {
                let Some(found) = p.summaries.get(&b.id).and_then(|x| x.get(&language.code)) else {
                    put(&b.id, false, false);
                    continue;
                };
                let whole = silent(b, found).is_empty() && (language.main || found.title.is_some());
                put(
                    &b.id,
                    whole,
                    title_is_old(b, found)
                        || found.lines.iter().any(|l| is_old(p, b, &language.code, l))
                        || found.groups.iter().any(|w| group_is_old(p, b, &language.code, w)),
                );
            }
            if !language.main && !p.areas.is_empty() {
                let words = p.area_words.get(&language.code).map(Vec::as_slice).unwrap_or_default();
                let of = |a: &Area| words.iter().find(|w| w.area == a.name);
                put(
                    AREAS,
                    p.areas.iter().all(|a| of(a).is_some()),
                    p.areas.iter().any(|a| of(a).is_some_and(|w| w.read != Some(area_mark(a)))),
                );
            }
            if !language.main && !phrases(p).is_empty() {
                let (missing, old) = navigation_late(p, &language.code);
                put(NAVIGATION, missing.is_empty(), !old.is_empty());
            }
            s
        })
        .collect()
}

/// Sentences written differently at the same address: a translation could follow only one of them.
pub fn shared_addresses(p: &Project) -> Vec<String> {
    let mut first: BTreeMap<String, &str> = BTreeMap::new();
    let mut out = vec![];
    for (at, text) in phrases(p) {
        match first.get(&at) {
            Some(said) if *said != text && !out.contains(&at) => out.push(at),
            Some(_) => {}
            None => drop(first.insert(at, text)),
        }
    }
    out
}

/// What a translation of the navigation lacks, and what changed since it was compared.
fn navigation_late(p: &Project, lang: &str) -> (Vec<String>, Vec<String>) {
    let written = p.phrases.get(lang).map(Vec::as_slice).unwrap_or_default();
    let (mut missing, mut old) = (vec![], vec![]);
    for (at, source) in phrases(p) {
        match written.iter().find(|x| x.at == at) {
            None => missing.push(at),
            Some(x) if x.read != Some(fingerprint(source)) => old.push(at),
            Some(_) => {}
        }
    }
    (missing, old)
}

/// The rules a summary says nothing of.
fn silent(b: &Brick, s: &Summary) -> Vec<String> {
    let groups = b.groups.iter().filter(|g| !s.groups.iter().any(|w| w.area == g.name)).map(|g| format!("### {}", g.name));
    let rules = b.facts.iter().map(|f| f.name.clone()).filter(|n| !s.lines.iter().any(|l| l.facts.contains(n)));
    groups.chain(rules).collect()
}

/// As (is it an error, about, message). An old or missing one breaks nothing, so it is a question.
pub fn findings(p: &Project) -> Vec<(bool, String, String)> {
    let mut out = vec![];
    let ticks = |names: &[&str]| names.iter().map(|n| format!("`{n}`")).collect::<Vec<_>>().join(", ");
    let used: BTreeSet<&String> = p
        .summaries
        .iter()
        .filter(|(id, _)| crate::module::split(id).is_none())
        .flat_map(|(_, x)| x.keys())
        .chain(p.area_words.keys())
        .chain(p.phrases.keys())
        .collect();
    for lang in used.into_iter().filter(|c| !p.languages.is_empty() && !p.languages.iter().any(|l| l.code == **c)) {
        out.push((true, language::PATH.into(), format!("{FOLDER}{lang}/ is written in a language {} does not list", language::PATH)));
    }
    for (id, languages) in &p.summaries {
        for (lang, s) in languages {
            let Some(b) = p.bricks.get(id) else {
                out.push((true, id.clone(), format!("{FOLDER}{lang}/{id}.md sums up {id}, which does not exist")));
                continue;
            };
            if b.module().is_some() {
                continue;
            }
            let listed = p.languages.iter().find(|l| l.code == *lang);
            if listed.is_some_and(|l| l.main) && s.title.is_some() {
                out.push((
                    true,
                    id.clone(),
                    format!("{FOLDER}{lang}/{id}.md gives a title: in the main language it is the one of the brick"),
                ));
            }
            if title_is_old(b, s) {
                out.push((false, id.clone(), format!("the {lang} title of {id} has to be read again: the brick is called `{}`. Correct it, then `scrumia spec reread {id}`", b.title)));
            }
            if listed.is_some() && !silent(b, s).is_empty() {
                out.push((
                    false,
                    id.clone(),
                    format!(
                        "the {lang} summary of {id} says nothing of {}",
                        ticks(&silent(b, s).iter().map(String::as_str).collect::<Vec<_>>())
                    ),
                ));
            }
            for w in s.groups.iter().filter(|w| group_is_old(p, b, lang, w)) {
                out.push((
                    false,
                    id.clone(),
                    format!("the {lang} words of the group `{}` of {id} have to be read again: its name changed, or the sentence it translates, or it is gone. Correct them, then `scrumia spec reread {id}`", w.area),
                ));
            }
            for l in s.lines.iter().filter(|l| is_old(p, b, lang, l)) {
                let gone: Vec<_> = l.facts.iter().map(String::as_str).filter(|f| b.fact(f).is_none()).collect();
                let why = if !gone.is_empty() {
                    format!("{id} has no {} any more", ticks(&gone))
                } else if l.read.is_none() {
                    "it was never compared with its rules".into()
                } else if followed(p, id, lang).is_some() {
                    "its rules, or the sentence it translates, changed since".into()
                } else {
                    "its rules changed since".into()
                };
                out.push((
                    false,
                    id.clone(),
                    format!(
                        "the {lang} summary of {id} on `{}` has to be read again: {why}. Correct it, then `scrumia spec reread {id}`",
                        l.facts.join(", ")
                    ),
                ));
            }
        }
    }
    for (lang, words) in &p.area_words {
        for w in words {
            let why = match p.areas.iter().find(|a| a.name == w.area) {
                None => "no area has this name any more",
                Some(a) if w.read != Some(area_mark(a)) => "the area changed since, or they were never compared",
                Some(_) => continue,
            };
            out.push((
                false,
                crate::area::PATH.into(),
                format!(
                    "the {lang} words of the area `{}` have to be read again: {why}. Correct them, then `scrumia spec reread {AREAS}`",
                    w.area
                ),
            ));
        }
    }
    let known = phrases(p);
    for (lang, words) in &p.phrases {
        let file = format!("{FOLDER}{lang}/{NAVIGATION}.md");
        for w in words.iter().filter(|w| !known.iter().any(|(at, _)| *at == w.at)) {
            out.push((true, file.clone(), format!("{file} translates `{}`, which no journey and no screen says any more", w.at)));
        }
        let (missing, old) = navigation_late(p, lang);
        for at in &old {
            out.push((false, file.clone(), format!("the {lang} words of `{at}` have to be read again: the sentence changed since, or they were never compared. Correct them, then `scrumia spec reread {NAVIGATION}`")));
        }
        if !missing.is_empty() {
            out.push((
                false,
                file.clone(),
                format!("{file} says nothing of {}", ticks(&missing.iter().map(String::as_str).collect::<Vec<_>>())),
            ));
        }
    }
    // One line per language: a language just added lacks everything, and that is one thing to do.
    for s in states(p) {
        let absent: Vec<&str> = s
            .missing
            .iter()
            .map(String::as_str)
            .filter(|id| {
                p.bricks
                    .get(*id)
                    .is_none_or(|b| p.summaries.get(*id).and_then(|x| x.get(&s.language.code)).is_none_or(|x| silent(b, x).is_empty()))
            })
            // One that is there and lacks a sentence is already named above.
            .filter(|id| *id != NAVIGATION || !p.phrases.contains_key(&s.language.code))
            .collect();
        if !absent.is_empty() {
            let more = absent.len().saturating_sub(5);
            let rest = if more > 0 { format!(" and {more} more, which `scrumia spec languages` lists") } else { String::new() };
            out.push((
                false,
                language::PATH.into(),
                format!("{} is not whole: its words are missing for {}{rest}", s.language.name, ticks(&absent[..absent.len().min(5)])),
            ));
        }
    }
    out
}

/// The summaries of a brick, in every language or in one, marked as saying what its rules say today.
pub fn reread(p: &Project, id: &str, only: Option<&str>) -> Result<Edits, String> {
    if let Some(l) =
        only.filter(|l| !p.summaries.values().any(|x| x.contains_key(*l)) && !p.area_words.contains_key(*l) && !p.phrases.contains_key(*l))
    {
        return Err(format!("nothing is written in `{l}`"));
    }
    let wanted = |lang: &str| only.is_none_or(|l| l == lang);
    let mut out = vec![];
    let sound = |file: &str| match p.unreadable.iter().find(|(f, _)| f == file) {
        Some((_, problem)) => Err(format!("{file} has to be repaired first: {problem}")),
        None => Ok(()),
    };
    if id == AREAS {
        for (lang, words) in p.area_words.iter().filter(|(l, _)| wanted(l)) {
            let file = format!("{FOLDER}{lang}/{AREAS}.md");
            sound(&file)?;
            let line = |w: &AreaWords| {
                p.areas
                    .iter()
                    .find(|a| a.name == w.area)
                    .map(|a| format!("- `{}` [{}]: {}: {}\n", w.area, area_mark(a), w.name, w.text))
                    .ok_or_else(|| format!("{file}: no area is called `{}`", w.area))
            };
            out.push((file.clone(), words.iter().map(line).collect::<Result<String, _>>()?));
        }
    } else if id == NAVIGATION {
        let known = phrases(p);
        for (lang, words) in p.phrases.iter().filter(|(l, _)| wanted(l)) {
            let file = format!("{FOLDER}{lang}/{NAVIGATION}.md");
            sound(&file)?;
            let line = |w: &Phrase| {
                known
                    .iter()
                    .find(|(at, _)| *at == w.at)
                    .map(|(at, source)| format!("- `{at}` [{}]: {}\n", fingerprint(source), w.text))
                    .ok_or_else(|| format!("{file}: nothing is written at `{}`", w.at))
            };
            out.push((file.clone(), words.iter().map(line).collect::<Result<String, _>>()?));
        }
    } else {
        let (b, languages) = p
            .bricks
            .get(id)
            .zip(p.summaries.get(id))
            .ok_or_else(|| format!("{id} has no summary: write {FOLDER}<language>/{id}.md first"))?;
        if let Some((module, _)) = crate::module::split(id) {
            return Err(format!("{id} comes with the module {module}: its summary is changed there."));
        }
        for (lang, s) in languages.iter().filter(|(l, _)| wanted(l)) {
            let file = format!("{FOLDER}{lang}/{id}.md");
            sound(&file)?;
            let read = |l: &Line| {
                wording(b, l, followed(p, id, lang))
                    .map(|w| Line { read: Some(w), ..l.clone() })
                    .ok_or_else(|| format!("{file}: `{}` names a rule {id} does not have", l.facts.join(", ")))
            };
            let title = s.title.as_ref().map(|(_, t)| (Some(fingerprint(&b.title)), t.clone()));
            let group = |w: &AreaWords| {
                group_mark(b, &w.area, followed(p, id, lang))
                    .map(|m| AreaWords { read: Some(m), ..w.clone() })
                    .ok_or_else(|| format!("{file}: `{}` names a group {id} does not have", w.area))
            };
            let groups = s.groups.iter().map(group).collect::<Result<_, _>>()?;
            out.push((file.clone(), render(&Summary { title, groups, lines: s.lines.iter().map(read).collect::<Result<_, _>>()? })));
        }
    }
    Ok(Edits { written: out, removed: vec![] })
}
