use scrumia_spec::brick::{self, VIEWS};
use scrumia_spec::project::{fill, find_root, git, Included};
use scrumia_spec::submit::{self, Refused};
use scrumia_spec::{
    branch, check, cross, decision, icon, language, module, navigation, news, proposal, search, studio, summary, weight, Project,
};
use std::io::Write;
use std::path::{Path, PathBuf};
use std::process::ExitCode;

/// A reader such as `head` may close the pipe early; that is not a failure.
macro_rules! put {
    ($($arg:tt)*) => {{ let _ = write!(std::io::stdout(), $($arg)*); }};
}
macro_rules! say {
    () => { put!("\n") };
    ($($arg:tt)*) => {{ let _ = writeln!(std::io::stdout(), $($arg)*); }};
}

const HELP: &str = "scrumia-spec <command> [--root <dir>] [--json]

Read
  find <words…>                  the few sentences that answer, in both formats
  show <brick> [--view <v>]      a brick, and the list of what it includes with sizes
       --with <id,id> | --full     add some of the included bricks, or all of them
       views: product, dev, screen, test
  list                           every brick, one line each
  weigh [<brick>]                words once everything it includes is brought in
  dependents <brick>             what a change to it reaches, and through what

Find one's way
  journeys [<name>]              who goes through the screens, and what for; with a name, step by step
  sitemap                        the screens from where people arrive, then what nothing leads to

Propose
  proposals [<state>]            what was thought of: undecided, next, later, declined
  proposal <id>                  one proposal, what it changes, what blocks it
  stamp <id>                     record the wording a new proposal was written against
  decide <id> <state> <reason…>  move a proposal, with the reason
  tickets <id>                   the tickets it would open
  approve <id>                   write it into the specs, delete it, print its tickets

Draw
  icons [<words…>]               the pictures no brick carries yet, by name
  icon <brick> <name>            give a brick its picture, in its own file

Sum up
  languages                      where each language of the project stands: what is missing, what to read again
  reread <brick|areas|navigation> [--language <l>]
                                 say its summaries were compared with its rules, in every language or one

Decide
  decisions [<words…>]           one line each, the most pressing first; with words, the five nearest
  decision <id>                  the question, the answer, why, and the choices compared
  submit <decision|proposal> <id> <file|->  [--seen <id,id>]
                                 take in a new one; what resembles it is shown first
  settle <id> <option> --said <their words> [--own <answer>]
                                 a person settles it; --own when they chose none of the options
  changes [--since <rev>] [--for <brick>]
                                 what to tell agents at work: names only, since the last commit

Check
  check                          everything wrong; fails when there is an error
  cross <a> <b> [--base <rev>]   contradictions between two branches
  branch [<name>]                what a branch changes in the specs of the main one, by name, and
                                 what waits for a person there; the current one when none is named
  export <file>                  the studio as one read-only page";

struct Args {
    words: Vec<String>,
    options: Vec<(String, String)>,
    json: bool,
    full: bool,
}

impl Args {
    fn parse() -> Result<Self, String> {
        let mut a = Args { words: vec![], options: vec![], json: false, full: false };
        let mut it = std::env::args().skip(1);
        while let Some(w) = it.next() {
            match w.as_str() {
                "--json" => a.json = true,
                "--full" => a.full = true,
                "--root" | "--view" | "--with" | "--base" | "--seen" | "--said" | "--own" | "--since" | "--for" | "--language" => {
                    let v = it.next().ok_or(format!("{w} needs a value"))?;
                    a.options.push((w, v));
                }
                _ if w.starts_with("--") && w != "--help" => return Err(format!("unknown option {w}")),
                _ => a.words.push(w),
            }
        }
        Ok(a)
    }
    fn option(&self, name: &str) -> Option<&str> {
        self.options.iter().find(|(n, _)| n == name).map(|(_, v)| v.as_str())
    }
    fn word(&self, at: usize, what: &str) -> Result<&str, String> {
        self.words.get(at).map(String::as_str).ok_or(format!("{what} expected"))
    }
}

