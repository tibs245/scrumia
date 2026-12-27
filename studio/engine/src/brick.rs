//! One brick, one file. The path gives the id, so two branches creating the same brick
//! collide in git instead of silently sharing a name.

use crate::assessment::{self, Assessed, Confirmed};
use crate::word::words;
use serde::{Deserialize, Serialize};
use std::collections::BTreeMap;

pub const KINDS: [&str; 5] = ["constraint", "contract", "data", "mechanism", "feature"];
words!(
    /// The section a fact is written in.
    View {
        Why = "Why", Scope = "Scope", Sends = "Sends", Receives = "Receives", Refusals = "Refusals", Fields = "Fields", Values = "Values", Rules = "Rules", Screen = "Screen", Contract = "Contract", Data = "Data", Technical = "Technical", Criteria = "Criteria"
    }
);

impl View {
    pub fn section(name: &str) -> Result<Self, String> {
        Self::from_word(name).ok_or_else(|| format!("unknown section `{name}`, expected one of {}", Self::list()))
    }
}

words!(
    /// A width a screen is made for, in the order of their room.
    Size { Phone = "phone", Half = "half", Computer = "computer" }
);

words!(
    /// Whether asking twice is the same as asking once: a contract that only reads changes nothing.
    Effect { Reads = "reads", Changes = "changes" }
);

/// How a screen is reached without another one leading to it: where people arrive, or from
/// everywhere, as with a menu.
pub const START: &str = "start";
pub const ANYWHERE: &str = "anywhere";

pub type Args = BTreeMap<String, String>;

#[derive(Clone, Debug, PartialEq, Serialize, Deserialize)]
pub struct Use {
    pub id: String,
    #[serde(default)]
    pub args: Args,
}

/// One of its rules takes the place of a rule it includes, for this brick and all that
/// include it. The rule replaced holds everywhere else.
#[derive(Clone, Debug, PartialEq, Serialize, Deserialize)]
pub struct Overwrite {
    /// `kind/name.fact`, the rule set aside.
    pub target: String,
    pub by: String,
}

/// From this screen one can go to that one, by doing this. It includes nothing.
#[derive(Clone, Debug, PartialEq, Serialize, Deserialize)]
pub struct Move {
    pub id: String,
    pub by: String,
}

/// Rules of one brick read together, under one name.
#[derive(Clone, Debug, Default, PartialEq, Serialize, Deserialize)]
pub struct Group {
    pub name: String,
    pub title: String,
    /// The aspects of maturity that each of its rules answers.
    #[serde(default)]
    pub answers: Vec<String>,
}

#[derive(Clone, Debug, PartialEq, Serialize)]
pub struct Fact {
    pub name: String,
    pub view: View,
    pub case: Option<String>,
    /// Identifiers this fact had in the per-feature format.
    pub was: Vec<String>,
    /// For a criterion, the rules it proves: a name of this brick, or `kind/name.rule` for one it includes.
    pub proves: Vec<String>,
    /// For a rule, the aspects of maturity it answers.
    pub answers: Vec<String>,
    /// The group of its brick it is read in.
    pub group: Option<String>,
    pub text: String,
}

#[derive(Clone, Debug, Default, PartialEq, Serialize)]
pub struct Brick {
    pub id: String,
    pub title: String,
    /// What it is about, as one picture of the studio's family.
    pub icon: Option<String>,
    /// The branch of the tree a feature hangs from.
    pub area: Option<String>,
    /// The features this one is made of, in the order they are read. It gathers them and includes none.
    pub parts: Vec<String>,
    pub params: Vec<String>,
    pub uses: Vec<Use>,
    pub overwrites: Vec<Overwrite>,
    pub leads: Vec<Move>,
    pub reached: Option<String>,
    pub sketch: Option<String>,
    /// The widths its screen is made for; empty when it does not say, which is every one.
    pub sizes: Vec<Size>,
    /// Why it is meant for the whole product, whoever uses it today.
    pub generic: Option<String>,
    /// For a kind of data that is one value: its type.
    pub shape: Option<String>,
    /// For a contract, whether it only reads.
    pub effect: Option<Effect>,
    /// For a contract, the apps that answer it and those that ask it.
    pub provided: Vec<String>,
    pub called: Vec<String>,
    /// For a feature, the apps or the folders where it is built.
    pub implemented: Vec<String>,
    /// Why somebody holds it back as a draft, though nothing is missing.
    pub draft: Option<String>,
    /// Why it is to go, and what takes its place: it is there, and nothing new relies on it.
    pub obsolete: Option<String>,
    /// What is known not to hold in what is built, one sentence each.
    pub debts: Vec<String>,
    /// How bad it is when it fails, and how much it is used, from 1 to 4, when somebody said it.
    pub impact: Option<u8>,
    pub usage: Option<u8>,
    /// In the order they are read. The same one may hold rules of several sections.
    pub groups: Vec<Group>,
    pub facts: Vec<Fact>,
    /// What somebody looked at or set aside. None of it is ever asked for.
    pub assessment: Vec<Assessed>,
    pub confirmed: Option<Confirmed>,
}

