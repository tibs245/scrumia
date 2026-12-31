#![allow(clippy::unwrap_used, clippy::expect_used)] // 2026-12-27: a test that cannot go on fails here, helpers included.

//! The board of a project, on a GitHub played by a small server that writes down what it is asked.

use scrumia_spec::board::{self, Place};
use scrumia_spec::github::{self, GitHub};
use scrumia_spec::maturity::Level;
use serde_json::{json, Value};
use std::io::{BufRead, BufReader, Read, Write};
use std::net::TcpListener;
use std::sync::{Arc, Mutex};

type Heard = Arc<Mutex<Vec<(String, Value)>>>;

/// Answers each call with the next of `said`, the last one for ever.
fn played(said: Vec<(u16, Value)>) -> (GitHub, Heard) {
    let at = TcpListener::bind("127.0.0.1:0").unwrap();
    let github = GitHub { address: format!("http://{}", at.local_addr().unwrap()), key: Some("secret-of-the-test".into()) };
    let heard = Heard::default();
    let all = heard.clone();
    std::thread::spawn(move || {
        for (n, stream) in at.incoming().enumerate() {
            let mut stream = stream.unwrap();
            let mut from = BufReader::new(stream.try_clone().unwrap());
            let mut head = String::new();
            while from.read_line(&mut head).unwrap() > 2 {}
            let size = head.to_lowercase().split("content-length: ").nth(1).map_or(0, |n| n.split("\r\n").next().unwrap().parse().unwrap());
            let mut body = vec![0; size];
            from.read_exact(&mut body).unwrap();
            all.lock().unwrap().push((head, serde_json::from_slice(&body).unwrap_or_default()));
            let (status, said) = &said[n.min(said.len() - 1)];
            let said = said.to_string();
            write!(stream, "HTTP/1.1 {status} X\r\ncontent-length: {}\r\nconnection: close\r\n\r\n{said}", said.len()).unwrap();
        }
    });
    (github, heard)
}
fn page(total: usize, next: Option<&str>, nodes: Vec<Value>) -> (u16, Value) {
    let items = json!({ "totalCount": total, "pageInfo": { "hasNextPage": next.is_some(), "endCursor": next }, "nodes": nodes });
    (200, json!({ "data": { "repositoryOwner": { "projectV2": { "items": items } } } }))
}
fn card(number: u64, status: &str, more: Value) -> Value {
    let mut content = json!({
        "__typename": "Issue", "number": number, "title": format!("Ticket {number}"), "body": "", "state": "OPEN", "stateReason": null,
        "url": format!("https://github.com/acme/shop/issues/{number}"), "milestone": null, "labels": { "nodes": [] },
    });
    content.as_object_mut().unwrap().extend(more.as_object().unwrap().clone());
    json!({ "isArchived": false, "fieldValueByName": { "name": status }, "content": content })
}
fn labels(name: &str, color: &str) -> Value {
    json!({ "labels": { "nodes": [{ "name": name, "color": color }] } })
}
fn place() -> Place {
    Place::read(&json!({ "project_number": 6, "columns": ["Backlog", "Doing", "Done"] }), "acme/shop").unwrap()
}
fn columns(b: &board::Board) -> Vec<(&str, Vec<u64>)> {
    b.columns.iter().map(|c| (c.name.as_str(), c.tickets.iter().filter_map(|t| t.number).collect())).collect()
}

#[test]
fn a_board_is_read_page_after_page() {
    let first: Vec<_> = (1..=100).map(|n| card(n, "Backlog", json!({}))).collect();
    let last = json!({ "body": "Brick: `feature/basket`", "milestone": { "title": "Sprint 2", "dueOn": "2027-01-22T00:00:00Z" }, "labels": { "nodes": [{ "name": "bug", "color": "d73a4a" }] } });
    let (github, heard) = played(vec![page(101, Some("next"), first), page(101, None, vec![card(101, "doing", last)])]);
    let b = board::read(&github, &place(), false).unwrap();
    assert_eq!((b.read, b.total), (101, 101));
    assert_eq!(columns(&b)[1], ("Doing", vec![101]));
    let t = &b.columns[1].tickets[0];
    assert_eq!((t.milestone.as_deref(), t.due.as_deref()), (Some("Sprint 2"), Some("2027-01-22T00:00:00Z")));
    assert_eq!((t.labels.as_slice(), t.bricks.as_slice()), (["bug".to_string()].as_slice(), ["feature/basket".to_string()].as_slice()));
    assert!(b.holds("https://github.com/acme/shop/issues/101") && !b.holds("https://github.com/acme/shop/issues/102"));
    let heard = heard.lock().unwrap();
    let asked: Vec<_> = heard.iter().map(|(_, x)| x["variables"].clone()).collect();
    let of = |after: Value| json!({ "owner": "acme", "number": 6, "after": after });
    assert_eq!(asked, [of(Value::Null), of(json!("next"))]);
    assert!(heard.iter().all(|(head, _)| head.to_lowercase().contains("authorization: bearer secret-of-the-test\r\n")));
}

