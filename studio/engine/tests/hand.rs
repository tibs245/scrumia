#![allow(clippy::unwrap_used, clippy::expect_used)] // 2026-12-27: a test that cannot go on fails here, helpers included.

use scrumia_spec::edit::Edits;
use scrumia_spec::hand::{self, AreaDraft, Draft};
use scrumia_spec::project::Files;
use scrumia_spec::{brick, check, studio, summary, Project};
use serde_json::{json, Value};

const QUEUE: &str = "# One queue\n\n- icon: list\n\n## Why\n\n- `protects`: Nothing is lost.\n\n## Rules\n\n- `kept` [BR-1]: Writes go through one queue.\n- `two`: Two processes are not protected.\n";
const INBOX: &str = "# Inbox\n\n- area: Work\n- uses: constraint/queue\n- leads: feature/roadmap (choosing the roadmap)\n- reached: start\n- sketch: sketches/inbox.html\n\n## Why\n\n- `value`: Questions wait for the person.\n\n## Rules\n\n- `oldest-first`: The oldest question comes first.\n- `counted`: The number of questions is shown.\n\n## Criteria\n\n- `kept-all` (limit): Given two questions, when parked at once, then both show. Test: none automated, read by hand.\n";
const ROADMAP: &str = "# Roadmap\n\n- area: Work\n- uses: constraint/queue\n- overwrite: constraint/queue.two (alone)\n\n## Why\n\n- `value`: Sprints are read in order.\n\n## Rules\n\n- `alone`: One process writes the roadmap.\n\n## Criteria\n\n- `ordered`: Given two sprints, when read, then the first comes first. Test: none automated, read by hand.\n";
const TOLD: &str = "# File d'attente\n\n- `kept`: Une seule file.\n- `two, protects`: Deux programmes ne sont pas protégés.\n";
const JOURNEY: &str = "specs/journeys/answer.md";

fn files(extra: &[(&str, &str)]) -> Files {
    let base = [
        ("specs/areas.md", "# The areas\n\n- flag Work (pink): What moves.\n"),
        ("specs/languages.md", "# The languages\n\n- en English (main)\n- fr Français\n"),
        ("specs/bricks/constraint/queue.md", QUEUE),
        ("specs/bricks/feature/inbox.md", INBOX),
        ("specs/bricks/feature/roadmap.md", ROADMAP),
        ("specs/summaries/fr/constraint/queue.md", TOLD),
        ("specs/summaries/fr/navigation.md", "- `feature/inbox > feature/roadmap`: en choisissant la feuille de route\n"),
        ("specs/sketches/inbox.html", "<p data-rule=\"oldest-first\">a</p><p data-rule=\"counted\">b</p>"),
    ];
    base.iter().chain(extra).map(|(p, t)| (p.to_string(), t.to_string())).collect()
}

/// A brick as the screen has it, ready to be changed.
fn shown(files: &Files, id: &str) -> Value {
    let p = Project::from_files(files);
    let view = serde_json::to_value(studio::view(&p, &Default::default())).unwrap();
    let b = view["bricks"].as_array().unwrap().iter().find(|b| b["id"] == id).unwrap().clone();
    let source = &p.bricks[id];
    let facts: Vec<_> = source
        .facts
        .iter()
        .map(|f| json!({ "name": f.name, "view": f.view, "case": f.case, "group": f.group, "proves": f.proves, "text": f.text }))
        .collect();
    json!({
        "id": id, "mark": b["mark"], "title": b["title"], "icon": b["icon"], "area": b["area"], "uses": b["uses"],
        "overwrites": b["overwrites"], "leads": b["leads"], "reached": b["reached"], "shape": source.shape,
        "effect": b["effect"], "provided": b["provided"], "called": b["called"], "facts": facts, "parts": b["parts"], "groups": b["groups"],
    })
}
fn drafts(all: &[Value]) -> Vec<Draft> {
    all.iter().map(|x| serde_json::from_value(x.clone()).unwrap()).collect()
}
fn write(files: &Files, all: &[Value]) -> Result<Edits, String> {
    hand::written(&Project::from_files(files), files, &drafts(all))
}
fn after(files: &Files, edits: &Edits) -> Files {
    let mut next = files.clone();
    next.extend(edits.written.iter().cloned());
    next.retain(|f, _| !edits.removed.contains(f));
    next
}
fn names(edits: &Edits) -> Vec<&str> {
    edits.written.iter().map(|(f, _)| f.as_str()).collect()
}

