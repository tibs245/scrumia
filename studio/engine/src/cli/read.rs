//! What only reads the specs.

use super::{clip, get_proposal, json, one, put, say, Call, Done, A_WHILE};
use crate::brick::{self, View};
use crate::decision::State;
use crate::index::Patience;
use crate::maturity::{Level, Recent};
use crate::near::{How, Near, OTHERS, RECORDS};
use crate::project::{fill, Included};
use crate::{
    contract, decision, icon, language, maturity, module, navigation, news, person, proposal, search, standing, summary, weight, wording,
    Project,
};

pub fn find(c: &Call) -> Done {
    let project = &c.offered()?;
    let hits = search::find(project, &c.a.words[1..].join(" "), 8);
    if c.a.json {
        json(&hits)?;
    } else if hits.is_empty() {
        say!("Nothing.");
    } else {
        for h in hits {
            say!("{}\n  {}: {}\n", h.at, h.title, clip(&h.text, 60));
        }
    }
    Ok(())
}

pub fn near(c: &Call) -> Done {
    c.a.word(1, "a few words")?;
    let project = &c.offered()?;
    let mut written = c.written(project, A_WHILE);
    let near = written.search(project, &c.a.words[1..].join(" "), RECORDS, OTHERS);
    if c.a.json {
        return json(&serde_json::json!({ "near": near, "how": written.how }));
    }
    print_near(&near, &written.how);
    Ok(())
}

pub fn duplicates(c: &Call) -> Done {
    let project = &c.offered()?;
    let only = c.a.words.get(1).map(|w| one(project, w)).transpose()?;
    let written = c.written(project, A_WHILE);
    let pairs = written.duplicates(project, only.as_deref(), 20);
    if c.a.json {
        return json(&serde_json::json!({ "pairs": pairs, "how": written.how }));
    }
    if pairs.is_empty() {
        say!("Nothing seems to be said twice.");
    }
    for [a, b] in &pairs {
        say!("{} ({})\n  {}\n{} ({})\n  {}\n", a.id, a.kind, clip(&a.brief, 60), b.id, b.kind, clip(&b.brief, 60));
    }
    if !pairs.is_empty() {
        say!("Read each pair: the closest of the project are always shown, and many are two different things.");
    }
    print_how(&written.how);
    Ok(())
}

pub fn index(c: &Call) -> Done {
    let written = c.written(&c.offered()?, Patience::All);
    if written.how.by_meaning {
        say!("The model has read the {} sentences there are.", written.how.all);
    }
    print_how(&written.how);
    Ok(())
}

pub fn list(c: &Call) -> Done {
    let project = &c.offered()?;
    if c.a.json {
        let bricks =
            project.bricks.values().map(|b| serde_json::json!({"id": b.id, "title": b.title, "words": b.words(), "legacy": false}));
        let legacy = project.legacy.iter().map(|l| serde_json::json!({"id": l.id, "title": l.title, "words": l.words, "legacy": true}));
        return json(&bricks.chain(legacy).collect::<Vec<_>>());
    }
    for b in project.bricks.values() {
        say!("{:<48} {:>5} words  {}", b.id, b.words(), b.title);
    }
    for l in &project.legacy {
        say!("{:<48} {:>5} words  {} (per-feature format)", l.id, l.words, l.title);
    }
    Ok(())
}

