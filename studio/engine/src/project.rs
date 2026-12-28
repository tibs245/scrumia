//! The whole specs tree, read from the disk or from a git revision. Everything a reader
//! asks for is computed here on demand; nothing computed is ever written back.

use crate::area::{self, Area};
use crate::brick::{self, Args, Brick, Fact};
use crate::decision::{self, Decision};
pub use crate::git::git;
use crate::journey::{self, Journey};
use crate::language::{self, Language};
use crate::legacy::{self, Legacy};
use crate::module::{self, Composition};
use crate::person::{self, Person};
use crate::proposal::{self, Change, Proposal};
use crate::summary::{self, AreaWords, Phrase, Summaries};
use crate::wording;
use serde::Serialize;
use std::collections::{BTreeMap, BTreeSet, VecDeque};
use std::path::{Path, PathBuf};

pub type Files = BTreeMap<String, String>;

const FOLDERS: [&str; 2] = ["specs", "features"];

fn is_text(path: &str) -> bool {
    Path::new(path).extension().is_some_and(|x| x == "md" || x == "html" || x == "css")
}

#[derive(Clone, Default)]
pub struct Project {
    pub bricks: BTreeMap<String, Brick>,
    pub proposals: BTreeMap<String, Proposal>,
    pub decisions: BTreeMap<String, Decision>,
    pub journeys: BTreeMap<String, Journey>,
    pub legacy: Vec<Legacy>,
    pub areas: Vec<Area>,
    pub sketches: Files,
    pub languages: Vec<Language>,
    pub summaries: Summaries,
    /// What the areas are called, by language.
    pub area_words: BTreeMap<String, Vec<AreaWords>>,
    /// The words of the journeys and of the moves between screens, by language.
    pub phrases: BTreeMap<String, Vec<Phrase>>,
    /// The sentences of the drawings and the titles, by language.
    pub wordings: BTreeMap<String, wording::Words>,
    pub deciders: Vec<Person>,
    /// The folders of the project, as its configuration names them. Empty in a past moment.
    pub apps: Vec<String>,
    /// The folders named as holding a feature, and that are not there.
    pub nowhere: Vec<String>,
    /// The modules it declares or uses that are not here.
    pub missing: Vec<module::Missing>,
    /// What could not be read, as (file, message).
    pub unreadable: Vec<(String, String)>,
}

/// One brick as it appears inside another: its parameters are resolved.
#[derive(Clone, Debug, PartialEq, serde::Serialize)]
pub struct Included {
    pub id: String,
    pub args: Args,
}

/// Where a shared brick belongs, worked out from the features that use it.
#[derive(Clone, Debug, Default, PartialEq, Serialize)]
pub struct Home {
    /// The features that use it, itself or through another brick.
    pub by: Vec<String>,
    /// The closest feature above them all, which is the feature itself when it is alone.
    pub at: Option<String>,
    /// The area they share; none when it serves several.
    pub area: Option<String>,
}

