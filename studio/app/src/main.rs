#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

mod clicked;
mod key;

use scrumia_spec::board::{self, Board, Place};
use scrumia_spec::decision;
use scrumia_spec::github::{self, GitHub};
use scrumia_spec::index::Patience;
use scrumia_spec::model::Model;
use scrumia_spec::module::{self, Composition, Parts};
use scrumia_spec::near::{self, How, Near, Written};
use scrumia_spec::person::Person;
use scrumia_spec::project::find_project;
use scrumia_spec::unread;
use scrumia_spec::workspace::Branching;
use scrumia_spec::{
    about, act, branch, contract, documentation, fresh, hand, install, link, news, offer, preferences, projects, proposal, search, studio,
    translate, workspace, Project,
};
use serde::Serialize;
use std::collections::BTreeMap;
use std::path::{Path, PathBuf};
use std::process::Command;
use std::sync::atomic::{AtomicBool, Ordering};
use std::sync::{Arc, Mutex};
use std::time::{Duration, SystemTime};
use tauri::State;
use tauri_plugin_dialog::DialogExt;

/// The project on screen. Every answer is read from the files again, because an agent may
/// be writing them at the same moment.
struct Root(Mutex<Option<PathBuf>>);

/// A folder that waits for a yes: opening it may run what whoever made it wrote.
struct Waiting(Mutex<Option<projects::Doubt>>);

/// The one thing remembered: which modules the project runs, and what it asks of the
/// studio. Asking takes a second, so it is asked again only when the configuration moved.
struct Asked(Mutex<Option<(Stamp, Answer)>>);
type Stamp = Vec<(PathBuf, Option<SystemTime>)>;
type Answer = (Composition, Result<serde_json::Map<String, serde_json::Value>, String>, Result<Model, String>);

/// Whether the model is being given what it never read. Once at a time, whatever the screens ask.
#[derive(Default)]
struct Reading(Arc<AtomicBool>);

impl Reading {
    /// Everything written, ready to be compared. Nobody waits for a first reading: words are compared
    /// meanwhile, and the rest is read behind.
    fn written(&self, root: &Path, asked: &Asked) -> Result<(Project, Written), String> {
        let (composition, _, model) = asked.get(root)?;
        let project = Project::open_with(root, &composition)?;
        let busy = self.0.load(Ordering::SeqCst);
        let patience = if busy { Patience::None } else { Patience::For(Duration::ZERO) };
        let written = Written::read(root, &project, model.clone(), patience, |_, _| {});
        let left = written.how.lack.is_none() && written.how.read < written.how.all;
        let first = left && self.0.compare_exchange(false, true, Ordering::SeqCst, Ordering::SeqCst).is_ok();
        if let Some(model) = model.ok().filter(|_| first) {
            let (root, project, busy) = (root.to_path_buf(), project.clone(), self.0.clone());
            std::thread::spawn(move || {
                // Why it stopped is said to the next who asks.
                Written::read(&root, &project, Ok(model), Patience::All, |_, _| {});
                busy.store(false, Ordering::SeqCst);
            });
        }
        Ok((project, written))
    }
}

#[derive(Serialize)]
struct Compared<T> {
    near: T,
    how: How,
}

/// The addresses this window was given beside the project's links: the tickets on screen and
/// the pull requests. They can be opened, and no other.
#[derive(Default)]
struct Seen {
    board: Mutex<Option<Board>>,
    pulls: Mutex<Vec<String>>,
}

impl Seen {
    fn holds(&self, address: &str) -> Result<bool, String> {
        let ticket = self.board.lock().map_err(|e| e.to_string())?.as_ref().is_some_and(|b| b.holds(address));
        Ok(ticket || self.pulls.lock().map_err(|e| e.to_string())?.iter().any(|a| a == address))
    }
    fn pull(&self, address: &str) -> Result<(), String> {
        let mut all = self.pulls.lock().map_err(|e| e.to_string())?;
        if !all.iter().any(|a| a == address) {
            all.push(address.into());
        }
        Ok(())
    }
    fn forget(&self) -> Result<(), String> {
        *self.board.lock().map_err(|e| e.to_string())? = None;
        self.pulls.lock().map_err(|e| e.to_string())?.clear();
        Ok(())
    }
}