impl Brick {
    pub fn kind(&self) -> &str {
        self.id.split('/').next().map_or("", |k| k.rsplit(':').next().unwrap_or(k))
    }
    /// The module that ships it; none for the project's own.
    pub fn module(&self) -> Option<&str> {
        crate::module::split(&self.id).map(|(m, _)| m)
    }
    pub fn fact(&self, name: &str) -> Option<&Fact> {
        self.facts.iter().find(|f| f.name == name)
    }
    /// What a criterion of this brick proves, each rule by its whole name.
    pub fn proved_by<'a>(&'a self, f: &'a Fact) -> impl Iterator<Item = String> + 'a {
        f.proves.iter().map(|p| if p.contains('.') { p.clone() } else { format!("{}.{p}", self.id) })
    }
    pub fn words(&self) -> usize {
        self.facts.iter().map(|f| f.text.split_whitespace().count()).sum()
    }
}

pub fn is_name(s: &str) -> bool {
    !s.is_empty() && !s.starts_with('-') && !s.ends_with('-') && s.chars().all(|c| c.is_ascii_lowercase() || c.is_ascii_digit() || c == '-')
}

/// `kind/name`, both well formed.
pub fn is_id(s: &str) -> bool {
    s.split_once('/').is_some_and(|(k, n)| KINDS.contains(&k) && is_name(n))
}

/// A feature of the project, or of a module when prefixed by its name.
pub fn is_feature(s: &str) -> bool {
    let own = crate::module::split(s).map_or(s, |(_, own)| own);
    is_id(own) && own.starts_with("feature/")
}

/// Short fingerprint of a text, so a proposal knows which wording it was written against.
pub fn fingerprint(text: &str) -> String {
    let hash = text.bytes().fold(0x811c_9dc5u32, |h, b| (h ^ u32::from(b)).wrapping_mul(0x0100_0193));
    format!("{hash:08x}")
}

/// Reads `` `name` `` at the start, returns the name and what follows it.
pub(crate) fn backticked(s: &str) -> Option<(&str, &str)> {
    let (name, rest) = s.strip_prefix('`')?.split_once('`')?;
    Some((name, rest.trim_start()))
}

/// Reads an optional `(…)` then the rest.
pub(crate) fn parenthesised(s: &str) -> (Option<&str>, &str) {
    match s.strip_prefix('(').and_then(|r| r.split_once(')')) {
        Some((inside, rest)) => (Some(inside.trim()), rest.trim_start()),
        None => (None, s),
    }
}

/// Reads an optional `` <word> `one`, `other` `` then the rest.
pub(crate) fn listed<'a>(s: &'a str, word: &str, twice: &str) -> Result<(Vec<String>, &'a str), String> {
    let Some(mut rest) = s.trim_start().strip_prefix(word) else { return Ok((vec![], s)) };
    let mut all: Vec<String> = vec![];
    loop {
        let (at, after) =
            backticked(rest.trim_start()).ok_or_else(|| format!("`{}` names them between backticks, separated by commas", word.trim()))?;
        if all.iter().any(|x| x == at) {
            return Err(format!("`{at}` is {twice}"));
        }
        all.push(at.into());
        match after.strip_prefix(',') {
            Some(next) => rest = next,
            None => return Ok((all, after)),
        }
    }
}
/// Reads an optional `` proves `rule`, `kind/name.rule` `` then the rest.
pub(crate) fn proved(s: &str) -> Result<(Vec<String>, &str), String> {
    listed(s, "proves ", "proved twice by the same criterion")
}

