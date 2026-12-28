//! What a module says of itself: what it is for, its commands and its settings. The modules
//! published with ScrumIA are packed with the studio; any other is read where it is installed.

use crate::module::{is_web, Module};
use crate::word::words;
use serde::Serialize;
use serde_json::{Map, Value};
use std::collections::BTreeMap;
use std::sync::OnceLock;

/// Where the modules packed here come from: the only place the studio installs from.
pub const SOURCE: &str = "tibs245/scrumia";
const SITE: &str = "https://tibs245.github.io/scrumia";

words!(
    /// What one looks for a module for.
    Group { Other = "other", Work = "work", Code = "code", Quality = "quality", Interface = "interface", Mobile = "mobile" }
);
words!(
    /// What one wants to do with a command.
    Want { Start = "start", Ticket = "ticket", Review = "review", Quality = "quality", Setup = "setup" }
);
words!(
    /// How a setting is filled in. A list or a table is changed in the file.
    Kind { Text = "text", Number = "number", Switch = "switch", Choice = "choice" }
);

#[derive(Clone, Debug, Default, PartialEq, Serialize)]
pub struct Offer {
    pub module: String,
    pub official: bool,
    #[serde(skip)]
    pub version: String,
    pub icon: String,
    pub colour: String,
    pub group: Group,
    pub says: String,
    pub rules: usize,
    pub goes: Vec<String>,
    pub pages: BTreeMap<String, String>,
    pub readme: Option<String>,
    pub commands: Vec<Command>,
    pub settings: Vec<Setting>,
    pub words: BTreeMap<String, BTreeMap<String, String>>,
}
#[derive(Clone, Debug, PartialEq, Serialize)]
pub struct Command {
    pub run: String,
    pub with: String,
    pub says: String,
    pub group: Want,
}
#[derive(Clone, Debug, PartialEq, Serialize)]
pub struct Setting {
    pub key: String,
    pub says: String,
    pub kind: Kind,
    pub usual: Option<String>,
    pub among: Vec<Among>,
}
#[derive(Clone, Debug, PartialEq, Serialize)]
pub struct Among {
    pub value: String,
    pub says: String,
}

impl Setting {
    /// The value as it is written, or why it is not one of this setting.
    pub fn takes(&self, value: &Value) -> Result<(), String> {
        let fits = match (self.kind, value) {
            (Kind::Text, Value::String(s)) => !s.trim().is_empty() && !s.chars().any(char::is_control),
            (Kind::Number, Value::Number(_)) | (Kind::Switch, Value::Bool(_)) => true,
            (Kind::Choice, Value::String(s)) => self.among.iter().any(|a| a.value == *s),
            _ => false,
        };
        if fits {
            Ok(())
        } else {
            Err(format!("`{}` does not take {value}.", self.key))
        }
    }
}

/// The parts of `studio.json` read here; the others are parts of the studio.
pub const PARTS: [&str; 4] = ["about", "commands", "settings", "words"];

/// What a module says, and what of it could not be understood.
pub fn read(module: &str, asked: &Map<String, Value>) -> (Offer, Vec<String>) {
    let mut wrong = vec![];
    let text = |v: &Value, key: &str| v[key].as_str().unwrap_or_default().trim().to_string();
    let mut told = |what: String| wrong.push(format!("`{module}` {what}"));
    let none = Value::Null;
    let part = |name: &str| asked.get(name).unwrap_or(&none);
    let each = |name: &str| part(name).as_object().into_iter().flatten();
    for name in PARTS {
        if !part(name).is_null() && !part(name).is_object() {
            told(format!("gives `{name}` in another form than names and what each says."));
        }
    }
    let about = part("about");
    let group = Group::read("group", &text(about, "group")).unwrap_or_default();
    let mut commands = vec![];
    for (name, c) in each("commands") {
        match (Want::read("group", &text(c, "group")), text(c, "says")) {
            (Ok(group), says) if !says.is_empty() => {
                commands.push(Command { run: format!("/{module}:{name}"), with: text(c, "with"), says, group });
            }
            _ => told(format!("names the command `{name}` without what it does and one group among {}.", Want::list())),
        }
    }
    let mut settings = vec![];
    for (key, s) in each("settings") {
        let kind = Kind::read("kind", &text(s, "kind"));
        let among: Vec<Among> = s["among"]
            .as_object()
            .into_iter()
            .flatten()
            .map(|(value, says)| Among { value: value.clone(), says: says.as_str().unwrap_or(value).into() })
            .collect();
        match (kind, text(s, "says")) {
            (Ok(kind), says) if !says.is_empty() && (kind == Kind::Choice) == !among.is_empty() => {
                settings.push(Setting { key: key.clone(), says, kind, usual: s["usual"].as_str().map(Into::into), among });
            }
            _ => told(format!("names the setting `{key}` without what it is and a kind among {}.", Kind::list())),
        }
    }
    let words = each("words").map(|(lang, all)| {
        let said = all.as_object().into_iter().flatten().filter_map(|(s, t)| Some((s.clone(), t.as_str()?.to_string())));
        (lang.clone(), said.collect())
    });
    let look = part("look");
    let offer = Offer {
        module: module.into(),
        icon: text(look, "icon"),
        colour: text(look, "colour"),
        group,
        says: text(about, "says"),
        commands,
        settings,
        words: words.collect(),
        ..Offer::default()
    };
    (offer, wrong)
}

/// The modules published with ScrumIA, in the order they are listed.
pub fn official() -> &'static [Offer] {
    static READ: OnceLock<Vec<Offer>> = OnceLock::new();
    READ.get_or_init(|| {
        #[allow(clippy::expect_used)] // 2026-12-27: compiled in, no input reaches it.
        let all: Vec<Value> = serde_json::from_str(include_str!(concat!(env!("OUT_DIR"), "/official.json")))
            .expect("invariant: the build wrote it, and a test reads it");
        let one = |x: &Value| {
            let name = x["module"].as_str().unwrap_or_default();
            let (offer, _) = read(name, x["studio"].as_object().unwrap_or(&Map::new()));
            let goes = x["goes"].as_array().into_iter().flatten().filter_map(|g| g.as_str().map(Into::into));
            Offer {
                official: true,
                version: x["version"].as_str().unwrap_or_default().into(),
                rules: x["rules"].as_u64().unwrap_or(0) as usize,
                goes: goes.collect(),
                pages: [("en", ""), ("fr", "/fr")].map(|(l, at)| (l.into(), format!("{SITE}{at}/modules/{name}.html"))).into(),
                readme: Some(format!("https://github.com/{SOURCE}/blob/main/plugins/{name}/README.md")),
                ..offer
            }
        };
        all.iter().map(one).collect()
    })
}
pub fn official_one(module: &str) -> Result<&'static Offer, String> {
    official().iter().find(|o| o.module == module).ok_or_else(|| format!("`{module}` is not a module of ScrumIA."))
}

/// Whether the studio itself gives this address.
pub fn holds(address: &str) -> bool {
    is_web(address) && official().iter().any(|o| o.readme.as_deref() == Some(address) || o.pages.values().any(|p| p == address))
}

/// True when the module came from where ScrumIA publishes its own.
pub fn is_official(m: &Module) -> bool {
    m.source == SOURCE && official().iter().any(|o| o.module == m.name)
}