impl Asked {
    fn get(&self, root: &Path) -> Result<Answer, String> {
        // What Claude Code installed is written there: a module added or updated is seen at once.
        let own = std::env::var_os("CLAUDE_CONFIG_DIR").map(PathBuf::from);
        let own = own.or_else(|| std::env::home_dir().map(|h| h.join(".claude"))).unwrap_or_default().join("plugins");
        let stamp: Stamp = [module::CONFIG, ".scrumia/config.local.yaml", ".scrumia/.env.local", ".scrumia/read-modules.json"]
            .map(|f| root.join(f))
            .into_iter()
            .chain(["installed_plugins.json", "known_marketplaces.json"].map(|f| own.join(f)))
            .map(|f| (f.clone(), std::fs::metadata(f).and_then(|m| m.modified()).ok()))
            .collect();
        let mut kept = self.0.lock().map_err(|e| e.to_string())?;
        if let Some((_, answer)) = kept.as_ref().filter(|(s, _)| *s == stamp) {
            return Ok(answer.clone());
        }
        let answer = (module::compose(root), module::project_settings(root, true), Model::of(root));
        // What could not be read is asked again: no file says when Claude Code answers.
        *kept = answer.0.problems.is_empty().then(|| (stamp, answer.clone()));
        Ok(answer)
    }
    fn parts(&self, root: &Path) -> Result<Parts, String> {
        let (composition, settings, _) = self.get(root)?;
        Ok(module::parts(root, &composition, &settings))
    }
}

impl Root {
    fn get(&self) -> Result<PathBuf, String> {
        self.0.lock().map_err(|e| e.to_string())?.clone().ok_or_else(|| "No project is open yet.".into())
    }
}

#[derive(Serialize)]
struct Text {
    title: String,
    body: String,
}

// `async` keeps the window drawing while the modules are looked for.
#[tauri::command(async)]
fn studio(root: State<Root>, asked: State<Asked>) -> Result<serde_json::Value, String> {
    let root = root.get()?;
    let project = Project::open_with(&root, &asked.get(&root)?.0)?;
    let mut parts = asked.parts(&root)?;
    parts.fresh = fresh::read(&root, &project);
    parts.pages.iter_mut().for_each(|p| p.text.clear());
    serde_json::to_value(studio::view(&project, &parts)).map_err(|e| e.to_string())
}

/// The text of one page, looked up among those named: no other file can be asked for.
#[tauri::command(async)]
fn page(root: State<Root>, asked: State<Asked>, id: String) -> Result<String, String> {
    let parts = asked.parts(&root.get()?)?;
    parts
        .pages
        .into_iter()
        .find(|p| p.id == id)
        .map(|p| p.text)
        .ok_or_else(|| "This page is not one of the project's documentation.".into())
}

#[tauri::command(async)]
fn find(root: State<Root>, asked: State<Asked>, query: String) -> Result<Vec<search::Hit>, String> {
    let root = root.get()?;
    let mut project = Project::open_with(&root, &asked.get(&root)?.0)?;
    let shown: Vec<String> = project.bricks.keys().filter(|id| project.is_reached(id)).cloned().collect();
    project.bricks.retain(|id, _| shown.contains(id));
    let mut hits = search::find(&project, &query, 12);
    hits.extend(documentation::find(&asked.parts(&root)?.pages, &query, 5));
    Ok(hits)
}

/// What says nearly the same as a few words, whatever the words.
#[tauri::command(async)]
fn near(root: State<Root>, asked: State<Asked>, reading: State<Reading>, query: String) -> Result<Compared<Vec<Near>>, String> {
    let (project, mut written) = reading.written(&root.get()?, &asked)?;
    let near = written.search(&project, &query, near::RECORDS, near::OTHERS);
    Ok(Compared { near, how: written.how })
}

/// What the sentences being written may repeat, by the name given to each.
#[tauri::command(async)]
fn while_writing(
    root: State<Root>,
    asked: State<Asked>,
    reading: State<Reading>,
    texts: Vec<near::Asked>,
    except: String,
) -> Result<Compared<BTreeMap<String, Vec<Near>>>, String> {
    let (_, mut written) = reading.written(&root.get()?, &asked)?;
    let near = written.while_writing(&texts, &except);
    Ok(Compared { near, how: written.how })
}

