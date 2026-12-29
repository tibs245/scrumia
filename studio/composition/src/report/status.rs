use super::{Answer, Names};
use crate::configuration::{Configuration, Declaration, Shape, Unreadable};
use crate::found::shared;
use crate::json::{plain, read};
use crate::place::{physical, Place};
use crate::program;
use serde_json::Value;
use std::io::IsTerminal;
use std::path::Path;

/// How it is drawn: the command that speaks, and the terminal it speaks to.
#[derive(Clone, Debug)]
pub struct Look {
    pub name: String,
    pub width: usize,
    pub colour: bool,
}

const NARROWEST: usize = 20;
const USUAL: usize = 80;

impl Look {
    /// As this terminal is, `COLUMNS` and `NO_COLOR` counting first.
    pub fn of_terminal(name: &str) -> Self {
        let set = |name: &str| std::env::var(name).ok().filter(|v| !v.is_empty());
        let width = match set("COLUMNS") {
            Some(said) => said.parse().ok(),
            None => terminal_size::terminal_size().map(|(width, _)| width.0.into()),
        };
        Self {
            name: name.into(),
            width: width.filter(|w| *w >= NARROWEST).unwrap_or(USUAL),
            colour: std::io::stdout().is_terminal() && set("NO_COLOR").is_none(),
        }
    }
}

#[derive(Clone, Copy)]
enum Tone {
    Plain,
    Bold,
    Dim,
    Warning,
}

/// The modules the project declares, then app by app. It finds none of them for anybody: what is
/// not on this machine is said beside the report, which is published as it is.
pub fn status(place: &Place, look: &Look, names: Names) -> Result<Answer, Unreadable> {
    let configuration = Configuration::read(place)?;
    let mut page = Page { look, answer: Answer::default() };
    if let Some(why) = configuration.retired() {
        page.warn(&why);
    }
    for why in not_here(place, &configuration) {
        page.warn(&why);
    }
    page.draw(&configuration);
    if place.at(&place.local).is_file() {
        page.warn(&format!(
            "a local layer is in effect: {} overrides settings: and each module's params:. It is not versioned, so another machine resolves this composition's values differently.",
            place.local.display()
        ));
    }
    page.fold("  ", Tone::Dim, &format!("What each module contributes, and to which register: {}.", names.registers));
    page.fold("  ", Tone::Dim, "Change any of this with /scrumia-core:scrumia-compose.");
    page.line("");
    Ok(page.answer)
}

fn scopes(configuration: &Configuration) -> impl Iterator<Item = &[Declaration]> {
    std::iter::once(configuration.project.as_slice()).chain(configuration.apps.iter().map(|a| a.modules.as_slice()))
}

/// By their own names, since a mapping gives them in no order that matters; a list does.
fn sorted(modules: &[Declaration]) -> Vec<&Declaration> {
    let mut all: Vec<&Declaration> = modules.iter().collect();
    if modules.iter().any(|d| !d.retired) {
        all.sort_by(|a, b| a.key.cmp(&b.key));
    }
    all
}

/// `name=value` for each, a value that is not a word as JSON writes it.
fn params(declaration: &Declaration) -> String {
    let all = declaration.params.as_object().into_iter().flatten();
    all.map(|(name, value)| format!("{name}={}", in_one_line(&plain(value)))).collect::<Vec<_>>().join(", ")
}

fn in_one_line(text: &str) -> String {
    text.replace('\\', "\\\\").replace('\t', "\\t").replace('\n', "\\n").replace('\r', "\\r")
}

struct Page<'a> {
    look: &'a Look,
    answer: Answer,
}