#[test]
fn the_specs_of_these_tests_hold() {
    let p = Project::from_files(&files(&[]));
    let errors: Vec<_> = check::all(&p).into_iter().filter(|f| f.error).collect();
    assert!(errors.is_empty(), "{errors:?}");
}

#[test]
fn a_brick_written_back_as_it_was_changes_nothing() {
    let files = files(&[]);
    for id in ["constraint/queue", "feature/inbox", "feature/roadmap"] {
        assert_eq!(write(&files, &[shown(&files, id)]).unwrap(), Edits::default(), "{id}");
    }
}

#[test]
fn no_brick_of_this_repository_moves_when_it_is_written_back() {
    let files = Project::files(std::path::Path::new(concat!(env!("CARGO_MANIFEST_DIR"), "/../.."))).unwrap();
    for (id, b) in &Project::from_files(&files).bricks {
        let was = &files[&format!("specs/bricks/{id}.md")];
        let now = brick::in_order(was, &brick::render(b));
        let moved = now.lines().zip(was.lines()).find(|(a, b)| a != b);
        assert!(now == *was, "{id}: {moved:?}");
    }
}

#[test]
fn a_file_keeps_its_own_order_and_a_new_part_finds_its_place() {
    let was =
        "# A\n\n- area: X\n- icon: map\n- uses: constraint/c (z = \"1\", a = \"2\")\n\n## Data\n\n- `d`: D.\n\n## Rules\n\n- `r`: R.\n";
    let now = "# B\n\n- icon: map\n- area: X\n- uses: constraint/c (a = \"2\", z = \"1\")\n- reached: start\n\n## Rules\n\n- `r`: R.\n\n## Data\n\n- `d`: D2.\n\n## Criteria\n\n- `c`: C.\n";
    let kept = "# B\n\n- area: X\n- icon: map\n- uses: constraint/c (z = \"1\", a = \"2\")\n- reached: start\n\n## Data\n\n- `d`: D2.\n\n## Criteria\n\n- `c`: C.\n\n## Rules\n\n- `r`: R.\n";
    assert_eq!(brick::in_order(was, now), kept);
}

#[test]
fn a_sentence_changes_in_its_file_alone_and_keeps_its_former_identifiers() {
    let files = files(&[]);
    let mut b = shown(&files, "constraint/queue");
    b["facts"][1]["text"] = json!("Writes go through\n  one queue, in order.");
    let edits = write(&files, &[b]).unwrap();
    assert_eq!(names(&edits), ["specs/bricks/constraint/queue.md"]);
    assert!(edits.written[0].1.contains("- `kept` [BR-1]: Writes go through one queue, in order.\n"));
}

#[test]
fn what_changed_meanwhile_is_not_written_over() {
    let files = files(&[]);
    let b = shown(&files, "constraint/queue");
    let mut later = files.clone();
    later.insert("specs/bricks/constraint/queue.md".into(), QUEUE.replace("One queue", "A single queue"));
    assert!(write(&later, std::slice::from_ref(&b)).unwrap_err().contains("changed since you read it"));
    // Its summary is part of what was on screen.
    let mut later = files.clone();
    later.insert("specs/summaries/fr/constraint/queue.md".into(), TOLD.replace("Une seule", "Une"));
    assert!(write(&later, &[b]).unwrap_err().contains("changed since you read it"));
}