/// What says something close to this brick, and is not tied to it.
#[tauri::command(async)]
fn beside(root: State<Root>, asked: State<Asked>, reading: State<Reading>, id: String) -> Result<Compared<Vec<[Near; 2]>>, String> {
    let (project, written) = reading.written(&root.get()?, &asked)?;
    Ok(Compared { near: written.beside(&project, &id, 4), how: written.how })
}

#[tauri::command(async)]
fn duplicates(root: State<Root>, asked: State<Asked>, reading: State<Reading>) -> Result<Compared<Vec<[Near; 2]>>, String> {
    let (project, written) = reading.written(&root.get()?, &asked)?;
    Ok(Compared { near: written.duplicates(&project, None, 20), how: written.how })
}

/// Reaches the network, so it answers only when a tracker is installed and the person asks.
#[tauri::command(async)]
fn tickets(root: State<Root>, asked: State<Asked>, seen: State<Seen>, finished: bool) -> Result<serde_json::Value, String> {
    let root = root.get()?;
    let parts = asked.parts(&root)?;
    let brought = parts.tickets.and_then(|t| t.module);
    let modules = asked.get(&root)?.0.modules;
    let module = modules.iter().find(|m| Some(&m.name) == brought.as_ref()).ok_or("No module of this project brings tickets.")?;
    let place = Place::of(&root, &format!("{}:{}", module.source, module.name))?;
    let github = GitHub::of_this_machine(key::get());
    let mut board = board::read(&github, &place, finished)?;
    if parts.maturity.is_some_and(|c| c.ready) {
        let now = std::time::SystemTime::now().duration_since(std::time::UNIX_EPOCH).map_or(0, |d| d.as_secs());
        board.recent = Some(board::recent(&github, &place, now));
    }
    let answer = serde_json::to_value(&board).map_err(|e| e.to_string())?;
    *seen.board.lock().map_err(|e| e.to_string())? = Some(board);
    Ok(answer)
}

/// Opens a link in the person's own browser, where their sessions are. Only a link the
/// project or its modules name, a page of ScrumIA or of one of its modules, a ticket on screen or a pull request: the page cannot have any other
/// address opened.
#[tauri::command(async)]
fn browse(root: State<Root>, asked: State<Asked>, seen: State<Seen>, address: String) -> Result<(), String> {
    if !github::NEW_KEYS.contains(&address.as_str())
        && address != scrumia_spec::tools::INSTALLING
        && !about::PAGES.holds(&address)
        && !offer::holds(&address)
        && !seen.holds(&address)?
        && !asked.parts(&root.get()?)?.links.iter().any(|l| l.address == address)
    {
        return Err("This address is not one of the project's links.".into());
    }
    let (program, before): (&str, &[&str]) = if cfg!(target_os = "windows") {
        ("rundll32", &["url.dll,FileProtocolHandler"])
    } else if cfg!(target_os = "macos") {
        ("open", &[])
    } else {
        ("xdg-open", &[])
    };
    let done =
        Command::new(program).args(before).arg(&address).status().map_err(|e| format!("No browser could be opened ({program}: {e})."))?;
    if done.success() {
        Ok(())
    } else {
        Err(format!("No browser could be opened for {address}."))
    }
}

/// False when the person is asked first.
#[tauri::command(async)]
fn open(root: State<Root>, asked: State<Asked>, seen: State<Seen>, waiting: State<Waiting>, path: String) -> Result<bool, String> {
    let path = std::path::absolute(path.trim()).map_err(|e| e.to_string())?;
    // A Mac asks before it shows Documents or the Desktop: a no there must not read as an empty folder.
    if std::fs::read_dir(&path).is_err_and(|e| e.kind() == std::io::ErrorKind::PermissionDenied) {
        return Err(
            "Your system does not let the studio read this folder. On a Mac: System Settings, Privacy & Security, Files and Folders."
                .into(),
        );
    }
    let found = find_project(&path).ok_or(
        "This folder holds no project: neither specs nor a ScrumIA configuration. Your agent can add them: its prompt is in My projects.",
    )?;
    if waiting.look(&found, false)? {
        return Ok(false);
    }
    remember(&found);
    *root.0.lock().map_err(|e| e.to_string())? = Some(found);
    *asked.0.lock().map_err(|e| e.to_string())? = None;
    seen.forget()?;
    Ok(true)
}

