//! What the modules a project runs add to its specs and to the studio. A module is read,
//! never run: `bricks/` holds bricks to include, `studio.json` names the parts of the
//! studio it wants and gives their settings.

use crate::board::{Tickets, FROM, SHOWN};
use crate::brick;
use crate::documentation::{self, Page};
use crate::maturity::Chosen;
use crate::offer::{self, Offer};
use crate::preferences::COLOURS;
use crate::project::{walk, Files, Project};
use crate::setup::{self, Folder, Marketplace};
use crate::tools::{command, command_in};
use crate::word::words;
use serde::{Deserialize, Serialize};
use serde_json::{Map, Value};
use std::collections::{BTreeMap, BTreeSet};
use std::ffi::OsString;
use std::path::{Path, PathBuf};
use std::process::Output;

pub const CONFIG: &str = ".scrumia/config.yaml";

#[derive(Clone, Debug, PartialEq)]
pub struct Module {
    pub name: String,
    pub source: String,
    /// Empty when its manifest does not say.
    pub version: String,
    pub root: PathBuf,
}

fn version(root: &Path) -> String {
    let manifest = std::fs::read_to_string(root.join(".claude-plugin/plugin.json")).unwrap_or_default();
    let manifest: Value = serde_json::from_str(&manifest).unwrap_or_default();
    manifest["version"].as_str().unwrap_or_default().into()
}

words!(
    /// Why a module is not here.
    Gone { Withdrawn = "withdrawn", Absent = "absent", Conflict = "conflict", Undeclared = "undeclared", Unread = "unread" }
);

#[derive(Clone, Debug, PartialEq)]
pub struct Missing {
    pub module: String,
    pub source: String,
    pub why: Gone,
}

impl Missing {
    /// `without` names the features that lose what it brought.
    pub fn said(&self, without: &BTreeSet<String>) -> String {
        let (m, source) = (&self.module, &self.source);
        let what = match self.why {
            Gone::Withdrawn => {
                format!("`{m}` was withdrawn: `{source}` does not publish it. Declare what replaces it, or take it out of `{CONFIG}`.")
            }
            Gone::Absent => format!("`{m}` is not installed on this machine: what it adds does not show."),
            Gone::Conflict => format!("`{m}` is installed in two versions and neither is chosen: what it adds does not show."),
            Gone::Unread => {
                format!("`{m}` comes from elsewhere, and nobody has read what it tells your agents: it does not count until you have.")
            }
            Gone::Undeclared => format!("`{m}` is not declared in `{CONFIG}`, and rules of it are used here."),
        };
        if without.is_empty() {
            return what;
        }
        format!("{what} These features lose its rules: {}.", without.iter().map(|f| format!("`{f}`")).collect::<Vec<_>>().join(", "))
    }
}

/// The modules found on this machine, and what kept others from being found.
#[derive(Clone, Debug, Default, PartialEq)]
pub struct Composition {
    pub modules: Vec<Module>,
    pub missing: Vec<Missing>,
    /// The modules by the marketplace they were fetched from, or would be.
    pub origins: BTreeMap<String, BTreeSet<String>>,
    /// What is on this machine, by module, those waiting to be read included.
    pub versions: BTreeMap<String, Version>,
    /// The day Claude Code last asked each marketplace what it publishes.
    pub looked: BTreeMap<String, String>,
    pub problems: Vec<String>,
}

#[derive(Clone, Debug, Default, PartialEq)]
pub struct Version {
    pub root: PathBuf,
    /// Empty when nothing says it.
    pub here: String,
    /// A later one its marketplace offers.
    pub next: Option<String>,
}

/// What the modules and the project ask of the studio.
#[derive(Clone, Debug, Default, PartialEq)]
pub struct Parts {
    /// The modules the project runs, by name.
    pub modules: Vec<String>,
    /// Those that wait for a person to read them, by name.
    pub unread: Vec<String>,
    pub links: Vec<Link>,
    pub tickets: Option<Tickets>,
    pub pages: Vec<Page>,
    pub looks: Vec<Look>,
    /// What can be added, and what each module here says of itself.
    pub offers: Vec<Offer>,
    pub folders: Vec<Folder>,
    pub marketplaces: Vec<Marketplace>,
    /// What may be looked at beyond what the specs ask, when a module brings it.
    pub maturity: Option<Chosen>,
    /// Asked apart: it reads two moments of the project.
    pub fresh: crate::fresh::Fresh,
    /// What could not be shown, in words for the person at the screen.
    pub problems: Vec<String>,
}