impl Project {
    pub fn from_files(files: &Files) -> Self {
        let mut p = Project::default();
        for (path, text) in files {
            if path == area::PATH {
                let (areas, problems) = area::parse(text);
                p.unreadable.extend(problems.into_iter().map(|m| (path.clone(), m)));
                p.areas = areas;
            } else if path == person::PATH {
                let (people, problems) = person::parse(text);
                p.unreadable.extend(problems.into_iter().map(|m| (path.clone(), m)));
                p.deciders = people;
            } else if path == language::PATH {
                let (languages, problems) = language::parse(text);
                p.unreadable.extend(problems.into_iter().map(|m| (path.clone(), m)));
                p.languages = languages;
            } else if let Some(id) = path.strip_prefix("specs/bricks/").and_then(|r| r.strip_suffix(".md")) {
                if !brick::is_id(id) {
                    p.unreadable.push((path.clone(), format!("expected specs/bricks/<{}>/<name>.md", brick::KINDS.join("|"))));
                    continue;
                }
                let (b, problems) = brick::parse(id, text);
                p.unreadable.extend(problems.into_iter().map(|m| (path.clone(), m)));
                p.bricks.insert(id.into(), b);
            } else if let Some(id) = path.strip_prefix("specs/proposals/").and_then(|r| r.strip_suffix(".md")) {
                let (prop, problems) = proposal::parse(id, text);
                p.unreadable.extend(problems.into_iter().map(|m| (path.clone(), m)));
                p.proposals.insert(id.into(), prop);
            } else if let Some(id) = path.strip_prefix("specs/decisions/").and_then(|r| r.strip_suffix(".md")) {
                let (d, problems) = decision::parse(id, text);
                p.unreadable.extend(problems.into_iter().map(|m| (path.clone(), m)));
                p.decisions.insert(id.into(), d);
            } else if let Some(id) = path.strip_prefix("specs/journeys/").and_then(|r| r.strip_suffix(".md")) {
                let (j, problems) = journey::parse(id, text);
                p.unreadable.extend(problems.into_iter().map(|m| (path.clone(), m)));
                p.journeys.insert(id.into(), j);
            } else if path.starts_with(summary::FOLDER) {
                p.take_summary(None, path, text);
            } else if let Some(name) = path.strip_prefix("specs/sketches/") {
                p.sketches.insert(format!("sketches/{name}"), text.clone());
            }
        }
        p.legacy = legacy::read(files);
        p
    }

    pub(crate) fn take_summary(&mut self, module: Option<&str>, path: &str, text: &str) {
        let place = summary::place(path);
        if let Some((lang, summary::AREAS)) = place.filter(|_| module.is_none()) {
            let (words, problems) = summary::parse_areas(text);
            self.unreadable.extend(problems.into_iter().map(|m| (path.to_string(), m)));
            self.area_words.insert(lang.into(), words);
            return;
        }
        if let Some((lang, summary::NAVIGATION)) = place.filter(|_| module.is_none()) {
            let (words, problems) = summary::parse_phrases(text);
            self.unreadable.extend(problems.into_iter().map(|m| (path.to_string(), m)));
            self.phrases.insert(lang.into(), words);
            return;
        }
        if let Some((lang, wording::NAME)) = place.filter(|_| module.is_none()) {
            let (words, problems) = wording::parse(text);
            self.unreadable.extend(problems.into_iter().map(|m| (path.to_string(), m)));
            self.wordings.insert(lang.into(), words);
            return;
        }
        let Some((lang, own)) = place.filter(|(_, i)| brick::is_id(i)) else {
            // A fault in what a module ships is its author's business.
            if module.is_none() {
                self.unreadable.push((
                    path.into(),
                    format!("expected {}<language>/<kind>/<name>.md, the language as `fr` or `pt-br`", summary::FOLDER),
                ));
            }
            return;
        };
        let (found, problems) = summary::parse(text);
        self.unreadable.extend(problems.into_iter().filter(|_| module.is_none()).map(|m| (path.to_string(), m)));
        let id = module.map_or(own.to_string(), |m| format!("{m}:{own}"));
        self.summaries.entry(id).or_default().insert(lang.into(), found);
    }

    /// The project's specs, and the bricks of its modules when it includes one of them:
    /// finding the modules takes half a second, which most readings need not pay.
    pub fn open(root: &Path) -> Result<Self, String> {
        Ok(Self::own(root)?.completed(root))
    }

    /// The project's specs and every brick its modules offer, included or not.
    pub fn open_with(root: &Path, composition: &Composition) -> Result<Self, String> {
        let mut p = Self::own(root)?;
        module::bring(&mut p, composition);
        Ok(p)
    }

    /// The text of every file it is read from.
    pub fn files(root: &Path) -> Result<Files, String> {
        let mut files = Files::new();
        for dir in FOLDERS {
            walk(root, &root.join(dir), &mut files)?;
        }
        Ok(files)
    }

