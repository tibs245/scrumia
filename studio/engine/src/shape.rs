//! The types a value can have, each with its limits. As strict as a database, and as none in
//! particular: whoever builds may loosen a limit knowingly, but nobody has to guess one.

use crate::brick::{is_name, Brick, View};
use crate::module;
use serde::Serialize;

#[derive(Clone, Debug, PartialEq, Serialize)]
#[serde(tag = "is", rename_all = "lowercase")]
pub enum Shape {
    Text { min: u32, max: u32 },
    Integer { min: i64, max: i64, room: Room },
    Decimal { min: String, max: String, decimals: u32 },
    Boolean,
    Date,
    Time,
    Datetime,
    Identifier,
    Choice { among: Vec<String> },
    Data { id: String },
    List { of: Box<Shape>, min: u32, max: u32 },
}

/// The smallest whole number, of those every database and language has, that holds the limits.
#[derive(Clone, Copy, Debug, PartialEq, Serialize)]
#[serde(rename_all = "lowercase")]
pub enum Room {
    Small,
    Normal,
    Large,
}

#[derive(Clone, Debug, PartialEq, Serialize)]
pub struct Typed {
    #[serde(flatten)]
    pub shape: Shape,
    pub optional: bool,
    pub unique: bool,
}

/// Said with every refusal: the whole vocabulary fits in it.
pub const EXPECTED: &str = "`text, 1 to 80`, `integer, 1 to 999`, `decimal, 0 to 9999.99, 2 decimals`, `one of paid | cancelled`, `yes or no`, `date`, `time`, `datetime`, `identifier`, `data/<name>` or `list of data/<name>, 1 to 100`, then `unique` or `optional`";

const DECIMALS: u32 = 12;

/// Nothing without its limits: a limit left out would be guessed by each side.
pub fn read(text: &str) -> Result<Typed, String> {
    let mut parts: Vec<&str> = text.split(',').map(str::trim).collect();
    let (mut optional, mut unique) = (false, false);
    while let Some(flag) = parts.last().copied().filter(|f| ["optional", "unique"].contains(f)) {
        let seen = if flag == "optional" { &mut optional } else { &mut unique };
        if std::mem::replace(seen, true) {
            return Err(format!("`{flag}` is written twice"));
        }
        parts.pop();
    }
    Ok(Typed { shape: shape(&parts)?, optional, unique })
}

fn shape(parts: &[&str]) -> Result<Shape, String> {
    let kind = parts.first().copied().unwrap_or_default();
    if let Some(values) = kind.strip_prefix("one of ") {
        return if parts.len() == 1 { choice(values) } else { Err("the values of a list are separated by `|`".into()) };
    }
    if let Some(of) = kind.strip_prefix("list of ") {
        let of = alone(of).ok_or_else(|| format!("a list holds `data/<name>`, or a type with no limit of its own, not `{of}`"))?;
        let [_, range] = parts else { return Err("a list says how many it holds: `list of data/line, 1 to 100`".into()) };
        let (min, max) = counted(range)?;
        return Ok(Shape::List { of: Box::new(of), min, max });
    }
    match (kind, &parts[1..]) {
        ("text", [range]) => {
            let (min, max) = counted(range)?;
            if min == 0 {
                return Err("a text has at least 1 character: one that may be missing is `optional`".into());
            }
            Ok(Shape::Text { min, max })
        }
        ("text", _) => Err("a text says its length: `text, 1 to 80`".into()),
        ("integer", [range]) => {
            let (min, max) = ordered(range, |n| n.parse::<i64>().ok())?;
            Ok(Shape::Integer { min, max, room: room(min, max) })
        }
        ("integer", _) => Err("an integer says its limits: `integer, 1 to 999`".into()),
        ("decimal", [range, precision]) => decimal(range, precision),
        ("decimal", _) => Err("a decimal says its limits and how many decimals it has: `decimal, 0 to 9999.99, 2 decimals`".into()),
        (_, []) => alone(kind).ok_or_else(|| format!("`{kind}` is not a type")),
        (_, _) if alone(kind).is_some() => Err(format!("`{kind}` takes no limit")),
        _ => Err(format!("`{kind}` is not a type")),
    }
}

/// The types that need no limit: everyone reads them the same.
fn alone(kind: &str) -> Option<Shape> {
    Some(match kind {
        "yes or no" => Shape::Boolean,
        "date" => Shape::Date,
        "time" => Shape::Time,
        "datetime" => Shape::Datetime,
        "identifier" => Shape::Identifier,
        id => {
            let own = module::split(id).map_or(id, |(_, own)| own);
            own.strip_prefix("data/").filter(|n| is_name(n))?;
            Shape::Data { id: id.into() }
        }
    })
}