/// How a module is told apart wherever the studio names it.
#[derive(Clone, Debug, PartialEq, Serialize)]
pub struct Look {
    pub module: String,
    pub icon: String,
    pub colour: String,
}

#[derive(Clone, Debug, PartialEq, Serialize)]
pub struct Link {
    pub name: String,
    pub address: String,
    /// The module that brings it; none when the project names it itself.
    pub module: Option<String>,
}

#[derive(Deserialize)]
struct Row {
    module: String,
    #[serde(default)]
    source: String,
    state: String,
    #[serde(default)]
    unread: bool,
    /// The marketplace that was fetched, whatever the key says.
    #[serde(default)]
    from: Option<String>,
    #[serde(default)]
    version: String,
    #[serde(default)]
    available: Option<String>,
    #[serde(default)]
    looked: Option<String>,
    roots: Vec<Place>,
}
#[derive(Deserialize)]
struct Place {
    root: PathBuf,
}

/// `<module>:<kind>/<name>` names a brick a module ships.
pub fn split(id: &str) -> Option<(&str, &str)> {
    id.split_once(':')
}

/// Asks `scrumia-extends`, so the studio and the agents never disagree on what is installed.
pub fn compose(root: &Path) -> Composition {
    if !root.join(CONFIG).is_file() {
        return Composition::default();
    }
    match ask(root, &["--modules", "--json"], &[]) {
        Ok(answer) => read_rows(&answer),
        Err(e) => Composition {
            problems: vec![format!("The modules of this project could not be read, so nothing they add shows. {e}")],
            ..Composition::default()
        },
    }
}

pub fn read_rows(answer: &str) -> Composition {
    let mut out = Composition::default();
    let rows: Vec<Row> = match serde_json::from_str(answer) {
        Ok(rows) => rows,
        Err(e) => {
            out.problems.push(format!("The list of modules could not be read: {e}"));
            return out;
        }
    };
    for row in rows {
        let from = row.from.as_ref().unwrap_or(&row.source);
        if from.contains('/') {
            out.origins.entry(from.clone()).or_default().insert(row.module.clone());
            if let Some(day) = &row.looked {
                out.looked.insert(from.clone(), day.clone());
            }
        }
        if let ("resolved" | "shadow", Some(at)) = (row.state.as_str(), row.roots.first()) {
            let here = if row.version.is_empty() { version(&at.root) } else { row.version.clone() };
            out.versions.insert(row.module.clone(), Version { root: at.root.clone(), here, next: row.available.clone() });
        }
        let why = match (row.state.as_str(), row.roots.first()) {
            ("resolved" | "shadow", Some(_)) if row.unread => Gone::Unread,
            ("resolved" | "shadow", Some(at)) => {
                let found =
                    Module { version: out.versions[&row.module].here.clone(), name: row.module, source: row.source, root: at.root.clone() };
                // One module declared by two apps is one module.
                if !out.modules.iter().any(|m| m.name == found.name && m.root == found.root) {
                    out.modules.push(found);
                }
                continue;
            }
            // Whatever a newer tool says of it, it is not here.
            (state, _) => Gone::from_word(state).unwrap_or(Gone::Absent),
        };
        let missing = Missing { module: row.module, source: row.source, why };
        if !out.missing.contains(&missing) {
            out.missing.push(missing);
        }
    }
    out
}

/// What the project itself asks of the studio, under `settings.studio`. A page meant to
/// leave this machine asks without `with_local`: an address written in the machine's own
/// file must not travel.
pub fn project_settings(root: &Path, with_local: bool) -> Result<Map<String, Value>, String> {
    if !root.join(CONFIG).is_file() {
        return Ok(Map::new());
    }
    let without: &[(&str, &str)] = if with_local { &[] } else { &[("SCRUMIA_CONFIG_LOCAL", "/dev/null")] };
    match settings(root, &["--settings"], without)?.get("studio") {
        None | Some(Value::Null) => Ok(Map::new()),
        Some(Value::Object(asked)) => Ok(asked.clone()),
        Some(_) => Err(format!("`settings.studio` in {CONFIG} is not a list of parts.")),
    }
}

fn settings(root: &Path, asked: &[&str], env: &[(&str, &str)]) -> Result<Value, String> {
    let answer = ask(root, asked, env)?;
    serde_json::from_str(&answer).map_err(|e| format!("The settings of this project could not be read: {e}"))
}

/// The settings of one module, `<source>:<module>`, this machine's own included.
pub fn params(root: &Path, key: &str) -> Result<Value, String> {
    if !root.join(CONFIG).is_file() {
        return Ok(Value::Null);
    }
    settings(root, &["--settings", key], &[])
}