/// What is included is listed, not poured in: a reader who knows a brick already should
/// not pay for it again.
pub fn show(c: &Call) -> Done {
    let a = &c.a;
    let project = &c.around(a.word(1, "a brick")?)?;
    let id = one(project, a.word(1, "a brick")?)?;
    let views = views(a.option("--view"))?;
    let all = project.assemble(&id);
    let with: Vec<&str> = a.option("--with").map(|w| w.split(',').map(str::trim).collect()).unwrap_or_default();
    if let Some(unknown) = with.iter().find(|w| !all.iter().any(|i| i.id == **w)) {
        return Err(format!("{id} does not include `{unknown}`"));
    }
    if a.json {
        let whole = |n: usize, i: &Included| n == 0 || a.full || with.contains(&i.id.as_str());
        let (shown, left): (Vec<_>, Vec<_>) = all.iter().enumerate().partition(|(n, i)| whole(*n, i));
        let brick = |(_, i): &(usize, &Included)| {
            let mut b = project.bricks[&i.id].clone();
            b.facts = project.in_force(&i.id, &all).into_iter().cloned().collect();
            b.assessment.clear();
            b.facts.retain(|f| views.contains(&f.view));
            b.facts.iter_mut().for_each(|f| f.text = fill(&f.text, &i.args));
            b
        };
        let named = |(_, i): &(usize, &Included)| serde_json::json!({"id": i.id, "title": project.bricks[&i.id].title, "words": project.bricks[&i.id].words()});
        let ideas: Vec<_> = proposal::guard(project, &id)
            .into_iter()
            .map(|p| serde_json::json!({"id": p.id, "title": p.title, "state": p.state, "reason": p.reason}))
            .collect();
        let parts: Vec<_> = project
            .flat(&id)
            .into_iter()
            .skip(1)
            .map(|(x, depth)| serde_json::json!({"id": x, "title": project.bricks[&x].title, "depth": depth, "whole": a.flat.then(|| &project.bricks[&x])}))
            .collect();
        return json(
            &serde_json::json!({"shown": shown.iter().map(brick).collect::<Vec<_>>(), "part_of": project.part_of(&id), "parts": parts, "also_included": left.iter().map(named).collect::<Vec<_>>(), "not_approved_do_not_build": ideas}),
        );
    }
    let mut left = vec![];
    for (n, i) in all.iter().enumerate() {
        if n == 0 || a.full || with.contains(&i.id.as_str()) {
            print_brick(project, i, &all, &views);
        } else {
            left.push(i);
        }
    }
    if !left.is_empty() {
        say!("Also included (add with --with <id,id>, or --full):");
        for i in left {
            let b = &project.bricks[&i.id];
            say!("  {:<44} {:>4} words  {}", i.id, b.words(), b.title);
        }
    }
    parts(project, &id, a.flat, &views);
    let decided = decision::of(project, &id);
    if !decided.is_empty() {
        say!("\nDecided or still open (scrumia spec decision <name>):");
        for d in decided {
            say!("  {}: {}", d.id, d.brief());
        }
    }
    let guard = proposal::guard(project, &id);
    if !guard.is_empty() {
        say!("\nNot approved, do not build:");
        for p in guard {
            say!("  [{}] {}: {}", p.state, p.title, p.reason);
        }
    }
    Ok(())
}

/// The features it is made of: named, or read one after the other when asked for flat.
fn parts(project: &Project, id: &str, flat: bool, views: &[View]) {
    if let Some(whole) = project.part_of(id) {
        say!("A part of {whole}: {}", project.bricks[whole].title);
    }
    let all: Vec<_> = project.flat(id).into_iter().skip(1).collect();
    if all.is_empty() {
        return;
    }
    if !flat {
        say!("Made of (read them all with --flat):");
    }
    for (part, depth) in &all {
        if flat {
            say!();
            let i = Included { id: part.clone(), args: Default::default() };
            print_brick(project, &i, &project.assemble(part), views);
        } else {
            let b = &project.bricks[part];
            say!("  {:<44} {:>4} words  {}", format!("{}{part}", "  ".repeat(depth - 1)), b.words(), b.title);
        }
    }
    if flat {
        let own: Vec<String> = all.iter().flat_map(|(p, _)| project.assemble(p)).map(|i| i.id).collect();
        let shared: std::collections::BTreeSet<_> = own.iter().filter(|i| !i.starts_with("feature/")).collect();
        say!("They also include: {}", shared.into_iter().map(String::as_str).collect::<Vec<_>>().join(", "));
    }
}