fn main() -> ExitCode {
    match Args::parse().and_then(|a| run(&a)) {
        Ok(code) => code,
        Err(e) => {
            eprintln!("scrumia-spec: {e}");
            ExitCode::from(2)
        }
    }
}

fn json<T: serde::Serialize>(value: &T) -> Result<(), String> {
    say!("{}", serde_json::to_string_pretty(value).map_err(|e| e.to_string())?);
    Ok(())
}

fn run(a: &Args) -> Result<ExitCode, String> {
    let command = a.words.first().map(String::as_str).unwrap_or("help");
    if matches!(command, "help" | "--help" | "-h") {
        say!("{HELP}");
        return Ok(ExitCode::SUCCESS);
    }
    let here = std::env::current_dir().map_err(|e| e.to_string())?;
    let root: PathBuf = match a.option("--root") {
        Some(r) => r.into(),
        None => find_root(&here).ok_or("no specs/bricks here or above")?,
    };
    if command == "branch" {
        let view = branch::read(&root, a.words.get(1).map(String::as_str))?;
        if a.json {
            json(&view)?
        } else {
            put!("{}", branch::brief(&view))
        }
        return Ok(ExitCode::SUCCESS);
    }
    // What a reader may choose from: these also name the bricks nobody includes yet.
    let project = match command {
        "find" | "list" | "show" => Project::open_with(&root, &module::compose(&root))?,
        _ => Project::open(&root)?,
    };
    match command {
        "find" => {
            let hits = search::find(&project, &a.words[1..].join(" "), 8);
            if a.json {
                json(&hits)?;
            } else if hits.is_empty() {
                say!("Nothing.");
            } else {
                for h in hits {
                    say!("{}\n  {}: {}\n", h.at, h.title, clip(&h.text, 60));
                }
            }
        }
        "list" => {
            for b in project.bricks.values() {
                say!("{:<48} {:>5} words  {}", b.id, b.words(), b.title);
            }
            for l in &project.legacy {
                say!("{:<48} {:>5} words  {} (per-feature format)", l.id, l.words, l.title);
            }
        }
        "show" => show(&project, a)?,
        "icons" => say!("{}", icon::free(&project, &a.words[1..]).join(" ")),
        "icon" => {
            let id = one(&project, a.word(1, "a brick")?)?;
            icon::give(&root, &id, a.word(2, "the name of an icon")?)?;
            say!("{id} carries `{}`.", a.word(2, "the name of an icon")?);
        }
        "reread" => {
            let wanted = a.word(1, "a brick")?;
            let id = if wanted == summary::AREAS || wanted == summary::NAVIGATION { wanted.to_string() } else { one(&project, wanted)? };
            for file in summary::reread(&root, &project, &id, a.option("--language"))? {
                say!("{file}");
            }
        }
        "languages" => {
            let states = summary::states(&project);
            if a.json {
                json(&states)?;
                return Ok(ExitCode::SUCCESS);
            }
            if states.is_empty() {
                say!("No language is listed: write {}.", language::PATH);
            }
            for s in states {
                let main = if s.language.main { ", main" } else { "" };
                say!(
                    "{} ({}{main}): {} up to date, {} to read again, {} missing",
                    s.language.name,
                    s.language.code,
                    s.done,
                    s.again.len(),
                    s.missing.len()
                );
                for (what, ids) in [("to read again", &s.again), ("missing", &s.missing)] {
                    if !ids.is_empty() {
                        say!("  {what}: {}", ids.join(" "));
                    }
                }
            }
        }
        "weigh" => match a.words.get(1) {
            Some(wanted) => {
                let id = one(&project, wanted)?;
                let w = weight::weigh(&project, &id);
                if a.json {
                    json(&w)?;
                    return Ok(ExitCode::SUCCESS);
                }
                say!("{id}: {} words, middle feature {}", w.total, weight::middle(&project));
                for p in &w.parts {
                    say!("  {:>5}  {:>3} %  {}", p.words, (p.words * 100 + w.total / 2) / w.total.max(1), p.id);
                }
                for c in &w.checks {
                    say!(
                        "  [{}] {}{}",
                        if c.met { "x" } else { " " },
                        c.what,
                        c.of.map(|(n, all)| format!(" ({n} of {all})")).unwrap_or_default()
                    );
                }
            }
            None => {
                let mut all: Vec<_> =
                    project.bricks.keys().filter(|i| i.starts_with("feature/")).map(|i| (weight::weigh(&project, i), i)).collect();
                all.sort_by_key(|(w, _)| std::cmp::Reverse(w.total));
                for (w, id) in all {
                    say!(
                        "{:>5} words, {:>3} % its own, {} of {} criteria name a test  {id}",
                        w.total,
                        (w.parts[0].words * 100 + w.total / 2) / w.total.max(1),
                        w.tested,
                        w.criteria
                    );
                }
            }
        },
        "dependents" => {
            let id = one(&project, a.word(1, "a brick")?)?;
            let all = project.dependents(&id);
            if all.is_empty() {
                say!("Nothing relies on {id}.");
            }
            for (d, path) in all {
                say!("{d}  (through {})", path.join(" -> "));
            }
        }
        "proposals" => {
            let wanted = a.words.get(1).map(String::as_str);
            let list: Vec<_> = project.proposals.values().filter(|p| wanted.is_none_or(|w| p.state == w)).collect();
            if a.json {
                json(&list)?;
            } else {
                for state in proposal::STATES {
                    for p in list.iter().filter(|p| p.state == state) {
                        say!("[{state}] {}: {}\n  {}", p.id, p.title, p.reason);
                    }
                }
            }
        }
        "proposal" => {
            let p = get_proposal(&project, a)?;
            put!("{}", proposal::render(p));
            let blockers = proposal::blockers(&project, p);
            say!(
                "\n{}",
                if blockers.is_empty() {
                    "Can be approved.".into()
                } else {
                    format!("Cannot be approved yet:\n- {}", blockers.join("\n- "))
                }
            );
        }
        "decisions" if a.words.len() > 1 => {
            let near = submit::search(&project, &a.words[1..].join(" "));
            if a.json {
                json(&near)?;
            } else {
                print_near(&near);
            }
        }
        "decisions" => {
            let all = decision::by_priority(&project);
            if a.json {
                json(&all)?;
            } else {
                for d in all {
                    say!("{}\n  {}{}", d.id, if d.blocks { "BLOCKS. " } else { "" }, d.brief());
                }
            }
        }
        "decision" => {
            let id = a.word(1, "a decision")?;
            let d = project.decisions.get(id).ok_or(format!("no decision `{id}`"))?;
            if a.json {
                json(d)?
            } else {
                put!("{}", decision::render(d))
            }
        }
        "journeys" => journeys(&project, a)?,
        "sitemap" if a.json => json(&navigation::screens(&project))?,
        "sitemap" => {
            let map = navigation::sitemap(&project);
            put!("{}", if map.is_empty() { "No feature has a screen.\n" } else { &map });
        }
        "submit" => return take_in(&root, a),
        "settle" => {
            let d = decision::settle(
                &root,
                a.word(1, "a decision")?,
                a.words.get(2).map(String::as_str).unwrap_or(""),
                a.option("--own"),
                a.option("--said").unwrap_or(""),
            )?;
            say!("{}\nWrite what it changes into the bricks it names: {}", d.brief(), d.about.join(", "));
        }
        "changes" => {
            let since = a.option("--since").unwrap_or("HEAD");
            let only = a.option("--for").map(|b| one(&project, b)).transpose()?;
            let n = news::between(&Project::at_revision(&root, since)?, &project, only.as_deref());
            if a.json {
                json(&n)?
            } else {
                put!("{}", news::brief(&n, if since == "HEAD" { "the last commit" } else { since }))
            }
        }
        "stamp" => {
            let p = get_proposal(&project, a)?;
            proposal::refuse_unreadable(&project, &p.id)?;
            let stamped = proposal::stamp(&project, p)?;
            proposal::write(&root.join(proposal::path(&p.id)), &proposal::render(&stamped))?;
            say!("{} is written against today's specs.", p.id);
        }
        "decide" => {
            let p = proposal::decide(&root, a.word(1, "a proposal")?, a.word(2, "a state")?, &a.words[3..].join(" "))?;
            say!("{} is now {}.", p.id, p.state);
        }
        "tickets" => print_tickets(&proposal::tickets(&project, get_proposal(&project, a)?)?, a.json)?,
        "approve" => print_tickets(&proposal::approve(&root, a.word(1, "a proposal")?)?, a.json)?,
        "check" => {
            let findings = check::all(&project);
            let errors = findings.iter().filter(|f| f.error).count();
            if a.json {
                json(&findings)?;
            } else {
                for f in &findings {
                    say!("{}: {}", if f.error { "error" } else { "warning" }, f.message);
                }
                say!(
                    "{} bricks, {} decisions, {} proposals, {errors} error(s), {} warning(s)",
                    project.bricks.len(),
                    project.decisions.len(),
                    project.proposals.len(),
                    findings.len() - errors
                );
            }
            return Ok(if errors > 0 { ExitCode::FAILURE } else { ExitCode::SUCCESS });
        }
        "cross" => return crossed(&root, a),
        "export" => {
            let file = a.word(1, "a file")?;
            let composition = module::compose(&root);
            let parts = module::parts(&root, &composition, &module::project_settings(&root, false));
            let project = Project::open_with(&root, &composition)?;
            proposal::write(Path::new(file), &studio::page(Some(&studio::view(&project, &parts)))?)?;
            say!("{file}");
        }
        other => return Err(format!("unknown command `{other}`\n\n{HELP}")),
    }
    Ok(ExitCode::SUCCESS)
}