fn doubt(root: &Path) -> Option<projects::Doubt> {
    projects::path().ok().and_then(|list| projects::doubt(&list, root))
}

impl Waiting {
    /// Whether something in this folder is to be asked about; the window then shows it.
    fn look(&self, root: &Path, open: bool) -> Result<bool, String> {
        let doubt = doubt(root).map(|d| projects::Doubt { open, ..d });
        let asks = doubt.is_some();
        *self.0.lock().map_err(|e| e.to_string())? = doubt;
        Ok(asks)
    }
}

/// The project on screen, before git runs its scripts for the person.
fn trusted(root: &Root, waiting: &Waiting) -> Result<PathBuf, String> {
    let root = root.get()?;
    if waiting.look(&root, true)? {
        return Err("Nothing was done: what git runs in this project has changed. Read it first, then try again.".into());
    }
    Ok(root)
}

/// A yes to what was shown, and to nothing else.
#[tauri::command(async)]
fn trust(waiting: State<Waiting>) -> Result<(), String> {
    let mut waiting = waiting.0.lock().map_err(|e| e.to_string())?;
    if let Some(doubt) = waiting.as_ref() {
        projects::trust(&projects::path()?, doubt)?;
    }
    *waiting = None;
    Ok(())
}

#[tauri::command(async)]
fn unread_modules(root: State<Root>) -> Result<Vec<unread::Unread>, String> {
    unread::all(&root.get()?)
}

/// The person read it: what it says counts from now on, for the agents too.
#[tauri::command(async)]
fn accept_module(root: State<Root>, key: String, mark: String) -> Result<(), String> {
    unread::accept(&root.get()?, &key, &mark)
}

#[tauri::command]
fn waiting(waiting: State<Waiting>) -> Result<Option<projects::Doubt>, String> {
    Ok(waiting.0.lock().map_err(|e| e.to_string())?.clone())
}

#[tauri::command]
fn leave_closed(waiting: State<Waiting>) -> Result<(), String> {
    *waiting.0.lock().map_err(|e| e.to_string())? = None;
    Ok(())
}

/// A list that cannot be written never keeps a project from opening: `projects` says why.
fn remember(root: &Path) {
    let _ = projects::path().and_then(|list| projects::opened(&list, root));
}

#[tauri::command(async)]
fn projects(root: State<Root>) -> Result<Vec<projects::Known>, String> {
    projects::projects(&projects::path()?, root.get().ok().as_deref())
}

#[tauri::command]
fn forget(root: String) -> Result<(), String> {
    projects::forget(&projects::path()?, Path::new(&root))
}

#[tauri::command(async)]
fn workspace(root: State<Root>) -> Result<workspace::Workspace, String> {
    workspace::workspace(&root.get()?)
}

#[tauri::command(async)]
fn branches(root: State<Root>) -> Result<Vec<workspace::Branch>, String> {
    workspace::branches(&root.get()?)
}

#[tauri::command(async)]
fn branch(root: State<Root>, name: String, against: Option<String>) -> Result<branch::View, String> {
    branch::read(&root.get()?, Some(&name), against.as_deref())
}

#[tauri::command(async)]
fn start_branch(root: State<Root>, waiting: State<Waiting>, kind: String, title: String, from: Option<String>) -> Result<String, String> {
    let root = trusted(&root, &waiting)?;
    let done = workspace::start_branch(&root, &kind, &title, from.as_deref());
    // Another start may have brought other scripts: asked at once, before they can run.
    waiting.look(&root, true)?;
    done
}

#[tauri::command(async)]
fn delete_branch(root: State<Root>, waiting: State<Waiting>, name: String) -> Result<String, String> {
    workspace::delete_branch(&trusted(&root, &waiting)?, &name)
}

#[tauri::command(async)]
fn folders(root: State<Root>) -> Result<Vec<workspace::Folder>, String> {
    workspace::folders(&root.get()?)
}

/// The folder made, to be opened like any project.
#[tauri::command(async)]
fn add_folder(root: State<Root>, waiting: State<Waiting>, name: String) -> Result<PathBuf, String> {
    workspace::add_folder(&trusted(&root, &waiting)?, Branching::Known(&name))
}