pub(crate) fn render_listed(word: &str, all: &[String]) -> String {
    let all: Vec<_> = all.iter().map(|p| format!("`{p}`")).collect();
    if all.is_empty() {
        String::new()
    } else {
        format!(" {word} {}", all.join(", "))
    }
}
pub fn render_proved(proves: &[String]) -> String {
    render_listed("proves", proves)
}

/// `kind/name (param = "value", other = "value")`. Values may hold parentheses and commas.
pub(crate) fn parse_use(s: &str) -> Result<Use, String> {
    let s = s.trim();
    let (id, mut rest) = match s.split_once(' ') {
        Some((id, rest)) => (id, rest.trim()),
        None => (s, ""),
    };
    let mut args = Args::new();
    if !rest.is_empty() {
        rest = rest.strip_prefix('(').and_then(|r| r.strip_suffix(')')).ok_or_else(|| format!("unreadable parameters: {s}"))?;
        while !rest.trim().is_empty() {
            let (key, after) = rest.split_once('=').ok_or_else(|| format!("unreadable parameters: {s}"))?;
            let after = after.trim_start().strip_prefix('"').ok_or_else(|| format!("a value needs quotes: {s}"))?;
            let (value, after) = after.split_once('"').ok_or_else(|| format!("a value needs quotes: {s}"))?;
            if args.insert(key.trim().to_string(), value.to_string()).is_some() {
                return Err(format!("parameter given twice: {}", key.trim()));
            }
            let after = after.trim_start();
            rest = match after.strip_prefix(',') {
                Some(next) => next,
                None if after.is_empty() => "",
                None => return Err(format!("unreadable parameters: {s}")),
            };
        }
    }
    Ok(Use { id: id.to_string(), args })
}

pub(crate) fn render_use(u: &Use) -> String {
    if u.args.is_empty() {
        return u.id.clone();
    }
    let args: Vec<_> = u.args.iter().map(|(k, v)| format!("{k} = \"{v}\"")).collect();
    format!("{} ({})", u.id, args.join(", "))
}

/// `feature/name (what one does to go there)`.
fn parse_move(s: &str) -> Result<Move, String> {
    let (id, rest) = s.trim().split_once(' ').unwrap_or((s.trim(), ""));
    if !is_feature(id) {
        return Err(format!("`{id}` is not a feature: a screen leads to feature/<name>"));
    }
    let by = rest.trim().strip_prefix('(').and_then(|r| r.strip_suffix(')')).map(str::trim).filter(|b| !b.is_empty());
    let by = by.ok_or_else(|| format!("say between parentheses what one does to go there: `- leads: {id} (…)`"))?;
    Ok(Move { id: id.into(), by: by.into() })
}

/// `kind/name.fact (own-fact)`.
fn parse_overwrite(s: &str) -> Result<Overwrite, String> {
    let (target, rest) = s.trim().split_once(' ').unwrap_or((s.trim(), ""));
    let whole =
        target.split_once('.').is_some_and(|(id, fact)| is_id(crate::module::split(id).map_or(id, |(_, own)| own)) && is_name(fact));
    if !whole {
        return Err(format!("`{target}` is not a rule: overwrite names one as kind/name.rule"));
    }
    let by = rest.trim().strip_prefix('(').and_then(|r| r.strip_suffix(')')).map(|b| b.trim().trim_matches('`')).filter(|b| is_name(b));
    let by = by.ok_or_else(|| format!("say between parentheses which rule of this brick takes its place: `- overwrite: {target} (…)`"))?;
    Ok(Overwrite { target: target.into(), by: by.into() })
}

