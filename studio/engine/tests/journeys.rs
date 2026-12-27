#![allow(clippy::unwrap_used, clippy::expect_used)] // 2026-12-26: a test that cannot go on fails here, helpers included.

use scrumia_spec::module::Parts;
use scrumia_spec::{brick, check, cross, edit, journey, navigation, news, search, studio, weight, Project};
use serde_json::json;
use std::fs;
use std::path::PathBuf;
use std::process::Command;
use std::sync::atomic::{AtomicU32, Ordering};

const BODY: &str = "## Why\n\n- `value`: For whoever comes.\n\n## Screen\n\n- `shown`: The list of {what}.\n\n## Criteria\n\n- `seen` proves `shown`: Given one, when it opens, then {what} show. Test: `x`.\n";
const PATH: &str = "specs/journeys/newcomer.md";
const NEWCOMER: &str = "# Someone new finds a rule\n\n- who: A developer who joined this week\n- goal: Know what the inbox must do\n\n## Steps\n\n- `feature/home`: Recognises the name.\n- `feature/map.shown`: Reads the rules in order.\n";

fn screen(what: &str, head: &str) -> String {
    let head = if head.is_empty() { String::new() } else { format!("{head}\n") };
    format!("# {what}\n\n{head}{}", BODY.replace("{what}", what))
}

/// home -> map -> board, a menu offering search, and an island nobody leads to.
fn tree() -> Vec<(String, String)> {
    [
        ("home", "- reached: start\n- leads: feature/map (an area is unfolded)\n".to_string()),
        ("map", "- leads: feature/board (a ticket is clicked)\n- leads: feature/board (its number is typed)\n- leads: feature/home (the logo is clicked)\n".into()),
        ("board", String::new()),
        ("find", "- reached: anywhere\n".into()),
    ]
    .into_iter()
    .map(|(id, head)| (format!("specs/bricks/feature/{id}.md"), screen(id, &head)))
    .chain([(PATH.to_string(), NEWCOMER.to_string())])
    .collect()
}

fn project(extra: &[(&str, &str)]) -> Project {
    let mut files: scrumia_spec::project::Files = tree().into_iter().collect();
    files.extend(extra.iter().map(|(p, t)| (p.to_string(), t.to_string())));
    Project::from_files(&files)
}

fn said(p: &Project, wrong: bool) -> Vec<String> {
    check::all(p).into_iter().filter(|f| f.error == wrong).map(|f| f.message).collect()
}

/// A directory of its own per test, removed at the end.
struct Tree(PathBuf);
impl Tree {
    fn new() -> Self {
        static N: AtomicU32 = AtomicU32::new(0);
        let t = Tree(std::env::temp_dir().join(format!("scrumia-journeys-{}-{}", std::process::id(), N.fetch_add(1, Ordering::Relaxed))));
        for (p, text) in tree() {
            edit::write(&t.0.join(p), &text).unwrap();
        }
        t
    }
    fn cli(&self, args: &[&str]) -> String {
        let out = Command::new(env!("CARGO_BIN_EXE_scrumia-spec")).current_dir(&self.0).args(args).output().unwrap();
        String::from_utf8_lossy(&out.stdout).into_owned() + &String::from_utf8_lossy(&out.stderr)
    }
}
impl Drop for Tree {
    fn drop(&mut self) {
        let _ = fs::remove_dir_all(&self.0);
    }
}

// Format

#[test]
fn moves_survive_being_read_and_written() {
    let text = screen("X", "- icon: map\n- uses: constraint/queue\n- leads: feature/b (a ticket (or its number) is clicked)\n- leads: net:feature/a (z)\n- leads: feature/b (a key is pressed)\n- reached: anywhere\n- sketch: sketches/x.html\n");
    let (b, problems) = brick::parse("feature/x", &text);
    assert_eq!(problems, Vec::<String>::new());
    assert_eq!(b.leads[0].by, "a ticket (or its number) is clicked");
    assert_eq!(brick::render(&b), text);
}