#[test]
fn a_board_keeps_the_trackers_columns_and_says_what_it_lacks() {
    let all = vec![
        card(1, "New one", labels("odd", "red;}")),
        card(2, "doing", json!({ "url": "javascript:alert(1)" })),
        card(3, "Backlog", json!({ "state": "CLOSED", "stateReason": "NOT_PLANNED" })),
        card(4, "Done", json!({ "state": "CLOSED", "stateReason": "COMPLETED" })),
        card(5, "Done", json!({ "state": "CLOSED", "stateReason": "DUPLICATE" })),
        card(6, "Done", json!({ "state": "CLOSED", "labels": { "nodes": [{ "name": "discussion", "color": "c2e0c6" }] } })),
        json!({ "isArchived": true, "fieldValueByName": null, "content": null }),
        json!({ "isArchived": false, "fieldValueByName": null, "content": null }),
        json!({ "isArchived": false, "fieldValueByName": null, "content": { "__typename": "DraftIssue", "title": "Only an idea", "body": "" } }),
    ];
    let (github, _) = played(vec![page(9, None, all)]);
    let b = board::read(&github, &place(), false).unwrap();
    // Finished tickets not asked for are not shown as an empty column.
    assert_eq!(columns(&b), [("Backlog", vec![]), ("Doing", vec![2]), ("New one", vec![1]), ("(no status)", vec![])]);
    assert_eq!(b.columns[3].tickets[0].title, "Only an idea");
    assert_eq!(b.closed.iter().filter_map(|t| t.number).collect::<Vec<_>>(), [3]);
    assert_eq!((b.read, b.total), (4, 5), "one card is hidden from this key: the reading is partial, and says so");
    assert!(b.colours.is_empty(), "what is not a colour is left out");
    assert!(!b.holds("javascript:alert(1)"));
    let b = board::read(&github, &place(), true).unwrap();
    assert_eq!(columns(&b)[2], ("Done", vec![4]));
    assert_eq!(b.closed.iter().filter_map(|t| t.number).collect::<Vec<_>>(), [3, 5], "given up, although GitHub put it in the last column");
    assert_eq!(b.discussions.iter().filter_map(|t| t.number).collect::<Vec<_>>(), [6]);
    assert_eq!((b.read, b.total), (7, 8));
}

#[test]
fn without_a_key_the_studio_says_what_to_do() {
    let (mut github, heard) = played(vec![
        (200, json!({ "errors": [{ "type": "INSUFFICIENT_SCOPES", "message": "x" }] })),
        (401, json!({})),
        (200, json!({ "data": { "repositoryOwner": { "projectV2": null } }, "errors": [{ "type": "NOT_FOUND" }] })),
        (502, json!({})),
    ]);
    for expected in ["lacks the right `read:project`", "refused the key", "no board number 6 for `acme`", "it said 502"] {
        let said = board::read(&github, &place(), false).unwrap_err();
        assert!(said.contains(expected) && !said.contains("secret-of-the-test"), "{said}");
    }
    github.key = None;
    assert!(board::read(&github, &place(), false).unwrap_err().contains("holds no key"));
    assert_eq!(heard.lock().unwrap().len(), 4, "nothing is sent without a key");
}

#[test]
fn the_configuration_says_which_board() {
    let read = |params: Value, repository: &str| Place::read(&params, repository);
    let p = read(json!({ "project_number": "12", "owner": "ana", "board": { "flow": { "done": "Livré" } } }), "acme/shop").unwrap();
    assert_eq!((p.owner.as_str(), p.number, p.done.as_str()), ("ana", 12, "Livré"));
    assert!(read(json!({}), "acme/shop").unwrap_err().contains("project_number"));
    assert!(read(json!({ "project_number": 1 }), "").unwrap_err().contains("project.repo"));
}

fn issue(number: u64, at: &str, label: &str, body: &str) -> Value {
    json!({ "number": number, "title": format!("Bug {number}"), "url": null, "body": body, "stateReason": null, "createdAt": at, "labels": { "nodes": [{ "name": label, "color": "d73a4a" }] } })
}
fn issues(next: Option<&str>, nodes: Vec<Value>) -> (u16, Value) {
    (
        200,
        json!({ "data": { "repository": { "issues": { "pageInfo": { "hasNextPage": next.is_some(), "endCursor": next }, "nodes": nodes } } } }),
    )
}

