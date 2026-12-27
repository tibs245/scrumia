//! What a person writes by hand in the bricks. They say what a brick is to read from now on;
//! what follows from it elsewhere (a summary, a drawing, a citation) is worked out here, and
//! nothing is written when the specs would come out of it broken.

use crate::area::{self, Area};
use crate::brick::{self, Brick, Effect, Fact, Group, Move, Overwrite, Use, View};
use crate::edit::Edits;
use crate::project::{Files, Project};
use crate::proposal::as_seen;
use crate::summary::{self, AreaWords, Line, Summary};
use crate::{check, module, shape};
use serde::Deserialize;
use std::collections::{BTreeMap, BTreeSet};

/// A brick as it is to be, whole. What a person does not write by hand stays as it was.
#[derive(Clone, Debug, Default, Deserialize)]
#[serde(default, deny_unknown_fields)]
pub struct Draft {
    pub id: String,
    /// The text it was written over; none for a brick that is not there yet.
    pub mark: Option<String>,
    pub title: String,
    pub icon: Option<String>,
    pub area: Option<String>,
    pub parts: Vec<String>,
    pub groups: Vec<Group>,
    pub uses: Vec<Use>,
    pub overwrites: Vec<Overwrite>,
    pub leads: Vec<Move>,
    pub reached: Option<String>,
    pub shape: Option<String>,
    pub effect: Option<Effect>,
    pub provided: Vec<String>,
    pub called: Vec<String>,
    pub generic: Option<String>,
    pub implemented: Vec<String>,
    pub draft: Option<String>,
    pub obsolete: Option<String>,
    pub debts: Vec<String>,
    pub facts: Vec<Sentence>,
    /// The short reading, in the language of whoever writes.
    pub told: Option<Told>,
}

#[derive(Clone, Debug, Default, Deserialize)]
#[serde(default, deny_unknown_fields)]
pub struct Sentence {
    pub name: String,
    pub view: View,
    pub case: Option<String>,
    /// For a criterion, the rules it proves.
    pub proves: Vec<String>,
    pub group: Option<String>,
    pub text: String,
    /// The rule it was, `kind/name.rule`, when it changed name or comes from another brick.
    pub from: Option<String>,
}

#[derive(Clone, Debug, Default, Deserialize)]
#[serde(default, deny_unknown_fields)]
pub struct Told {
    pub language: String,
    pub title: Option<String>,
    pub groups: Vec<GroupTold>,
    pub lines: Vec<Short>,
}

#[derive(Clone, Debug, Default, Deserialize)]
#[serde(default, deny_unknown_fields)]
pub struct GroupTold {
    pub name: String,
    pub title: String,
    pub text: String,
}

#[derive(Clone, Debug, Default, Deserialize)]
#[serde(default, deny_unknown_fields)]
pub struct Short {
    pub facts: Vec<String>,
    pub text: String,
    /// Someone compared it with its rules, though its words did not change.
    pub read: bool,
}

/// An area as it is to be, and its words in the language of whoever writes.
#[derive(Clone, Debug, Default, Deserialize)]
#[serde(default, deny_unknown_fields)]
pub struct AreaDraft {
    /// The name it had; none for a new one.
    pub was: Option<String>,
    pub name: String,
    pub icon: String,
    pub colour: String,
    pub text: String,
    pub told: Option<AreaTold>,
}

#[derive(Clone, Debug, Default, Deserialize)]
#[serde(default, deny_unknown_fields)]
pub struct AreaTold {
    pub language: String,
    pub name: String,
    pub text: String,
}

/// Says which text of it was read, its summaries included.
pub fn mark(p: &Project, b: &Brick) -> String {
    let told = p.summaries.get(&b.id).into_iter().flatten().map(|(l, s)| format!("{l}\n{}", summary::render(s)));
    brick::fingerprint(&std::iter::once(brick::render(b)).chain(told).collect::<Vec<_>>().join("\n"))
}

fn path(id: &str) -> String {
    format!("specs/bricks/{id}.md")
}

/// A sentence holds on one line in its file.
fn flat(text: &str) -> String {
    text.split_ascii_whitespace().collect::<Vec<_>>().join(" ")
}

