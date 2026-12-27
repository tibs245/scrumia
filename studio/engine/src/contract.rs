//! The contracts written for one technology. The specs name none: these files come out of
//! them, and nothing is ever read back.

use crate::brick::{Brick, Effect, Fact, View};
use crate::project::Project;
use crate::shape::{self, Field, Room, Shape, Typed};
use crate::word::words;
use serde_json::{json, Map, Value};
use std::collections::BTreeSet;

words!(Form { Openapi = "openapi", Graphql = "graphql" });

impl Form {
    pub fn file(self) -> &'static str {
        match self {
            Self::Openapi => "openapi.json",
            Self::Graphql => "schema.graphql",
        }
    }
}

pub fn write(p: &Project, form: Form) -> Result<String, String> {
    let all: Vec<&Brick> = p.bricks.values().filter(|b| b.kind() == "contract" && p.is_reached(&b.id)).collect();
    if all.is_empty() {
        return Err("This project has no contract yet.".into());
    }
    let wrong: Vec<String> = all
        .iter()
        .copied()
        .chain(carried(p, &all))
        .flat_map(|b| crate::schema::findings(p, b))
        .filter_map(|(error, m)| error.then_some(m))
        .collect();
    if !wrong.is_empty() {
        return Err(format!("The contracts have to be corrected first: {}", wrong.join(". ")));
    }
    Ok(match form {
        Form::Openapi => serde_json::to_string_pretty(&openapi(p, &all)).map_err(|e| e.to_string())? + "\n",
        Form::Graphql => graphql(p, &all),
    })
}

/// The kinds of data these contracts name, directly or through one another.
fn carried<'a>(p: &'a Project, contracts: &[&Brick]) -> Vec<&'a Brick> {
    let ids: BTreeSet<String> = contracts.iter().flat_map(|c| p.assemble(&c.id)).map(|i| i.id).collect();
    let typed = |b: &&Brick| b.shape.is_some() || b.facts.iter().any(|f| matches!(f.view, View::Fields | View::Values));
    ids.iter().filter_map(|id| p.bricks.get(id)).filter(typed).collect()
}

fn of(b: &Brick, view: View) -> Vec<Field<'_>> {
    shape::fields(b).into_iter().filter(|f| f.view == view).collect()
}
fn names(b: &Brick, view: View) -> Vec<&Fact> {
    b.facts.iter().filter(|f| f.view == view).collect()
}

/// `kind/place-an-order` as `PlaceAnOrder`, `place_an_order` or `placeAnOrder`.
fn pascal(id: &str) -> String {
    let own = id.rsplit('/').next().unwrap_or(id);
    own.split('-').map(|w| w[..1].to_uppercase() + &w[1..]).collect()
}
fn camel(name: &str) -> String {
    let all = pascal(name);
    all[..1].to_lowercase() + &all[1..]
}

fn openapi(p: &Project, all: &[&Brick]) -> Value {
    let mut paths = Map::new();
    for c in all {
        let name = c.id.rsplit('/').next().unwrap_or(&c.id);
        let sends = of(c, View::Sends);
        let refusals = names(c, View::Refusals);
        let mut responses = json!({"200": {"description": "Done", "content": body(object(&of(c, View::Receives), None))}});
        if !refusals.is_empty() {
            let said: Vec<String> = refusals.iter().map(|r| format!("`{}`: {}", r.name, r.text)).collect();
            let one = json!({
                "type": "object",
                "additionalProperties": false,
                "required": ["refusal"],
                "properties": {"refusal": {"type": "string", "enum": refusals.iter().map(|r| &r.name).collect::<Vec<_>>()}},
            });
            responses["422"] = json!({"description": said.join("\n"), "content": body(one)});
        }
        let mut does = json!({"operationId": camel(&c.id), "summary": c.title, "responses": responses});
        // An address holds single values only: a question that sends more goes in a body.
        let simple = sends.iter().all(|f| is_one_value(p, &f.typed.shape));
        let method = if c.effect == Some(Effect::Reads) && simple { "get" } else { "post" };
        if method == "get" {
            let one = |f: &Field| json!({"name": camel(f.name), "in": "query", "required": !f.typed.optional, "description": f.text, "schema": schema(&f.typed)});
            does["parameters"] = sends.iter().map(one).collect();
        } else if !sends.is_empty() {
            does["requestBody"] = json!({"required": true, "content": body(object(&sends, None))});
        }
        paths.insert(format!("/{name}"), json!({method: does}));
    }
    let schemas: Map<String, Value> = carried(p, all).into_iter().map(|b| (pascal(&b.id), component(b))).collect();
    json!({
        "openapi": "3.1.0",
        "info": {"title": "Contracts", "version": "1.0.0", "description": "Written from the specs by `scrumia-spec contracts openapi`. Change the contracts, not this file."},
        "paths": paths,
        "components": {"schemas": schemas},
    })
}

