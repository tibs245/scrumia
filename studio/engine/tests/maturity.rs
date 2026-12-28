#![allow(clippy::unwrap_used, clippy::expect_used)] // 2026-12-27: a test that cannot go on fails here, helpers included.

//! What may be looked at beyond what the specs ask, and that nothing asked changes with it.

use scrumia_spec::assessment::Status;
use scrumia_spec::maturity::{self, levels_of, Bug, Chosen, Level, Recent};
use scrumia_spec::project::Files;
use scrumia_spec::{act, brick, check, standing, Project};
use serde_json::{json, Value};

const TILL: &str = "# Till\n\n- area: Shop\n- uses: constraint/names\n- implemented: web\n- impact: 3\n\n## Why\n\n- `value`: For whoever pays.\n\n## Rules\n\n- `token` answers `security`: A token expires after an hour.\n\n### log answers `observability`, `errors`: What is kept\n\n- `kept`: Each refusal is kept.\n\n## Criteria\n\n- `expired` (limit) proves `token`, `kept`: Given an old token, when it is used, then it is refused and kept. Test: `a_test`.\n";
const NAMES: &str =
    "# Names\n\n## Why\n\n- `protects`: Nobody is lost.\n\n## Rules\n\n- `short` answers `accessibility`: A name is short.\n\n## Assessment\n\n- `accessibility` (treated): Impact 2, probability 4.\n";
const ASSESSED: &str = "\n## Assessment\n\n- `security` (treated): Probability 2.\n- `performance` (ignored): Proof of concept. Impact 4, probability 4.\n- `personal-data` (irrelevant): Nothing about anyone is kept.\n- `confirmed`: A. Person, 2027-01-05. feature/till@00000000, constraint/names@11111111.\n";

fn project(till: &str) -> Project {
    let files =
        [("feature/till", till), ("constraint/names", NAMES), ("feature/other", "# Other\n\n- area: Office\n\n## Why\n\n- `value`: x\n")];
    let mut files: Files = files.into_iter().map(|(id, t)| (format!("specs/bricks/{id}.md"), t.to_string())).collect();
    files
        .insert("specs/areas.md".into(), "# Areas\n\n- house Shop (gold): What is sold\n- wrench Office (green): What is counted\n".into());
    let mut p = Project::from_files(&files);
    p.apps = vec!["web".into()];
    assert!(p.unreadable.is_empty(), "{:?}", p.unreadable);
    p
}
fn assessed() -> String {
    format!("{TILL}{ASSESSED}")
}
fn chosen(params: Value) -> Chosen {
    let one = |name: &str| (name.to_string(), json!({ "title": name, "asks": "?" }));
    let offered = ["security", "performance", "observability", "errors", "accessibility", "personal-data"].map(one).into_iter().collect();
    let (chosen, wrong) = Chosen::read("scrumia-maturity", &offered, &params);
    assert!(wrong.is_empty(), "{wrong:?}");
    chosen
}
fn all_on() -> Value {
    json!({ "aspects": { "security": true, "performance": true, "observability": true, "errors": true, "accessibility": true, "personal-data": true } })
}

#[test]
fn an_assessment_survives_being_read_and_written() {
    let (b, problems) = brick::parse("feature/till", &assessed());
    assert!(problems.is_empty(), "{problems:?}");
    assert_eq!(brick::render(&b), assessed());
    assert_eq!(b.assessment[1].reason, "Proof of concept.");
    assert_eq!(b.confirmed.unwrap().who, "A. Person");
}

#[test]
fn an_aspect_set_aside_says_why() {
    let wrong = |line: &str| brick::parse("feature/till", &format!("{TILL}\n## Assessment\n\n- {line}\n")).1.join(" ");
    assert!(wrong("`performance` (ignored): Impact 1, probability 1.").contains("say why"));
    assert!(wrong("`performance` (irrelevant):").contains("say why"));
    assert!(wrong("`performance` (later): x").contains("treated, ignored, irrelevant"));
    assert!(wrong("`performance` (ignored): Too dear. Impact 5, probability 1.").contains("from 1 to 4"));
    assert!(wrong("`confirmed`: Someone.").contains("a confirmation is"));
    assert_eq!(wrong("`performance` (ignored): The Impact of this is small."), "");
}