/// Nothing outside the format is accepted: a sentence the tool cannot place would be a
/// sentence nobody is served, and it would be lost when an approval rewrites the file.
pub fn parse(id: &str, source: &str) -> (Brick, Vec<String>) {
    let mut brick = Brick { id: id.to_string(), ..Brick::default() };
    let mut problems = vec![];
    // None before the first section; then what it is, or nothing when no section is called so.
    let mut view: Option<Option<View>> = None;
    let mut within: Option<String> = None;
    let mut assessing = false;
    for (n, line) in source.lines().enumerate().map(|(n, l)| (n + 1, l.trim_end())) {
        if line.is_empty() {
            continue;
        }
        if let Some(title) = line.strip_prefix("# ") {
            if brick.title.is_empty() {
                brick.title = title.trim().to_string();
            } else {
                problems.push(format!("line {n}: a second title"));
            }
        } else if let Some(name) = line.strip_prefix("## ") {
            within = None;
            assessing = name.trim() == "Assessment";
            if assessing {
                view = Some(None);
                continue;
            }
            let read = View::section(name.trim());
            view = Some(read.as_ref().ok().copied());
            problems.extend(read.err().map(|e| format!("line {n}: {e}")));
        } else if let Some(item) = line.strip_prefix("### ") {
            match group(&mut brick, view.flatten(), item) {
                Ok(name) => within = Some(name),
                Err(e) => problems.push(format!("line {n}: {e}")),
            }
        } else if let Some(item) = line.strip_prefix("- ").filter(|_| assessing) {
            if let Err(e) = assessment::read(item, &mut brick.assessment, &mut brick.confirmed) {
                problems.push(format!("line {n}: {e}"));
            }
        } else if let Some(item) = line.strip_prefix("- ") {
            match view {
                None => {
                    if let Err(e) = header(&mut brick, item) {
                        problems.push(format!("line {n}: {e}"));
                    }
                }
                Some(None) => {}
                Some(Some(v)) => match fact(v, item) {
                    Ok(f) if brick.fact(&f.name).is_some() => {
                        problems.push(format!("line {n}: `{}` is written twice", f.name));
                    }
                    Ok(f) => brick.facts.push(Fact { group: within.clone(), ..f }),
                    Err(e) => problems.push(format!("line {n}: {e}")),
                },
            }
        } else {
            problems.push(format!("line {n}: outside the format: {line}"));
        }
    }
    if brick.title.is_empty() {
        problems.push("no title".into());
    }
    (brick, problems)
}

/// `name: What it is called`, or its name alone once it is known.
fn group(brick: &mut Brick, view: Option<View>, item: &str) -> Result<String, String> {
    let (head, title) = item.split_once(':').map_or((item.trim(), ""), |(n, t)| (n.trim(), t.trim()));
    let (name, rest) = head.split_once(' ').unwrap_or((head, ""));
    let (answers, rest) = assessment::answered(rest)?;
    if !rest.trim().is_empty() || !is_name(name) {
        return Err(format!("a group is `### <name>: <what it is called>`, not `### {item}`"));
    }
    match view {
        Some(View::Why | View::Criteria) | None => {
            return Err(format!("`{name}` gathers nothing here: a criterion is read with what it proves, a reason with its brick"))
        }
        Some(_) => {}
    }
    match brick.groups.iter().find(|g| g.name == name) {
        Some(g) if !answers.is_empty() && g.answers != answers => {
            return Err(format!("the group `{name}` says in two ways what it answers"))
        }
        Some(g) if title.is_empty() || g.title == title => {}
        Some(g) => return Err(format!("the group `{name}` is already called \"{}\"", g.title)),
        None if title.is_empty() => return Err(format!("say what the group is called: `### {name}: …`")),
        None => brick.groups.push(Group { name: name.into(), title: title.into(), answers }),
    }
    Ok(name.into())
}