fn journeys(project: &Project, a: &Args) -> Result<(), String> {
    let Some(id) = a.words.get(1) else {
        let all = navigation::journeys(project);
        if a.json {
            return json(&all);
        }
        if all.is_empty() {
            say!("No journey is written: one file each in specs/journeys/.");
        }
        for j in all {
            say!("{}: {} ({} steps)\n  {}: {}", j.id, j.title, j.steps.len(), j.who, j.goal);
        }
        return Ok(());
    };
    let j = navigation::walk(project, project.journeys.get(id).ok_or(format!("no journey `{id}`"))?);
    if a.json {
        return json(&j);
    }
    say!("{}\n  who: {}\n  goal: {}\n", j.title, j.who, j.goal);
    for (n, s) in j.steps.iter().enumerate() {
        match &s.by {
            Some(by) => say!("   ({by})"),
            None if !s.offered => say!("   (nothing says how one goes there)"),
            None => {}
        }
        say!("{}. {}: {}", n + 1, s.step.name(), s.step.text);
    }
    Ok(())
}

fn print_near(near: &[submit::Near]) {
    if near.is_empty() {
        say!("Nothing resembles it.");
    }
    for n in near {
        say!("{} ({})\n  {}", n.id, n.kind, n.brief);
    }
}

fn take_in(root: &Path, a: &Args) -> Result<ExitCode, String> {
    let (kind, id, from) = (a.word(1, "decision or proposal")?, a.word(2, "a name")?, a.word(3, "a file, or - for the standard input")?);
    let text = if from == "-" { std::io::read_to_string(std::io::stdin()) } else { std::fs::read_to_string(from) }
        .map_err(|e| format!("{from}: {e}"))?;
    let seen: Vec<&str> = a.option("--seen").map(|s| s.split(',').map(str::trim).collect()).unwrap_or_default();
    match submit::submit(root, kind, id, &text, &seen) {
        Ok(file) => {
            say!("{file}");
            Ok(ExitCode::SUCCESS)
        }
        Err(Refused::Invalid(all)) => Err(all.join("\n")),
        Err(Refused::Look(near)) => {
            say!("Not written yet: it resembles what is already there.\n");
            print_near(&near);
            let all: Vec<&str> = near.iter().map(|n| n.id.as_str()).chain(seen).collect();
            say!("\nOpen them (`scrumia-spec decision <id>`, `scrumia-spec proposal <id>`).\nThe same question, answered for reasons that still hold: stop here.\nA reason they did not weigh: say so in yours, and submit again with --seen {}", all.join(","));
            Ok(ExitCode::FAILURE)
        }
    }
}