/// `<owner>/<name>`, empty when the project does not say. It names the repository: no layer changes it.
pub fn repository(root: &Path) -> String {
    let config = std::fs::read_to_string(root.join(CONFIG)).ok().and_then(|text| crate::yaml::read(&text).ok()).unwrap_or_default();
    config["project"]["repo"].as_str().unwrap_or_default().into()
}

/// Everything asked of the studio, the project's own first.
pub fn parts(root: &Path, composition: &Composition, project: &Result<Map<String, Value>, String>) -> Parts {
    let mut out = Parts {
        modules: composition.modules.iter().map(|m| m.name.clone()).collect(),
        unread: composition.missing.iter().filter(|m| m.why == Gone::Unread).map(|m| m.module.clone()).collect(),
        problems: composition.problems.clone(),
        offers: offer::official().to_vec(),
        ..Parts::default()
    };
    match project {
        Ok(asked) => out.take(None, root, asked),
        // The tool that lists the modules reads the settings too: its failure is said once.
        Err(e) if out.problems.iter().any(|p| p.contains(e.as_str())) => {}
        Err(e) => out.problems.push(e.clone()),
    }
    for m in &composition.modules {
        let path = m.root.join("studio.json");
        let text = match std::fs::read_to_string(&path) {
            Ok(text) => text,
            Err(e) if e.kind() == std::io::ErrorKind::NotFound => continue,
            Err(e) => {
                out.problems.push(format!("`{}`: {}: {e}", m.name, path.display()));
                continue;
            }
        };
        match serde_json::from_str::<Map<String, Value>>(&text) {
            Ok(asked) => {
                out.take(Some(&m.name), &m.root, &asked);
                if let Some(Value::Object(offered)) = asked.get("maturity") {
                    out.take_maturity(root, m, offered);
                }
                if !offer::is_official(m) {
                    let (offer, wrong) = offer::read(&m.name, &asked);
                    out.problems.extend(wrong);
                    out.offers.push(offer);
                }
            }
            Err(e) => out.problems.push(format!("What `{}` asks of the studio is not valid JSON: {e}", m.name)),
        }
    }
    out.settle_tickets();
    match setup::folders(root, composition, &out.offers) {
        Ok(folders) => out.folders = folders,
        // The tool that lists the modules reads the same file, and said so.
        Err(e) if out.problems.is_empty() => out.problems.push(e),
        Err(_) => {}
    }
    if let Ok((all, wrong)) = setup::marketplaces(root, composition) {
        out.marketplaces = all;
        out.problems.extend(wrong);
    }
    out
}

impl Parts {
    /// The project comes first, so what it chose is kept and a module fills the rest in.
    fn take_tickets(&mut self, who: &str, module: Option<&str>, asked: &Map<String, Value>) {
        let mut known = |key: &str, allowed: &[&str]| match asked.get(key) {
            None | Some(Value::Null) => String::new(),
            Some(Value::String(v)) if allowed.contains(&v.as_str()) => v.clone(),
            Some(v) => {
                self.problems.push(format!(
                    "{who} asks for tickets with `{key}` {v}, which this studio does not know: it knows {}.",
                    allowed.join(", ")
                ));
                String::new()
            }
        };
        let (from, shown) = (known("from", &FROM), known("shown", &SHOWN));
        match &mut self.tickets {
            Some(t) if !t.from.is_empty() && !from.is_empty() => {
                self.problems.push(format!("{who} also brings tickets. Only the first are shown."))
            }
            Some(t) => {
                if t.shown.is_empty() {
                    t.shown = shown;
                }
                if !from.is_empty() {
                    (t.from, t.module) = (from, module.map(Into::into));
                }
            }
            None => self.tickets = Some(Tickets { from, shown, module: module.map(Into::into) }),
        }
    }

    fn take_maturity(&mut self, root: &Path, m: &Module, offered: &Map<String, Value>) {
        if self.maturity.is_some() {
            return self.problems.push(format!("`{}` also brings aspects to look at. Only the first are shown.", m.name));
        }
        match params(root, &format!("{}:{}", m.source, m.name)) {
            Ok(said) => {
                let (chosen, wrong) = Chosen::read(&m.name, offered, &said);
                self.problems.extend(wrong);
                self.maturity = Some(chosen);
            }
            Err(e) => self.problems.push(e),
        }
    }