#[test]
fn a_move_that_cannot_be_read_is_an_error_with_its_line() {
    for (head, expected) in [
        ("- leads: feature/b", "line 3: say between parentheses what one does to go there"),
        ("- leads: feature/b ()", "line 3: say between parentheses"),
        ("- leads: constraint/b (x)", "line 3: `constraint/b` is not a feature"),
        ("- leads: feature/b (x)\n- leads: feature/b (x)", "line 4: the same move is written twice: feature/b (x)"),
        ("- reached: menu", "line 3: `reached` is `start` or `anywhere`"),
        ("- reached: start\n- reached: anywhere", "line 4: `reached` is written twice"),
    ] {
        let (_, problems) = brick::parse("feature/x", &screen("X", &format!("{head}\n")));
        assert!(problems.len() == 1 && problems[0].contains(expected), "{head}: {problems:?}");
    }
}

#[test]
fn only_a_feature_is_a_screen() {
    let p = project(&[("specs/bricks/data/x.md", "# X\n\n- leads: feature/map (y)\n\n## Data\n\n- `a`: One.\n")]);
    assert_eq!(said(&p, true), ["data/x says how one goes from a screen to another: only a feature is a screen"]);
}

#[test]
fn a_journey_is_read_and_nothing_else_is_accepted() {
    let (j, problems) = journey::parse("newcomer", NEWCOMER);
    assert_eq!(problems, Vec::<String>::new());
    assert_eq!(
        (j.who.as_str(), j.steps[0].rule.as_deref(), j.steps[1].name().as_str()),
        ("A developer who joined this week", None, "feature/map.shown")
    );
    let home = "- `feature/home`: Recognises the name.\n";
    for (from, to, expected) in [
        ("# Someone", "# One\n# Someone", "line 2: a second title"),
        ("# Someone new finds a rule\n", "\n", "no title"),
        ("- who: A developer who joined this week\n", "", "nobody takes it"),
        ("- goal: Know what the inbox must do\n", "", "no goal"),
        ("- goal: Know what the inbox must do\n", "- goal:\n", "line 4: `goal` is empty"),
        ("- goal", "- who: Me\n- goal", "line 4: `who` is written twice"),
        ("- goal", "- why: Me\n- goal", "line 4: unknown key `why`"),
        ("## Steps", "A sentence.\n\n## Steps", "line 6: outside the format"),
        ("## Steps", "## Notes", "line 6: unknown section `Notes`"),
        ("## Steps", "## Steps\n## Steps", "line 7: `Steps` is written twice"),
        (home, "", "fewer than two steps"),
        (
            home,
            "- `feature/home`: Recognises the name.\n- `feature/home`: Recognises the name.\n",
            "line 9: the same step is written twice",
        ),
        (home, "- `data/home`: Looks.\n", "line 8: `data/home` is not a feature nor one of its rules"),
        (home, "- `feature/home`:\n", "line 8: `feature/home` does not say what the person does"),
        (home, "- feature/home: Looks.\n", "line 8: a step starts with"),
    ] {
        let (_, problems) = journey::parse("newcomer", &NEWCOMER.replacen(from, to, 1));
        assert!(problems.iter().any(|m| m.contains(expected)), "{expected}: {problems:?}");
    }
    assert!(!journey::parse("New one", NEWCOMER).1.is_empty());
}

// Computed

#[test]
fn a_move_is_not_an_inclusion() {
    let p = project(&[]);
    assert_eq!(p.dependents("feature/map"), []);
    assert_eq!(p.assemble("feature/map").len(), 1);
    assert_eq!(weight::weigh(&p, "feature/map").parts.len(), 1);
}

#[test]
fn screens_know_how_far_they_are_and_what_leads_there() {
    let p = project(&[
        ("specs/bricks/feature/lost.md", &screen("lost", "- leads: feature/nowhere (x)\n")),
        ("specs/bricks/feature/plain.md", "# Plain\n\n## Why\n\n- `v`: No screen.\n\n## Criteria\n\n- `c`: Given. Test: `x`.\n"),
    ]);
    let all = navigation::screens(&p);
    let depths: Vec<_> = all.iter().map(|s| (s.id, s.depth)).collect();
    assert_eq!(
        depths,
        [
            ("feature/board", Some(2)),
            ("feature/find", Some(1)),
            ("feature/home", Some(0)),
            ("feature/lost", None),
            ("feature/map", Some(1))
        ]
    );
    assert_eq!((all[0].from.clone(), all[0].to.len()), (vec!["feature/map"], 0));
    assert_eq!(all[4].journeys, ["newcomer"]);
    assert!(all[3].to.is_empty(), "a screen that does not exist is not one to go to");
}