#[test]
fn a_risk_nobody_assessed_is_unknown_and_never_low() {
    let (c, p) = (chosen(all_on()), project(&assessed()));
    let all = maturity::measure(&p, &c);
    let m = &all.bricks["feature/till"];
    let of = |name: &str| m.aspects.iter().find(|a| a.aspect == name).unwrap();
    assert_eq!((of("security").status, of("security").risk, of("security").rules.join(" ")), (Some(Status::Treated), 6, "token".into()));
    assert_eq!((of("observability").risk, of("observability").rules.join(" ")), (0, "kept".into()), "treated is not assessed");
    // The brick it includes answers, and keeps its own risk.
    assert_eq!((of("accessibility").by.join(" "), of("accessibility").risk), ("constraint/names".into(), 0));
    assert_eq!(m.included, [("constraint/names".to_string(), 8)]);
    assert_eq!((m.highest, m.risks, m.unknown, m.accepted), (16, 2, 2, 1));
    let bare = maturity::measure(&project(TILL), &c);
    assert_eq!((bare.bricks["feature/till"].highest, bare.bricks["feature/till"].unknown), (0, 5));
}

#[test]
fn what_is_required_is_the_same_with_or_without_an_assessment() {
    let (bare, full) = (project(TILL), project(&assessed()));
    let said = |p: &Project| {
        let found = check::all(p);
        let s = &standing::all(p, &found)["feature/till"];
        (serde_json::to_value(s).unwrap(), found.iter().map(|f| f.message.clone()).collect::<Vec<_>>())
    };
    assert_eq!(said(&bare), said(&full));
    assert_eq!(maturity::measure(&full, &chosen(all_on())).bricks["feature/till"].accepted, 1);
}

#[test]
fn an_aspect_switched_off_is_neither_listed_nor_counted() {
    let c = chosen(json!({ "aspects": { "security": true, "personal-data": false, "dark-mode": "Is it readable in the dark?" } }));
    assert_eq!(c.aspects.iter().map(|a| a.title.as_str()).collect::<Vec<_>>(), ["security", "Dark mode"]);
    let all = maturity::measure(&project(&assessed()), &c).bricks["feature/till"].clone();
    assert_eq!((all.aspects.len(), all.unknown), (2, 1));
    // Known and off is silent; a word that is no aspect at all is said.
    assert!(all.incoherent.is_empty(), "{:?}", all.incoherent);
    let odd = project(&assessed().replace("`security` (treated)", "`secrity` (treated)"));
    assert_eq!(maturity::measure(&odd, &c).bricks["feature/till"].incoherent, ["`secrity` is no aspect of this project"]);
}

#[test]
fn only_the_chosen_areas_are_measured() {
    let of = |areas: Value| {
        let c = chosen(json!({ "aspects": { "security": true }, "areas": areas }));
        maturity::measure(&project(TILL), &c).bricks.into_keys().collect::<Vec<_>>()
    };
    assert_eq!(of(Value::Null), ["constraint/names", "feature/other", "feature/till"]);
    assert_eq!(of(json!(["Office"])), ["feature/other"]);
    assert_eq!(of(json!("Shop, ")), ["constraint/names", "feature/till"]);
    let c = chosen(json!({ "aspects": { "security": true }, "areas": ["Shoop"] }));
    assert!(maturity::lost_areas(&project(TILL), &c)[0].contains("`Shoop`"));
}

#[test]
fn a_module_that_is_not_set_up_measures_nothing() {
    let c = chosen(json!({}));
    assert!(!c.ready && maturity::measure(&project(&assessed()), &c).bricks.is_empty());
}