    fn settle_tickets(&mut self) {
        // Without a place to read them from, there are none: a choice alone shows nothing.
        self.tickets = self.tickets.take().filter(|t| !t.from.is_empty());
        if let Some(t) = self.tickets.as_mut().filter(|t| t.shown.is_empty()) {
            t.shown = SHOWN[0].into();
        }
    }

    fn take(&mut self, module: Option<&str>, root: &Path, asked: &Map<String, Value>) {
        let who = module.map_or("This project".to_string(), |m| format!("`{m}`"));
        for (part, settings) in asked {
            match (part.as_str(), settings) {
                ("links", Value::Object(all)) => {
                    for (name, address) in all {
                        match address {
                            // How a machine takes away a link the project names.
                            Value::Null => {}
                            Value::String(a) if is_web(a) && !name.trim().is_empty() => {
                                self.links.push(Link { name: name.trim().into(), address: a.clone(), module: module.map(Into::into) });
                            }
                            _ => self
                                .problems
                                .push(format!("{who} names a link `{name}` whose address does not start with http:// or https://.")),
                        }
                    }
                }
                ("look", Value::Object(asked)) if module.is_some() => {
                    let given = |key: &str| asked.get(key).and_then(Value::as_str).unwrap_or_default().to_string();
                    let look = Look { module: module.unwrap_or_default().into(), icon: given("icon"), colour: given("colour") };
                    if crate::icon::family().contains_key(&look.icon) && COLOURS.contains(&look.colour.as_str()) {
                        self.looks.push(look);
                    } else {
                        self.problems.push(format!(
                            "{who} gives a `look` this studio cannot draw: it needs an `icon` of the studio and a `colour` among {}.",
                            COLOURS.join(", ")
                        ));
                    }
                }
                ("look", _) if module.is_some() => {
                    self.problems.push(format!("{who} gives `look` in another form than `icon` and `colour`."))
                }
                ("tickets", Value::Object(asked)) => self.take_tickets(&who, module, asked),
                ("tickets", _) => self.problems.push(format!("{who} gives `tickets` in another form than `from` and `shown`.")),
                ("documentation", Value::Object(all)) => documentation::read(&who, module, root, all, &mut self.pages, &mut self.problems),
                ("documentation", _) => {
                    self.problems.push(format!("{who} gives `documentation` in another form than a name and a path each."))
                }
                ("links", _) => self.problems.push(format!("{who} gives `links` in another form than a name and an address each.")),
                ("maturity", Value::Object(_)) if module.is_some() => {}
                // A project chooses among what the module offers: alone, it has nothing to choose from.
                ("maturity", _) if module.is_none() => {}
                ("maturity", _) => self.problems.push(format!("{who} gives `maturity` in another form than names and what each asks.")),
                (part, _) if module.is_some() && offer::PARTS.contains(&part) => {}
                _ => self
                    .problems
                    .push(format!("{who} asks for `{part}`, a part this studio does not have. A newer studio may; everything else shows.")),
            }
        }
    }
}

/// Only what a browser opens as a page: never a file, a script or another program.
pub(crate) fn is_web(address: &str) -> bool {
    let rest = address.strip_prefix("https://").or_else(|| address.strip_prefix("http://"));
    rest.is_some_and(|r| !r.is_empty() && !address.chars().any(|c| c.is_whitespace() || c.is_control()))
}