fn print_brick(project: &Project, i: &Included, together: &[Included], views: &[View]) {
    let b: &brick::Brick = &project.bricks[&i.id];
    let held = project.in_force(&b.id, together);
    // The rule set aside is named, never quoted: read, it would be followed.
    let instead =
        |name: &str| b.overwrites.iter().filter(|o| o.by == name).map(|o| format!(" (overwrites {})", o.target)).collect::<String>();
    say!("[{}] {}", b.id, b.title);
    for (says, what) in [
        ("Type", b.shape.clone().unwrap_or_default()),
        ("Effect", b.effect.map(|e| e.to_string()).unwrap_or_default()),
        ("Provided by", b.provided.join(", ")),
        ("Called by", b.called.join(", ")),
        ("Implemented in", b.implemented.join(", ")),
        ("Held back as a draft", b.draft.clone().unwrap_or_default()),
        ("To go, build nothing new on it", b.obsolete.clone().unwrap_or_default()),
        ("Known debt", b.debts.join(" ")),
    ] {
        if !what.is_empty() {
            say!("{says}: {what}");
        }
    }
    for v in views {
        let facts: Vec<_> = held.iter().filter(|f| f.view == *v).collect();
        let moves = if *v == View::Screen { moves(project, b) } else { vec![] };
        if !facts.is_empty() || !moves.is_empty() {
            say!("{v}");
        }
        let mut within = None;
        for f in facts {
            if f.group != within {
                within.clone_from(&f.group);
                if let Some(g) = b.groups.iter().find(|g| Some(&g.name) == within.as_ref()) {
                    say!("[{}]", g.title);
                }
            }
            let case = f.case.as_ref().map(|c| format!(" ({c})")).unwrap_or_default();
            say!("- {}{case}{}{}: {}", f.name, brick::render_proved(&f.proves).replace('`', ""), instead(&f.name), fill(&f.text, &i.args));
        }
        for m in moves {
            say!("- {m}");
        }
    }
    say!();
}

/// Where a screen leads, how it is reached, and who goes through it.
fn moves(project: &Project, b: &brick::Brick) -> Vec<String> {
    let reached =
        b.reached.iter().map(|r| if r == brick::START { "where people arrive".into() } else { "reached from every screen".into() });
    let leads = b.leads.iter().map(|m| format!("leads to {}: {}", m.id, m.by));
    let crossed = navigation::crossing(project, &b.id).map(|j| format!("on the journey {}: {}", j.id, j.title));
    reached.chain(leads).chain(crossed).collect()
}

fn views(name: Option<&str>) -> Result<Vec<View>, String> {
    Ok(match name {
        None => View::ALL.to_vec(),
        // Whoever builds is told where to stop, whatever they came to read.
        Some("product") => {
            vec![View::Why, View::Scope, View::Sends, View::Receives, View::Refusals, View::Fields, View::Values, View::Rules, View::Screen]
        }
        Some("dev") => vec![
            View::Scope,
            View::Sends,
            View::Receives,
            View::Refusals,
            View::Fields,
            View::Values,
            View::Rules,
            View::Screen,
            View::Contract,
            View::Data,
            View::Technical,
            View::Criteria,
        ],
        Some("screen") => vec![View::Scope, View::Screen, View::Rules],
        Some("test") => vec![View::Scope, View::Sends, View::Receives, View::Refusals, View::Fields, View::Values, View::Criteria],
        Some(other) => return Err(format!("unknown view `{other}`: product, dev, screen or test")),
    })
}

pub fn icons(c: &Call) -> Done {
    let project = &c.project()?;
    let free = icon::free(project, &c.a.words[1..]);
    if c.a.json {
        return json(&free);
    }
    say!("{}", free.join(" "));
    Ok(())
}

