use super::needs::{conflicts, shadows, withdrawn};
use super::{unread::waiting, Answer, Names};
use crate::binding::{Binding, State};
use crate::composition::Composition;
use crate::json::pretty;

/// Every module the project declares, and where it was found.
pub fn modules(composition: &Composition, json: bool, names: Names) -> Answer {
    let mut answer = Answer::default();
    let all = composition.versions();
    if json {
        answer.out(pretty(&all));
        return answer;
    }
    let brought = all.iter().filter(|b| b.brought_by.is_some()).count();
    let with = if brought > 0 { format!(", {brought} brought") } else { String::new() };
    let resolved = all.iter().filter(|b| b.state == State::Resolved).count();
    answer.out(format!("# modules — {} declared{with}, {resolved} resolved\n\n", all.len() - brought));
    if all.is_empty() {
        let (key, file) = (composition.configuration.shape.key(), composition.configuration.file.display());
        answer.out(format!("This project declares no module: `{key}` in {file} is empty.\n"));
        return answer;
    }
    answer.out("| Declared as | Scope | Location | State | Version | Resolved to |\n|---|---|---|---|---|---|\n");
    answer.out(all.iter().map(row).collect::<String>());
    if all.iter().any(|b| b.available.is_some()) {
        answer.out("\nAn update is installed by `claude plugin update <module>@<marketplace>`, or in ScrumIA Studio.\n");
    }
    answer.out(
        "
A declaration nothing answers is an absence, not a failure: the module is not
reachable from here, every register renders without it, and the location above is
where it would come from.\n",
    );
    let said = conflicts(&all).into_iter().chain(withdrawn(&all)).chain(shadows(&all)).chain(waiting(composition, names));
    said.for_each(|need| answer.note(need.line));
    answer
}

fn row(b: &Binding) -> String {
    let with = b.brought_by.as_ref().map(|by| format!(" (comes with `{by}`)")).unwrap_or_default();
    let later = b.available.as_ref().map(|v| format!(", {v} is available")).unwrap_or_default();
    let to_read = if b.unread { ", to be read" } else { "" };
    let roots = b.roots.iter().map(|r| format!("`{}`", r.root.display())).collect::<Vec<_>>().join(", ");
    let (version, roots) = (b.version.as_deref().unwrap_or("—"), if roots.is_empty() { "—" } else { &roots });
    format!("| `{}`{with} | {} | {} | {}{to_read} | {version}{later} | {roots} |\n", b.key, b.scope, b.location, b.state.word())
}