/// Adds the bricks of each module, under its name. Always the installed version: nothing
/// is copied into the project.
pub fn bring(project: &mut Project, composition: &Composition) {
    let mut wrong = vec![];
    for m in &composition.modules {
        let mut files = Files::new();
        if let Err(e) = walk(&m.root, &m.root.join("bricks"), &mut files) {
            project.unreadable.push((m.name.clone(), e));
            continue;
        }
        let mut short = Files::new();
        if walk(&m.root, &m.root.join("summaries"), &mut short).is_ok() {
            for (path, text) in &short {
                project.take_summary(Some(&m.name), &format!("specs/{path}"), text);
            }
        }
        for (path, text) in &files {
            let Some(own) =
                path.strip_prefix("bricks/").and_then(|r| r.strip_suffix(".md")).filter(|i| brick::is_id(i) && !i.starts_with("feature/"))
            else {
                wrong.push((m.name.clone(), format!("{path}: a module ships bricks/<constraint|contract|data|mechanism>/<name>.md")));
                continue;
            };
            let id = format!("{}:{own}", m.name);
            let (mut b, problems) = brick::parse(&id, text);
            for u in b.uses.iter_mut().filter(|u| split(&u.id).is_none()) {
                u.id = format!("{}:{}", m.name, u.id);
            }
            for case in b.facts.iter_mut().filter(|f| crate::shape::TYPED.contains(&f.view)).filter_map(|f| f.case.as_mut()) {
                // Its types name its own data: `data/x` is only ever written bare there.
                if !case.contains(":data/") {
                    *case = case.replace("data/", &format!("{}:data/", m.name));
                }
            }
            for o in b.overwrites.iter_mut().filter(|o| split(&o.target).is_none()) {
                o.target = format!("{}:{}", m.name, o.target);
            }
            wrong.extend(problems.into_iter().map(|p| (id.clone(), p)));
            if b.sketch.take().is_some() {
                wrong.push((id.clone(), "a module's brick has no drawing".into()));
            }
            project.bricks.insert(id, b);
        }
    }
    project.missing = composition.missing.clone();
    // What could not be read cannot be said to be undeclared.
    if composition.problems.is_empty() {
        let used: BTreeSet<String> = project
            .bricks
            .values()
            .filter(|b| b.module().is_none())
            .flat_map(|b| b.uses.iter().map(|u| u.id.clone()).chain(crate::shape::named(b)))
            .filter_map(|id| Some(split(&id)?.0.into()))
            .collect();
        let known = |m: &String| composition.modules.iter().any(|x| x.name == *m) || composition.missing.iter().any(|x| x.module == *m);
        let undeclared = used.into_iter().filter(|m| !known(m));
        project.missing.extend(undeclared.map(|module| Missing { module, source: String::new(), why: Gone::Undeclared }));
    }
    // A fault in a brick nobody includes is its author's business, not this project's.
    let reached: Vec<_> = wrong.into_iter().filter(|(id, _)| project.is_reached(id)).collect();
    project.unreadable.extend(reached);
}

pub(crate) fn ask(root: &Path, args: &[&str], env: &[(&str, &str)]) -> Result<String, String> {
    const TOOL: &str = "scrumia-extends";
    let out = run(TOOL, "`scrumia-core`", root, args, env)?;
    if !out.status.success() {
        let said = String::from_utf8_lossy(&out.stderr).trim().to_string();
        let lacks = |what: &str| said.contains(what);
        return Err(if lacks("jq not found") {
            "`jq` is not installed on this machine: the modules of this project cannot be read.".into()
        } else if lacks("need yq or python3+PyYAML") {
            "`yq` is not installed on this machine: the modules of this project cannot be read.".into()
        } else {
            said
        });
    }
    String::from_utf8(out.stdout).map_err(|e| format!("{TOOL}: {e}"))
}

/// Runs a command a module publishes. `owner` says what is missing when it is not there.
pub(crate) fn run(tool: &str, owner: &str, root: &Path, args: &[&str], env: &[(&str, &str)]) -> Result<Output, String> {
    let run = |path: Option<OsString>| {
        let path = path.or_else(|| std::env::var_os("PATH")).unwrap_or_default();
        command_in(tool, &path).current_dir(root).args(args).envs(env.iter().copied()).output()
    };
    let out = match run(None) {
        // Opened by a person, not by an agent: Claude Code did not put the modules on PATH.
        Err(e) if e.kind() == std::io::ErrorKind::NotFound => run(Some(path_of_plugins(root)?)),
        other => other,
    };
    out.map_err(|e| {
        if e.kind() == std::io::ErrorKind::NotFound {
            format!("{owner} is not installed for this project.")
        } else {
            format!("{tool}: {e}")
        }
    })
}

fn path_of_plugins(root: &Path) -> Result<OsString, String> {
    let out = command("claude")
        .current_dir(root)
        .args(["plugin", "list", "--json"])
        .output()
        .map_err(|_| "Claude Code was not found on this machine: the modules of this project cannot be read.".to_string())?;
    let answer = String::from_utf8_lossy(&out.stdout);
    let mut all = plugin_folders(&answer).ok_or("`claude plugin list` gave no list.")?;
    all.extend(std::env::var_os("PATH").iter().flat_map(std::env::split_paths));
    std::env::join_paths(all).map_err(|e| e.to_string())
}

/// Where each plugin enabled here publishes its commands.
pub fn plugin_folders(answer: &str) -> Option<Vec<PathBuf>> {
    let all: Vec<Value> = serde_json::from_str(answer).ok()?;
    let at = |p: &Value| ["readFromFolder", "installPath"].iter().find_map(|k| p[*k].as_str()).map(|f| Path::new(f).join("bin"));
    Some(all.iter().filter(|p| p["enabled"] == true).filter_map(at).collect())
}
