#![allow(clippy::unwrap_used)] // 2026-12-30: a test that cannot go on fails here, helpers included.

//! What the policy answers for a ticket, from the labels it carries.

use composition::{Configuration, Place};
use model_choice::{Choice, Decision, Policy, Refused, Ticket};

/// The policy of a project whose `execution:` is this.
fn policy(name: &str, execution: &str) -> Policy {
    let root = std::env::temp_dir().join(format!("model-choice-{name}-{}", std::process::id()));
    std::fs::create_dir_all(root.join(".scrumia")).unwrap();
    let text = format!("modules: {{acme/tools:team: {{params: {{execution: {execution}}}}}}}\n");
    std::fs::write(root.join(".scrumia/config.yaml"), text).unwrap();
    let place = Place { config: ".scrumia/config.yaml".into(), local: ".scrumia/config.local.yaml".into(), ..Place::of(&root) };
    let read = Configuration::read(&place).unwrap();
    std::fs::remove_dir_all(&root).unwrap();
    Policy::read(&read, "acme/tools:team").unwrap()
}

fn chosen(policy: &Policy, labels: &[&str]) -> Result<Choice, Refused> {
    let ticket = Ticket {
        id: "42".into(),
        shown: "#42".into(),
        issue: Some(42),
        title: "Refund".into(),
        labels: labels.iter().map(ToString::to_string).collect(),
    };
    let (scope, risk) = policy.rated(&ticket);
    policy.choose(Some(&ticket), &scope, &risk)
}

const GRID: &str = "{unlabeled: haiku, unrated_risk: high, matrix: {S: {low: sonnet, high: opus, critical: fable}, XL: {low: split, high: split_or_opus}}}";

/// feature/execution-policy.small-but-critical
#[test]
fn the_risk_is_not_inferred_from_the_size() {
    let choice = chosen(&policy("critical", GRID), &["bug", "scope/S", "risk/critical"]).unwrap();
    assert_eq!((choice.decision, choice.model.as_str(), choice.issue), (Decision::Model, "fable", Some(42)));
}

/// feature/execution-policy.missing-scope-is-said
#[test]
fn a_ticket_without_a_size_runs_on_the_default_and_the_answer_says_so() {
    let choice = chosen(&policy("scope", GRID), &["risk/low"]).unwrap();
    assert_eq!((choice.model.as_str(), choice.scope_rated, choice.scope), ("haiku", false, None));
    assert!(choice.instruction.contains("carried no scope/* label"), "{}", choice.instruction);
}

/// feature/execution-policy.assumed-risk-is-named
#[test]
fn the_risk_that_was_assumed_is_named() {
    let choice = chosen(&policy("risk", GRID), &["scope/S"]).unwrap();
    assert_eq!((choice.model.as_str(), choice.risk.as_str(), choice.risk_rated), ("opus", "high", false));
    assert!(choice.instruction.contains("risk/high was assumed"), "{}", choice.instruction);
}

/// feature/execution-policy.hole-is-reported
#[test]
fn a_pair_without_a_cell_runs_on_the_default_and_is_reported() {
    let choice = chosen(&policy("hole", GRID), &["scope/M", "risk/low"]).unwrap();
    assert_eq!(choice.model, "haiku");
    assert!(choice.instruction.contains("no cell for scope=M risk=low — report this gap"), "{}", choice.instruction);
}

/// feature/execution-policy.own-labels-resolve
#[test]
fn a_project_keeps_the_labels_it_has() {
    let own = r#"{labels: {scope_prefix: "size:", risk_prefix: "risk:", scope_aliases: {small: S}, risk_aliases: {red: critical}}, matrix: {S: {critical: opus}}}"#;
    let choice = chosen(&policy("own", own), &["scope/XL", "size:small", "risk:red"]).unwrap();
    assert_eq!((choice.scope.as_deref(), choice.risk.as_str(), choice.model.as_str()), (Some("S"), "critical", "opus"));
}

/// feature/execution-policy.above-the-ceiling-not-executed
#[test]
fn a_cell_at_the_ceiling_runs_and_one_above_does_not() {
    let policy =
        policy("ceiling", "{order: [sonnet, opus, fable], ceiling: opus, matrix: {S: {low: sonnet, high: opus, critical: fable}}}");
    assert_eq!(chosen(&policy, &["scope/S", "risk/high"]).unwrap().model, "opus");
    let refused = chosen(&policy, &["scope/S", "risk/critical"]).unwrap_err();
    assert_eq!(refused, Refused::Unsound("S/critical (fable) is above the ceiling (opus)".into()));
}

#[test]
fn a_cell_that_splits_gives_its_model_only_as_a_fallback() {
    let policy = policy("split", GRID);
    let fallback = chosen(&policy, &["scope/XL", "risk/high"]).unwrap();
    assert_eq!((fallback.decision, fallback.model.as_str()), (Decision::SplitOrModel, "opus"));
    let refused = chosen(&policy, &["scope/XL", "risk/low"]).unwrap();
    assert_eq!((refused.decision, refused.model.as_str()), (Decision::Split, ""));
}

/// feature/execution-policy.unread-ticket-no-model
#[test]
fn an_answer_that_is_no_ticket_is_not_a_ticket_without_labels() {
    let read = |answer: &str| Ticket::read("SHOP-12", answer);
    let ticket =
        read(r#"{"ok": true, "id": "SHOP-12", "shown": "SHOP-12", "issue": "SHOP-12", "title": "Refund", "labels": ["scope/S"], "status": null}"#).unwrap();
    assert_eq!((ticket.id.as_str(), ticket.issue, ticket.labels), ("SHOP-12", None, vec!["scope/S".to_string()]));
    let why = |answer: &str| read(answer).unwrap_err().to_string();
    assert!(why(r#"{"ok": false, "error": "nobody is signed in"}"#)
        .contains("SHOP-12 could not be read, and no model is chosen: nobody is signed in"));
    for answer in ["", "SHOP-12 is open", r#"{"ok": true, "id": "SHOP-12", "shown": "SHOP-12"}"#] {
        assert!(why(answer).contains("something else than a ticket"), "{answer}");
    }
}