fn header(brick: &mut Brick, item: &str) -> Result<(), String> {
    let (key, value) = item.split_once(':').ok_or_else(|| format!("unreadable: {item}"))?;
    let twice = match key.trim() {
        "icon" => brick.icon.is_some(),
        "area" => brick.area.is_some(),
        "params" => !brick.params.is_empty(),
        "reached" => brick.reached.is_some(),
        "sketch" => brick.sketch.is_some(),
        "sizes" => !brick.sizes.is_empty(),
        "generic" => brick.generic.is_some(),
        "type" => brick.shape.is_some(),
        "effect" => brick.effect.is_some(),
        "provided" => !brick.provided.is_empty(),
        "called" => !brick.called.is_empty(),
        "implemented" => !brick.implemented.is_empty(),
        "draft" => brick.draft.is_some(),
        "obsolete" => brick.obsolete.is_some(),
        "impact" => brick.impact.is_some(),
        "usage" => brick.usage.is_some(),
        _ => false,
    };
    if twice {
        return Err(format!("`{}` is written twice", key.trim()));
    }
    match key.trim() {
        "icon" if value.trim().is_empty() => return Err("`icon` names nothing".into()),
        "icon" => brick.icon = Some(value.trim().to_string()),
        "area" if value.trim().is_empty() => return Err("`area` names nothing".into()),
        "area" => brick.area = Some(value.trim().to_string()),
        "part" => {
            let id = value.trim();
            if !is_feature(id) || id.contains(':') {
                return Err(format!("`{id}` is not a feature of this project: a part is feature/<name>"));
            }
            if brick.parts.iter().any(|p| p == id) {
                return Err(format!("the part {id} is written twice"));
            }
            brick.parts.push(id.into());
        }
        "params" => brick.params = value.split(',').map(|p| p.trim().to_string()).collect(),
        "uses" => brick.uses.push(parse_use(value)?),
        "overwrite" => {
            let o = parse_overwrite(value)?;
            if brick.overwrites.iter().any(|x| x.target == o.target) {
                return Err(format!("{} is overwritten twice", o.target));
            }
            brick.overwrites.push(o);
        }
        "leads" => {
            let to = parse_move(value)?;
            if brick.leads.contains(&to) {
                return Err(format!("the same move is written twice: {} ({})", to.id, to.by));
            }
            brick.leads.push(to);
        }
        "reached" if ![START, ANYWHERE].contains(&value.trim()) => return Err(format!("`reached` is `{START}` or `{ANYWHERE}`")),
        "reached" => brick.reached = Some(value.trim().to_string()),
        "sketch" => brick.sketch = Some(value.trim().to_string()),
        "generic" => {
            let why = value.trim();
            if why.is_empty() {
                return Err("say why it is for the whole product: `- generic: …`".into());
            }
            brick.generic = Some(why.into());
        }
        "sizes" => {
            brick.sizes = value.split(',').map(|s| Size::read("a size", s.trim())).collect::<Result<_, _>>()?;
            if !brick.sizes.is_sorted_by(|a, b| a < b) {
                return Err(format!("`sizes` lists each once, in this order: {}", Size::list()));
            }
        }
        "type" => {
            crate::shape::read(value.trim())?;
            brick.shape = Some(value.trim().to_string());
        }
        "effect" => brick.effect = Some(Effect::read("an effect", value.trim())?),
        "provided" => brick.provided = apps(value)?,
        "called" => brick.called = apps(value)?,
        "implemented" => brick.implemented = apps(value)?,
        "draft" if value.trim().is_empty() => return Err("say what is still to settle: `- draft: …`".into()),
        "draft" => brick.draft = Some(value.trim().into()),
        "obsolete" if value.trim().is_empty() => return Err("say why it is to go: `- obsolete: …`".into()),
        "obsolete" => brick.obsolete = Some(value.trim().into()),
        "debt" if value.trim().is_empty() => return Err("say what does not hold: `- debt: …`".into()),
        "debt" => brick.debts.push(value.trim().into()),
        "impact" => brick.impact = Some(assessment::level(value)?),
        "usage" => brick.usage = Some(assessment::level(value)?),
        other => {
            return Err(format!(
                "unknown key `{other}`, expected icon, area, part, params, uses, overwrite, leads, reached, sketch, sizes, generic, type, effect, provided, called, implemented, draft, obsolete, debt, impact or usage"
            ))
        }
    }
    Ok(())
}

fn apps(value: &str) -> Result<Vec<String>, String> {
    let all: Vec<String> = value.split(',').map(|a| a.trim().to_string()).collect();
    match all.iter().enumerate().find(|(n, a)| a.is_empty() || all[..*n].contains(a)) {
        Some((_, a)) if a.is_empty() => Err("an app without a name".into()),
        Some((_, a)) => Err(format!("the app `{a}` is written twice")),
        None => Ok(all),
    }
}