fn is_one_value(p: &Project, s: &Shape) -> bool {
    match s {
        Shape::List { .. } => false,
        Shape::Data { id } => p.bricks.get(id).is_some_and(|b| of(b, View::Fields).is_empty()),
        _ => true,
    }
}

fn body(schema: Value) -> Value {
    json!({"application/json": {"schema": schema}})
}

fn object(fields: &[Field], says: Option<&str>) -> Value {
    let required: Vec<String> = fields.iter().filter(|f| !f.typed.optional).map(|f| camel(f.name)).collect();
    let mut properties = Map::new();
    for f in fields {
        let mut one = schema(&f.typed);
        one["description"] = f.text.into();
        properties.insert(camel(f.name), one);
    }
    let mut out = json!({"type": "object", "additionalProperties": false, "required": required, "properties": properties});
    if let Some(says) = says {
        out["description"] = says.into();
    }
    out
}

fn component(b: &Brick) -> Value {
    let values = names(b, View::Values);
    if !values.is_empty() {
        let said: Vec<String> = values.iter().map(|v| format!("`{}`: {}", v.name, v.text)).collect();
        return json!({"type": "string", "enum": values.iter().map(|v| &v.name).collect::<Vec<_>>(), "description": said.join("\n")});
    }
    if let Some(Ok(t)) = b.shape.as_deref().map(shape::read) {
        let mut one = schema(&t);
        one["description"] = b.title.clone().into();
        return one;
    }
    object(&of(b, View::Fields), Some(&b.title))
}

/// A limit written as a number of the file, without passing through a rounded one.
fn number(text: &str) -> Value {
    serde_json::from_str(text).unwrap_or(Value::Null)
}

fn schema(t: &Typed) -> Value {
    let mut out = plain(&t.shape);
    if t.unique {
        out["x-unique"] = true.into();
    }
    out
}

fn plain(s: &Shape) -> Value {
    match s {
        Shape::Text { min, max } => json!({"type": "string", "minLength": min, "maxLength": max}),
        Shape::Integer { min, max, room } => {
            json!({"type": "integer", "format": if *room == Room::Large { "int64" } else { "int32" }, "minimum": min, "maximum": max})
        }
        Shape::Decimal { min, max, decimals } => {
            let step = format!("0.{}1", "0".repeat(*decimals as usize - 1));
            json!({"type": "number", "minimum": number(min), "maximum": number(max), "multipleOf": number(&step)})
        }
        Shape::Boolean => json!({"type": "boolean"}),
        Shape::Date => json!({"type": "string", "format": "date"}),
        Shape::Time => json!({"type": "string", "pattern": "^([01][0-9]|2[0-3]):[0-5][0-9](:[0-5][0-9])?$"}),
        Shape::Datetime => json!({"type": "string", "format": "date-time"}),
        Shape::Identifier => json!({"type": "string", "minLength": 1, "maxLength": 255}),
        Shape::Choice { among } => json!({"type": "string", "enum": among}),
        Shape::Data { id } => json!({"$ref": format!("#/components/schemas/{}", pascal(id))}),
        Shape::List { of, min, max } => json!({"type": "array", "minItems": min, "maxItems": max, "items": plain(of)}),
    }
}

/// GraphQL has no limits: they are written above each field, for whoever builds to check.
fn graphql(p: &Project, all: &[&Brick]) -> String {
    let mut out = String::from("# Written from the specs by `scrumia-spec contracts graphql`. Change the contracts, not this file.\n\nscalar Date\nscalar Time\nscalar DateTime\nscalar Decimal\nscalar Long\n");
    let (mut asks, mut does) = (String::new(), String::new());
    let mut choices = String::new();
    for c in all {
        let name = pascal(&c.id);
        let (sends, receives, refusals) = (of(c, View::Sends), of(c, View::Receives), names(c, View::Refusals));
        let given: Vec<String> = sends
            .iter()
            .map(|f| format!("{}: {}", camel(f.name), named(p, &f.typed, &format!("{name}{}", pascal(f.name)), true)))
            .collect();
        let given = if given.is_empty() { String::new() } else { format!("({})", given.join(", ")) };
        for f in sends.iter().chain(&receives) {
            choices += &inline(f, &format!("{name}{}", pascal(f.name)));
        }
        let done = if receives.is_empty() {
            format!("type {name}Done {{\n  done: Boolean!\n}}\n")
        } else {
            block(p, "type", &format!("{name}Done"), &receives, &name, false)
        };
        out += &format!("\n{done}");
        let answer = if refusals.is_empty() {
            format!("{name}Done")
        } else {
            let values: String = refusals.iter().map(|r| format!("  {}\n  {}\n", quoted(&r.text), constant(&r.name))).collect();
            out += &format!("\nenum {name}Refusal {{\n{values}}}\n\ntype {name}Refused {{\n  refusal: {name}Refusal!\n}}\n\nunion {name}Result = {name}Done | {name}Refused\n");
            format!("{name}Result")
        };
        let line = format!("  {}\n  {}{given}: {answer}!\n", quoted(&c.title), camel(&c.id));
        if c.effect == Some(Effect::Reads) {
            asks += &line;
        } else {
            does += &line;
        }
    }
    let sent: BTreeSet<String> = all
        .iter()
        .flat_map(|c| of(c, View::Sends).iter().filter_map(|f| f.typed.shape.names().map(String::from)).collect::<Vec<_>>())
        .flat_map(|id| p.assemble(&id))
        .map(|i| i.id)
        .collect();
    for b in carried(p, all) {
        let (name, values, fields) = (pascal(&b.id), names(b, View::Values), of(b, View::Fields));
        if !values.is_empty() {
            let values: String = values.iter().map(|v| format!("  {}\n  {}\n", quoted(&v.text), constant(&v.name))).collect();
            choices += &format!("\nenum {name} {{\n{values}}}\n");
        } else if let Some(Ok(Typed { shape: Shape::Choice { among }, .. })) = b.shape.as_deref().map(shape::read) {
            choices += &listed(&name, &among);
        } else if !fields.is_empty() {
            fields.iter().for_each(|f| choices += &inline(f, &format!("{name}{}", pascal(f.name))));
            out += &format!("\n{}", block(p, "type", &name, &fields, &name, false));
            if sent.contains(&b.id) {
                out += &format!("\n{}", block(p, "input", &format!("{name}Input"), &fields, &name, true));
            }
        }
    }
    out += &choices;
    // A schema always answers at least one question.
    let asks = if asks.is_empty() { "  contracts: Boolean!\n".into() } else { asks };
    out += &format!("\ntype Query {{\n{asks}}}\n");
    if !does.is_empty() {
        out += &format!("\ntype Mutation {{\n{does}}}\n");
    }
    out
}