impl Page<'_> {
    fn toned(&self, tone: Tone, text: &str) -> String {
        let code = match tone {
            _ if !self.look.colour => return text.into(),
            Tone::Plain => return text.into(),
            Tone::Bold => "1",
            Tone::Dim => "2",
            Tone::Warning => "33",
        };
        format!("\u{1b}[{code}m{text}\u{1b}[0m")
    }

    fn line(&mut self, text: &str) {
        self.answer.out(format!("{text}\n"));
    }

    /// Prose folds to the terminal between two words, and a word longer than it is left whole.
    fn folded(&self, indent: &str, tone: Tone, text: &str) -> String {
        let limit = self.look.width.saturating_sub(indent.len()).max(NARROWEST);
        let mut lines: Vec<String> = vec![];
        for word in text.split_whitespace() {
            match lines.last_mut().filter(|l| l.chars().count() + 1 + word.chars().count() <= limit) {
                Some(line) => {
                    line.push(' ');
                    line.push_str(word);
                }
                None => lines.push(word.into()),
            }
        }
        lines.iter().map(|l| format!("{indent}{}\n", self.toned(tone, l))).collect()
    }

    fn fold(&mut self, indent: &str, tone: Tone, text: &str) {
        let folded = self.folded(indent, tone, text);
        self.answer.out(folded);
    }

    /// The name on a line of its own: beside the text it would leave nothing to fold into.
    fn warn(&mut self, why: &str) {
        let said = format!("{}\n{}", self.toned(Tone::Warning, &format!("{}:", self.look.name)), self.folded("  ", Tone::Warning, why));
        self.answer.beside(said.trim_end_matches('\n'));
    }

    fn draw(&mut self, configuration: &Configuration) {
        let retired = matches!(configuration.shape, Shape::Extends | Shape::Slots);
        // It says "declares": nothing was looked for, so nothing says they run.
        let heading = if retired { "Modules this project extends" } else { "Modules this project declares" };
        let modules: Vec<(&str, String)> = configuration.project.iter().map(|d| (d.key.as_str(), params(d))).collect();
        let apps: Vec<[String; 3]> = configuration.apps.iter().map(app_row).collect();
        let head = ["App", "Path", if retired { "Extends" } else { "Modules" }];

        let name = Some(configuration.name()).filter(|n| !n.is_empty()).unwrap_or("this project");
        let title = format!("ScrumIA composition — {name}");
        let repo = configuration.repository();
        let long = |text: &str| text.chars().count();
        let widths = [0, 1, 2].map(|at| apps.iter().map(|row| long(&row[at])).chain([long(head[at])]).max().unwrap_or(0));
        let modules_width = modules.iter().map(|(key, _)| long(key)).chain([long(heading)]).max().unwrap_or(0);
        let apps_width = widths.iter().sum::<usize>() + 4;
        let title_width = long(&title) + if repo.is_empty() { 0 } else { long(repo) + 3 };
        let narrow = [modules_width, apps_width, title_width].iter().any(|w| w + 2 > self.look.width);
        let rule = |width: usize| "─".repeat(width.min(self.look.width - 2));

        self.line("");
        match (narrow, repo.is_empty()) {
            (true, none) => {
                self.fold("", Tone::Bold, &title);
                if !none {
                    self.fold("", Tone::Dim, repo);
                }
            }
            (false, true) => self.line(&self.toned(Tone::Bold, &title)),
            (false, false) => self.line(&format!("{} {}", self.toned(Tone::Bold, &title), self.toned(Tone::Dim, &format!("({repo})")))),
        }
        self.line("");
        if !narrow {
            self.line(&format!("  {}", self.toned(Tone::Dim, heading)));
            self.line(&format!("  {}", self.toned(Tone::Dim, &rule(modules_width))));
        }
        for (key, params) in &modules {
            let (key, indent) = if narrow { (self.toned(Tone::Bold, key), "    ") } else { (key.to_string(), "      ") };
            self.line(&format!("  {key}"));
            self.fold(indent, Tone::Dim, params);
        }
        if modules.is_empty() {
            self.fold("  ", Tone::Warning, &format!("Nothing is plugged in: {} is empty.", configuration.shape.key()));
        }
        for key in scopes(configuration).flat_map(|m| sorted(m)).filter(|d| d.is_refused()).map(|d| &d.key) {
            self.fold("  ", Tone::Warning, &format!("'{key}' is not a declaration: a module is keyed <source>:<module> — <owner>/<repo>, 'shared' or 'local'. Nothing resolves for it."));
        }
        if !apps.is_empty() {
            self.line("");
            let row = |cells: [&str; 3]| {
                let pad = |at: usize| format!("{}{}", cells[at], " ".repeat(widths[at] - long(cells[at])));
                format!("{}  {}  {}", pad(0), pad(1), cells[2])
            };
            if !narrow {
                self.line(&format!("  {}", self.toned(Tone::Dim, &row(head))));
                self.line(&format!("  {}", self.toned(Tone::Dim, &rule(apps_width))));
            }
            for [app, path, modules] in &apps {
                if narrow {
                    self.line(&format!("  {} ({path})", self.toned(Tone::Bold, app)));
                    self.fold("    ", Tone::Plain, &format!("{}: {modules}", head[2].to_lowercase()));
                } else {
                    self.line(&format!("  {}", row([app, path, modules])));
                }
            }
        }
        self.line("");
    }
}