fn crossed(root: &Path, a: &Args) -> Result<ExitCode, String> {
    let (left, right) = (a.word(1, "a branch")?, a.word(2, "a second branch")?);
    let base = match a.option("--base") {
        Some(b) => b.to_string(),
        None => git(root, &["merge-base", "--end-of-options", left, right])?.trim().to_string(),
    };
    let at = |r: &str| Project::at_revision(root, r);
    let clashes = cross::cross(&at(&base)?, &at(left)?, &at(right)?);
    if a.json {
        json(&clashes)?;
    } else if clashes.is_empty() {
        say!("Nothing crosses.");
    } else {
        for c in &clashes {
            say!("{}: {}", if c.contradiction { "contradiction" } else { "read again" }, c.message);
        }
    }
    Ok(if clashes.iter().any(|c| c.contradiction) { ExitCode::FAILURE } else { ExitCode::SUCCESS })
}

fn one(project: &Project, wanted: &str) -> Result<String, String> {
    let mut found = project.resolve(wanted);
    match found.len() {
        1 => Ok(found.remove(0)),
        0 => Err(format!("no brick `{wanted}`: try `scrumia-spec find {wanted}`")),
        _ => Err(format!("`{wanted}` is several bricks: {}", found.join(", "))),
    }
}

fn get_proposal<'a>(project: &'a Project, a: &Args) -> Result<&'a proposal::Proposal, String> {
    let id = a.word(1, "a proposal")?;
    project.proposals.get(id).ok_or(format!("no proposal `{id}`"))
}