pub fn languages(c: &Call) -> Done {
    let project = &c.project()?;
    let states = summary::states(project);
    if c.a.json {
        json(&states)?;
        return Ok(());
    }
    if states.is_empty() {
        say!("No language is listed: write {}.", language::PATH);
    }
    for s in states {
        let main = if s.language.main { ", main" } else { "" };
        say!(
            "{} ({}{main}): {} up to date, {} to read again, {} missing",
            s.language.name,
            s.language.code,
            s.done,
            s.again.len(),
            s.missing.len()
        );
        for (what, ids) in [("to read again", &s.again), ("missing", &s.missing)] {
            if !ids.is_empty() {
                say!("  {what}: {}", ids.join(" "));
            }
        }
        if !s.language.main {
            let (sentences, _) = wording::late(project, &s.language.code);
            if !sentences.is_empty() {
                say!("  to translate in {}{}/{}.md:", summary::FOLDER, s.language.code, wording::NAME);
            }
            for sentence in sentences {
                say!("- {sentence}");
            }
        }
    }
    Ok(())
}

pub fn weigh(c: &Call) -> Done {
    let project = &c.project()?;
    let Some(wanted) = c.a.words.get(1) else {
        return weigh_all(project, c.a.json);
    };
    let id = one(project, wanted)?;
    let w = weight::weigh(project, &id);
    if c.a.json {
        json(&w)?;
        return Ok(());
    }
    say!("{id}: {} words, middle feature {}", w.total, weight::middle(project));
    for p in &w.parts {
        say!("  {:>5}  {:>3} %  {}", p.words, (p.words * 100 + w.total / 2) / w.total.max(1), p.id);
    }
    for c in &w.checks {
        say!("  [{}] {}{}", if c.met { "x" } else { " " }, c.what, c.of.map(|(n, all)| format!(" ({n} of {all})")).unwrap_or_default());
    }
    Ok(())
}

fn weigh_all(project: &Project, as_json: bool) -> Done {
    let mut all: Vec<_> = project.bricks.keys().filter(|i| i.starts_with("feature/")).map(|i| (weight::weigh(project, i), i)).collect();
    all.sort_by_key(|(w, _)| std::cmp::Reverse(w.total));
    if as_json {
        return json(&all.iter().map(|(w, id)| serde_json::json!({"id": id, "weight": w})).collect::<Vec<_>>());
    }
    for (w, id) in all {
        say!(
            "{:>5} words, {:>3} % its own, {} of {} criteria name a test  {id}",
            w.total,
            (w.parts[0].words * 100 + w.total / 2) / w.total.max(1),
            w.tested,
            w.criteria
        );
    }
    Ok(())
}

/// The features by state, or one of them with every point it lacks or owes.
pub fn state(c: &Call) -> Done {
    use standing::Stage;
    let project = &c.project()?;
    let all = standing::all(project, &crate::check::all(project));
    let Some(wanted) = c.a.words.get(1) else {
        if c.a.json {
            return json(&all);
        }
        for stage in Stage::ALL {
            let some: Vec<_> = all.iter().filter(|(_, s)| s.stage == *stage).collect();
            if !some.is_empty() {
                say!("{stage} ({})", some.len());
            }
            for (id, s) in some {
                let left: usize = s.lacks.iter().map(|x| x.n).sum();
                let more = match (stage, left) {
                    (Stage::Implemented, _) => format!("  in {}{}", s.apps.join(", "), owed(s.owed)),
                    (_, 0) => String::new(),
                    (_, n) => format!("  {n} still missing"),
                };
                say!("  {id}{more}");
            }
        }
        return Ok(());
    };
    let id = one(project, wanted)?;
    let s = all.get(&id).ok_or_else(|| format!("{id} is shared: it is as far as the features that use it"))?;
    if c.a.json {
        return json(s);
    }
    say!("{id}: {}{}", s.stage, owed(s.owed));
    for stage in [Stage::Complete, Stage::Ready, Stage::Implemented] {
        let asked: Vec<_> = s.checks.iter().filter(|c| c.before == stage).collect();
        if !asked.is_empty() {
            say!("  {stage}: {} of {}", asked.iter().filter(|c| c.lack.is_none()).count(), asked.len());
        }
    }
    for x in s.lacks.iter().chain(&s.debt) {
        let step = if s.stage == Stage::Implemented { "debt".into() } else { format!("before {}", x.before) };
        say!("  [{step}] {} ({}): {}", x.what, x.n, x.about.join(", "));
    }
    Ok(())
}

