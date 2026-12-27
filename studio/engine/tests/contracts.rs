#![allow(clippy::unwrap_used, clippy::expect_used)] // 2026-12-27: a test that cannot go on fails here, helpers included.

use scrumia_spec::contract::{self, Form};
use scrumia_spec::shape::{self, Room, Shape};
use scrumia_spec::{brick, check, cross, schema, Project};
use serde_json::{json, Value};
use std::collections::BTreeMap;
use std::fs;
use std::path::{Path, PathBuf};

fn root() -> PathBuf {
    Path::new(env!("CARGO_MANIFEST_DIR")).join("../tests/shop")
}
fn specs(at: &Path, out: &mut Vec<(String, String)>) {
    for e in fs::read_dir(at).unwrap().map(|e| e.unwrap().path()) {
        if e.is_dir() {
            specs(&e, out);
        } else {
            let name = e.strip_prefix(root()).unwrap().to_string_lossy().replace('\\', "/");
            out.push((name, fs::read_to_string(&e).unwrap().replace("\r\n", "\n")));
        }
    }
}
/// The shop, with one sentence of one file written otherwise.
fn shop(changed: &[(&str, &str, &str)]) -> Project {
    let mut files = vec![];
    specs(&root().join("specs"), &mut files);
    for (path, from, to) in changed {
        let file = files.iter_mut().find(|f| f.0 == *path).unwrap();
        assert!(file.1.contains(from), "{path} does not say {from}");
        file.1 = file.1.replace(from, to);
    }
    let mut p = Project::from_files(&files.into_iter().collect());
    p.apps = ["api", "web", "mobile"].map(String::from).to_vec();
    p
}
fn said(p: &Project, errors: bool) -> Vec<String> {
    check::all(p).into_iter().filter(|f| f.error == errors).map(|f| f.message).collect()
}
fn holds(all: &[String], what: &str) {
    assert!(all.iter().any(|m| m.contains(what)), "{what}\n{all:#?}");
}
const PLACE: &str = "specs/bricks/contract/place-an-order.md";
const LINE: &str = "specs/bricks/data/line.md";
const BASKET: &str = "specs/bricks/data/basket-line.md";
const ORDER: &str = "specs/bricks/data/order.md";
const AMOUNT: &str = "specs/bricks/data/amount.md";

#[test]
fn every_type_says_its_limits() {
    let integer = |min, max| match shape::read(&format!("integer, {min} to {max}")).unwrap().shape {
        Shape::Integer { room, .. } => room,
        other => panic!("{other:?}"),
    };
    assert_eq!(integer("1", "999"), Room::Small);
    assert_eq!(integer("0", "32768"), Room::Normal);
    assert_eq!(integer("0", "2147483648"), Room::Large);
    assert_eq!(shape::read("text, 1 to 80").unwrap().shape, Shape::Text { min: 1, max: 80 });
    let price = shape::read("decimal, -5.50 to 9999.99, 2 decimals, optional").unwrap();
    assert_eq!(price.shape, Shape::Decimal { min: "-5.50".into(), max: "9999.99".into(), decimals: 2 });
    assert!(price.optional && !price.unique);
    assert_eq!(shape::read("one of paid | sent").unwrap().shape, Shape::Choice { among: vec!["paid".into(), "sent".into()] });
    assert_eq!(shape::read("list of data/line, 1 to 100").unwrap().shape.names(), Some("data/line"));
    for alone in ["yes or no", "date", "time", "datetime", "identifier", "data/order", "identifier, unique"] {
        assert!(shape::read(alone).is_ok(), "{alone}");
    }
}

#[test]
fn a_type_that_leaves_something_to_guess_is_refused() {
    for (typed, why) in [
        ("text", "says its length"),
        ("text, 0 to 80", "at least 1 character"),
        ("text, 80 to 1", "ends before it starts"),
        ("integer", "says its limits"),
        ("integer, 1 to 9.5", "not a pair of limits"),
        ("decimal, 0 to 10", "how many decimals"),
        ("decimal, 0 to 9.999, 2 decimals", "at most 2 decimals"),
        ("decimal, 0 to 9, 0 decimals", "not a number of decimals"),
        ("one of paid", "at least 2 values"),
        ("one of paid | paid", "written twice"),
        ("one of Paid | sent", "is not a value"),
        ("one of paid, sent", "separated by `|`"),
        ("list of data/line", "how many it holds"),
        ("list of text, 1 to 3", "a type with no limit of its own"),
        ("date, 1 to 3", "takes no limit"),
        ("number", "is not a type"),
        ("date, optional, optional", "written twice"),
    ] {
        let e = shape::read(typed).unwrap_err();
        assert!(e.contains(why), "{typed}: {e}");
    }
}

#[test]
fn the_shop_is_sound_and_survives_being_read_and_written() {
    let p = shop(&[]);
    assert_eq!(said(&p, true), [""; 0]);
    let mut files = vec![];
    specs(&root().join("specs/bricks"), &mut files);
    for (path, text) in files {
        let id = path.trim_start_matches("specs/bricks/").trim_end_matches(".md");
        assert_eq!(brick::render(&p.bricks[id]), text, "{path}");
    }
}