#[test]
fn a_rule_on_an_aspect_set_aside_is_said_and_is_no_error() {
    let odd = assessed().replace("`security` (treated): Probability 2.", "`security` (ignored): Too early.");
    let p = project(&odd);
    let m = maturity::measure(&p, &chosen(all_on())).bricks["feature/till"].clone();
    assert!(m.incoherent[0].contains("`security` is ignored, and yet a rule answers it: `token`"));
    assert!(!check::all(&p).iter().any(|f| f.message.contains("security")));
}

#[test]
fn a_confirmation_holds_until_a_brick_changes() {
    let at = std::env::temp_dir().join(format!("scrumia-maturity-{}", std::process::id()));
    let write = |id: &str, text: &str| {
        let file = at.join(format!("specs/bricks/{id}.md"));
        std::fs::create_dir_all(file.parent().unwrap()).unwrap();
        std::fs::write(file, text).unwrap();
    };
    write("feature/till", &assessed());
    write("constraint/names", NAMES);
    let changed = || {
        let p = Project::open(&at).unwrap();
        maturity::measure(&p, &chosen(all_on())).bricks["feature/till"].changed.clone()
    };
    assert_eq!(changed(), ["feature/till", "constraint/names"]);
    act::confirm(&at, "feature/till", "Ada  L.").unwrap();
    assert!(changed().is_empty());
    // Assessing again is not a change of what is assessed.
    write("constraint/names", &NAMES.replace("probability 4", "probability 1"));
    assert!(changed().is_empty());
    write("constraint/names", &NAMES.replace("is short", "is very short"));
    assert_eq!(changed(), ["constraint/names"]);
    write("feature/till", "# Till\n\n## Why\n\n- `value`: x\n");
    assert!(act::confirm(&at, "feature/till", "Ada").unwrap_err().contains("Nothing is assessed"));
    std::fs::remove_dir_all(&at).unwrap();
}

fn bug(feature: &str, impact: Option<u8>, probability: Option<u8>) -> Bug {
    Bug { features: vec![feature.into()], impact, probability, ..Bug::default() }
}

#[test]
fn bugs_of_the_last_days_say_how_stable_a_feature_is() {
    let few = |f: &str, n: usize| (0..n).map(|_| bug(f, Some(1), Some(2))).collect::<Vec<_>>();
    let r = Recent::of([few("feature/a", 1), few("feature/b", 2), few("feature/c", 3)].concat(), None);
    let of = |f: &str| r.level(f);
    assert_eq!(
        [of("feature/a"), of("feature/b"), of("feature/c"), of("feature/d")],
        [Level::Watch, Level::Shaky, Level::Unstable, Level::Stable]
    );
}

#[test]
fn one_grave_bug_makes_a_feature_unstable() {
    assert_eq!(Recent::of(vec![bug("feature/a", Some(3), Some(3))], None).level("feature/a"), Level::Unstable);
    assert_eq!(Recent::of(vec![bug("feature/a", Some(4), None)], None).level("feature/a"), Level::Watch);
}

#[test]
fn tickets_that_cannot_be_read_never_read_as_stable() {
    for (answer, why) in [
        (r#"{"ok":false,"error":"no network"}"#, "no network"),
        ("oops", "could not be read"),
        (r#"{"ok":true,"truncated":true,"bugs":[]}"#, "only some"),
    ] {
        let r = Recent::read(answer);
        assert_eq!(r.level("feature/a"), Level::Unknown);
        assert!(r.unread.unwrap().contains(why));
    }
    let said = r#"{"ok":true,"truncated":false,"bugs":[{"number":4,"title":"x","state":"open","features":["feature/a"],"impact":3,"probability":3}]}"#;
    assert_eq!(Recent::read(said).level("feature/a"), Level::Unstable);
}

#[test]
fn the_levels_of_a_bug_are_two_lines_of_its_ticket() {
    assert_eq!(levels_of("It breaks\n**Impact:** 3\n- Probability: 2\n"), (Some(3), Some(2)));
    assert_eq!(levels_of("Impact: high\nThe probability: 2"), (None, None));
}
