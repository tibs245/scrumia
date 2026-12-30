//! Which files are not stored where their users are: the rule is `closest-common-place`, of
//! `scrumia-solid-principles`.

mod aliases;
mod imports;
mod path;
mod settings;

use crate::Unanswered;
use aliases::Alias;
use path::within;
use regex::Regex;
use serde::Serialize;
use std::collections::{BTreeMap, BTreeSet, HashMap};
use std::path::Path;
use std::sync::LazyLock;

/// What is read, in the order TypeScript looks for a file named without its extension.
const READ: &[&str] = &[".ts", ".tsx", ".js", ".jsx", ".mts", ".cts", ".mjs", ".cjs"];
static TEST: LazyLock<Regex> = LazyLock::new(|| crate::pattern(r"(^|/)(tests|__tests__)/|\.(test|spec|stories)\.[^/]*$"));
static GENERATED: LazyLock<Regex> = LazyLock::new(|| crate::pattern(r"(^|/)node_modules/|\.(gen|generated)\.[^/]*$"));

/// Folders, from the one that is asked about.
#[derive(Clone, Debug, Default, PartialEq, Eq)]
pub struct Folders {
    /// Meant for everyone: nothing under them is misplaced.
    pub generic: Vec<String>,
    /// They only put the others together: what they use may live anywhere.
    pub assembles: Vec<String>,
}

#[derive(Debug, PartialEq, Eq, Serialize)]
pub struct Misplaced {
    pub file: String,
    pub used_by: Vec<String>,
    /// `.` for the top folder.
    pub move_to: String,
}

#[derive(Debug, PartialEq, Eq)]
pub struct Placing {
    pub misplaced: Vec<Misplaced>,
    pub read: usize,
    /// The extension, or the name, of each file in a language that is not known.
    pub not_read: Vec<String>,
}

/// Every file under `folder` that git does not ignore, judged by what imports it. What the
/// project sets for this folder is added to `also`.
pub fn check(folder: &Path, also: &Folders) -> Result<Placing, Unanswered> {
    if !folder.is_dir() {
        return Err(Unanswered(format!("{} is not a folder", folder.display())));
    }
    let line = |asked: &str| git(folder, &["rev-parse", asked]).map(|said| said.trim_end_matches(['\n', '\r']).to_string());
    // Git writes both with `/`, and follows the links that lead to them.
    let (repo, inside) = (line("--show-toplevel")?, line("--show-prefix")?);
    let inside = inside.trim_end_matches('/');
    let kept = settings::of(Path::new(&repo), if inside.is_empty() { "." } else { inside })?;
    let folders = |given: &[String], kept: &[String]| given.iter().chain(kept).map(|one| path::join("", one)).collect::<Vec<_>>();
    let (generic, assembles) = (folders(&also.generic, &kept.generic), folders(&also.assembles, &kept.assembles));

    let root = path::join(&repo, inside);
    let listed = git(folder, &["ls-files", "-coz", "--exclude-standard"])?;
    let named = listed.split('\0').filter(|name| !name.is_empty() && !GENERATED.is_match(name));
    let files = named.map(|name| format!("{root}/{name}")).filter(|file| Path::new(file).is_file()).collect();
    let Uses { users, read, not_read } = Uses::of(&files, &root, &repo)?;

    let mut misplaced = vec![];
    for (file, used_by) in users {
        if generic.iter().any(|folder| within(&file, folder)) {
            continue;
        }
        // What puts the parts together opens each one: that says nothing of where a part lives.
        let assembled = |user: &str| assembles.iter().any(|a| within(user, a) && !within(&file, a));
        let used_by: Vec<String> = used_by.into_iter().filter(|user| !assembled(user)).collect();
        if let Some(to) = belongs(&file, &used_by) {
            let move_to = if to.is_empty() { ".".into() } else { to };
            misplaced.push(Misplaced { file, used_by, move_to });
        }
    }
    Ok(Placing { misplaced, read, not_read })
}

fn git(folder: &Path, args: &[&str]) -> Result<String, Unanswered> {
    let failed = |why: &str| Unanswered(format!("`git {}` failed: {}", args.join(" "), why.trim()));
    let done = std::process::Command::new("git").args(args).current_dir(folder).output().map_err(|e| failed(&e.to_string()))?;
    if !done.status.success() {
        return Err(failed(&String::from_utf8_lossy(&done.stderr)));
    }
    String::from_utf8(done.stdout).map_err(|_| failed("it names a file that is not readable text"))
}