#[tauri::command(async)]
fn start_apart(root: State<Root>, waiting: State<Waiting>, kind: String, title: String, from: Option<String>) -> Result<PathBuf, String> {
    workspace::add_folder(&trusted(&root, &waiting)?, Branching::New { kind: &kind, title: &title, from: from.as_deref() })
}

#[tauri::command(async)]
fn remove_folder(root: State<Root>, waiting: State<Waiting>, folder: PathBuf, seen: Vec<String>) -> Result<String, String> {
    workspace::remove_folder(&trusted(&root, &waiting)?, &folder, &seen)
}

#[tauri::command(async)]
fn switch_branch(root: State<Root>, waiting: State<Waiting>, name: String) -> Result<String, String> {
    let root = trusted(&root, &waiting)?;
    let done = workspace::switch_branch(&root, &name);
    // What arrived may have brought other scripts: asked at once, before they can run.
    waiting.look(&root, true)?;
    done
}

#[tauri::command(async)]
fn record(root: State<Root>, waiting: State<Waiting>, message: String, paths: Vec<String>) -> Result<String, String> {
    workspace::record(&trusted(&root, &waiting)?, &message, &paths)
}

#[tauri::command(async)]
fn send(root: State<Root>, waiting: State<Waiting>) -> Result<String, String> {
    workspace::send(&trusted(&root, &waiting)?)
}

#[tauri::command(async)]
fn receive(root: State<Root>, waiting: State<Waiting>) -> Result<String, String> {
    let root = trusted(&root, &waiting)?;
    let done = workspace::receive(&root);
    // What arrived may have brought other scripts: asked at once, before they can run.
    waiting.look(&root, true)?;
    done
}

#[tauri::command(async)]
fn catch_up(root: State<Root>, waiting: State<Waiting>, with: Option<String>) -> Result<String, String> {
    let root = trusted(&root, &waiting)?;
    let done = workspace::catch_up(&root, with.as_deref());
    // What arrived may have brought other scripts: asked at once, before they can run.
    waiting.look(&root, true)?;
    done
}

#[tauri::command(async)]
fn propose(
    root: State<Root>,
    waiting: State<Waiting>,
    seen: State<Seen>,
    title: String,
    body: String,
    into: Option<String>,
) -> Result<String, String> {
    let address = workspace::propose(&trusted(&root, &waiting)?, |host| GitHub::at(host, key::get()), &title, &body, into.as_deref())?;
    seen.pull(&address)?;
    Ok(address)
}

#[tauri::command(async)]
fn pull_request(root: State<Root>, seen: State<Seen>) -> Result<Option<github::PullRequest>, String> {
    let found = workspace::pull_request(&root.get()?, |host| GitHub::at(host, key::get()))?;
    if let Some(p) = &found {
        seen.pull(&p.url)?;
    }
    Ok(found)
}

/// The address of what is on screen, for someone else who has the studio.
#[tauri::command(async)]
fn share(root: State<Root>, at: String) -> Result<String, String> {
    link::share(&root.get()?, &at)
}

#[tauri::command(async)]
fn follow(root: State<Root>, waiting: State<Waiting>, seen: State<Seen>, link: String) -> Result<link::Followed, String> {
    let open = if root.get().is_ok() { Some(trusted(&root, &waiting)?) } else { None };
    let found = link::follow(&projects::path()?, open.as_deref(), &link)?;
    // Shown in full beside the button that opens it.
    seen.pull(&found.address)?;
    Ok(found)
}

#[tauri::command(async)]
fn decide(root: State<Root>, id: String, to: String, reason: String, mark: String) -> Result<(), String> {
    act::decide(&root.get()?, &id, &to, &reason, Some(&mark)).map(|_| ())
}

#[tauri::command(async)]
fn approve(root: State<Root>, id: String, mark: String) -> Result<Vec<Text>, String> {
    let tickets = act::approve(&root.get()?, &id, Some(&mark))?;
    Ok(tickets.iter().map(|t| Text { title: t.title.clone(), body: proposal::ticket_body(t) }).collect())
}

#[tauri::command(async)]
fn settle(root: State<Root>, id: String, option: String, own: String, said: String, by: String, mark: String) -> Result<(), String> {
    let answer = decision::Answer { option: &option, own: Some(&own), said: &said, by: Some(&by) };
    act::settle(&root.get()?, &id, answer, Some(&mark)).map(|_| ())
}