fn fact(view: View, item: &str) -> Result<Fact, String> {
    let (name, rest) = backticked(item).ok_or("a fact starts with its name between backticks")?;
    if !is_name(name) {
        return Err(format!("`{name}` is not a name: lowercase letters, digits and hyphens"));
    }
    let (case, rest) = parenthesised(rest);
    let (was, rest) = match rest.strip_prefix('[').and_then(|r| r.split_once(']')) {
        Some((ids, rest)) => (ids.split(',').map(|i| i.trim().to_string()).collect(), rest),
        None => (vec![], rest),
    };
    let (proves, rest) = proved(rest)?;
    if !proves.is_empty() && view != View::Criteria {
        return Err(format!("`{name}` says what it proves: only a criterion does"));
    }
    let (answers, rest) = assessment::answered(rest)?;
    if !answers.is_empty() && matches!(view, View::Criteria | View::Why) {
        return Err(format!("`{name}` answers an aspect: only a rule does"));
    }
    let text = rest.trim_start().strip_prefix(':').map(str::trim).unwrap_or("");
    if text.is_empty() {
        return Err(format!("`{name}` has no text after a colon"));
    }
    Ok(Fact { name: name.into(), view, case: case.map(Into::into), was, proves, answers, group: None, text: text.into() })
}

pub(crate) fn render_fact(f: &Fact) -> String {
    let case = f.case.as_ref().map(|c| format!(" ({c})")).unwrap_or_default();
    let was = if f.was.is_empty() { String::new() } else { format!(" [{}]", f.was.join(", ")) };
    format!("- `{}`{case}{was}{}{}: {}\n", f.name, render_proved(&f.proves), assessment::render_answered(&f.answers), f.text)
}

pub fn render(brick: &Brick) -> String {
    let mut out = format!("# {}\n", brick.title);
    let line = |key: &str, value: &Option<String>| value.as_ref().map(|v| format!("- {key}: {v}\n")).unwrap_or_default();
    let mut head = line("icon", &brick.icon) + &line("area", &brick.area);
    for p in &brick.parts {
        head += &format!("- part: {p}\n");
    }
    if !brick.params.is_empty() {
        head += &format!("- params: {}\n", brick.params.join(", "));
    }
    for u in &brick.uses {
        head += &format!("- uses: {}\n", render_use(u));
    }
    for o in &brick.overwrites {
        head += &format!("- overwrite: {} ({})\n", o.target, o.by);
    }
    for m in &brick.leads {
        head += &format!("- leads: {} ({})\n", m.id, m.by);
    }
    head += &line("reached", &brick.reached);
    head += &line("sketch", &brick.sketch);
    head += &line("generic", &brick.generic);
    if !brick.sizes.is_empty() {
        head += &format!("- sizes: {}\n", brick.sizes.iter().map(|s| s.as_str()).collect::<Vec<_>>().join(", "));
    }
    head += &line("type", &brick.shape);
    head += &line("effect", &brick.effect.map(|e| e.to_string()));
    for (key, apps) in [("provided", &brick.provided), ("called", &brick.called), ("implemented", &brick.implemented)] {
        if !apps.is_empty() {
            head += &format!("- {key}: {}\n", apps.join(", "));
        }
    }
    head += &line("draft", &brick.draft);
    head += &line("obsolete", &brick.obsolete);
    for d in &brick.debts {
        head += &format!("- debt: {d}\n");
    }
    head += &line("impact", &brick.impact.map(|n| n.to_string()));
    head += &line("usage", &brick.usage.map(|n| n.to_string()));
    if !head.is_empty() {
        out += &format!("\n{head}");
    }
    let mut called: Vec<&str> = vec![];
    for view in View::ALL {
        let of = |g: Option<&str>| {
            brick.facts.iter().filter(|f| f.view == *view && f.group.as_deref() == g).map(render_fact).collect::<String>()
        };
        let loose = of(None);
        let gathered: Vec<_> = brick.groups.iter().map(|g| (g, of(Some(&g.name)))).filter(|(_, facts)| !facts.is_empty()).collect();
        if loose.is_empty() && gathered.is_empty() {
            continue;
        }
        out += &format!("\n## {view}\n");
        if !loose.is_empty() {
            out += &format!("\n{loose}");
        }
        for (g, facts) in gathered {
            let title = if called.contains(&g.name.as_str()) {
                String::new()
            } else {
                format!("{}: {}", assessment::render_answered(&g.answers), g.title)
            };
            called.push(&g.name);
            out += &format!("\n### {}{title}\n\n{facts}", g.name);
        }
    }
    out += &assessment::render(&brick.assessment, brick.confirmed.as_ref());
    out
}