#[test]
fn a_step_says_whether_the_screens_offer_it() {
    let steps = "- `feature/map`: a.\n- `feature/map.shown`: b.\n- `feature/board`: c.\n- `feature/find`: d.\n- `feature/home`: e.\n";
    let p = project(&[(PATH, &(NEWCOMER.split("- `feature/home`").next().unwrap().to_string() + steps))]);
    let walked = navigation::walk(&p, &p.journeys["newcomer"]);
    let seen: Vec<_> = walked.steps.iter().map(|s| (s.offered, s.by.as_deref())).collect();
    assert_eq!(
        seen,
        [(true, None), (true, None), (true, Some("a ticket is clicked, or its number is typed")), (true, None), (false, None)]
    );
    assert_eq!(said(&p, false), ["journey newcomer, step 5: nothing says how one goes from feature/find to feature/home"]);
}

const DETOURS: &str = "\n## Alternative `by-its-name`: They know its name\n\n- after: `feature/home`\n- `feature/find`: Types it.\n- rejoins: `feature/map.shown`\n\n## Failure `nothing-there`: The inbox is empty\n\n- after: `feature/map.shown`\n- `feature/board`: Sees why.\n";

#[test]
fn a_detour_leaves_the_main_way_and_says_where_it_ends() {
    let p = project(&[(PATH, &format!("{NEWCOMER}{DETOURS}"))]);
    assert_eq!(said(&p, true), Vec::<String>::new());
    let walked = navigation::walk(&p, &p.journeys["newcomer"]);
    assert_eq!(walked.steps.len(), 2, "the main way is left as it is");
    let seen: Vec<_> = walked
        .detours
        .iter()
        .map(|d| (d.name, d.way.as_str(), d.after, d.steps[0].offered, d.back.as_ref().map(|b| (b.to, b.offered))))
        .collect();
    assert_eq!(seen, [("by-its-name", "Alternative", 0, true, Some((1, false))), ("nothing-there", "Failure", 1, true, None)]);
    assert_eq!(said(&p, false), ["journey newcomer, end of by-its-name: nothing says how one goes from feature/find to feature/map"]);
    assert!(p.journeys["newcomer"].crosses("feature/board"), "a screen only met when it fails is crossed too");
}

#[test]
fn a_detour_out_of_place_is_refused() {
    for (from, to, expected) in [
        ("## Alternative", "## Elsewhere", "line 11: unknown section `Elsewhere `by-its-name`: They know its name`"),
        ("`by-its-name`: They know its name", "They know", "line 11: a detour has a name between backticks"),
        (": They know its name", "", "line 11: `by-its-name` does not say when"),
        ("`nothing-there`", "`by-its-name`", "line 17: two detours are named `by-its-name`"),
        ("- after: `feature/home`\n", "", "line 11: the detour does not say which step it leaves"),
        ("- after: `feature/home`", "- after: `feature/gone`", "line 11: `feature/gone` is no step of the main way"),
        ("- after: `feature/home`", "- after: home", "line 13: `after` names a step"),
        ("- `feature/find`: Types it.\n", "", "line 11: the detour goes nowhere"),
    ] {
        let (j, problems) = journey::parse("newcomer", &format!("{NEWCOMER}{DETOURS}").replacen(from, to, 1));
        assert!(problems.iter().any(|m| m.starts_with(expected)), "{expected}: {problems:?}");
        assert_eq!(j.steps.len(), 2, "no step of a detour lands on the main way");
    }
    let twice = NEWCOMER.replace("- `feature/map.shown`", "- `feature/home`: Comes back.\n- `feature/map.shown`");
    let (_, problems) = journey::parse("newcomer", &format!("{twice}{DETOURS}"));
    assert_eq!(problems, ["line 12: `feature/home` is several steps of the main way: name the rule each is about"]);
}