#[tauri::command(async)]
fn archive(root: State<Root>, id: String, away: bool, mark: String) -> Result<(), String> {
    act::archive(&root.get()?, &id, away, Some(&mark))
}

#[tauri::command(async)]
fn delete_decision(root: State<Root>, id: String, mark: String) -> Result<(), String> {
    act::delete_decision(&root.get()?, &id, Some(&mark))
}

#[tauri::command(async)]
fn say_who_decides(root: State<Root>, all: Vec<Person>) -> Result<(), String> {
    act::say_who_decides(&root.get()?, &all)
}

#[tauri::command(async)]
fn place_module(root: State<Root>, asked: State<Asked>, module: String, folders: Vec<Option<String>>) -> Result<(), String> {
    let root = root.get()?;
    act::place_module(&root, &asked.get(&root)?.0, &module, &folders)
}

#[tauri::command(async)]
fn set_up_module(
    root: State<Root>,
    module: String,
    folder: Option<String>,
    values: serde_json::Map<String, serde_json::Value>,
) -> Result<(), String> {
    act::set_up_module(&root.get()?, &module, folder.as_deref(), &values)
}

#[tauri::command(async)]
fn trust_marketplace(root: State<Root>, name: String, trusted: bool) -> Result<(), String> {
    act::trust_marketplace(&root.get()?, &name, trusted)
}

#[tauri::command(async)]
fn install_modules(root: State<Root>, modules: Vec<String>) -> Result<(), String> {
    install::install(&root.get()?, &modules.iter().map(String::as_str).collect::<Vec<_>>())
}

#[tauri::command(async)]
fn update_modules(root: State<Root>, modules: Vec<String>) -> Result<(), String> {
    install::update(&root.get()?, &modules)
}

#[tauri::command(async)]
fn look_for_updates(root: State<Root>) -> Result<(), String> {
    install::look(&root.get()?)
}

/// The contracts written for one technology, in the file the person names. False when they close the window.
#[tauri::command(async)]
fn write_contracts(app: tauri::AppHandle, root: State<Root>, form: String) -> Result<bool, String> {
    let form = contract::Form::read("a form", &form)?;
    let root = root.get()?;
    let text = contract::write(&Project::open(&root)?, form)?;
    let Some(to) = app.dialog().file().set_directory(&root).set_file_name(form.file()).blocking_save_file() else { return Ok(false) };
    let to = to.into_path().map_err(|e| e.to_string())?;
    std::fs::write(&to, text).map_err(|e| format!("{}: {e}", to.display()))?;
    Ok(true)
}

/// The window of the system in which a folder is chosen. None when the person closed it.
#[tauri::command(async)]
fn pick_folder(app: tauri::AppHandle) -> Option<String> {
    let picked = app.dialog().file().blocking_pick_folder()?;
    picked.into_path().ok().map(|p| p.display().to_string())
}

/// Reaches the network through the person's own Claude Code, only when they ask.
#[tauri::command(async)]
fn translate(to: String, texts: Vec<String>) -> Result<Vec<Option<String>>, String> {
    translate::into(&to, &texts)
}

/// Written in the brick's own file: the picture is the same for everyone.
#[tauri::command(async)]
fn give_icon(root: State<Root>, id: String, icon: String) -> Result<(), String> {
    act::give_icon(&root.get()?, &id, &icon)
}

#[tauri::command(async)]
fn write_bricks(root: State<Root>, drafts: Vec<hand::Draft>) -> Result<(), String> {
    act::write_bricks(&root.get()?, &drafts)
}

#[tauri::command(async)]
fn delete_brick(root: State<Root>, id: String, mark: String) -> Result<(), String> {
    act::delete_brick(&root.get()?, &id, Some(&mark))
}

#[tauri::command(async)]
fn write_area(root: State<Root>, area: hand::AreaDraft) -> Result<(), String> {
    act::write_area(&root.get()?, &area)
}

#[tauri::command(async)]
fn changes(root: State<Root>) -> Result<String, String> {
    let root = root.get()?;
    Ok(news::brief(&news::between(&Project::at_revision(&root, "HEAD")?, &Project::open(&root)?, None), "the last commit"))
}

#[tauri::command]
fn preferences() -> Result<serde_json::Value, String> {
    let path = preferences::path()?;
    Ok(serde_json::json!({ "path": path, "chosen": preferences::read(&path)? }))
}