#[test]
fn a_new_brick_and_the_one_that_relies_on_it_are_written_together() {
    let files = files(&[]);
    let new = json!({ "id": "mechanism/reminder", "title": "Reminder", "facts": [
        { "name": "serves", "view": "Why", "text": "Nobody forgets a question." },
        { "name": "each-morning", "view": "Rules", "text": "A reminder leaves each morning." },
    ] });
    let mut b = shown(&files, "feature/inbox");
    b["uses"].as_array_mut().unwrap().push(json!({ "id": "mechanism/reminder" }));
    assert!(write(&files, &[b.clone()]).unwrap_err().contains("mechanism/reminder, which does not exist"));
    let edits = write(&files, &[new.clone(), b]).unwrap();
    assert_eq!(names(&edits), ["specs/bricks/feature/inbox.md", "specs/bricks/mechanism/reminder.md"]);
    let mut twice = new;
    twice["id"] = json!("constraint/queue");
    assert_eq!(write(&files, &[twice.clone()]).unwrap_err(), "constraint/queue already exists");
    twice["id"] = json!("mechanism/Réveil");
    assert!(write(&files, &[twice]).unwrap_err().contains("is not a name"));
}

#[test]
fn a_rule_renamed_is_followed_wherever_it_is_named() {
    let files = files(&[(
        JOURNEY,
        "# Answer\n\n- who: Anyone\n- goal: Settle it\n\n## Steps\n\n- `feature/inbox.oldest-first`: Reads the first question.\n- `feature/roadmap`: Sees what comes next.\n",
    )]);
    let mut queue = shown(&files, "constraint/queue");
    queue["facts"][2]["name"] = json!("one-process");
    queue["facts"][2]["from"] = json!("constraint/queue.two");
    let next = after(&files, &write(&files, &[queue]).unwrap());
    assert!(next["specs/bricks/feature/roadmap.md"].contains("- overwrite: constraint/queue.one-process (alone)"));
    assert!(next["specs/summaries/fr/constraint/queue.md"].contains("- `one-process, protects`: Deux programmes"));

    let mut inbox = shown(&files, "feature/inbox");
    inbox["facts"][1]["name"] = json!("oldest");
    inbox["facts"][1]["from"] = json!("feature/inbox.oldest-first");
    let next = after(&files, &write(&files, &[inbox]).unwrap());
    assert!(next["specs/sketches/inbox.html"].contains("data-rule=\"oldest\""));
    assert!(next[JOURNEY].contains("- `feature/inbox.oldest`: Reads"));
}

#[test]
fn a_criterion_follows_the_rules_it_proves() {
    let text = "# Pay\n\n- uses: constraint/queue (store = \"it\")\n\n## Why\n\n- `value`: To leave.\n\n## Rules\n\n- `once`: One payment.\n- `total`: The total shows.\n\n## Criteria\n\n- `paid` proves `once`, `total`, `constraint/queue.two`: Given a basket, then once. Test: none automated.\n";
    let files = files(&[("specs/bricks/feature/pay.md", text)]);
    let mut pay = shown(&files, "feature/pay");
    pay["facts"].as_array_mut().unwrap().remove(2);
    pay["facts"][1]["name"] = json!("one-payment");
    pay["facts"][1]["from"] = json!("feature/pay.once");
    let mut queue = shown(&files, "constraint/queue");
    queue["facts"][2]["name"] = json!("one-process");
    queue["facts"][2]["from"] = json!("constraint/queue.two");
    let next = after(&files, &write(&files, &[pay, queue]).unwrap());
    assert!(next["specs/bricks/feature/pay.md"].contains("- `paid` proves `one-payment`, `constraint/queue.one-process`: Given"));
}