/// The brick of the project somebody is about to rewrite.
fn own<'a>(p: &'a Project, id: &str, seen: Option<&str>) -> Result<&'a Brick, String> {
    if let Some((m, _)) = module::split(id) {
        return Err(format!("{id} comes with the module {m}, and is changed there."));
    }
    let b = p.bricks.get(id).ok_or_else(|| format!("{id} does not exist"))?;
    as_seen(seen, &mark(p, b))?;
    Ok(b)
}

fn built(p: &Project, d: &Draft) -> Result<Brick, String> {
    let former = match &d.mark {
        Some(seen) => own(p, &d.id, Some(seen))?.clone(),
        None if !brick::is_id(&d.id) => return Err(format!("`{}` is not a name: lowercase letters, digits and hyphens", d.id)),
        None if p.bricks.contains_key(&d.id) => return Err(format!("{} already exists", d.id)),
        None => Brick { id: d.id.clone(), ..Brick::default() },
    };
    let known = |s: &Sentence| s.from.as_deref().map_or_else(|| former.fact(&s.name), |at| rule(p, at));
    let was = |s: &Sentence| known(s).map(|f| f.was.clone()).unwrap_or_default();
    let written = |s: &Option<String>| s.as_deref().map(flat).filter(|s| !s.is_empty());
    let mut facts: Vec<Fact> = d
        .facts
        .iter()
        .map(|s| Fact {
            name: s.name.clone(),
            view: s.view,
            case: written(&s.case),
            was: was(s),
            proves: s.proves.clone(),
            // Not on the form: what a rule answers stays with it.
            answers: known(s).map(|f| f.answers.clone()).unwrap_or_default(),
            group: s.group.clone(),
            text: flat(&s.text),
        })
        .collect();
    let mut groups: Vec<Group> = d
        .groups
        .iter()
        .map(|g| {
            let answers = former.groups.iter().find(|x| x.name == g.name).map(|x| x.answers.clone()).unwrap_or_default();
            Group { name: g.name.clone(), title: flat(&g.title), answers }
        })
        .collect();
    groups.retain(|g| facts.iter().any(|f| f.group.as_ref() == Some(&g.name)));
    // Read back, they come in the order the file names them.
    facts.sort_by_key(|f| f.view);
    groups.sort_by_key(|g| facts.iter().position(|f| f.group.as_ref() == Some(&g.name)));
    let rank = |f: &Fact| f.group.as_ref().map(|g| groups.iter().position(|x| x.name == *g));
    if let Some(f) = facts.iter().find(|f| rank(f) == Some(None)) {
        return Err(format!("{}.{} is in a group that does not exist", d.id, f.name));
    }
    facts.sort_by_key(|f| (f.view, rank(f)));
    Ok(Brick {
        title: flat(&d.title),
        icon: d.icon.clone(),
        area: d.area.clone(),
        parts: d.parts.clone(),
        generic: d.generic.clone(),
        implemented: d.implemented.iter().map(|a| flat(a)).collect(),
        draft: written(&d.draft),
        obsolete: written(&d.obsolete),
        debts: d.debts.iter().map(|x| flat(x)).filter(|x| !x.is_empty()).collect(),
        groups,
        uses: d.uses.iter().map(|u| Use { id: u.id.clone(), args: u.args.iter().map(|(k, v)| (k.clone(), flat(v))).collect() }).collect(),
        overwrites: d.overwrites.clone(),
        leads: d.leads.iter().map(|m| Move { id: m.id.clone(), by: flat(&m.by) }).collect(),
        reached: d.reached.clone(),
        shape: written(&d.shape),
        effect: d.effect,
        provided: d.provided.clone(),
        called: d.called.clone(),
        facts,
        ..former
    })
}

fn rule<'a>(p: &'a Project, at: &str) -> Option<&'a Fact> {
    let (id, name) = at.split_once('.')?;
    p.bricks.get(id)?.fact(name)
}

/// Written then read back: what the format cannot hold would be lost, or read as something else.
fn text_of(b: &Brick) -> Result<String, String> {
    if b.title.is_empty() {
        return Err(format!("{}: no title", b.id));
    }
    let text = brick::render(b);
    let (back, problems) = brick::parse(&b.id, &text);
    match problems.first() {
        Some(problem) => Err(format!("{}: {problem}", b.id)),
        None if back != *b => Err(format!("{}: one of its lines cannot be written as it is. Look at its brackets and its quotes.", b.id)),
        None => Ok(text),
    }
}