fn owed(n: usize) -> String {
    if n > 0 {
        format!(", debt {n}")
    } else {
        String::new()
    }
}

/// The bugs of the last days, from the file that is named.
pub fn recent(c: &Call) -> Result<Recent, String> {
    Ok(match c.a.option("--bugs") {
        None => Recent::of(vec![], Some("The tickets were not read.".into())),
        Some("-") => Recent::read(&std::io::read_to_string(std::io::stdin()).map_err(|e| e.to_string())?),
        Some(file) => Recent::read(&std::fs::read_to_string(file).map_err(|e| format!("{file}: {e}"))?),
    })
}

/// Every brick measured, the highest risk first, or one with each of its aspects.
pub fn maturity(c: &Call, recent: impl FnOnce() -> Result<Recent, String>) -> Done {
    let composition = module::compose(&c.root);
    let parts = module::parts(&c.root, &composition, &module::project_settings(&c.root, true));
    let chosen = parts.maturity.filter(|m| m.ready).ok_or(
        "The maturity of the specs is not set up here. It is optional: add the module scrumia-maturity, then say which aspects to look at.",
    )?;
    let project = &Project::open_with(&c.root, &composition)?;
    let all = maturity::measure(project, &chosen);
    let recent = recent()?;
    let Some(wanted) = c.a.words.get(1) else {
        if c.a.json {
            return json(&serde_json::json!({ "maturity": all, "recent": recent }));
        }
        for m in maturity::lost_areas(project, &chosen) {
            say!("{m}");
        }
        if let Some(why) = &recent.unread {
            say!("Stability: {why}");
        }
        let mut sorted: Vec<_> = all.bricks.iter().collect();
        sorted.sort_by_key(|(_, m)| std::cmp::Reverse(m.highest));
        for (id, m) in sorted {
            let steady = if id.starts_with("feature/") { format!(", {}", recent.level(id)) } else { String::new() };
            say!("{id:<44} {}, {} not analysed, {} accepted{steady}", risk(m.highest), m.unknown, m.accepted);
        }
        return Ok(());
    };
    let id = one(project, wanted)?;
    let m = all.bricks.get(&id).ok_or_else(|| format!("{id} is in none of the areas measured"))?;
    let steady = id.starts_with("feature/").then(|| recent.level(&id));
    if c.a.json {
        return json(&serde_json::json!({ "id": id, "maturity": m, "stability": steady, "unread": recent.unread }));
    }
    say!("{id}: {}, {} not analysed, {} accepted", risk(m.highest), m.unknown, m.accepted);
    for (x, a) in m.aspects.iter().zip(&chosen.aspects) {
        let status = x.status.map_or("nobody looked", |s| s.as_str());
        let by: Vec<_> = x.rules.iter().chain(&x.by).cloned().collect();
        let by = if by.is_empty() { String::new() } else { format!(" by {}", by.join(", ")) };
        let known = if x.risk > 0 { format!(" [{}]", risk(x.risk)) } else { String::new() };
        let said = if x.status.is_none() { &a.asks } else { &x.reason };
        say!("  {:<16} {status}{by}{known}{}{said}", x.aspect, if said.is_empty() { "" } else { ": " });
    }
    for (other, n) in &m.included {
        say!("  through {other}: {}", risk(*n));
    }
    for x in &m.incoherent {
        say!("  incoherent: {x}");
    }
    match &m.confirmed {
        None => say!("  never confirmed"),
        Some((who, day)) if m.changed.is_empty() => say!("  confirmed by {who} on {day}"),
        Some((who, day)) => say!("  to read again: confirmed by {who} on {day}, and changed since: {}", m.changed.join(", ")),
    }
    match (steady, &recent.unread) {
        (Some(Level::Unknown), Some(why)) => say!("  stability unknown: {why}"),
        (Some(level), _) => say!("  stability over {} hours: {level}", maturity::HOURS),
        _ => {}
    }
    Ok(())
}