    fn own(root: &Path) -> Result<Self, String> {
        let mut p = Self::from_files(&Self::files(root)?);
        p.apps = crate::setup::apps(root);
        let built = p.bricks.values().flat_map(|b| &b.implemented).filter(|a| a.contains('/'));
        p.nowhere = built.filter(|a| !root.join(a).is_dir()).cloned().collect();
        Ok(p)
    }

    pub fn at_revision(root: &Path, revision: &str) -> Result<Self, String> {
        Ok(Self::own_at(root, revision)?.completed(root))
    }

    fn own_at(root: &Path, revision: &str) -> Result<Self, String> {
        Ok(Self::from_files(&crate::git::files(root, revision, &FOLDERS, is_text)?.into_iter().collect()))
    }

    /// Several moments of one project, None for the files as they stand. The modules are
    /// looked for once at most.
    pub fn moments(root: &Path, revisions: &[Option<&str>]) -> Result<Vec<Self>, String> {
        let modules = std::cell::OnceCell::new();
        let read = |r: &Option<&str>| r.map_or_else(|| Self::own(root), |r| Self::own_at(root, r));
        revisions.iter().map(|r| Ok(read(r)?.completed_by(|| modules.get_or_init(|| module::compose(root)).clone()))).collect()
    }

    /// A revision without the bricks of its modules: enough to say what the project itself changed.
    pub fn recorded(root: &Path, revision: &str) -> Result<Self, String> {
        Self::own_at(root, revision)
    }

    fn completed(self, root: &Path) -> Self {
        self.completed_by(|| module::compose(root))
    }

    fn completed_by(mut self, compose: impl FnOnce() -> Composition) -> Self {
        let proposed = self.proposals.values().flat_map(|p| &p.changes).filter_map(|c| {
            if let Change::Use { target, .. } = c {
                Some(target)
            } else {
                None
            }
        });
        if self
            .bricks
            .values()
            .flat_map(|b| &b.uses)
            .chain(proposed)
            .map(|u| u.id.clone())
            .chain(self.bricks.values().flat_map(crate::shape::named))
            .any(|id| module::split(&id).is_some())
        {
            let composition = compose();
            module::bring(&mut self, &composition);
            if self.bricks.values().flat_map(|b| &b.uses).any(|u| !self.bricks.contains_key(&u.id)) {
                self.unreadable.extend(composition.problems.into_iter().map(|m| (module::CONFIG.to_string(), m)));
            }
        }
        self
    }

    /// Whether a brick of a module counts here: only once the project includes it.
    pub fn is_reached(&self, id: &str) -> bool {
        module::split(id).is_none() || self.dependents(id).iter().any(|(d, _)| module::split(d).is_none())
    }

    /// The brick then everything it includes, each once per set of parameters.
    pub fn assemble(&self, id: &str) -> Vec<Included> {
        let mut out: Vec<Included> = vec![];
        let mut stack = vec![(Included { id: id.into(), args: Args::new() }, vec![])];
        while let Some((next, through)) = stack.pop() {
            let Some(b) = self.bricks.get(&next.id) else { continue };
            if out.contains(&next) {
                continue;
            }
            let through = [through, vec![next.id.clone()]].concat();
            // One that includes itself is an error said elsewhere; its parameters could grow at each turn.
            for u in b.uses.iter().rev().filter(|u| !through.contains(&u.id)) {
                let args = u.args.iter().map(|(k, v)| (k.clone(), substitute(v, &next.args))).collect();
                stack.push((Included { id: u.id.clone(), args }, through.clone()));
            }
            for id in crate::shape::named(b).into_iter().rev().filter(|id| !through.contains(id)) {
                stack.push((Included { id, args: Args::new() }, through.clone()));
            }
            out.push(next);
        }
        out
    }