/// Where each rule went, for those that are no longer where they were.
#[derive(Default)]
struct Gone {
    moved: BTreeMap<String, (String, String)>,
    dropped: BTreeSet<String>,
}

fn gone(p: &Project, drafts: &[Draft]) -> Result<Gone, String> {
    let mut out = Gone::default();
    let stays = |at: &str| {
        let (id, name) = at.split_once('.').unwrap_or((at, ""));
        drafts
            .iter()
            .find(|d| d.id == id)
            .is_none_or(|d| d.facts.iter().any(|s| s.name == name && s.from.as_deref().is_none_or(|f| f == at)))
    };
    for d in drafts {
        for s in &d.facts {
            let Some(from) = s.from.as_ref().filter(|f| **f != format!("{}.{}", d.id, s.name)) else { continue };
            if rule(p, from).is_none() {
                return Err(format!("{from} does not exist"));
            }
            if !stays(from) {
                out.moved.insert(from.clone(), (d.id.clone(), s.name.clone()));
            }
        }
    }
    for b in drafts.iter().filter_map(|d| p.bricks.get(&d.id)) {
        let left = b.facts.iter().map(|f| format!("{}.{}", b.id, f.name));
        out.dropped.extend(left.filter(|at| !stays(at) && !out.moved.contains_key(at)));
    }
    Ok(out)
}

/// The names a field, a value or a refusal goes by are cited in the examples beside it.
fn renamed_here(p: &Project, b: &mut Brick, gone: &Gone) -> Vec<(String, String)> {
    let named = |v: View| shape::TYPED.contains(&v) || [View::Refusals, View::Values].contains(&v);
    let mut all = vec![];
    for (from, (_, now)) in gone.moved.iter().filter(|(_, (id, _))| *id == b.id) {
        if let (Some((id, was)), Some(f)) = (from.split_once('.'), rule(p, from)) {
            if id == b.id && named(f.view) {
                all.push((format!("`{was}`"), format!("`{now}`")));
            }
        }
    }
    let names: BTreeSet<String> = b.facts.iter().map(|f| f.name.clone()).collect();
    for f in &mut b.facts {
        // A criterion follows the rules it proves, wherever they went, and lets go of those that are no more.
        f.proves = std::mem::take(&mut f.proves)
            .into_iter()
            .filter(|at| !gone.dropped.contains(&format!("{}.{at}", b.id)))
            .map(|at| match gone.moved.get(&format!("{}.{at}", b.id)) {
                Some((id, now)) if !names.contains(&at) => {
                    if *id == b.id {
                        now.clone()
                    } else {
                        format!("{id}.{now}")
                    }
                }
                _ => at,
            })
            .collect();
        f.text = all.iter().fold(std::mem::take(&mut f.text), |t, (was, now)| t.replace(was, now));
    }
    all
}