fn risk(n: u8) -> String {
    if n > 0 {
        format!("spec risk {n} of 16")
    } else {
        "no risk known".into()
    }
}

pub fn dependents(c: &Call) -> Done {
    let project = &c.project()?;
    let id = one(project, c.a.word(1, "a brick")?)?;
    let all = project.dependents(&id);
    if c.a.json {
        return json(&all.iter().map(|(d, path)| serde_json::json!({"id": d, "through": path})).collect::<Vec<_>>());
    }
    if all.is_empty() {
        say!("Nothing relies on {id}.");
    }
    for (d, path) in all {
        say!("{d}  (through {})", path.join(" -> "));
    }
    Ok(())
}

/// What each shared brick is nearest to, from the most local to what serves everyone.
pub fn places(c: &Call) -> Done {
    let project = &c.offered()?;
    let homes = project.homes();
    let wanted = c.a.words.get(1).map(|w| one(project, w)).transpose()?;
    let kept = homes.iter().filter(|(id, _)| wanted.as_ref().is_none_or(|w| w == *id));
    if c.a.json {
        let all: std::collections::BTreeMap<_, _> = kept.collect();
        say!("{}", serde_json::to_string_pretty(&all).map_err(|e| e.to_string())?);
        return Ok(());
    }
    let mut by: std::collections::BTreeMap<(u8, String), Vec<String>> = std::collections::BTreeMap::new();
    for (id, h) in kept {
        let generic = project.bricks[*id].generic.as_deref();
        let at = match (generic, &h.at, &h.area) {
            (Some(_), ..) => (2, "For the whole product, on purpose".into()),
            (_, Some(f), _) => (0, f.clone()),
            (_, _, Some(a)) => (1, format!("Area {a}")),
            _ => (3, "Used in several areas, and nobody said it is meant to be".into()),
        };
        by.entry(at).or_default().push(match (generic, h.by.len()) {
            (Some(why), _) => format!("  {id}: {why}"),
            (None, 1) => format!("  {id}: used here only"),
            (None, n) => format!("  {id}: used by {n} features, {}", h.by.join(", ")),
        });
    }
    for ((_, at), all) in by {
        say!("{at}\n{}\n", all.join("\n"));
    }
    Ok(())
}

pub fn contracts(c: &Call) -> Done {
    let form = contract::Form::read("a form", c.a.word(1, "openapi or graphql")?)?;
    put!("{}", contract::write(&c.project()?, form)?);
    Ok(())
}

pub fn proposals(c: &Call) -> Done {
    let project = &c.project()?;
    let wanted = c.a.words.get(1).map(|w| proposal::State::read("state", w)).transpose()?;
    let list: Vec<_> = project.proposals.values().filter(|p| wanted.is_none_or(|w| p.state == w)).collect();
    if c.a.json {
        json(&list)?;
    } else {
        for state in proposal::State::ALL {
            for p in list.iter().filter(|p| p.state == *state) {
                say!("[{state}] {}: {}\n  {}", p.id, p.title, p.reason);
            }
        }
    }
    Ok(())
}

pub fn one_proposal(c: &Call) -> Done {
    let project = &c.project()?;
    let p = get_proposal(project, &c.a)?;
    let blockers = proposal::blockers(project, p);
    if c.a.json {
        return json(&serde_json::json!({"proposal": p, "blockers": blockers}));
    }
    put!("{}", proposal::render(p));
    say!(
        "\n{}",
        if blockers.is_empty() { "Can be approved.".into() } else { format!("Cannot be approved yet:\n- {}", blockers.join("\n- ")) }
    );
    Ok(())
}

pub fn decisions(c: &Call) -> Done {
    let project = &c.project()?;
    if c.a.words.len() > 1 {
        let mut written = c.written(project, A_WHILE);
        let near = written.search(project, &c.a.words[1..].join(" "), 5, 0);
        if c.a.json {
            return json(&near);
        }
        print_near(&near, &written.how);
        return Ok(());
    }
    let all = decision::by_priority(project);
    if c.a.json {
        json(&all)?;
    } else {
        for d in all {
            let asked = person::asked(&project.deciders, d);
            let whom = if d.state == State::Open && !asked.is_empty() { format!(" For {}.", asked.join(", ")) } else { String::new() };
            say!("{}\n  {}{}{whom}", d.id, if d.blocks { "BLOCKS. " } else { "" }, d.brief());
        }
    }
    Ok(())
}

