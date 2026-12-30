use super::Answer;
use crate::binding::{Binding, State};
use crate::composition::{Composition, PROJECT_WIDE};
use crate::configuration::is_marketplace;
use std::path::Path;

/// The scope of a file the caller names: every declaration is held against it.
const ONE_FILE: &str = "single-file";

/// What the instructions of the project claim of its modules, against what is found here.
/// `file` holds everything against one file; without it, each scope is held against its own.
pub fn claims(composition: &Composition, file: Option<&Path>) -> Answer {
    reconciled(composition, file).0
}

/// What makes the claims of the project fail, a line for each; none when it claims nothing.
pub fn unfounded(composition: &Composition) -> Option<Vec<String>> {
    reconciled(composition, None).1
}

fn reconciled(composition: &Composition, file: Option<&Path>) -> (Answer, Option<Vec<String>>) {
    let mut told = Claims { composition, all: composition.bindings(), answer: Answer::default(), wrong: vec![], unbacked: vec![] };
    let project = composition.place.project();
    let mut files = vec![];
    match file {
        Some(file) => files.push((file.to_path_buf(), ONE_FILE)),
        None => {
            files.push((project.join("CLAUDE.md"), PROJECT_WIDE));
            let apps = composition.configuration.apps.iter().filter(|a| !a.path.is_empty());
            files.extend(apps.map(|a| (project.join(&a.path).join("CLAUDE.md"), a.name.as_str())));
            // With no file at any scope, nobody was told anything that could be wrong.
            if !files.iter().any(|(f, _)| composition.place.at(f).exists()) {
                told.answer.out("No CLAUDE.md in this project: it claims nothing, so there is nothing to reconcile.\n");
                return (told.answer, None);
            }
        }
    }
    for (file, scope) in files {
        if let Err(why) = told.reconcile(&file, scope) {
            told.wrong.push(why.clone());
            return (told.answer.fail(why), Some(told.wrong));
        }
    }
    let Claims { mut answer, wrong, unbacked, .. } = told;
    if wrong.is_empty() {
        return (answer, Some(wrong));
    }
    unbacked.into_iter().for_each(|line| answer.beside(line));
    (answer.fail(format!("{} claim(s) this checkout cannot honour", wrong.len())), Some(wrong))
}

struct Claims<'a> {
    composition: &'a Composition,
    all: Vec<Binding>,
    answer: Answer,
    /// Everything that fails, a line for each.
    wrong: Vec<String>,
    /// Said after the tables, so that the verdict is read before its reason.
    unbacked: Vec<String>,
}