/// The files once these bricks read so, and all that spoke of them follows.
pub fn written(p: &Project, files: &Files, drafts: &[Draft]) -> Result<Edits, String> {
    let gone = gone(p, drafts)?;
    let mut next = files.clone();
    let mut summaries = p.summaries.clone();
    summaries.retain(|id, _| module::split(id).is_none());
    for (id, languages) in &mut summaries {
        for s in languages.values_mut() {
            follow(id, s, &gone);
        }
    }
    let mut to_mark = vec![];
    for d in drafts {
        let mut b = built(p, d)?;
        let here = renamed_here(p, &mut b, &gone);
        for s in summaries.entry(d.id.clone()).or_default().values_mut() {
            for l in &mut s.lines {
                l.text = here.iter().fold(std::mem::take(&mut l.text), |t, (was, now)| t.replace(was, now));
            }
        }
        for s in summaries.entry(d.id.clone()).or_default().values_mut() {
            s.groups.retain(|w| b.groups.iter().any(|g| g.name == w.area));
        }
        let text = text_of(&b)?;
        let text = files.get(&path(&d.id)).map_or_else(|| text.clone(), |was| brick::in_order(was, &text));
        next.insert(path(&d.id), text);
        if let Some(told) = &d.told {
            let s = summaries.entry(d.id.clone()).or_default().entry(told.language.clone()).or_default();
            to_mark.push((d.id.clone(), told.language.clone(), tell(s, told, &b, p.bricks.get(&d.id))));
        }
    }
    // A sentence goes with its rule to the brick that now holds it.
    for (from, (to, name)) in &gone.moved {
        let Some((id, was)) = from.split_once('.').filter(|(id, _)| id != to) else { continue };
        for (lang, s) in p.summaries.get(id).into_iter().flatten() {
            let there = summaries.entry(to.clone()).or_default().entry(lang.clone()).or_default();
            if there.lines.iter().any(|l| l.facts.contains(name)) {
                continue;
            }
            if let Some(l) = s.lines.iter().find(|l| l.facts.len() == 1 && l.facts[0] == was) {
                there.lines.push(Line { facts: vec![name.clone()], ..l.clone() });
            }
        }
    }
    // Compared with the rules as they read now: the marks wait for the project to be read again.
    let seen = Project { summaries: summaries.clone(), ..read_again(p, &next) };
    for (id, lang, lines) in to_mark {
        let Some(b) = seen.bricks.get(&id) else { continue };
        if let Some(s) = summaries.get_mut(&id).and_then(|x| x.get_mut(&lang)) {
            for (l, _) in s.lines.iter_mut().zip(&lines).filter(|(_, compared)| **compared) {
                l.read = summary::wording(b, l, summary::followed(&seen, &id, &lang));
            }
            for w in s.groups.iter_mut().filter(|w| w.read.is_none()) {
                w.read = summary::group_mark(b, &w.area, summary::followed(&seen, &id, &lang));
            }
        }
    }
    for (id, languages) in &summaries {
        for (lang, s) in languages {
            let file = format!("{}{lang}/{id}.md", summary::FOLDER);
            if p.summaries.get(id).and_then(|x| x.get(lang)) == Some(s) {
                continue;
            }
            if s.lines.is_empty() && s.title.is_none() && s.groups.is_empty() {
                next.remove(&file);
            } else {
                next.insert(file, summary::render(s));
            }
        }
    }
    draw(p, &mut next, &gone);
    for text in next.iter_mut().filter(|(f, _)| f.starts_with("specs/")).map(|(_, t)| t) {
        for (from, (id, name)) in &gone.moved {
            if let Some(now) = recited(text, from, &format!("{id}.{name}")) {
                *text = now;
            }
        }
    }
    finished(p, files, next)
}

/// The lines of a summary once some of its rules changed name, left or went away.
fn follow(id: &str, s: &mut Summary, gone: &Gone) {
    for l in &mut s.lines {
        l.facts = std::mem::take(&mut l.facts)
            .into_iter()
            .filter_map(|f| {
                let at = format!("{id}.{f}");
                match gone.moved.get(&at) {
                    Some((to, name)) => (to == id).then(|| name.clone()),
                    None => (!gone.dropped.contains(&at)).then_some(f),
                }
            })
            .collect();
    }
    s.lines.retain(|l| !l.facts.is_empty());
}

/// Puts the short reading as it was written, and says which lines somebody compared with their rules.
fn tell(s: &mut Summary, told: &Told, b: &Brick, former: Option<&Brick>) -> Vec<bool> {
    if let Some(title) = told.title.as_deref().map(flat).filter(|t| !t.is_empty()) {
        let same = s.title.as_ref().filter(|(_, t)| *t == title && former.is_some_and(|f| f.title != b.title));
        let read = same.map_or_else(|| Some(brick::fingerprint(&b.title)), |(read, _)| read.clone());
        s.title = Some((read, title));
    }
    let groups = std::mem::take(&mut s.groups);
    for g in told.groups.iter().filter(|g| b.groups.iter().any(|x| x.name == g.name)) {
        let (name, text) = (flat(&g.title).replace(": ", ", "), flat(&g.text));
        if !name.is_empty() && !text.is_empty() {
            let same = groups.iter().find(|w| w.area == g.name && w.name == name && w.text == text);
            let title = |b: &Brick| b.groups.iter().find(|x| x.name == g.name).map(|x| x.title.clone());
            let read = same.filter(|_| former.and_then(title) == title(b)).and_then(|w| w.read.clone());
            s.groups.push(AreaWords { area: g.name.clone(), read, name, text });
        }
    }
    let before = std::mem::take(&mut s.lines);
    let mut compared = vec![];
    for line in &told.lines {
        let (text, facts) = (flat(&line.text), line.facts.clone());
        if text.is_empty() || facts.is_empty() {
            continue;
        }
        let same = before.iter().find(|l| l.text == text && l.facts == facts);
        compared.push(line.read || same.is_none());
        s.lines.push(Line { facts, read: same.and_then(|l| l.read.clone()), text });
    }
    compared
}