    /// Among bricks read together, each rule another one takes the place of, with that other.
    pub fn overwritten(&self, together: &[Included]) -> BTreeMap<String, BTreeSet<String>> {
        let mut out: BTreeMap<String, BTreeSet<String>> = BTreeMap::new();
        for b in together.iter().filter_map(|i| self.bricks.get(&i.id)) {
            for o in &b.overwrites {
                out.entry(o.target.clone()).or_default().insert(format!("{}.{}", b.id, o.by));
            }
        }
        out
    }

    /// The facts of one of these bricks that still hold when they are all read together.
    pub fn in_force(&self, id: &str, together: &[Included]) -> Vec<&Fact> {
        let gone = self.overwritten(together);
        self.bricks.get(id).into_iter().flat_map(|b| &b.facts).filter(|f| !gone.contains_key(&format!("{id}.{}", f.name))).collect()
    }

    /// The feature that names it among its parts.
    pub fn part_of(&self, id: &str) -> Option<&str> {
        self.bricks.values().find(|b| b.parts.iter().any(|p| p == id)).map(|b| b.id.as_str())
    }

    /// The area it hangs from, then the features from the top down to it.
    fn way_to(&self, feature: &str) -> Vec<&str> {
        let mut way = vec![];
        let mut at = self.bricks.get(feature);
        // One that is its own part, even through others, is an error said elsewhere.
        while let Some(b) = at.filter(|b| !way.contains(&b.id.as_str())) {
            way.push(b.id.as_str());
            at = self.part_of(&b.id).and_then(|p| self.bricks.get(p));
        }
        way.reverse();
        way
    }

    /// Where each shared brick belongs today: as near as can be to all that use it. Nobody writes it, so
    /// nothing is to be moved when that changes.
    pub fn homes(&self) -> BTreeMap<&str, Home> {
        let features = self.bricks.values().filter(|b| b.kind() == "feature");
        let mut out: BTreeMap<&str, Home> = BTreeMap::new();
        for f in features {
            for i in self.assemble(&f.id).iter().filter(|i| i.id != f.id) {
                let Some((id, _)) = self.bricks.get_key_value(&i.id) else { continue };
                let by = &mut out.entry(id).or_default().by;
                if by.last() != Some(&f.id) {
                    by.push(f.id.clone());
                }
            }
        }
        for h in out.values_mut() {
            let ways: Vec<Vec<&str>> = h.by.iter().map(|f| self.way_to(f)).collect();
            let together = |n: &usize| ways.iter().all(|w| w.get(*n).is_some() && w.get(*n) == ways[0].get(*n));
            h.at = (0..).take_while(together).last().map(|n| ways[0][n].to_string());
            let mut areas = h.by.iter().map(|f| self.bricks[f].area.clone());
            let first = areas.next().flatten();
            h.area = first.filter(|a| areas.all(|x| x.as_ref() == Some(a)));
        }
        out
    }

    /// Itself, then its parts and theirs, each with how deep it stands. One that is its own part is an error said elsewhere.
    pub fn flat(&self, id: &str) -> Vec<(String, usize)> {
        fn go(p: &Project, id: &str, depth: usize, out: &mut Vec<(String, usize)>) {
            let Some(b) = p.bricks.get(id).filter(|_| !out.iter().any(|(x, _)| x == id)) else { return };
            out.push((id.into(), depth));
            b.parts.iter().for_each(|x| go(p, x, depth + 1, out));
        }
        let mut out = vec![];
        go(self, id, 0, &mut out);
        out
    }

    pub fn direct_dependents(&self, id: &str) -> Vec<&str> {
        let is = |b: &&Brick| b.uses.iter().any(|u| u.id == id) || crate::shape::named(b).iter().any(|n| n == id);
        self.bricks.values().filter(is).map(|b| b.id.as_str()).collect()
    }

