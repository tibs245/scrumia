//! Where the project keeps its composition, and where this machine keeps the modules.

use std::ffi::OsString;
use std::path::{Path, PathBuf};

/// Every file and folder that is read, so that nothing below asks the environment.
#[derive(Clone, Debug)]
pub struct Place {
    /// What a relative path starts from: empty for the working directory.
    pub root: PathBuf,
    pub config: PathBuf,
    /// What this machine alone sets. Never committed.
    pub local: PathBuf,
    /// The rules the project adds without a module.
    pub rules: PathBuf,
    /// A folder of checkouts in the place of what the session published.
    pub checkouts: Option<PathBuf>,
    pub shared: Option<PathBuf>,
    pub path: OsString,
    /// Where Claude Code keeps the modules it fetched, and which marketplace each came from.
    /// Without it, no module is taken at its word about where it comes from.
    pub plugins: Option<PathBuf>,
    /// Where the project says what it calls each marketplace.
    pub settings: PathBuf,
}

/// Set and not empty, as a shell reads `${NAME:-}`.
fn set(name: &str) -> Option<OsString> {
    std::env::var_os(name).filter(|v| !v.is_empty())
}

impl Place {
    /// For the project in this folder, with what the environment says.
    pub fn of(root: &Path) -> Self {
        let path = |name: &str| set(name).map(PathBuf::from);
        let config = path("SCRUMIA_CONFIG").unwrap_or_else(|| ".scrumia/config.yaml".into());
        // Beside the configuration, never beside the working directory: a run pointed at another
        // project takes that project's modules and rules with it.
        let beside = folder_of(&config);
        // Not `HOME` alone, which Windows leaves unset: a folder made without it would be one
        // of the project, which could then vouch for its own modules.
        let home = || std::env::home_dir().filter(|h| h.is_absolute());
        let claude = || path("CLAUDE_CONFIG_DIR").or_else(|| home().map(|h| h.join(".claude")));
        Self {
            root: root.into(),
            local: path("SCRUMIA_CONFIG_LOCAL").unwrap_or_else(|| beside.join("config.local.yaml")),
            rules: path("SCRUMIA_LOCAL_EXTENDS").unwrap_or_else(|| beside.join("extends.json")),
            checkouts: path("SCRUMIA_MODULE_DIR"),
            shared: path("SCRUMIA_SHARED_DIR"),
            path: std::env::var_os("PATH").unwrap_or_default(),
            plugins: path("CLAUDE_CODE_PLUGIN_CACHE_DIR").or_else(|| claude().map(|c| c.join("plugins"))),
            settings: path("SCRUMIA_SETTINGS").unwrap_or_else(|| ".claude/settings.json".into()),
            config,
        }
    }

    /// Where this path leads from the folder of the project.
    pub fn at(&self, path: &Path) -> PathBuf {
        self.root.join(path)
    }

    /// `.scrumia`, as the configuration was named.
    pub(crate) fn folder(&self) -> PathBuf {
        folder_of(&self.config)
    }

    pub(crate) fn read_modules(&self) -> PathBuf {
        self.folder().join("read-modules.json")
    }

    /// The project itself, as the configuration was named.
    pub fn project(&self) -> PathBuf {
        folder_of(&self.folder())
    }
}

/// `.` for a bare name, as `dirname` says it.
fn folder_of(path: &Path) -> PathBuf {
    match path.parent() {
        Some(p) if p.as_os_str().is_empty() => ".".into(),
        Some(p) => p.into(),
        None => path.into(),
    }
}

/// With every link followed: that, and not the name, says two routes reach one folder.
pub(crate) fn physical(path: &Path) -> Option<PathBuf> {
    let found = std::fs::canonicalize(path).ok()?;
    // Windows answers `\\?\C:\…`, which other programs do not open.
    let plain = found.to_str().and_then(|p| p.strip_prefix(r"\\?\")).filter(|p| p.as_bytes().get(1) == Some(&b':')).map(PathBuf::from);
    Some(plain.unwrap_or(found))
}
