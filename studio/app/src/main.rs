#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

use scrumia_spec::project::find_root;
use scrumia_spec::{decision, news, preferences, proposal, search, studio, Project};
use serde::Serialize;
use std::path::{Path, PathBuf};
use std::sync::Mutex;
use tauri::State;

/// The project on screen. Nothing else is remembered: every answer is read from the files
/// again, because an agent may be writing them at the same moment.
struct Root(Mutex<Option<PathBuf>>);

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

#[tauri::command]
fn studio(root: State<Root>) -> Result<serde_json::Value, String> {
    let project = Project::open(&root.get()?)?;
    serde_json::to_value(studio::view(&project)).map_err(|e| e.to_string())
}

#[tauri::command]
fn find(root: State<Root>, query: String) -> Result<Vec<search::Hit>, String> {
    Ok(search::find(&Project::open(&root.get()?)?, &query, 12))
}

#[tauri::command]
fn open(root: State<Root>, path: String) -> Result<(), String> {
    let found = find_root(Path::new(path.trim())).ok_or("There is no specs/bricks in this folder.")?;
    *root.0.lock().map_err(|e| e.to_string())? = Some(found);
    Ok(())
}

#[tauri::command]
fn decide(root: State<Root>, id: String, to: String, reason: String) -> Result<(), String> {
    proposal::decide(&root.get()?, &id, &to, &reason).map(|_| ())
}

#[tauri::command]
fn approve(root: State<Root>, id: String) -> Result<Vec<Text>, String> {
    let tickets = proposal::approve(&root.get()?, &id)?;
    Ok(tickets.iter().map(|t| Text { title: t.title.clone(), body: proposal::ticket_body(t) }).collect())
}

#[tauri::command]
fn settle(root: State<Root>, id: String, option: String, own: String, said: String) -> Result<(), String> {
    decision::settle(&root.get()?, &id, &option, Some(&own), &said).map(|_| ())
}

#[tauri::command]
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
fn prefer(name: String, value: String) -> Result<(), String> {
    preferences::choose(&preferences::path()?, &name, &value).map(|_| ())
}

fn main() {
    let start = std::env::args_os().nth(1).map(PathBuf::from).or_else(|| std::env::current_dir().ok());
    let root = start.and_then(|p| find_root(&std::path::absolute(&p).unwrap_or(p)));
    tauri::Builder::default()
        .manage(Root(Mutex::new(root)))
        .invoke_handler(tauri::generate_handler![studio, find, open, decide, approve, preferences, prefer, settle, changes])
        .run(tauri::generate_context!())
        .expect("the window opens");
}