    /// Everything a change to this brick reaches, with the path that leads there.
    pub fn dependents(&self, id: &str) -> Vec<(String, Vec<String>)> {
        let mut seen = BTreeSet::from([id.to_string()]);
        let mut out = vec![];
        let mut queue = VecDeque::from([(id.to_string(), vec![])]);
        while let Some((at, path)) = queue.pop_front() {
            let path: Vec<String> = path.into_iter().chain([at.clone()]).collect();
            for d in self.direct_dependents(&at) {
                if seen.insert(d.to_string()) {
                    out.push((d.to_string(), path.clone()));
                    queue.push_back((d.to_string(), path.clone()));
                }
            }
        }
        out
    }

    pub fn dependent_features(&self, ids: &BTreeSet<String>) -> BTreeSet<String> {
        ids.iter().flat_map(|t| self.dependents(t)).map(|(d, _)| d).filter(|d| d.starts_with("feature/") && !ids.contains(d)).collect()
    }

    /// Resolves an id, a short name, or an identifier from the per-feature format.
    pub fn resolve(&self, wanted: &str) -> Vec<String> {
        let id = wanted.split('.').next().unwrap_or(wanted);
        if self.bricks.contains_key(id) {
            return vec![id.into()];
        }
        self.bricks
            .values()
            .filter(|b| b.id.split('/').nth(1) == Some(id) || b.facts.iter().any(|f| f.was.iter().any(|w| w.eq_ignore_ascii_case(wanted))))
            .map(|b| b.id.clone())
            .collect()
    }
}

fn substitute(text: &str, args: &Args) -> String {
    args.iter().fold(text.to_string(), |t, (k, v)| t.replace(&format!("{{{k}}}"), v))
}

/// Replaces `{param}`; a sentence that starts with one still starts with a capital.
pub fn fill(text: &str, args: &Args) -> String {
    let out = substitute(text, args);
    if text.starts_with('{') && out != text {
        return capital(&out);
    }
    out
}

pub fn capital(text: &str) -> String {
    let mut chars = text.chars();
    chars.next().map(|c| c.to_uppercase().chain(chars).collect()).unwrap_or_default()
}

pub fn find_root(from: &Path) -> Option<PathBuf> {
    from.ancestors().find(|d| d.join("specs/bricks").is_dir()).map(Path::to_path_buf)
}

/// What the window can show: specs in either format, or a project that has none yet.
pub fn is_project(folder: &Path) -> bool {
    folder.join("specs/bricks").is_dir() || folder.join("features").is_dir() || folder.join(module::CONFIG).is_file()
}

pub fn find_project(from: &Path) -> Option<PathBuf> {
    find_root(from).or_else(|| from.ancestors().find(|d| is_project(d)).map(Path::to_path_buf))
}

pub(crate) fn walk(root: &Path, dir: &Path, files: &mut Files) -> Result<(), String> {
    if !dir.is_dir() {
        return Ok(());
    }
    let inside = |path: &Path| match (path.canonicalize(), root.canonicalize()) {
        (Ok(at), Ok(root)) => at.starts_with(root),
        _ => false,
    };
    let left = |path: &Path| Err(format!("{}: a link to a folder, out of the project or to nothing is not read.", path.display()));
    if !inside(dir) {
        return left(dir);
    }
    for entry in std::fs::read_dir(dir).map_err(|e| format!("{}: {e}", dir.display()))? {
        let path = entry.map_err(|e| e.to_string())?.path();
        if path.is_symlink() && (!inside(&path) || path.is_dir()) {
            // A linked folder could also loop.
            return left(&path);
        }
        if path.is_dir() {
            walk(root, &path, files)?;
        } else if is_text(&path.to_string_lossy()) {
            let name = path.strip_prefix(root).map_err(|e| e.to_string())?.to_string_lossy().replace('\\', "/");
            files.insert(name, std::fs::read_to_string(&path).map_err(|e| format!("{}: {e}", path.display()))?);
        }
    }
    Ok(())
}