#[test]
fn the_bugs_of_the_last_hours_are_read_from_the_tickets_not_the_board() {
    // 2027-01-06T10:00:00Z, so since 2027-01-01T10:00:00Z.
    let now = 1_799_229_600;
    let mut dropped = issue(4, "2027-01-05T10:00:00Z", "bug", "feature/till");
    dropped["stateReason"] = json!("NOT_PLANNED");
    let first = vec![
        issue(9, "2027-01-06T09:00:00Z", "type: bug", "Brick: `feature/till`, data/amount\nImpact: 3\nProbability: 3"),
        issue(8, "2027-01-06T08:00:00Z", "debug", "feature/till"),
        issue(7, "2027-01-06T07:00:00Z", "f/bug-report", "feature/bug-report"),
        dropped,
    ];
    let last = vec![issue(3, "2027-01-01T10:00:00Z", "bug", "feature/basket"), issue(2, "2027-01-01T09:59:59Z", "bug", "feature/old")];
    let (github, heard) = played(vec![issues(Some("next"), first), issues(Some("more"), last)]);
    let r = board::recent(&github, &place(), now);
    assert_eq!(
        heard.lock().unwrap()[0].1["variables"],
        json!({ "owner": "acme", "name": "shop", "since": "2027-01-01T10:00:00Z", "after": null })
    );
    assert_eq!(heard.lock().unwrap().len(), 2, "it stops at the first one that is too old");
    assert_eq!(r.bugs.iter().filter_map(|b| b.number).collect::<Vec<_>>(), [9, 3]);
    assert_eq!(r.bugs[0].features, ["feature/till"]);
    let of = |f: &str| r.level(f);
    assert_eq!([of("feature/till"), of("feature/basket"), of("feature/old")], [Level::Unstable, Level::Watch, Level::Stable]);

    let (github, _) = played(vec![(502, json!({}))]);
    let r = board::recent(&github, &place(), now);
    assert!(r.unread.is_some() && r.level("feature/till") == Level::Unknown);
}

// Proposing a branch

fn pull(number: u64, on: &str) -> Value {
    json!({ "number": number, "title": "T", "html_url": format!("https://github.com/acme/shop/pull/{number}"), "draft": true, "state": "open", "head": { "ref": on }, "base": { "ref": "main" } })
}

#[test]
fn a_branch_is_proposed_as_a_draft_and_found_again() {
    let (github, heard) = played(vec![(201, pull(7, "a")), (200, json!([pull(3, "another"), pull(7, "a")])), (200, json!([]))]);
    assert_eq!(github.propose("acme/shop", "a", "main", "--web", "line\nnext"), Ok("https://github.com/acme/shop/pull/7".into()));
    let found = serde_json::to_value(github.proposed("acme/shop", "a").unwrap()).unwrap();
    let expected =
        json!({ "number": 7, "title": "T", "url": "https://github.com/acme/shop/pull/7", "draft": true, "state": "OPEN", "into": "main" });
    assert_eq!(found, expected);
    assert_eq!(github.proposed("acme/shop", "a"), Ok(None));
    let heard = heard.lock().unwrap();
    assert!(heard[0].0.starts_with("POST /repos/acme/shop/pulls "), "{}", heard[0].0);
    assert_eq!(heard[0].1, json!({ "title": "--web", "body": "line\nnext", "head": "a", "base": "main", "draft": true }));
    assert!(heard[1].0.starts_with("GET /repos/acme/shop/pulls?state=open&head=acme"), "{}", heard[1].0);
}

#[test]
fn a_refusal_says_what_to_do() {
    let taken = json!({ "message": "Validation Failed", "errors": [{ "message": "A pull request already exists for acme:a." }] });
    let (mut github, heard) =
        played(vec![(401, json!({})), (403, json!({ "message": "x" })), (404, json!({})), (422, taken), (500, json!({}))]);
    for expected in
        ["refused the key", "says which rights it needs", "says which rights it needs", "already exists for acme:a", "it said 500"]
    {
        let said = github.propose("acme/shop", "a", "main", "T", "").unwrap_err();
        assert!(said.contains(expected) && !said.contains("secret-of-the-test"), "{said}");
    }
    github.key = None;
    assert!(github.proposed("acme/shop", "a").unwrap_err().contains("holds no key"));
    assert_eq!(heard.lock().unwrap().len(), 5, "nothing is sent without a key");
}

#[test]
fn a_key_says_who_it_speaks_for() {
    let (github, heard) = played(vec![(200, json!({ "login": "ana" })), (401, json!({}))]);
    assert_eq!(github.who(), Ok("ana".into()));
    assert!(github.who().unwrap_err().contains("refused the key"));
    assert!(heard.lock().unwrap()[0].0.to_lowercase().contains("authorization: bearer secret-of-the-test"));
    for wrong in ["", "  ", "two words", "clé"] {
        assert_eq!(github::filled(wrong.into()), None, "{wrong}");
    }
    assert_eq!(github::filled(" ghp_x\n".into()), Some("ghp_x".into()));
}
