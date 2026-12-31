//! A link clicked in another program. The system starts the studio with it, or hands it to the
//! one that is running; either way it is kept here until the page asks for it.

use std::sync::{Mutex, PoisonError};
use tauri::{AppHandle, Emitter, Manager, State};

#[derive(Default)]
pub struct Clicked(Mutex<Option<String>>);

impl Clicked {
    pub fn new(link: Option<String>) -> Self {
        Self(Mutex::new(link))
    }

    fn put(&self, link: Option<String>) -> Option<String> {
        std::mem::replace(&mut *self.0.lock().unwrap_or_else(PoisonError::into_inner), link)
    }
}

/// The page is only told that something came, and takes it once: it may not be listening yet.
pub fn hear(app: &AppHandle, link: String) {
    app.state::<Clicked>().put(Some(link));
    let _ = app.emit("clicked", ());
    if let Some(window) = app.get_webview_window("main") {
        let _ = window.unminimize();
        let _ = window.set_focus();
    }
}

#[tauri::command]
pub fn clicked_link(clicked: State<Clicked>) -> Option<String> {
    clicked.put(None)
}

/// Held by the first studio of this person for as long as it runs: links go to that one.
/// Another started on a folder stays a window of its own, as it always was.
#[cfg(not(target_os = "macos"))]
pub fn first() -> Option<std::fs::File> {
    let folder = std::env::var_os("XDG_RUNTIME_DIR").map_or_else(std::env::temp_dir, Into::into);
    let file = std::fs::OpenOptions::new().create(true).truncate(false).write(true).open(folder.join("scrumia-studio.lock")).ok()?;
    file.try_lock().ok().map(|()| file)
}

/// Hands the link to the studio that runs and stops there, or hears those that come later.
#[cfg(not(target_os = "macos"))]
pub fn one_at_a_time() -> tauri::plugin::TauriPlugin<tauri::Wry> {
    tauri_plugin_single_instance::Builder::new()
        .callback(|app, args, _| {
            if let Some(link) = scrumia_spec::link::given(args.into_iter().skip(1).map(Into::into)) {
                hear(app, link);
            }
        })
        .build()
}