impl Claims<'_> {
    fn read(&mut self, file: &Path, scope: &str) -> Result<Option<String>, String> {
        let at = self.composition.place.at(file);
        let named = file.display();
        if at.exists() {
            if !at.is_file() {
                return Err(format!("{named} is not a file"));
            }
            let text = std::fs::read(&at).map_err(|_| format!("{named} cannot be read"))?;
            return Ok(Some(String::from_utf8_lossy(&text).into_owned()));
        }
        if scope == ONE_FILE {
            return Err(format!("{named} is not a file"));
        }
        if scope == PROJECT_WIDE {
            self.answer.note(format!("{named} does not exist — project-wide declarations have no file to reconcile against"));
        }
        Ok(None)
    }

    fn reconcile(&mut self, file: &Path, scope: &str) -> Result<(), String> {
        let text = self.read(file, scope)?;
        let text = text.as_deref();
        let mut rows = String::new();
        for b in declared(&self.all).into_iter().filter(|b| scope == ONE_FILE || b.scope == scope) {
            let named = text.is_some_and(|t| names(t, &b.module));
            let verdict = self.verdict(b, named, text.is_some_and(|t| names(t, &b.key)));
            if verdict == "not claimed" {
                let (file, key, state) = (file.display(), &b.key, b.state.word());
                let repair = if b.state == State::Absent { "bring that module here" } else { "repair that first" };
                let silent = if text.is_some() { "says nothing of" } else { "does not exist, so it says nothing of" };
                self.wrong.push(format!("{file} {silent} `{key}`, which is {state} here: {repair}, or name it there by this key"));
            }
            // In the file of an app, it is the app stating its own scope: said, and no more.
            if verdict == "claimed" && (scope == PROJECT_WIDE || scope == ONE_FILE) {
                let (file, module, state, key) = (file.display(), &b.module, b.state.word(), &b.key);
                let line = format!("{file} claims '{module}', which is {state} here and comes from a shared checkout this machine has no path to — a reader of that file is told it has a capability it cannot reach. Name it '{key}', so the file states where it would come from, or make no claim about it.");
                self.wrong.push(line.clone());
                self.unbacked.push(line);
            }
            let named = if named { "yes" } else { "no" };
            rows += &format!("| `{}` | {} | {} | {named} | {verdict} |\n", b.key, b.location, b.state.word());
        }
        self.answer.out(format!("# claims — {} (scope: {scope})\n\n", file.display()));
        if rows.is_empty() {
            self.answer.out("No declaration is made at this scope.\n\n");
            return Ok(());
        }
        self.answer.out(format!(
            "| Declared as | Location | State | Named in the file | Verdict |
|---|---|---|---|---|
{rows}
A claim is honoured when the module resolves for whoever runs this. Where it does not,
the file names the declaration key — which carries the source — or says nothing about
the module. `reachable` means the module is what is missing rather than the sentence:
restore it. `unsourced` means the declaration states no origin for the file to repeat
— key it <source>:<module>. A bare name for a shared checkout in the root file is a
capability asserted to a reader who has no way to reach it; in an app stub it is the
app stating its own scope.

One run per composition: each scope file is read alongside the others, and each
declaration is reconciled against the file of its own scope. Pass a file to audit one
file in isolation.

"
        ));
        Ok(())
    }

    fn verdict(&self, b: &Binding, named: bool, keyed: bool) -> String {
        let found_elsewhere = || self.all.iter().any(|o| o.state.is_used() && o.module == b.module);
        let states_a_source = matches!(b.source.as_str(), "shared" | "local") || is_marketplace(&b.source);
        let verdict = match (b.state.is_used(), named, &b.brought_by) {
            (true, true, _) => "honoured",
            (true, false, _) => "unclaimed",
            // Nobody wrote this declaration, so nobody owes the file a sentence about it.
            (false, false, Some(by)) => return format!("comes with `{by}`"),
            (false, false, None) => "not claimed",
            // The configuration says no origin, so the file has none to repeat.
            _ if !states_a_source => "unsourced",
            _ if b.state == State::Withdrawn => "withdrawn",
            // The key carries the module and its source: the file says where it would come from.
            _ if keyed => "named as absent",
            // A shared checkout alone travels with nobody. Of any other, the module is what is
            // missing, for every reader alike, and not the sentence.
            _ if b.source != "shared" || found_elsewhere() => "reachable",
            _ => "claimed",
        };
        verdict.into()
    }
}

/// Each key once, by name, the first scope that declares it speaking for the others. A key that
/// names no module has nothing to look for.
fn declared(all: &[Binding]) -> Vec<&Binding> {
    let mut once: Vec<&Binding> = all.iter().filter(|b| !b.module.is_empty()).collect();
    once.sort_by(|a, b| a.key.cmp(&b.key));
    once.dedup_by(|a, b| a.key == b.key);
    once
}

/// At its edges: `tools` is not named by `tools/validate.py`, nor `scrumia` by `scrumia-tdd`.
fn names(text: &str, name: &str) -> bool {
    let inside = |c: char| c.is_ascii_alphanumeric() || matches!(c, '_' | '/' | '.' | '-');
    let mut from = 0;
    while let Some(at) = text[from..].find(name).map(|at| from + at) {
        let (before, after) = (text[..at].chars().next_back(), text[at + name.len()..].chars().next());
        if !before.is_some_and(inside) && !after.is_some_and(inside) {
            return true;
        }
        from = at + text[at..].chars().next().map_or(1, char::len_utf8);
    }
    false
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn a_module_is_named_at_its_edges_alone() {
        for (text, named) in [
            ("We use `tools`.", true),
            ("tools", true),
            ("run tools/validate.py", false),
            ("my-tools, then tools", true),
            ("toolsmith", false),
            ("« tools »", true),
        ] {
            assert_eq!(names(text, "tools"), named, "{text}");
        }
    }
}
