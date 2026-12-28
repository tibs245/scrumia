#![allow(clippy::unwrap_used, clippy::expect_used)] // 2026-12-27: a test that cannot go on fails here, helpers included.

//! What is noticed as already written. The model is played by a small server that knows which
//! words mean the same; it is asked over the network as a real one would be.

use scrumia_spec::index::Patience;
use scrumia_spec::model::{Model, Side};
use scrumia_spec::near::{Asked, Kind, Near, Written};
use scrumia_spec::submit::Refused;
use scrumia_spec::{act, Project};
use serde_json::{json, Value};
use std::io::{BufRead, BufReader, Read, Write};
use std::net::TcpListener;
use std::path::PathBuf;
use std::sync::atomic::{AtomicU32, AtomicUsize, Ordering};
use std::sync::{Arc, Mutex};
use std::{env, fs};

/// Each line is one idea, in several words and two languages.
const IDEAS: [&[&str]; 9] = [
    &["bell", "sound", "sonnerie", "chime"],
    &["question", "questions", "ask"],
    &["inbox", "boîte"],
    &["silent", "silence", "quiet"],
    &["queue", "line", "file"],
    &["write", "writes", "save", "saved"],
    &["price", "prix", "cost"],
    &["paid", "pay", "payer"],
    &["calendar", "agenda"],
];

fn place(text: &str) -> Vec<f32> {
    let low = text.to_lowercase();
    let words: Vec<&str> = low.split(|c: char| !c.is_alphanumeric()).collect();
    // A little of each, so that a text about nothing known has a place too.
    IDEAS.iter().map(|same| 0.05 + words.iter().filter(|w| same.contains(w)).count().min(1) as f32).collect()
}

struct Played {
    model: Model,
    texts: Arc<AtomicUsize>,
    heard: Arc<Mutex<Vec<String>>>,
}
/// `status` is what it answers with after `good` calls.
fn played(good: usize, status: u16) -> Played {
    let at = TcpListener::bind("127.0.0.1:0").unwrap();
    let model = Model { name: "test".into(), address: format!("http://{}/v1", at.local_addr().unwrap()) };
    let (texts, heard) = (Arc::new(AtomicUsize::new(0)), Arc::new(Mutex::new(vec![])));
    let (count, all) = (texts.clone(), heard.clone());
    std::thread::spawn(move || {
        for (n, stream) in at.incoming().enumerate() {
            let mut stream = stream.unwrap();
            let mut from = BufReader::new(stream.try_clone().unwrap());
            let mut head = String::new();
            while from.read_line(&mut head).unwrap() > 2 {}
            let size = head.to_lowercase().split("content-length: ").nth(1).unwrap().split("\r\n").next().unwrap().parse().unwrap();
            let mut body = vec![0; size];
            from.read_exact(&mut body).unwrap();
            let asked: Value = serde_json::from_slice(&body).unwrap();
            let input: Vec<&str> = asked["input"].as_array().unwrap().iter().map(|t| t.as_str().unwrap()).collect();
            assert!(input.len() <= 25, "more than a service accepts");
            let (status, said) = if n < good {
                count.fetch_add(input.len(), Ordering::SeqCst);
                all.lock().unwrap().push(format!("{head}{}", input.join("\n")));
                // Given back to front: the number of each says whose it is.
                let data: Vec<Value> = input.iter().enumerate().map(|(i, t)| json!({ "index": i, "embedding": place(t) })).rev().collect();
                (200, json!({ "data": data }).to_string())
            } else {
                (status, "{}".into())
            };
            write!(
                stream,
                "HTTP/1.1 {status} X\r\ncontent-type: application/json\r\ncontent-length: {}\r\nconnection: close\r\n\r\n{said}",
                said.len()
            )
            .unwrap();
        }
    });
    Played { model, texts, heard }
}