fn views(name: Option<&str>) -> Result<Vec<&'static str>, String> {
    Ok(match name {
        None => VIEWS.to_vec(),
        // Whoever builds is told where to stop, whatever they came to read.
        Some("product") => vec!["Why", "Scope", "Rules", "Screen"],
        Some("dev") => vec!["Scope", "Rules", "Screen", "Contract", "Data", "Technical", "Criteria"],
        Some("screen") => vec!["Scope", "Screen", "Rules"],
        Some("test") => vec!["Scope", "Criteria"],
        Some(other) => return Err(format!("unknown view `{other}`: product, dev, screen or test")),
    })
}

/// What is included is listed, not poured in: a reader who knows a brick already should
/// not pay for it again.
fn show(project: &Project, a: &Args) -> Result<(), String> {
    let id = one(project, a.word(1, "a brick")?)?;
    let views = views(a.option("--view"))?;
    let all = project.assemble(&id);
    let with: Vec<&str> = a.option("--with").map(|w| w.split(',').map(str::trim).collect()).unwrap_or_default();
    if let Some(unknown) = with.iter().find(|w| !all.iter().any(|i| i.id == **w)) {
        return Err(format!("{id} does not include `{unknown}`"));
    }
    if a.json {
        let whole = |n: usize, i: &Included| n == 0 || a.full || with.contains(&i.id.as_str());
        let (shown, left): (Vec<_>, Vec<_>) = all.iter().enumerate().partition(|(n, i)| whole(*n, i));
        let brick = |(_, i): &(usize, &Included)| {
            let mut b = project.bricks[&i.id].clone();
            b.facts = project.in_force(&i.id, &all).into_iter().cloned().collect();
            b.facts.retain(|f| views.contains(&f.view.as_str()));
            b.facts.iter_mut().for_each(|f| f.text = fill(&f.text, &i.args));
            b
        };
        let named = |(_, i): &(usize, &Included)| serde_json::json!({"id": i.id, "title": project.bricks[&i.id].title, "words": project.bricks[&i.id].words()});
        let ideas: Vec<_> = proposal::guard(project, &id)
            .into_iter()
            .map(|p| serde_json::json!({"id": p.id, "title": p.title, "state": p.state, "reason": p.reason}))
            .collect();
        return json(
            &serde_json::json!({"shown": shown.iter().map(brick).collect::<Vec<_>>(), "also_included": left.iter().map(named).collect::<Vec<_>>(), "not_approved_do_not_build": ideas}),
        );
    }
    let mut left = vec![];
    for (n, i) in all.iter().enumerate() {
        if n == 0 || a.full || with.contains(&i.id.as_str()) {
            print_brick(project, i, &all, &views);
        } else {
            left.push(i);
        }
    }
    if !left.is_empty() {
        say!("Also included (add with --with <id,id>, or --full):");
        for i in left {
            let b = &project.bricks[&i.id];
            say!("  {:<44} {:>4} words  {}", i.id, b.words(), b.title);
        }
    }
    let decided = decision::of(project, &id);
    if !decided.is_empty() {
        say!("\nDecided or still open (scrumia-spec decision <name>):");
        for d in decided {
            say!("  {}: {}", d.id, d.brief());
        }
    }
    let guard = proposal::guard(project, &id);
    if !guard.is_empty() {
        say!("\nNot approved, do not build:");
        for p in guard {
            say!("  [{}] {}: {}", p.state, p.title, p.reason);
        }
    }
    Ok(())
}

