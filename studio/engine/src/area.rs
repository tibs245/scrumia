//! The branches of the tree, in the order the project wants them: `specs/areas.md`, one line
//! each, `- <icon> <name> (<colour>): <what it covers>`. The icon is a name of the studio's
//! family, or a character drawn as it is.

use serde::Serialize;

pub const PATH: &str = "specs/areas.md";
pub const COLOURS: [&str; 5] = ["violet", "gold", "pink", "green", "slate"];

#[derive(Clone, Debug, PartialEq, Serialize)]
pub struct Area {
    pub icon: String,
    pub name: String,
    pub colour: String,
    pub text: String,
}

pub fn parse(source: &str) -> (Vec<Area>, Vec<String>) {
    let (mut areas, mut problems): (Vec<Area>, _) = (vec![], vec![]);
    for (n, line) in source.lines().enumerate().filter(|(_, l)| !l.trim().is_empty() && !l.starts_with("# ")) {
        match one(line) {
            Some(a) if !COLOURS.contains(&a.colour.as_str()) => {
                problems.push(format!(
                    "line {}: `{}` is not a colour of the studio, expected one of {}",
                    n + 1,
                    a.colour,
                    COLOURS.join(", ")
                ));
            }
            Some(a) if areas.iter().any(|x| x.name == a.name) => problems.push(format!("line {}: `{}` is written twice", n + 1, a.name)),
            Some(a) => areas.push(a),
            None => problems.push(format!("line {}: expected `- <icon> <name> (<colour>): <what it covers>`", n + 1)),
        }
    }
    (areas, problems)
}

pub(crate) fn render(a: &Area) -> String {
    format!("- {} {} ({}): {}\n", a.icon, a.name, a.colour, a.text)
}

fn one(line: &str) -> Option<Area> {
    let (icon, rest) = line.strip_prefix("- ")?.split_once(' ')?;
    let (name, rest) = rest.split_once(" (")?;
    let (colour, text) = rest.split_once("): ")?;
    // A line that starts with an unknown word has forgotten its icon.
    let drawn = crate::icon::family().contains_key(icon) || (!icon.is_empty() && !icon.chars().any(|c| c.is_ascii_alphanumeric()));
    (drawn && !name.trim().is_empty() && !text.trim().is_empty()).then(|| Area {
        icon: icon.into(),
        name: name.trim().into(),
        colour: colour.into(),
        text: text.trim().into(),
    })
}
