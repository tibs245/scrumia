//! Taking in a new question or idea. What looks like it is shown first, briefly: the same
//! choice is not argued twice, and a known one is not mistaken for an oversight.

use crate::near::{How, Near, Written};
use crate::project::Project;
use crate::{decision, proposal};

#[derive(Debug, PartialEq)]
pub enum Refused {
    /// Something wrong in what was submitted.
    Invalid(Vec<String>),
    /// What resembles it and was not looked at, and how it was found.
    Look(Vec<Near>, How),
}

/// The file a new decision or proposal is written to and its text, once what resembles it has been looked at.
pub fn taken_in(
    mut p: Project,
    kind: &str,
    id: &str,
    text: &str,
    looked_at: &[&str],
    written: impl FnOnce(&Project) -> Written,
) -> Result<(String, String), Refused> {
    let invalid = |m: String| Refused::Invalid(vec![m]);
    let known = p.decisions.contains_key(id) && kind == "decision" || p.proposals.contains_key(id) && kind == "proposal";
    let (file, about, own, rendered, mut problems);
    match kind {
        "decision" => {
            let (d, wrong) = decision::parse(id, text);
            problems = wrong;
            problems.extend(decision::findings(&p, &d).into_iter().map(|(_, m)| m));
            file = decision::path(id);
            about = format!("{} {}", d.title, d.options.iter().map(|o| o.text.as_str()).collect::<Vec<_>>().join(" "));
            own = vec![];
            rendered = decision::render(&d);
        }
        "proposal" => {
            let (mut x, wrong) = proposal::parse(id, text);
            problems = wrong;
            // Written just now: against the wording of now, unless it says which.
            if problems.is_empty() {
                match proposal::stamp_new(&p, &x) {
                    Ok(stamped) => x = stamped,
                    Err(e) => problems.push(e),
                }
            }
            if problems.is_empty() {
                p.proposals.insert(id.into(), x.clone());
                problems.extend(proposal::apply(&p, &x).err());
                p.proposals.remove(id);
            }
            file = proposal::path(id);
            about = format!("{} {}", x.title, x.reason);
            // A change resembles the rule it rewords.
            own = x.changes.iter().map(proposal::Change::target).collect();
            rendered = proposal::render(&x);
        }
        other => return Err(invalid(format!("`{other}`: a decision or a proposal is expected"))),
    }
    if known {
        problems.push(format!("{file} already exists: open it, or choose another name"));
    }
    if !problems.is_empty() {
        return Err(Refused::Invalid(problems));
    }
    let own: Vec<&str> = own.iter().map(String::as_str).collect();
    let mut written = written(&p);
    // The nearest are worked out before those already looked at are left out: others do not take their place.
    let near: Vec<Near> = written.resembling(&about, &own).into_iter().filter(|n| !looked_at.contains(&n.id.as_str())).collect();
    if !near.is_empty() {
        return Err(Refused::Look(near, written.how));
    }
    Ok((file, rendered))
}
