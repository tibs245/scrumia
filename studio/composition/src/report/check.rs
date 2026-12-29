use super::{conflicts, shadows, unread::waiting, withdrawn, Answer, Names};
use crate::composition::Composition;
use crate::program;

/// What the modules need and do not get. This alone fails on a conflict or a withdrawn module.
pub fn check(composition: &Composition, names: Names) -> Answer {
    let mut answer = Answer::default();
    let all = composition.bindings();
    let mut unmet = 0;
    let mut miss = |answer: &mut Answer, line: String| {
        answer.beside(line);
        unmet += 1;
    };
    conflicts(&all).into_iter().chain(withdrawn(&all)).chain(waiting(composition, names)).for_each(|line| miss(&mut answer, line));
    // Used all the same, so said and not counted.
    shadows(&all).into_iter().for_each(|line| answer.note(line));

    let modules = composition.by_name();
    for m in &modules {
        for entry in &m.runs {
            // `PATH` is one list for every plugin: a name alone says which command, never whose.
            let (wanted, name) = entry.rsplit_once(':').unwrap_or(("", entry));
            let who = &m.name;
            if !entry.contains(':') {
                answer.note(format!(
                    "{who} declares running '{name}' unqualified — name it <source>:<name>, since PATH is shared with every enabled plugin"
                ));
            }
            let publisher = modules.iter().find(|p| !p.is_project() && program::runs(&p.root.join("bin").join(name)));
            let Some(publisher) = publisher else {
                if program::on_path(name, &composition.place.path).is_none() {
                    miss(&mut answer, format!("{who} declares running '{name}', which is neither on PATH nor published by an installed module — enable the module that publishes it, then restart the session"));
                } else if !wanted.is_empty() {
                    answer.note(format!("{who} runs '{name}' from '{wanted}': on PATH, published by no installed module — the source cannot be checked here"));
                }
                continue;
            };
            let (by, source) = (&publisher.name, &publisher.source);
            if wanted.is_empty() || source == wanted {
                continue;
            }
            if source.is_empty() {
                answer.note(format!(
                    "{who} runs '{name}' from '{wanted}': published by {by}, which declares no repository — the source cannot be checked"
                ));
            } else {
                miss(&mut answer, format!("{who} declares running '{wanted}:{name}', but the '{name}' it would reach is published by {by}, from '{source}' — a name on PATH is first-come, so this is a different command wearing the same name"));
            }
        }
    }
    // Rules for a register nobody opens are never printed, and nothing else would say so.
    for m in &modules {
        let mut registers: Vec<&String> = m.extends.keys().collect();
        registers.sort_unstable();
        for register in registers.into_iter().filter(|r| !composition.is_open(r)) {
            miss(
                &mut answer,
                format!("{} extends the register '{register}', which no installed module opens — those directives reach nothing", m.name),
            );
        }
    }
    for register in composition.registers().iter().filter(|r| r.opened_by.len() > 1) {
        let by = register.opened_by.iter().map(|o| o.module.as_str()).collect::<Vec<_>>().join(" and ");
        miss(&mut answer, format!("the register `{}` is opened by {by} — nothing decides which main skill consumes it", register.name));
    }
    if unmet > 0 {
        return answer.fail(format!("{unmet} unmet dependency/dependencies"));
    }
    answer.note("every declared dependency is met");
    answer
}