#[test]
fn a_contract_leaves_nothing_to_guess() {
    let wrong = shop(&[
        (PLACE, "- effect: changes\n", ""),
        (PLACE, "- called: web, mobile", "- called: web, watch"),
        (PLACE, "`customer` (identifier)", "`customer`"),
        (PLACE, "`order` (data/order)", "`order` (data/parcel)"),
        (PLACE, "`two-articles` (nominal)", "`two-articles` (limit)"),
        (PLACE, "refused with `code-expired`", "refused"),
    ]);
    let errors = said(&wrong, true);
    holds(&errors, "contract/place-an-order.customer says no type");
    holds(&errors, "contract/place-an-order.order is a data/parcel, which does not exist");
    holds(&errors, "contract/place-an-order does not say its effect");
    holds(&errors, "contract/place-an-order has no example that goes well");
    holds(&errors, "names the app `watch`");
    holds(&said(&wrong, false), "may refuse with `code-expired`, and no example shows it");
}

#[test]
fn the_same_field_has_the_same_limits_on_both_sides() {
    let p = shop(&[(PLACE, "text, 4 to 12, optional", "text, 4 to 20, optional")]);
    holds(&said(&p, false), "contract/place-an-order.discount-code is `text, 4 to 20, optional`, and data/order.discount-code");
    let twice = shop(&[
        (LINE, "## Fields\n", "## Fields\n\n- `gift` (one of paper | box): How it is wrapped.\n"),
        (ORDER, "## Fields\n", "## Fields\n\n- `wrapped` (one of box | paper): How all of it is wrapped.\n"),
    ]);
    holds(&said(&twice, false), "are the same choice, box | paper");
}

#[test]
fn data_that_each_need_the_other_first_can_never_be_made() {
    let round = |typed: &str| shop(&[(BASKET, "## Fields\n", &format!("## Fields\n\n- `basket` ({typed}): Where it is.\n"))]);
    holds(&said(&round("data/basket-line"), true), "data/basket-line can never be made");
    assert_eq!(said(&round("data/basket-line, optional"), true), [""; 0]);
}

#[test]
fn a_circle_is_said_once_with_the_way_round() {
    let circles = schema::circles(&shop(&[]));
    assert_eq!(circles.len(), 1, "{circles:?}");
    assert!(circles[0].apps);
    assert_eq!(circles[0].through, ["api", "web"]);
}

#[test]
fn two_branches_that_give_other_limits_cross() {
    let limits = |to: &str| shop(&[(BASKET, "integer, 1 to 999", to)]);
    let found = cross::cross(&shop(&[]), &limits("integer, 1 to 99"), &limits("integer, 1 to 9999"));
    assert!(found.iter().any(|c| c.contradiction && c.message.contains("data/basket-line.quantity")), "{found:?}");
    let sizes = |to: &str| shop(&[(AMOUNT, "99999.99", to)]);
    let found = cross::cross(&shop(&[]), &sizes("999.99"), &sizes("9.99"));
    assert!(found.iter().any(|c| c.contradiction && c.message.contains("data/amount")), "{found:?}");
}

#[test]
fn the_openapi_file_carries_every_limit() {
    let doc: Value = serde_json::from_str(&contract::write(&shop(&[]), Form::Openapi).unwrap()).unwrap();
    let schemas = &doc["components"]["schemas"];
    let quantity = &schemas["BasketLine"]["properties"]["quantity"];
    assert_eq!((&quantity["minimum"], &quantity["maximum"], &quantity["type"]), (&json!(1), &json!(999), &json!("integer")));
    assert_eq!(schemas["OrderState"]["enum"], json!(["to-pay", "paid", "sent", "cancelled"]));
    assert_eq!(schemas["Amount"]["multipleOf"], json!(0.01));
    let place = &doc["paths"]["/place-an-order"]["post"];
    assert_eq!(place["requestBody"]["content"]["application/json"]["schema"]["required"], json!(["customer", "lines"]));
    let refused = &place["responses"]["422"]["content"]["application/json"]["schema"]["properties"]["refusal"]["enum"];
    assert_eq!(*refused, json!(["out-of-stock", "code-expired"]));
}

#[test]
fn the_graphql_file_names_the_same_things() {
    let text = contract::write(&shop(&[]), Form::Graphql).unwrap();
    for line in [
        "enum OrderState {",
        "  TO_PAY",
        "input BasketLineInput {",
        "union PlaceAnOrderResult = PlaceAnOrderDone | PlaceAnOrderRefused",
        "(1 to 999)",
        "type Mutation {",
    ] {
        assert!(text.contains(line), "{line}\n{text}");
    }
}

#[test]
fn a_file_is_only_written_from_sound_contracts() {
    let e = contract::write(&shop(&[(PLACE, "- effect: changes\n", "")]), Form::Openapi).unwrap_err();
    assert!(e.contains("have to be corrected first"), "{e}");
    assert!(contract::write(&Project::from_files(&BTreeMap::new()), Form::Openapi).unwrap_err().contains("no contract yet"));
}