struct Tree(PathBuf);
impl Tree {
    fn new(more: &[(&str, &str)]) -> Self {
        static N: AtomicU32 = AtomicU32::new(0);
        let at = env::temp_dir().join(format!("near-{}-{}", std::process::id(), N.fetch_add(1, Ordering::Relaxed)));
        // What the model computed is kept beside, never among the person's own.
        static KEPT: std::sync::Once = std::sync::Once::new();
        KEPT.call_once(|| env::set_var("XDG_CACHE_HOME", env::temp_dir().join(format!("near-kept-{}", std::process::id()))));
        let t = Self(at);
        for (file, text) in BASE.iter().chain(more) {
            t.write(file, text);
        }
        t
    }
    fn write(&self, file: &str, text: &str) {
        let at = self.0.join(file);
        fs::create_dir_all(at.parent().unwrap()).unwrap();
        fs::write(at, text).unwrap();
    }
    fn project(&self) -> Project {
        let p = Project::open(&self.0).unwrap();
        assert_eq!(p.unreadable, vec![]);
        p
    }
    fn read(&self, model: &Model, patience: Patience) -> Written {
        Written::read(&self.0, &self.project(), Ok(model.clone()), patience, |_, _| {})
    }
    fn submit(&self, id: &str, text: &str, seen: &[&str], model: &Model) -> Result<String, Refused> {
        act::submit(&self.0, "proposal", id, text, seen, |p| Written::read(&self.0, p, Ok(model.clone()), Patience::All, |_, _| {}))
    }
}
impl Drop for Tree {
    fn drop(&mut self) {
        let _ = fs::remove_dir_all(&self.0);
    }
}

const BELL: &str = "specs/decisions/bell.md";
const BASE: [(&str, &str); 4] = [
    ("specs/bricks/constraint/one-queue.md", "# One queue\n\n## Why\n\n- `protects`: Nothing is lost.\n\n## Rules\n\n- `kept`: What people write goes through one queue.\n"),
    ("specs/bricks/feature/inbox.md", "# Inbox\n\n## Why\n\n- `value`: Nobody forgets.\n\n## Rules\n\n- `in-line`: Everything saved waits its turn in line.\n- `quiet`: The inbox stays silent.\n\n## Criteria\n\n- `ok`: Given a question, when it comes, then it shows. Test: none automated.\n"),
    ("specs/bricks/feature/shop.md", "# Shop\n\n## Why\n\n- `value`: People buy.\n\n## Rules\n\n- `fair`: The price shown is the one paid.\n\n## Criteria\n\n- `ok`: Given a basket, when one pays, then it is ordered. Test: none automated.\n"),
    (BELL, "# Does a sound tell that a question came?\n\n- situation: Someone works with the window hidden.\n- state: settled-by-agent\n- answer: no\n- impact: low\n- domain: ux\n- moment: design\n- about: feature/inbox\n- settled: 2026-12-24\n\n## Why\n\n- People are in meetings.\n\n## Context\n\n- Asked once.\n\n## Options\n\n- `no`: No, a number shows it.\n  - for: Calm.\n  - against: Late.\n- `yes`: Yes.\n  - for: Quick.\n  - against: Loud.\n"),
];
const CHIME: &str = "# Une sonnerie\n\n- state: undecided\n- reason: Un chime dans la boîte.\n- touches: feature/inbox\n";
fn ids(near: &[Near]) -> Vec<&str> {
    near.iter().map(|n| n.id.as_str()).collect()
}

