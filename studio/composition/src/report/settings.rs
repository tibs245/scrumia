use super::Answer;
use crate::composition::Composition;
use crate::configuration::Unreadable;
use crate::json::pretty;
use crate::settings::Nest;

/// The settings of a module with every layer read, and beside them the layers that said something.
pub fn settings(composition: &Composition, key: &str, app: &str, nests: &[Nest]) -> Result<Answer, Unreadable> {
    let mut answer = Answer::default();
    let configuration = &composition.configuration;
    if !key.is_empty() && !configuration.declarations().any(|d| d.key == key) {
        answer.note(format!(
            "no module is declared under '{key}' in {} — resolving the layers that do not depend on it",
            configuration.file.display()
        ));
    }
    let resolved = configuration.settings(key, app, nests)?;
    let from = if resolved.layers.is_empty() { "nothing: no layer carries a value".into() } else { resolved.layers.join(", ") };
    // On the same line, since a line of its own that is always there is one nobody reads.
    let nest = match nests {
        [] if key.is_empty() => String::new(),
        [] => "; no retired-nest mapping — pass --legacy <nest> if this module still reads one".into(),
        all => format!("; retired nest: {}", all.iter().map(ToString::to_string).collect::<Vec<_>>().join(", ")),
    };
    answer.note(format!("resolved from {from}{nest}"));
    answer.out(pretty(&resolved.settings));
    Ok(answer)
}