/// A drawing keeps its marks on the rules that are still there, under the name they go by.
fn draw(p: &Project, files: &mut Files, gone: &Gone) {
    let attribute = |name: &str| format!("data-rule=\"{name}\"");
    let mut put = |at: &str, now: Option<String>| {
        let Some((id, name)) = at.split_once('.') else { return };
        let Some(sketch) = p.bricks.get(id).and_then(|b| b.sketch.as_ref()) else { return };
        if let Some(html) = files.get_mut(&format!("specs/{sketch}")) {
            *html = match now {
                Some(now) => html.replace(&attribute(name), &attribute(&now)),
                None => html.replace(&format!(" {}", attribute(name)), ""),
            };
        }
    };
    for (from, (to, name)) in &gone.moved {
        let stays = from.split_once('.').is_some_and(|(id, _)| id == to);
        put(from, Some(if stays { name.clone() } else { format!("{to}.{name}") }));
    }
    for at in &gone.dropped {
        put(at, None);
    }
}

/// The text with a rule under its new name; none when it does not speak of it.
fn recited(text: &str, from: &str, to: &str) -> Option<String> {
    let part = |c: char| c.is_ascii_alphanumeric() || c == '-';
    let (mut out, mut rest, mut found) = (String::new(), text, false);
    while let Some(at) = rest.find(from) {
        let (before, after) = (&rest[..at], &rest[at + from.len()..]);
        // `scrumia-tdd:constraint/x.rule` is the rule of a module, and `x.rule-two` another rule.
        let whole = !before.ends_with(|c: char| part(c) || c == ':' || c == '/') && !after.starts_with(part);
        out += before;
        out += if whole { to } else { from };
        found |= whole;
        rest = after;
    }
    found.then(|| out + rest)
}

/// The project once these files are in place, beside the modules it already has.
fn read_again(p: &Project, files: &Files) -> Project {
    let mut next = Project::from_files(files);
    let shipped = |id: &String| module::split(id).is_some();
    next.bricks.extend(p.bricks.iter().filter(|(id, _)| shipped(id)).map(|(id, b)| (id.clone(), b.clone())));
    next.summaries.extend(p.summaries.iter().filter(|(id, _)| shipped(id)).map(|(id, s)| (id.clone(), s.clone())));
    next.apps.clone_from(&p.apps);
    next.missing.clone_from(&p.missing);
    next
}

/// Refused when it breaks something that held. What was already wrong is nobody's fault here.
fn finished(p: &Project, files: &Files, mut next: Files) -> Result<Edits, String> {
    let known = |p: &Project| summary::phrases(p).into_iter().map(|(at, _)| at).collect::<BTreeSet<_>>();
    let mut after = read_again(p, &next);
    let (before, still) = (known(p), known(&after));
    for (lang, words) in &p.phrases {
        let lost: Vec<_> = words.iter().filter(|w| before.contains(&w.at) && !still.contains(&w.at)).collect();
        if let Some(text) = next.get_mut(&format!("{}{lang}/{}.md", summary::FOLDER, summary::NAVIGATION)).filter(|_| !lost.is_empty()) {
            let kept = |l: &&str| !lost.iter().any(|w| l.starts_with(&format!("- `{}`", w.at)));
            *text = text.lines().filter(kept).map(|l| format!("{l}\n")).collect();
            after = read_again(p, &next);
        }
    }
    let wrong = |p: &Project| check::all(p).into_iter().filter(|f| f.error).map(|f| f.message).collect::<Vec<_>>();
    let already = wrong(p);
    let broken: Vec<String> = wrong(&after).into_iter().filter(|m| !already.contains(m)).collect();
    if !broken.is_empty() {
        return Err(broken.join("\n"));
    }
    let written: Vec<_> = next.iter().filter(|(f, t)| files.get(*f) != Some(*t)).map(|(f, t)| (f.clone(), t.clone())).collect();
    let removed: Vec<_> = files.keys().filter(|f| !next.contains_key(*f)).cloned().collect();
    for file in written.iter().map(|(f, _)| f).chain(&removed) {
        if let Some((_, problem)) = p.unreadable.iter().find(|(f, _)| f == file) {
            return Err(format!("{file} has to be repaired first: {problem}"));
        }
    }
    Ok(Edits { written, removed })
}