#[test]
fn the_same_idea_in_other_words_or_another_language_is_shown() {
    let (t, m) = (Tree::new(&[]), played(usize::MAX, 0));
    // By words it goes through: the two texts have none in common.
    let Err(Refused::Look(near, how)) = t.submit("sonnerie", CHIME, &[], &m.model) else { panic!("written without a look") };
    assert!(how.by_meaning && how.says().is_none(), "{how:?}");
    assert_eq!(near[0].id, "bell");
    assert!(near.iter().filter(|n| matches!(n.kind, Kind::Decision | Kind::Proposal)).count() <= 3 && near.len() <= 8);
    assert!(!t.0.join("specs/proposals/sonnerie.md").exists());
    // Written once all that was shown is named, and others do not take their place.
    t.submit("sonnerie", CHIME, &ids(&near), &m.model).unwrap();
    assert!(t.0.join("specs/proposals/sonnerie.md").exists());
}

#[test]
fn without_a_model_words_are_compared_and_the_answer_says_so() {
    let t = Tree::new(&[]);
    let nobody = Model { name: "test".into(), address: "http://127.0.0.1:9/v1".into() };
    let mut w = t.read(&nobody, Patience::All);
    assert!(!w.how.by_meaning);
    assert!(w.how.says().unwrap().contains("No model answers on this machine."));
    assert_eq!(w.resembling("a sound for each question", &[])[0].id, "bell");
    t.submit("sonnerie", CHIME, &[], &nobody).unwrap();
    // It stops between the reading and the question.
    let m = played(1, 500);
    let mut w = t.read(&m.model, Patience::All);
    assert!(w.how.by_meaning);
    assert_eq!(w.resembling("a sound for each question", &[])[0].id, "bell");
    assert!(!w.how.by_meaning && w.how.says().unwrap().contains("said 500"));
    // Not there yet: how to get it is said.
    let m = played(0, 404);
    assert!(t.read(&m.model, Patience::All).how.says().unwrap().contains("ollama pull test"));
}

#[test]
fn another_model_reads_everything_again_and_a_changed_text_alone() {
    let (t, m) = (Tree::new(&[]), played(usize::MAX, 0));
    let texts = |m: &Played| m.texts.load(Ordering::SeqCst);
    let all = t.read(&m.model, Patience::All).how.all;
    assert_eq!(texts(&m), all);
    t.read(&m.model, Patience::All);
    assert_eq!(texts(&m), all, "read twice");
    t.write("specs/bricks/feature/shop.md", &BASE[2].1.replace("People buy.", "People buy more."));
    t.read(&m.model, Patience::All);
    assert_eq!(texts(&m), all + 1);
    // Another name at the same address.
    t.read(&Model { name: "other".into(), ..m.model.clone() }, Patience::All);
    assert_eq!(texts(&m), 2 * all + 1);
}

#[test]
fn what_is_not_read_yet_is_compared_by_words_and_the_next_goes_on() {
    let more: String = (0..60).map(|i| format!("- `r{i}`: Rule number {i}.\n")).collect();
    let t = Tree::new(&[("specs/bricks/constraint/many.md", &format!("# Many\n\n## Why\n\n- `protects`: All.\n\n## Rules\n\n{more}"))]);
    let m = played(usize::MAX, 0);
    let short = Patience::For(std::time::Duration::ZERO);
    let how = t.read(&m.model, short).how;
    assert!(!how.by_meaning && how.read == 25 && how.all > 60, "{how:?}");
    assert!(how.says().unwrap().contains("25 of"));
    assert_eq!(t.read(&m.model, Patience::None).how.read, 25);
    assert_eq!(t.read(&m.model, short).how.read, 50);
    assert!(t.read(&m.model, Patience::All).how.by_meaning);
}

#[test]
fn a_sentence_being_written_shows_only_what_is_closest_to_it() {
    let (t, m) = (Tree::new(&[]), played(usize::MAX, 0));
    let mut w = t.read(&m.model, Patience::All);
    let asked = |key: &str, text: &str| Asked { key: key.into(), text: text.into(), criterion: false, whole: false };
    let near = w.while_writing(&[asked("same", "Le prix à payer"), asked("far", "The agenda opens")], "feature/new");
    assert_eq!(ids(&near["same"]), ["feature/shop.fair"]);
    assert!(!near.contains_key("far"), "{near:?}");
    // Not against itself.
    assert!(w.while_writing(&[asked("same", "Le prix à payer")], "feature/shop").is_empty());
}

