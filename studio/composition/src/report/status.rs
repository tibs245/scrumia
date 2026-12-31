use super::{Answer, Names};
use crate::composition::Composition;
use crate::configuration::{Configuration, Declaration, Shape, Unreadable};
use crate::found::shared;
use crate::installed::Installed;
use crate::json::{plain, pretty};
use crate::place::Place;
use serde_json::{json, Value};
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
    configuration
        .retired()
        .into_iter()
        .chain(configuration.wrong_extra_paths())
        .chain(not_here(place, &configuration))
        .for_each(|why| page.warn(&why));
    page.draw(&configuration);
    if let Some(why) = of_this_machine(place) {
        page.warn(&why);
    }
    page.fold("  ", Tone::Dim, &format!("What each module contributes, and to which register: {}.", names.registers));
    page.fold("  ", Tone::Dim, "Change any of this with /scrumia-core:scrumia-compose.");
    page.line("");
    Ok(page.answer)
}

/// The same as data, with what is said beside the report under `notes`.
pub fn status_as_json(place: &Place) -> Result<Answer, Unreadable> {
    let configuration = Configuration::read(place)?;
    let modules = |all: &[Declaration]| -> Vec<Value> { all.iter().map(|d| json!({"key": d.key, "params": d.params})).collect() };
    let apps = configuration.apps.iter().map(|a| json!({"name": a.name, "path": a.path, "modules": modules(&a.modules)}));
    let mut notes = configuration.notes.clone();
    notes.extend(told_of_modules(place)?);
    notes.extend(not_here(place, &configuration));
    notes.extend(of_this_machine(place));
    let mut answer = Answer::default();
    answer.out(pretty(&json!({
        "name": configuration.name(),
        "repository": configuration.repository(),
        "modules": modules(&configuration.project),
        "apps": apps.collect::<Vec<_>>(),
        "extra_paths": configuration.extra_paths(),
        "notes": notes,
    })));
    Ok(answer)
}

/// What finding the modules says beside what the configuration does, such as a directive that is
/// refused. The report looks for none of them, so its former name never said it.
pub fn told_of_modules(place: &Place) -> Result<Vec<String>, Unreadable> {
    let written = Configuration::read(place)?.notes;
    Ok(Composition::read(place)?.notes.into_iter().filter(|note| !written.contains(note)).collect())
}

fn of_this_machine(place: &Place) -> Option<String> {
    place.at(&place.local).is_file().then(|| format!(
        "a local layer is in effect: {} overrides settings: and each module's params:. It is not versioned, so another machine resolves this composition's values differently.",
        place.local.display()
    ))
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
        let extra = configuration.extra_paths();
        if !extra.is_empty() {
            self.line("");
            self.fold("  ", Tone::Plain, &format!("Part of the product, and no app: {}", extra.join(", ")));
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
    let mut listed: Option<Option<Installed>> = None;
    let mut notes = vec![];
    for key in declared {
        let (source, module) = key.split_once(':').unwrap_or((key, key));
        let is_here = match source {
            "local" if key.contains(':') => is_module(&place.folder().join("modules").join(module)),
            "shared" if key.contains(':') => shared.as_ref().is_some_and(|s| is_module(&s.join(module))),
            _ => {
                // Asked once, and only when a module of a marketplace is declared.
                let Some(listed) = listed.get_or_insert_with(|| Installed::read(place)) else { continue };
                match listed.of(place, module) {
                    Some(false) => {
                        notes.push(format!("declared module '{key}' has no installPath on disk — {}", Installed::cure(place, key)));
                        true
                    }
                    found => found.is_some(),
                }
            }
        };
        if !is_here {
            notes.push(format!("declared module '{key}' is not installed here — {}", Installed::cure(place, key)));
        }
    }
    notes
}