// Checks

#[test]
fn what_a_move_or_a_step_names_exists() {
    let p = project(&[
        (
            "specs/bricks/feature/find.md",
            &screen("find", "- leads: feature/gone (x)\n- leads: net:feature/gone (x)\n- reached: anywhere\n"),
        ),
        (PATH, &NEWCOMER.replace("feature/home", "feature/gone").replace("map.shown", "map.gone")),
    ]);
    assert_eq!(
        said(&p, true),
        [
            "feature/find leads to feature/gone, which does not exist",
            "feature/find leads to feature/gone from the module net, which does not ship it or is not installed here",
            "journey newcomer, step 1 names feature/gone, which does not exist",
            "journey newcomer, step 2 names feature/map.gone, which does not exist",
        ]
    );
    assert_eq!(said(&p, false), Vec::<String>::new());
}

#[test]
fn a_screen_nothing_leads_to_is_said_and_a_dead_end_is_not() {
    assert_eq!((said(&project(&[]), true), said(&project(&[]), false)), (vec![], vec![]));
    let p = project(&[
        ("specs/bricks/feature/home.md", &screen("home", "- leads: feature/map (x)\n")),
        ("specs/bricks/feature/lost.md", &screen("lost", "")),
    ]);
    assert_eq!(
        said(&p, false),
        [
            "nothing leads to feature/lost: write `leads` on the screen one comes from, or how it is `reached`",
            "no screen is where people arrive: write `- reached: start` on it",
        ]
    );
}

#[test]
fn a_project_that_writes_no_move_is_asked_nothing() {
    let p = Project::from_files(&[("specs/bricks/feature/a.md".to_string(), screen("a", ""))].into());
    assert_eq!(check::all(&p), []);
}

// What is shown

#[test]
fn the_studio_is_given_the_screens_and_the_journeys() {
    let (p, parts) = (project(&[]), Parts::default());
    let v = serde_json::to_value(studio::view(&p, &parts)).unwrap();
    let of = |list: &str, id: &str| v[list].as_array().unwrap().iter().find(|x| x["id"] == id).unwrap().clone();
    assert_eq!(of("bricks", "feature/home")["leads"], json!([{"id": "feature/map", "by": "an area is unfolded"}]));
    assert_eq!(
        (of("bricks", "feature/home")["reached"].clone(), of("bricks", "feature/map")["reached"].clone()),
        (json!("start"), json!(null))
    );
    assert_eq!(
        of("screens", "feature/home"),
        json!({"id": "feature/home", "depth": 0, "to": [{"id": "feature/map", "by": "an area is unfolded"}], "from": ["feature/map"], "journeys": ["newcomer"]})
    );
    assert_eq!(
        v["journeys"],
        json!([{"id": "newcomer", "title": "Someone new finds a rule", "who": "A developer who joined this week", "goal": "Know what the inbox must do", "steps": [
            {"at": "feature/home", "rule": null, "text": "Recognises the name.", "offered": true, "by": null},
            {"at": "feature/map", "rule": "shown", "text": "Reads the rules in order.", "offered": true, "by": "an area is unfolded"},
        ], "detours": []}])
    );
}

#[test]
fn the_command_line_reads_journeys_and_draws_the_sitemap() {
    let t = Tree::new();
    edit::write(&t.0.join("specs/bricks/feature/lost.md"), screen("lost", "")).unwrap();
    assert_eq!(t.cli(&["sitemap"]), "feature/home  home\n  feature/find  find (from every screen)\n  feature/map  map (an area is unfolded)\n    feature/board  board (a ticket is clicked, or its number is typed)\n\nNot reachable from where people arrive\n  feature/lost  lost\n");
    assert!(t.cli(&["journeys"]).contains("newcomer: Someone new finds a rule (2 steps)"));
    assert!(t
        .cli(&["journeys", "newcomer"])
        .ends_with("1. feature/home: Recognises the name.\n   (an area is unfolded)\n2. feature/map.shown: Reads the rules in order.\n"));
    assert!(t.cli(&["journeys", "nobody"]).contains("no journey `nobody`"));
    let read = |args: &[&str]| serde_json::from_str::<serde_json::Value>(&t.cli(args)).unwrap();
    assert_eq!(read(&["sitemap", "--json"])[0]["id"], "feature/board");
    assert_eq!(read(&["journeys", "--json"])[0], read(&["journeys", "newcomer", "--json"]));
    let shown = t.cli(&["show", "map"]);
    assert!(
        shown.contains("Screen\n- shown: The list of map.\n- leads to feature/board: a ticket is clicked\n")
            && shown.contains("- on the journey newcomer: Someone new finds a rule\n"),
        "{shown}"
    );
    assert!(!t.cli(&["show", "map", "--view", "test"]).contains("leads to"));
    assert!(t.cli(&["show", "lost"]).contains("Screen\n- shown: The list of lost.\nCriteria"));
}