fn print_brick(project: &Project, i: &Included, together: &[Included], views: &[&str]) {
    let b: &brick::Brick = &project.bricks[&i.id];
    let held = project.in_force(&b.id, together);
    // The rule set aside is named, never quoted: read, it would be followed.
    let instead =
        |name: &str| b.overwrites.iter().filter(|o| o.by == name).map(|o| format!(" (overwrites {})", o.target)).collect::<String>();
    say!("[{}] {}", b.id, b.title);
    for v in views {
        let facts: Vec<_> = held.iter().filter(|f| f.view == *v).collect();
        let moves = if *v == "Screen" { moves(project, b) } else { vec![] };
        if !facts.is_empty() || !moves.is_empty() {
            say!("{v}");
        }
        for f in facts {
            let case = f.case.as_ref().map(|c| format!(" ({c})")).unwrap_or_default();
            say!("- {}{case}{}: {}", f.name, instead(&f.name), fill(&f.text, &i.args));
        }
        for m in moves {
            say!("- {m}");
        }
    }
    say!();
}

/// Where a screen leads, how it is reached, and who goes through it.
fn moves(project: &Project, b: &brick::Brick) -> Vec<String> {
    let reached =
        b.reached.iter().map(|r| if r == brick::START { "where people arrive".into() } else { "reached from every screen".into() });
    let leads = b.leads.iter().map(|m| format!("leads to {}: {}", m.id, m.by));
    let crossed = navigation::crossing(project, &b.id).map(|j| format!("on the journey {}: {}", j.id, j.title));
    reached.chain(leads).chain(crossed).collect()
}

fn print_tickets(tickets: &[proposal::Ticket], as_json: bool) -> Result<(), String> {
    if as_json {
        return json(&tickets);
    }
    for t in tickets {
        say!("# {}\n\n{}\n---\n", t.title, proposal::ticket_body(t));
    }
    say!("{} ticket(s). Nothing was sent to the tracker.", tickets.len());
    Ok(())
}

fn clip(text: &str, words: usize) -> String {
    let all: Vec<&str> = text.split_whitespace().collect();
    if all.len() <= words {
        return all.join(" ");
    }
    format!("{} … ({} words)", all[..words].join(" "), all.len())
}