/// What a line or a section is known by, and its text.
type Parts<'a> = Vec<(&'a str, &'a str)>;

/// The same brick, its parts in the order its file had them: only what changed is to move in it.
pub fn in_order(former: &str, now: &str) -> String {
    fn parts(text: &str) -> (Parts<'_>, Parts<'_>) {
        let mut head = vec![];
        let mut sections: Parts = vec![];
        let mut rest = text;
        while let Some(at) = rest.find("\n## ") {
            let (before, after) = rest.split_at(at + 1);
            match sections.last_mut() {
                Some(last) => last.1 = before,
                None => head = before.lines().collect(),
            }
            sections.push((after.lines().next().unwrap_or_default().trim_end(), after));
            rest = after;
        }
        if sections.is_empty() {
            head = rest.lines().collect();
        }
        let key = |l: &str| l.find(':').unwrap_or(l.len());
        (head.into_iter().filter(|l| l.starts_with("- ")).map(|l| (&l[..key(l)], l)).collect(), sections)
    }
    /// Those known in the order they had, each new one after the one it follows now.
    fn sorted<'a>(was: &Parts, now: Parts<'a>) -> Vec<&'a str> {
        let mut keys: Vec<&str> = vec![];
        for (k, _) in was {
            if !keys.contains(k) && now.iter().any(|(n, _)| n == k) {
                keys.push(k);
            }
        }
        let mut before = None;
        for (k, _) in &now {
            if !keys.contains(k) {
                let at = before.and_then(|b| keys.iter().position(|x| x == b)).map_or(0, |at| at + 1);
                keys.insert(at, k);
            }
            before = Some(k);
        }
        keys.iter().flat_map(|k| now.iter().filter(move |(n, _)| n == k).map(|(_, text)| *text)).collect()
    }
    let ((was_head, was_sections), (head, sections)) = (parts(former), parts(now));
    let title = now.lines().next().unwrap_or_default();
    // What a use gives is written in any order: said the same, its line stays as it was.
    let as_it_was = |l: &str| {
        let used = |l: &str| l.strip_prefix("- uses:").and_then(|u| parse_use(u.trim()).ok());
        let same = used(l).and_then(|u| was_head.iter().find(|(_, w)| used(w).as_ref() == Some(&u)));
        same.map_or(l, |(_, w)| *w).to_string()
    };
    let head: Vec<String> = sorted(&was_head, head).into_iter().map(as_it_was).collect();
    let mut blocks = vec![title.to_string()];
    if !head.is_empty() {
        blocks.push(head.join("\n"));
    }
    blocks.extend(sorted(&was_sections, sections).into_iter().map(|s| s.trim_end().to_string()));
    named_once(&(blocks.join("\n\n") + "\n"))
}

/// A group has its title where it is met first, whatever the order of the sections.
fn named_once(text: &str) -> String {
    let of = |l: &str| l.strip_prefix("### ").map(|g| g.split(':').next().unwrap_or(g).trim().to_string());
    let mut said: BTreeMap<String, &str> = BTreeMap::new();
    for l in text.lines().filter(|l| l.contains(':')) {
        if let Some(name) = of(l) {
            said.entry(name).or_insert(l);
        }
    }
    let mut out = String::new();
    for l in text.lines() {
        match of(l) {
            Some(name) => match said.remove(&name) {
                Some(full) => out.push_str(full),
                None => out.push_str(&format!("### {name}")),
            },
            None => out.push_str(l),
        }
        out.push('\n');
    }
    out
}