fn app_row(app: &crate::App) -> [String; 3] {
    let or = |text: &str, otherwise: &str| if text.is_empty() { otherwise.into() } else { text.to_string() };
    let modules: Vec<&str> = sorted(&app.modules).into_iter().map(|d| d.key.as_str()).collect();
    [or(&app.name, "?"), or(&app.path, "(no path)"), or(&modules.join(", "), "none")]
}

/// The modules that are declared and are not on this machine, each with what puts it there.
fn not_here(place: &Place, configuration: &Configuration) -> Vec<String> {
    let mut declared: Vec<&str> = vec![];
    for key in scopes(configuration).flat_map(|m| sorted(m)).map(|d| d.key.as_str()) {
        if !declared.contains(&key) {
            declared.push(key);
        }
    }
    // What is wrong with the file of this machine is said where the modules are looked for.
    let shared = shared(place, &mut vec![]);
    let is_module = |folder: &Path| place.at(folder).join(".claude-plugin/plugin.json").is_file();
    let mut listed: Option<Option<Vec<Value>>> = None;
    let mut notes = vec![];
    for key in declared {
        let (source, module) = key.split_once(':').unwrap_or((key, key));
        let absent = |cure: &str| format!("declared module '{key}' is not installed here — {cure}");
        match source {
            "local" if key.contains(':') => {
                if !is_module(&place.folder().join("modules").join(module)) {
                    notes.push(absent(&format!("place it at .scrumia/modules/{module}/ on this machine")));
                }
            }
            "shared" if key.contains(':') => {
                if !shared.as_ref().is_some_and(|s| is_module(&s.join(module))) {
                    notes.push(absent(&format!("drop a checkout in $SCRUMIA_SHARED_DIR/{module}/")));
                }
            }
            _ => {
                // Asked once, and only when a module of a marketplace is declared.
                let Some(listed) = listed.get_or_insert_with(|| installed(place)) else { continue };
                let cure = match alias_of(place, source) {
                    Some(alias) => format!("run `claude plugin install {module}@{alias} --scope project`"),
                    None => format!("register the marketplace '{source}' under extraKnownMarketplaces, then run `claude plugin install {module}@<alias> --scope project`"),
                };
                match for_this_project(listed, module, place) {
                    None => notes.push(absent(&cure)),
                    Some(one) if !one["installPath"].as_str().is_some_and(|p| Path::new(p).is_dir()) => {
                        notes.push(format!("declared module '{key}' has no installPath on disk — {cure}"));
                    }
                    Some(_) => {}
                }
            }
        }
    }
    notes
}

/// None without Claude Code: nothing is then said of what it would have installed.
fn installed(place: &Place) -> Option<Vec<Value>> {
    let claude = program::on_path("claude", &place.path)?;
    serde_json::from_str(&program::answer(&claude, &["plugin", "list", "--json"], &place.path, &place.root)?).ok()
}

fn for_this_project<'v>(listed: &'v [Value], module: &str, place: &Place) -> Option<&'v Value> {
    let here = physical(&place.at(Path::new("."))).unwrap_or_default();
    let is_it = |p: &Value| p["id"].as_str().and_then(|id| id.strip_prefix(module)).is_some_and(|rest| rest.starts_with('@'));
    let reaches = |p: &Value| p["scope"] == "user" || p["projectPath"].as_str().is_some_and(|at| !at.is_empty() && here.starts_with(at));
    listed.iter().find(|p| is_it(p) && p["enabled"] == true && reaches(p))
}

/// What the project calls the marketplace of this source.
fn alias_of(place: &Place, source: &str) -> Option<String> {
    let settings = read(&place.at(&place.settings))?;
    let mut known = settings["extraKnownMarketplaces"].as_object()?.iter();
    known.find(|(_, m)| m["source"]["repo"] == source).map(|(alias, _)| alias.clone())
}
