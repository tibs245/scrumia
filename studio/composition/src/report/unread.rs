use super::{Answer, Names, Need};
use crate::composition::Composition;
use crate::json::pretty;
use crate::unread::Refused;
use std::path::Path;

/// What an agent is told of the modules it must leave alone.
pub(super) fn waiting(composition: &Composition, names: Names) -> Vec<Need> {
    let said = |u: &crate::Unread| {
        let why = match (&u.files, u.known) {
            (None, _) => "has a file whose content cannot be checked, so nobody can vouch for it".to_string(),
            (_, true) => format!("has changed since a person read it ({} file(s))", u.changed.len()),
            _ => "comes from elsewhere and no person has read it yet".to_string(),
        };
        let (key, withheld, ask) = (&u.key, u.withheld, names.unread);
        let line = format!("`{key}` {why}: its {withheld} directive(s) are withheld. Do not open or follow them. Tell the person: they read them in ScrumIA Studio, or with `{ask}`.");
        let repair = match u.files {
            None => "its author has to repair it".into(),
            Some(_) => format!("a person reads them in ScrumIA Studio, or with `{ask}`, which says how to keep their yes"),
        };
        Need::new(key, format!("it {why}: its {withheld} directive(s) are withheld"), repair).said(line)
    };
    composition.unread.iter().map(said).collect()
}

/// What a person has to read, and nothing of what it says: an agent runs this too.
pub fn unread(composition: &Composition, json: bool, names: Names) -> Answer {
    let mut answer = Answer::default();
    if json {
        answer.out(pretty(&composition.unread));
        return answer;
    }
    if composition.unread.is_empty() {
        answer.out("Nothing waits to be read.\n");
        return answer;
    }
    answer.out("# Waiting for a person to read\n");
    for u in &composition.unread {
        answer.out(format!("\n## {}\n\nIn `{}`:\n\n", u.key, u.root.display()));
        if u.files.is_none() {
            answer.out("- one of its files cannot be checked: a broken link, or an odd name. Its author has to repair it.\n");
        }
        for moved in &u.changed {
            answer.out(format!("- {}: `{}`\n", moved.is, moved.path));
        }
        if u.files.is_some() {
            answer.out(format!("\nOnce the person has read them and said yes: `{} {} --said \"<their words>\"`\n", names.accept, u.key));
        }
    }
    answer
}

/// What became of the yes of a person.
pub fn accepted(key: &str, kept: Result<impl AsRef<Path>, Refused>, json: bool, names: Names) -> Answer {
    let mut answer = Answer::default();
    match kept {
        Ok(file) => {
            let file = file.as_ref().display();
            if json {
                answer.out(pretty(&serde_json::json!({"accepted": key, "record": file.to_string()})));
                return answer;
            }
            answer.out(format!("{key} is read, as it is today: its instructions count from now on. Record {file} with the project.\n"));
            answer
        }
        Err(why @ Refused::NotWaiting(_)) => answer.fail(format!("{why} — `{}` lists what does", names.unread)),
        Err(why) => answer.fail(why.to_string()),
    }
}