fn quoted(text: &str) -> String {
    Value::from(text).to_string()
}
fn constant(name: &str) -> String {
    let all = name.replace('-', "_").to_uppercase();
    // A name cannot start with a digit there.
    if all.starts_with(|c: char| c.is_ascii_digit()) {
        format!("_{all}")
    } else {
        all
    }
}
fn listed(name: &str, among: &[String]) -> String {
    format!("\nenum {name} {{\n{}}}\n", among.iter().map(|v| format!("  {}\n", constant(v))).collect::<String>())
}
fn inline(f: &Field, name: &str) -> String {
    if let Shape::Choice { among } = &f.typed.shape {
        listed(&format!("{name}Choice"), among)
    } else {
        String::new()
    }
}

fn block(p: &Project, kind: &str, name: &str, fields: &[Field], prefix: &str, input: bool) -> String {
    let line = |f: &Field| {
        let limits = limits(p, &f.typed.shape).map(|l| format!(" ({l})")).unwrap_or_default();
        let typed = named(p, &f.typed, &format!("{prefix}{}", pascal(f.name)), input);
        format!("  {}\n  {}: {typed}\n", quoted(&format!("{}{limits}", f.text)), camel(f.name))
    };
    format!("{kind} {name} {{\n{}}}\n", fields.iter().map(line).collect::<String>())
}

fn limits(p: &Project, s: &Shape) -> Option<String> {
    match s {
        Shape::Text { min, max } => Some(format!("{min} to {max} characters")),
        Shape::Integer { min, max, .. } => Some(format!("{min} to {max}")),
        Shape::Decimal { min, max, decimals } => Some(format!("{min} to {max}, {decimals} decimals")),
        Shape::List { min, max, .. } => Some(format!("{min} to {max} of them")),
        Shape::Data { id } => limits(p, &shape::read(p.bricks.get(id)?.shape.as_deref()?).ok()?.shape),
        _ => None,
    }
}

fn named(p: &Project, t: &Typed, choice: &str, input: bool) -> String {
    format!("{}{}", graph(p, &t.shape, choice, input), if t.optional { "" } else { "!" })
}

fn graph(p: &Project, s: &Shape, choice: &str, input: bool) -> String {
    match s {
        Shape::Text { .. } => "String".into(),
        Shape::Integer { room: Room::Large, .. } => "Long".into(),
        Shape::Integer { .. } => "Int".into(),
        Shape::Decimal { .. } => "Decimal".into(),
        Shape::Boolean => "Boolean".into(),
        Shape::Date => "Date".into(),
        Shape::Time => "Time".into(),
        Shape::Datetime => "DateTime".into(),
        Shape::Identifier => "ID".into(),
        Shape::Choice { .. } => format!("{choice}Choice"),
        Shape::List { of, .. } => format!("[{}!]", graph(p, of, choice, input)),
        Shape::Data { id } => {
            let b = p.bricks.get(id);
            match b.and_then(|b| b.shape.as_deref()).map(shape::read) {
                Some(Ok(t)) if !matches!(t.shape, Shape::Choice { .. }) => graph(p, &t.shape, "", input),
                _ if input && b.is_some_and(|b| !of(b, View::Fields).is_empty()) => format!("{}Input", pascal(id)),
                _ => pascal(id),
            }
        }
    }
}
