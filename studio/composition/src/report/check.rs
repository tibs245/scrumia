use super::needs::unmet;
use super::{Answer, Names};
use crate::composition::Composition;

/// What the modules need and do not get. This alone fails on a conflict or a withdrawn module.
pub fn check(composition: &Composition, names: Names) -> Answer {
    let mut answer = Answer::default();
    let all = unmet(composition, names);
    let failing = all.iter().filter(|n| !n.harmless).count();
    all.into_iter().for_each(|need| answer.need(need));
    if failing > 0 {
        return answer.fail(format!("{failing} unmet dependency/dependencies"));
    }
    answer.note("every declared dependency is met");
    answer
}