#[test]
fn a_group_and_what_a_feature_is_made_of_are_written_from_the_screen() {
    let files = files(&[]);
    let mut b = shown(&files, "feature/inbox");
    b["groups"] = json!([{ "name": "order", "title": "What comes first" }]);
    b["facts"][1]["group"] = json!("order");
    b["parts"] = json!(["feature/roadmap"]);
    let edits = write(&files, std::slice::from_ref(&b)).unwrap();
    let said = &edits.written.iter().find(|(f, _)| f.ends_with("feature/inbox.md")).unwrap().1;
    assert!(said.contains("- part: feature/roadmap\n"), "{said}");
    // What is in no group is read first: a rule after a title would belong to it.
    assert!(
        said.contains("- `counted`: The number of questions is shown.\n\n### order: What comes first\n\n- `oldest-first`: The"),
        "{said}"
    );
    let now = after(&files, &edits);
    assert_eq!(write(&now, &[shown(&now, "feature/inbox")]).unwrap(), Edits::default(), "written once, it stays as it is");
    let p = Project::from_files(&now);
    assert_eq!(p.part_of("feature/roadmap"), Some("feature/inbox"));
}

#[test]
fn a_rule_two_features_need_moves_to_a_brick_both_include() {
    let files =
        files(&[("specs/summaries/fr/feature/inbox.md", "# Boîte\n\n- `counted`: Le nombre est affiché.\n- `value`: On attend.\n")]);
    let mut inbox = shown(&files, "feature/inbox");
    inbox["facts"].as_array_mut().unwrap().remove(2);
    let mut roadmap = shown(&files, "feature/roadmap");
    for b in [&mut inbox, &mut roadmap] {
        b["uses"].as_array_mut().unwrap().push(json!({ "id": "constraint/counted" }));
    }
    let new = json!({ "id": "constraint/counted", "title": "Counted", "facts": [
        { "name": "counted", "view": "Rules", "text": "The number of questions is shown.", "from": "feature/inbox.counted" },
    ] });
    let next = after(&files, &write(&files, &[new, inbox, roadmap]).unwrap());
    assert!(next["specs/sketches/inbox.html"].contains("data-rule=\"constraint/counted.counted\""));
    assert_eq!(next["specs/summaries/fr/constraint/counted.md"], "- `counted`: Le nombre est affiché.\n");
    assert!(!next["specs/summaries/fr/feature/inbox.md"].contains("counted"));
}

#[test]
fn a_rule_taken_away_leaves_its_drawing_and_its_summary() {
    let files = files(&[]);
    let mut inbox = shown(&files, "feature/inbox");
    inbox["facts"].as_array_mut().unwrap().remove(2);
    let next = after(&files, &write(&files, &[inbox]).unwrap());
    assert_eq!(next["specs/sketches/inbox.html"], "<p data-rule=\"oldest-first\">a</p><p>b</p>");
    // Something else counts on this one: it stays until that is settled.
    let mut queue = shown(&files, "constraint/queue");
    queue["facts"].as_array_mut().unwrap().remove(2);
    assert!(write(&files, &[queue]).unwrap_err().contains("constraint/queue.two, which does not exist"));
}

#[test]
fn a_move_taken_away_takes_its_translation_along() {
    let files = files(&[]);
    let mut inbox = shown(&files, "feature/inbox");
    inbox["leads"] = json!([]);
    let next = after(&files, &write(&files, &[inbox]).unwrap());
    assert_eq!(next["specs/summaries/fr/navigation.md"], "");
}

#[test]
fn the_short_reading_is_marked_as_compared_only_where_it_was() {
    let files = files(&[]);
    let mut b = shown(&files, "constraint/queue");
    b["facts"][1]["text"] = json!("Writes go through one queue, in order.");
    b["told"] = json!({ "language": "fr", "title": "File d'attente", "lines": [
        { "facts": ["kept"], "text": "Une seule file, dans l'ordre." },
        { "facts": ["two", "protects"], "text": "Deux programmes ne sont pas protégés." },
    ] });
    let old = |files: &Files| -> Vec<bool> {
        let p = Project::from_files(files);
        summary::of(&p, &p.bricks["constraint/queue"])["fr"].iter().map(|l| l.old).collect()
    };
    let next = after(&files, &write(&files, &[b.clone()]).unwrap());
    assert_eq!(old(&next), [false, true]);
    b["told"]["lines"][1]["read"] = json!(true);
    let next = after(&files, &write(&files, &[b]).unwrap());
    assert_eq!(old(&next), [false, false]);
}