#[tauri::command]
fn prefer(changes: BTreeMap<String, String>) -> Result<(), String> {
    preferences::choose_all(&preferences::path()?, &changes.into_iter().collect::<Vec<_>>()).map(|_| ())
}

// 2026-12-26: without its window there is nothing left to run, and nobody to answer to.
/// Who holds the key for GitHub, and never the key. Nothing is sent to know it.
#[tauri::command(async)]
fn github_key() -> Option<github::Holder> {
    github::holder(key::get())
}

/// Tried on GitHub before it is kept: a wrong one never takes the place of one that works.
#[tauri::command(async)]
fn keep_github_key(key: String) -> Result<String, String> {
    let own = github::filled(key).ok_or("This is not a key of GitHub: paste it whole, and nothing else.")?;
    let who = GitHub::of_this_machine(Some(own.clone())).who()?;
    key::keep(&own)?;
    Ok(who)
}

#[tauri::command(async)]
fn forget_github_key() -> Result<(), String> {
    key::forget()
}

/// The commands this machine has among those the studio or the agents run, and what to type for the others.
#[tauri::command(async)]
fn tools() -> Vec<scrumia_spec::tools::Tool> {
    scrumia_spec::tools::all()
}

/// The day comes from `build.rs`.
#[tauri::command]
fn about_studio() -> about::About {
    about::about(option_env!("SCRUMIA_DATED"))
}

#[tauri::command(async)]
fn published() -> Result<about::Published, String> {
    about::published()
}

#[allow(clippy::expect_used)]
fn main() {
    scrumia_spec::tools::reach();
    let link = link::given(std::env::args_os().skip(1));
    let start = std::env::args_os().nth(1).map(PathBuf::from).or_else(|| std::env::current_dir().ok());
    // Started by a link, no folder was asked for: the page says which project it takes.
    let start = start.filter(|_| link.is_none());
    let root = start.and_then(|p| find_project(&std::path::absolute(&p).unwrap_or(p)));
    let doubt = root.as_deref().and_then(doubt);
    let root = root.filter(|_| doubt.is_none());
    if let Some(root) = &root {
        remember(root);
    }
    let app = tauri::Builder::default();
    #[cfg(not(target_os = "macos"))]
    let first = clicked::first();
    #[cfg(not(target_os = "macos"))]
    let app = if first.is_some() || link.is_some() { app.plugin(clicked::one_at_a_time()) } else { app };
    app.plugin(tauri_plugin_dialog::init())
        .manage(clicked::Clicked::new(link))
        .manage(Root(Mutex::new(root)))
        .manage(Waiting(Mutex::new(doubt)))
        .manage(Asked(Mutex::new(None)))
        .manage(Seen::default())
        .manage(Reading::default())
        .invoke_handler(tauri::generate_handler![
            studio,
            find,
            near,
            while_writing,
            beside,
            duplicates,
            browse,
            tickets,
            page,
            open,
            waiting,
            leave_closed,
            trust,
            unread_modules,
            accept_module,
            trust_marketplace,
            decide,
            approve,
            preferences,
            tools,
            about_studio,
            published,
            github_key,
            keep_github_key,
            forget_github_key,
            prefer,
            settle,
            archive,
            delete_decision,
            say_who_decides,
            place_module,
            set_up_module,
            install_modules,
            update_modules,
            look_for_updates,
            pick_folder,
            write_contracts,
            changes,
            give_icon,
            write_bricks,
            delete_brick,
            write_area,
            translate,
            projects,
            forget,
            workspace,
            branches,
            branch,
            start_branch,
            delete_branch,
            folders,
            add_folder,
            start_apart,
            remove_folder,
            switch_branch,
            record,
            send,
            receive,
            catch_up,
            propose,
            pull_request,
            share,
            follow,
            clicked::clicked_link
        ])
        .build(tauri::generate_context!())
        .expect("the window opens")
        .run(|_app, _event| {
            // A Mac never starts a second one: it tells the one that runs.
            #[cfg(target_os = "macos")]
            if let tauri::RunEvent::Opened { urls } = _event {
                if let Some(link) = link::given(urls.iter().map(|u| u.as_str().into())) {
                    clicked::hear(_app, link);
                }
            }
        });
}