/// The brick goes, with its summaries and the drawing only it shows. Refused while anything relies on it.
pub fn removed(p: &Project, files: &Files, id: &str, seen: Option<&str>) -> Result<Edits, String> {
    let b = own(p, id, seen)?;
    let users = p.direct_dependents(id);
    if !users.is_empty() {
        return Err(format!("{id} cannot go: {} still rely on it.", users.join(", ")));
    }
    let mut next = files.clone();
    next.remove(&path(id));
    next.retain(|f, _| summary::place(f).is_none_or(|(_, own)| own != id));
    if let Some(s) = b.sketch.as_ref().filter(|s| !p.bricks.values().any(|x| x.id != id && x.sketch.as_ref() == Some(s))) {
        next.remove(&format!("specs/{s}"));
    }
    finished(p, files, next)
}

/// An area under its new words: the features that hang from it follow.
pub fn area(p: &Project, files: &Files, d: &AreaDraft) -> Result<Edits, String> {
    let now = Area { icon: d.icon.clone(), name: flat(&d.name), colour: d.colour.clone(), text: flat(&d.text) };
    let line = area::render(&now);
    if area::parse(&line) != (vec![now.clone()], vec![]) {
        return Err("An area needs a name without brackets, an icon, a colour and what it covers.".into());
    }
    if p.areas.iter().any(|a| a.name == now.name && d.was.as_deref() != Some(&a.name)) {
        return Err(format!("There is already an area called `{}`.", now.name));
    }
    let mut next = files.clone();
    let mut areas = p.areas.clone();
    let list = next.entry(area::PATH.into()).or_insert_with(|| "# The areas of the product\n\n".into());
    if let Some(was) = &d.was {
        let at = areas.iter_mut().find(|a| a.name == *was).ok_or_else(|| format!("There is no area called `{was}`."))?;
        *list = list.replace(&area::render(at), &line);
        *at = now.clone();
        for b in p.bricks.values().filter(|b| b.area.as_ref() == Some(was)) {
            next.insert(path(&b.id), text_of(&Brick { area: Some(now.name.clone()), ..b.clone() })?);
        }
    } else {
        if !list.ends_with('\n') {
            list.push('\n');
        }
        *list += &line;
    }
    for (lang, words) in p.area_words.iter().filter(|_| d.was.is_some()) {
        let mut words = words.clone();
        words.iter_mut().filter(|w| Some(&w.area) == d.was.as_ref()).for_each(|w| w.area.clone_from(&now.name));
        next.insert(format!("{}{lang}/{}.md", summary::FOLDER, summary::AREAS), words.iter().map(summary::render_area).collect());
    }
    if let Some(told) = d.told.as_ref().filter(|t| !flat(&t.name).is_empty() && !flat(&t.text).is_empty()) {
        let file = format!("{}{}/{}.md", summary::FOLDER, told.language, summary::AREAS);
        let mut words = summary::parse_areas(next.get(&file).map_or("", String::as_str)).0;
        let said =
            AreaWords { area: now.name.clone(), read: Some(summary::area_mark(&now)), name: flat(&told.name), text: flat(&told.text) };
        match words.iter_mut().find(|w| w.area == now.name) {
            // The area changed and its words did not: they have to be read again.
            Some(w) if w.name == said.name && w.text == said.text => {}
            Some(w) => *w = said,
            None => words.push(said),
        }
        next.insert(file, words.iter().map(summary::render_area).collect());
    }
    finished(p, files, next)
}