#[test]
fn a_field_renamed_is_followed_in_the_examples() {
    let contract = "# Place an order\n\n- effect: changes\n- provided: api\n\n## Sends\n\n- `code` (text, 1 to 20): The voucher.\n\n## Refusals\n\n- `old-code`: The voucher ended.\n\n## Criteria\n\n- `placed` (nominal): Given a good `code`, when it is sent, then the order is placed. Test: none automated.\n- `late` (limit): Given a voucher that ended, when it is sent, then `old-code` comes back. Test: none automated.\n";
    let files = files(&[("specs/bricks/contract/place.md", contract)]);
    let mut b = shown(&files, "contract/place");
    b["facts"][0]["name"] = json!("voucher");
    b["facts"][0]["from"] = json!("contract/place.code");
    let next = after(&files, &write(&files, &[b]).unwrap());
    assert!(next["specs/bricks/contract/place.md"].contains("Given a good `voucher`"));
}

#[test]
fn what_the_format_cannot_hold_is_refused() {
    let files = files(&[]);
    let with = |change: fn(&mut Value)| {
        let mut b = shown(&files, "feature/inbox");
        change(&mut b);
        write(&files, &[b]).unwrap_err()
    };
    assert!(with(|b| b["facts"][1]["text"] = json!(" ")).contains("has no text"));
    assert!(with(|b| b["title"] = json!("")).contains("no title"));
    assert!(with(|b| b["facts"][2]["name"] = json!("oldest-first")).contains("written twice"));
    assert!(with(|b| b["facts"][1]["case"] = json!("a) b")).contains("feature/inbox: "));
    assert!(with(|b| b["facts"].as_array_mut().unwrap().truncate(3)).contains("has no Criteria"));
    assert!(with(|b| b["mark"] = json!("00000000")).contains("changed since"));
}

#[test]
fn a_brick_goes_once_nothing_relies_on_it() {
    let files = files(&[]);
    let p = Project::from_files(&files);
    assert!(hand::removed(&p, &files, "constraint/queue", None).unwrap_err().contains("feature/inbox, feature/roadmap still rely on it"));
    // The inbox leads to the roadmap: that link has to go first.
    assert!(hand::removed(&p, &files, "feature/roadmap", None).unwrap_err().contains("leads to feature/roadmap, which does not exist"));
    let edits = hand::removed(&p, &files, "feature/inbox", None).unwrap();
    assert_eq!(edits.removed, ["specs/bricks/feature/inbox.md", "specs/sketches/inbox.html"]);
}

#[test]
fn an_area_renamed_keeps_its_features() {
    let files = files(&[("specs/summaries/fr/areas.md", "- `Work`: Travail: Ce qui avance.\n")]);
    let p = Project::from_files(&files);
    let area = |x: Value| hand::area(&p, &files, &serde_json::from_value::<AreaDraft>(x).unwrap());
    let edits = area(json!({ "was": "Work", "name": "Works", "icon": "flag", "colour": "green", "text": "What moves on.",
        "told": { "language": "fr", "name": "Chantiers", "text": "Ce qui avance." } }))
    .unwrap();
    let next = after(&files, &edits);
    assert!(next["specs/areas.md"].contains("- flag Works (green): What moves on.\n"));
    assert!(next["specs/bricks/feature/inbox.md"].contains("- area: Works\n"));
    assert!(next["specs/summaries/fr/areas.md"].starts_with("- `Works` ["));
    let edits = area(json!({ "name": "Shop", "icon": "store", "colour": "gold", "text": "What is sold." })).unwrap();
    assert!(after(&files, &edits)["specs/areas.md"].ends_with("What moves.\n- store Shop (gold): What is sold.\n"));
    assert!(area(json!({ "name": "Work", "icon": "flag", "colour": "gold", "text": "x" })).unwrap_err().contains("already an area"));
    assert!(area(json!({ "name": "Shop", "icon": "flag", "colour": "mauve", "text": "x" })).unwrap_err().contains("needs a name"));
}
