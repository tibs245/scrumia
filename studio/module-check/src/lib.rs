//! What holds a module, from its files alone, to the anatomy every module has.
//!
//! It reads one module's own tree and nothing else, and it writes nothing: that is what lets it
//! answer on a module still being written, declared nowhere.

mod extension;
mod manifest;
mod outcome;
mod published;
mod readme;
mod references;
mod tree;

pub use outcome::{Finding, Outcome, Unread};

use manifest::Manifest;
use std::path::Path;
use tree::Tree;

/// A document is cited by its full address: a project that runs this has no `specs/` of ours.
const SPECS: &str = "https://github.com/tibs245/scrumia/blob/main/specs/bricks";

pub fn check(at: &Path) -> Outcome {
    let tree = Tree::at(at);
    if !tree.path(manifest::FILE).is_file() {
        return Outcome::NotAModule { at: tree.root().to_path_buf() };
    }
    let manifest = match Manifest::read(&tree) {
        Ok(manifest) => manifest,
        Err(why) => return Outcome::Failed { module: tree.folder_name(), why },
    };
    let module = manifest.name(&tree);
    match findings(&tree, &manifest, &module) {
        Ok(findings) => Outcome::Checked { module, findings },
        Err(why) => Outcome::Failed { module, why },
    }
}

fn findings(tree: &Tree, manifest: &Manifest, module: &str) -> Result<Vec<Finding>, Unread> {
    let pages = tree.pages()?;
    let readme = tree.path(readme::FILE).is_file().then(|| tree.text(readme::FILE)).transpose()?;
    let mut flaws = manifest.flaws();
    flaws.extend(readme::flaws(readme.as_deref(), module));
    flaws.extend(references::flaws(tree, &pages));
    flaws.extend(published::flaws(tree)?);
    flaws.extend(extension::flaws(tree, &pages)?);
    flaws.sort();
    Ok(flaws.into_iter().map(|flaw| flaw.of(module)).collect())
}

/// What one rule found, before it is said of which module.
#[derive(PartialEq, Eq, PartialOrd, Ord)]
struct Flaw {
    file: String,
    rule: &'static str,
    message: String,
}

impl Flaw {
    fn new(file: &str, rule: &'static str, message: impl Into<String>) -> Self {
        Self { file: file.into(), rule, message: message.into() }
    }

    fn of(self, module: &str) -> Finding {
        Finding { module: module.into(), file: self.file, rule: self.rule, message: self.message }
    }
}

fn outside(what: &str, target: &str) -> String {
    format!(
        "{what} outside the module → {target} — reach another module by the name it publishes on PATH, \
         and cite a document by absolute URL — {SPECS}/constraint/pluggable-module.md"
    )
}