fn choice(values: &str) -> Result<Shape, String> {
    let among: Vec<String> = values.split('|').map(|v| v.trim().to_string()).collect();
    if let Some(bad) = among.iter().find(|v| !is_name(v)) {
        return Err(format!("`{bad}` is not a value: lowercase letters, digits and hyphens"));
    }
    if let Some((_, twice)) = among.iter().enumerate().find(|(n, v)| among[..*n].contains(v)) {
        return Err(format!("the value `{twice}` is written twice"));
    }
    if among.len() < 2 {
        return Err("a choice has at least 2 values".into());
    }
    Ok(Shape::Choice { among })
}

fn ordered<T: PartialOrd>(range: &str, one: impl Fn(&str) -> Option<T>) -> Result<(T, T), String> {
    let read = range.split_once(" to ").and_then(|(a, b)| Some((one(a.trim())?, one(b.trim())?)));
    let (min, max) = read.ok_or_else(|| format!("`{range}` is not a pair of limits, as `1 to 999`"))?;
    if min > max {
        return Err(format!("`{range}` ends before it starts"));
    }
    Ok((min, max))
}

fn counted(range: &str) -> Result<(u32, u32), String> {
    let (min, max) = ordered(range, |n| n.parse::<u32>().ok())?;
    if max == 0 {
        return Err(format!("`{range}` leaves room for nothing"));
    }
    Ok((min, max))
}

const fn room(min: i64, max: i64) -> Room {
    if min >= i16::MIN as i64 && max <= i16::MAX as i64 {
        Room::Small
    } else if min >= i32::MIN as i64 && max <= i32::MAX as i64 {
        Room::Normal
    } else {
        Room::Large
    }
}

fn decimal(range: &str, precision: &str) -> Result<Shape, String> {
    let count = precision.strip_suffix(" decimals").or_else(|| precision.strip_suffix(" decimal"));
    let decimals = count
        .and_then(|n| n.parse::<u32>().ok())
        .filter(|n| (1..=DECIMALS).contains(n))
        .ok_or_else(|| format!("`{precision}` is not a number of decimals, from 1 to {DECIMALS}: `2 decimals`"))?;
    ordered(range, |n| scaled(n, decimals)).map_err(|e| format!("{e}, with at most {decimals} decimals"))?;
    let (min, max) = range.split_once(" to ").unwrap_or_default();
    Ok(Shape::Decimal { min: min.trim().into(), max: max.trim().into(), decimals })
}

/// Counted in its last decimal, so that no rounding decides which is larger.
fn scaled(number: &str, decimals: u32) -> Option<i128> {
    let (whole, part) = number.split_once('.').unwrap_or((number, "0"));
    let digits = |s: &str| !s.is_empty() && s.bytes().all(|b| b.is_ascii_digit());
    let (sign, size) = whole.strip_prefix('-').map_or((1, whole), |w| (-1, w));
    if !digits(size) || !digits(part) || part.len() > decimals as usize || size.len() > 20 {
        return None;
    }
    format!("{size}{part:0<width$}", width = decimals as usize).parse::<i128>().ok().map(|n| sign * n)
}

impl Shape {
    /// The kind of data it names, directly or one by one.
    pub fn names(&self) -> Option<&str> {
        match self {
            Self::Data { id } => Some(id),
            Self::List { of, .. } => of.names(),
            _ => None,
        }
    }
}

/// The sections whose lines carry a type.
pub const TYPED: [View; 3] = [View::Fields, View::Sends, View::Receives];

#[derive(Clone, Debug, PartialEq, Serialize)]
pub struct Field<'a> {
    pub name: &'a str,
    pub view: View,
    pub text: &'a str,
    #[serde(flatten)]
    pub typed: Typed,
}

/// Those that can be read; the others are errors of the check.
pub fn fields(b: &Brick) -> Vec<Field<'_>> {
    let typed = b.facts.iter().filter(|f| TYPED.contains(&f.view));
    typed.filter_map(|f| Some(Field { name: &f.name, view: f.view, text: &f.text, typed: read(f.case.as_deref()?).ok()? })).collect()
}

/// What a brick asks for by the types it names, beside what it includes.
pub fn named(b: &Brick) -> Vec<String> {
    let mut out: Vec<String> = vec![];
    for id in fields(b).iter().filter_map(|f| f.typed.shape.names()) {
        if id != b.id && !out.iter().any(|x| x == id) {
            out.push(id.into());
        }
    }
    out
}