pub fn deciders(c: &Call) -> Done {
    let project = &c.project()?;
    if c.a.json {
        return json(&project.deciders);
    }
    if project.deciders.is_empty() {
        say!("Nobody is named in {}: any person of the project may decide.", person::PATH);
    }
    for p in &project.deciders {
        let domains = p.domains.iter().map(ToString::to_string).collect::<Vec<_>>().join(", ");
        say!("{}: {}, from {} impact", p.login, if domains.is_empty() { "every domain" } else { &domains }, p.from);
    }
    Ok(())
}

pub fn one_decision(c: &Call) -> Done {
    let project = &c.project()?;
    let id = c.a.word(1, "a decision")?;
    let d = project.decisions.get(id).ok_or(format!("no decision `{id}`"))?;
    if c.a.json {
        json(d)?
    } else {
        put!("{}", decision::render(d))
    }
    Ok(())
}

pub fn print_near(near: &[Near], how: &How) {
    if near.is_empty() {
        say!("Nothing resembles it.");
    }
    for n in near {
        say!("{} ({})\n  {}", n.id, n.kind, clip(&n.brief, 80));
    }
    print_how(how);
}
fn print_how(how: &How) {
    if let Some(said) = how.says() {
        say!("\n{said}");
    }
}

pub fn journeys(c: &Call) -> Done {
    let (project, a) = (&c.project()?, &c.a);
    let Some(id) = a.words.get(1) else {
        let all = navigation::journeys(project);
        if a.json {
            return json(&all);
        }
        if all.is_empty() {
            say!("No journey is written: one file each in specs/journeys/.");
        }
        for j in all {
            say!("{}: {} ({} steps)\n  {}: {}", j.id, j.title, j.steps.len(), j.who, j.goal);
        }
        return Ok(());
    };
    let j = navigation::walk(project, project.journeys.get(id).ok_or(format!("no journey `{id}`"))?);
    if a.json {
        return json(&j);
    }
    say!("{}\n  who: {}\n  goal: {}\n", j.title, j.who, j.goal);
    walked(&j.steps);
    for d in &j.detours {
        say!("\n{} `{}`, after step {}: {}", d.way, d.name, d.after + 1, d.when);
        walked(&d.steps);
        match &d.back {
            Some(b) => {
                passage(b.offered, b.by.as_deref());
                say!("   back to step {}", b.to + 1)
            }
            None => say!("   it ends there"),
        }
    }
    Ok(())
}

fn walked(steps: &[navigation::StepView]) {
    for (n, s) in steps.iter().enumerate() {
        passage(s.offered, s.by.as_deref());
        say!("{}. {}: {}", n + 1, s.step.name(), s.step.text);
    }
}

fn passage(offered: bool, by: Option<&str>) {
    match by {
        Some(by) => say!("   ({by})"),
        None if !offered => say!("   (nothing says how one goes there)"),
        None => {}
    }
}

pub fn sitemap(c: &Call) -> Done {
    let project = &c.project()?;
    if c.a.json {
        return json(&navigation::screens(project));
    }
    let map = navigation::sitemap(project);
    put!("{}", if map.is_empty() { "No feature has a screen.\n" } else { &map });
    Ok(())
}

pub fn changes(c: &Call) -> Done {
    let project = &c.project()?;
    let since = c.a.option("--since").unwrap_or("HEAD");
    let only = c.a.option("--for").map(|b| one(project, b)).transpose()?;
    let n = news::between(&Project::at_revision(&c.root, since)?, project, only.as_deref());
    if c.a.json {
        json(&n)?
    } else {
        put!("{}", news::brief(&n, if since == "HEAD" { "the last commit" } else { since }))
    }
    Ok(())
}