struct Uses {
    /// For each file, those that import it; both from the folder that is asked about.
    users: BTreeMap<String, BTreeSet<String>>,
    read: usize,
    not_read: Vec<String>,
}

impl Uses {
    fn of(files: &BTreeSet<String>, root: &str, repo: &str) -> Result<Self, Unanswered> {
        let mut uses = Self { users: BTreeMap::new(), read: 0, not_read: vec![] };
        let mut known: HashMap<&str, Vec<Alias>> = HashMap::new();
        for file in files {
            let name = &file[root.len() + 1..];
            if !READ.iter().any(|end| file.ends_with(end)) {
                let (_, end) = path::split(name);
                uses.not_read.push(if end.is_empty() { path::name(name) } else { end }.into());
                continue;
            }
            let source = std::fs::read(file).map_err(|e| Unanswered(format!("{file} could not be read: {e}")))?;
            let source = String::from_utf8_lossy(&source);
            if source.chars().take(300).collect::<String>().contains("@generated") {
                continue;
            }
            uses.read += 1;
            if TEST.is_match(name) {
                continue;
            }
            let here = path::folder(file);
            if !known.contains_key(here) {
                known.insert(here, nearest(here, repo)?);
            }
            for import in imports::of(&source) {
                match aliases::resolve(&import, here, &known[here], files) {
                    Some(target) if target != file => {
                        uses.users.entry(target[root.len() + 1..].into()).or_default().insert(name.into());
                    }
                    _ => {}
                }
            }
        }
        Ok(uses)
    }
}

/// The aliases of the closest `tsconfig.json`, at the top of the repository at most.
fn nearest(folder: &str, repo: &str) -> Result<Vec<Alias>, Unanswered> {
    let above = std::iter::successors(Some(folder), |at| Some(path::folder(at))).take_while(|at| within(at, repo) && !at.is_empty());
    let found = above.map(|at| format!("{at}/tsconfig.json")).find(|file| Path::new(file).is_file());
    found.map_or(Ok(vec![]), |file| aliases::of(&file))
}

/// The folder a file should be in, or none when it is there.
fn belongs(file: &str, users: &[String]) -> Option<String> {
    let home = path::folder(file);
    let folders: Vec<&str> = users.iter().map(|user| path::folder(user)).collect();
    if !folders.iter().all(|user| within(user, home) || within(home, user)) {
        return Some(path::common(&folders));
    }
    let too_high = !folders.is_empty() && folders.iter().all(|user| *user != home && within(user, home));
    if !too_high || path::name(file).starts_with("index.") {
        return None;
    }
    // The folder of `home` each user is in.
    let start = if home.is_empty() { 0 } else { home.len() + 1 };
    let children: BTreeSet<&str> = folders.iter().filter_map(|user| user[start..].split('/').next()).collect();
    match children.first() {
        Some(only) if children.len() == 1 => Some(path::join(home, only)),
        _ => None,
    }
}

impl Placing {
    pub fn all_in_place(&self) -> bool {
        self.misplaced.is_empty()
    }

    pub fn text(&self) -> String {
        let named = |folder: &str| if matches!(folder, "" | ".") { "the top folder".to_string() } else { folder.to_string() };
        let mut text = String::new();
        for Misplaced { file, used_by, move_to } in &self.misplaced {
            let folders: BTreeSet<&str> = used_by.iter().map(|user| path::folder(user)).collect();
            let folders = folders.into_iter().map(named).collect::<Vec<_>>().join(", ");
            let (count, s) = (used_by.len(), if used_by.len() > 1 { "s" } else { "" });
            text += &format!("{file}: used by {count} file{s} in {folders}. Move it to {}.\n", named(move_to));
        }
        let verdict = if self.all_in_place() { "all in place".into() } else { format!("{} misplaced", self.misplaced.len()) };
        text += &format!("{} files read: {verdict}.", self.read);
        if !self.not_read.is_empty() {
            let kinds = self.not_read.iter().map(String::as_str).collect::<BTreeSet<_>>().into_iter().collect::<Vec<_>>().join(", ");
            text += &format!(" {} not read, their language is not known ({kinds}).", self.not_read.len());
        }
        text + "\n"
    }

    pub fn json(&self) -> Result<String, Unanswered> {
        #[derive(Serialize)]
        struct Told<'p> {
            misplaced: &'p [Misplaced],
            read: usize,
            not_read: usize,
        }
        crate::json(&Told { misplaced: &self.misplaced, read: self.read, not_read: self.not_read.len() })
    }
}