#[test]
fn a_rule_said_twice_is_found_and_one_replaced_on_purpose_is_not() {
    let (t, m) = (Tree::new(&[]), played(usize::MAX, 0));
    let p = t.project();
    let w = t.read(&m.model, Patience::All);
    let pairs = w.duplicates(&p, None, 20);
    assert_eq!(ids(&pairs[0]), ["constraint/one-queue.kept", "feature/inbox.in-line"]);
    // From the brick one reads, its own sentence comes first.
    assert_eq!(ids(&w.beside(&p, "feature/inbox", 4)[0]), ["feature/inbox.in-line", "constraint/one-queue.kept"]);
    let inbox = BASE[1].1.replace("## Why", "- uses: constraint/one-queue\n- overwrite: constraint/one-queue.kept (in-line)\n\n## Why");
    t.write("specs/bricks/feature/inbox.md", &inbox);
    let p = t.project();
    let pairs = t.read(&m.model, Patience::All).duplicates(&p, None, 20);
    assert!(!pairs.iter().any(|x| x[0].id == "constraint/one-queue.kept"), "{pairs:?}");
}

#[test]
fn an_adr_and_the_other_words_of_a_record_are_compared_too() {
    let adr =
        "# ADR-0001 — Money\n\n## Context\n\nLong.\n\n## Decision\n\nThe calendar is not ours.\n\nMore.\n\n## Consequences\n\nThe bell.\n";
    let t = Tree::new(&[("docs/adr/0001-money.md", adr)]);
    let m = played(usize::MAX, 0);
    assert!(ids(&t.read(&m.model, Patience::All).resembling("agenda", &[])).contains(&"docs/adr/0001-money.md"));
    let before = fs::read_to_string(t.0.join(BELL)).unwrap();
    assert_eq!(act::say_otherwise(&t.0, "bell", "the agenda\n price").unwrap(), BELL);
    let after = fs::read_to_string(t.0.join(BELL)).unwrap();
    assert_eq!(after, before.replace("- settled: 2026-12-24\n", "- settled: 2026-12-24\n- other-words: the agenda price\n"));
    assert_eq!(t.read(&m.model, Patience::All).resembling("agenda price", &[])[0].id, "bell");
    // They find it, and are no part of what is shown.
    assert!(!t.project().decisions["bell"].brief().contains("agenda"));
    assert!(act::say_otherwise(&t.0, "nothing", "x").is_err());
}

#[test]
fn a_key_goes_to_the_host_it_is_for_and_nowhere_else() {
    let (t, m) = (Tree::new(&[]), played(usize::MAX, 0));
    env::set_var("SCRUMIA_MODEL_KEY", "secret");
    env::set_var("SCRUMIA_MODEL_HOST", "127.0.0.1");
    t.read(&m.model, Patience::All);
    assert!(m.heard.lock().unwrap().iter().all(|h| !h.contains("secret")), "sent without TLS");
    let of = |address: &str| Model::read(&json!({ "compare": { "address": address } }));
    assert_eq!(of("https://models.example/v1/").elsewhere(), Some("models.example"));
    assert_eq!(of("https://127.0.0.1@models.example/v1").elsewhere(), Some("models.example"));
    assert_eq!(of("http://[::1]:80/v1").elsewhere(), None);
    assert_eq!(Model::read(&Value::Null), Model::default());
    assert!(Model::default().elsewhere().is_none());
}

#[test]
fn an_accent_written_in_two_ways_is_one_word_to_the_model() {
    let played = played(usize::MAX, 200);
    played.model.place(Side::Question, &["cafe\u{301}"]).unwrap();
    assert!(played.heard.lock().unwrap().iter().any(|all| all.contains("caf\u{e9}")));
}