#[test]
fn a_question_finds_a_journey() {
    let hits = search::find(&project(&[]), "developer joined this week", 3);
    assert_eq!((hits[0].at.as_str(), hits[0].source), (PATH, "journey"));
}

#[test]
fn the_message_names_journeys_and_moves() {
    let before = project(&[]);
    let now = project(&[
        (
            "specs/bricks/feature/map.md",
            &screen("map", "- reached: anywhere\n- leads: feature/board (a ticket is clicked)\n- leads: feature/find (a word is typed)\n"),
        ),
        (PATH, &NEWCOMER.replace("Recognises", "Sees")),
        ("specs/journeys/other.md", &NEWCOMER.replace("Someone new", "Someone else").replace("feature/home", "feature/find")),
    ]);
    let n = news::between(&before, &now, None);
    assert_eq!(
        n.rules["feature/map"],
        [
            "leads to feature/board by doing something else",
            "now leads to feature/find",
            "no longer leads to feature/home",
            "now reached: anywhere"
        ]
    );
    let named = |n: news::News| n.journeys.into_iter().map(|(id, what)| format!("{id}: {what}")).collect::<Vec<_>>();
    assert_eq!(named(n), ["newcomer: Someone new finds a rule [changed]", "other: Someone else finds a rule [new]"]);
    assert_eq!(named(news::between(&before, &now, Some("feature/find"))), ["other: Someone else finds a rule [new]"]);
    let back = news::between(&now, &before, None);
    assert!(news::brief(&back, "x").contains("- other: Someone else finds a rule [removed]"));
    assert!(back.rules["feature/map"].contains(&"no longer reached: anywhere".to_string()));
}

#[test]
fn two_branches_cross_on_a_journey_and_on_what_it_names() {
    let base = project(&[]);
    let says =
        |a: &Project, b: &Project| cross::cross(&base, a, b).into_iter().filter(|c| c.contradiction).map(|c| c.message).collect::<Vec<_>>();
    let (sees, knows) =
        (project(&[(PATH, &NEWCOMER.replace("Recognises", "Sees"))]), project(&[(PATH, &NEWCOMER.replace("Recognises", "Knows"))]));
    assert_eq!(says(&sees, &knows), ["both sides reword the journey `newcomer` differently"]);
    assert_eq!(says(&sees, &base), Vec::<String>::new());
    let mut without = base.clone();
    without.journeys.clear();
    assert_eq!(says(&without, &sees), ["one side removes the journey `newcomer`, the other rewords it"]);
    // Each side is sound alone.
    let renamed = project(&[("specs/bricks/feature/board.md", &screen("board", "").replace("`shown`", "`drawn`"))]);
    let named = project(&[("specs/journeys/other.md", &NEWCOMER.replace("map.shown", "board.shown"))]);
    assert_eq!(says(&renamed, &named), ["once merged, journey other, step 2 names feature/board.shown, which does not exist"]);
    let mut gone = base.clone();
    gone.bricks.remove("feature/board");
    gone.bricks.get_mut("feature/map").unwrap().leads.retain(|m| m.id != "feature/board");
    let leads = project(&[("specs/bricks/feature/find.md", &screen("find", "- reached: anywhere\n- leads: feature/board (x)\n"))]);
    assert_eq!(says(&gone, &leads), ["once merged, feature/find leads to feature/board, which does not exist"]);
}
