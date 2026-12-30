use super::needs::{conflicts, shadows};
use super::{unread::waiting, Answer, Names};
use crate::composition::Composition;
use crate::json::pretty;
use crate::rules::Rule;

/// The directives that extend one register, for this app; `app` is empty for none.
pub fn rules(composition: &Composition, register: &str, app: &str, json: bool, names: Names) -> Answer {
    let mut answer = Answer::default();
    if !composition.is_open(register) {
        answer.note(format!("no installed module opens the register '{register}' — run '{}' for the ones that exist", names.registers));
    }
    // Said on every table: one made shorter by a conflict looks like a right one.
    let all = composition.bindings();
    conflicts(&all).into_iter().chain(shadows(&all)).chain(waiting(composition, names)).for_each(|need| answer.note(need.line));
    let rules = composition.rules(register, app);
    if json {
        answer.out(pretty(&rules));
    } else {
        answer.out(table(composition, register, app, &rules));
    }
    answer
}

fn table(composition: &Composition, register: &str, app: &str, rules: &[Rule]) -> String {
    let mut modules: Vec<&str> = rules.iter().map(|r| r.module.as_str()).collect();
    modules.sort_unstable();
    modules.dedup();
    let of_app = if app.is_empty() { String::new() } else { format!(", app `{app}`") };
    let title = format!("# {register} — {} directive(s) from {} module(s){of_app}\n\n", rules.len(), modules.len());
    // An empty table means two different things, and only one of them is fine.
    if rules.is_empty() && composition.configuration.is_empty() {
        let (key, file) = (composition.configuration.shape.key(), composition.configuration.file.display());
        return format!(
            "{title}This project runs no module at all: `{key}` in {file} declares none.
Every register renders empty until one is declared — so this table says
nothing about `{register}` itself.\n"
        );
    }
    if rules.is_empty() {
        return format!(
            "{title}Nothing extends `{register}` in this composition. That is an answer, not a failure:
the register is open and no module the project runs contributes to it.\n"
        );
    }
    let row = |r: &Rule| {
        let read = if r.read.is_empty() { "—".into() } else { format!("{}/{}", r.root.display(), r.read) };
        format!("| {} | {} | {} | {} | `{read}` |\n", r.name, r.kind, r.when, r.summary)
    };
    format!(
        "{title}Take what the task needs. `required` rows apply to every unit of work in scope;
`optional` rows are offered, and you decide. This table does not arbitrate: two rows
that contradict each other are both printed, because a generator cannot read English.

| Name | Type | Use | What it says | Read |
|---|---|---|---|---|
{}
Order is computed, never authored — project-local rows first, then the ones the
app extends, then the project-wide ones; `required` before `optional` within a tier.\n",
        rules.iter().map(row).collect::<String>()
    )
}

/// Every register opened here, and what reaches it.
pub fn registers(composition: &Composition, json: bool) -> Answer {
    let mut answer = Answer::default();
    let all = composition.registers();
    if json {
        answer.out(pretty(&all));
        return answer;
    }
    answer.out("| Register | Opened by | Main skill | Purpose | Modules extending it |\n|---|---|---|---|---|\n");
    for r in &all {
        let (name, count) = (&r.name, r.extended_by);
        if r.opened_by.is_empty() {
            answer.out(format!("| `{name}` | — nobody — | — |  | {count} |\n"));
        }
        for by in &r.opened_by {
            answer.out(format!("| `{name}` | {} | {} | {} | {count} |\n", by.module, by.skill.as_deref().unwrap_or("—"), by.purpose));
        }
    }
    answer
}
