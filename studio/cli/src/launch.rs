//! What a published name says before the command: what it is, where it is, and the oldest binary it accepts.

use std::path::PathBuf;

const UPDATE: &str = "Update it from

  https://github.com/tibs245/scrumia/releases/latest

or, with Rust and Node 22 on this machine:

  cargo install --git https://github.com/tibs245/scrumia scrumia";

type Version = [u64; 3];

#[derive(Default)]
pub struct Launch {
    pub called_from: Option<PathBuf>,
    pub called_as: Option<String>,
    needs: Option<Version>,
    /// The command and what follows it.
    pub words: Vec<String>,
}

impl Launch {
    pub fn read(words: Vec<String>) -> Result<Self, String> {
        let mut launch = Self::default();
        let mut words = words.into_iter();
        while let Some(word) = words.next() {
            let mut value = || words.next().ok_or(format!("{word} needs a value"));
            match word.as_str() {
                "--called-from" => launch.called_from = Some(value()?.into()),
                "--called-as" => launch.called_as = Some(value()?),
                "--needs" => {
                    let oldest = value()?;
                    launch.needs = Some(version(&oldest).ok_or(format!("--needs takes a version such as 1.2.0, not `{oldest}`"))?);
                }
                _ => {
                    launch.words = std::iter::once(word).chain(words).collect();
                    break;
                }
            }
        }
        Ok(launch)
    }

    /// Asked by a name that existed before `scrumia`, which keeps its own help and refusals.
    pub fn by_its_former_name(&self) -> bool {
        self.called_as.as_deref().is_some_and(|name| name != "scrumia")
    }

    /// Why this binary, of this version, does not answer; none when it does.
    pub fn refusal(&self, own: &str) -> Option<String> {
        let needs = self.needs?;
        if version(own).is_some_and(|own| own >= needs) {
            return None;
        }
        let module = self.called_from.as_deref().and_then(|m| m.file_name()).map_or("what called it".into(), |m| m.to_string_lossy());
        let [major, minor, patch] = needs;
        Some(format!("this is version {own}, and {module} needs {major}.{minor}.{patch} or newer. {UPDATE}"))
    }
}

/// What is before a release counts as that release: `1.2.0-rc.1` is a trial of `1.2.0`.
fn version(text: &str) -> Option<Version> {
    let numbers = text.split(['-', '+']).next()?.split('.').map(|n| n.parse().ok()).collect::<Option<Vec<u64>>>()?;
    numbers.try_into().ok()
}

#[cfg(test)]
mod tests {
    use super::*;

    fn asked(words: &str) -> Launch {
        Launch::read(words.split_whitespace().map(Into::into).collect()).unwrap()
    }

    #[test]
    fn a_version_is_compared_by_its_numbers() {
        for (needs, own, accepted) in [
            ("1.2.0", "1.2.0", true),
            ("1.9.0", "1.10.0", true),
            ("1.10.0", "1.9.9", false),
            ("2.0.0", "1.9.9", false),
            ("1.2.0", "1.2.0-rc.1", true),
        ] {
            assert_eq!(asked(&format!("--needs {needs}")).refusal(own).is_none(), accepted, "{own} for {needs}");
        }
    }

    #[test]
    fn what_calls_without_a_version_is_answered() {
        assert!(asked("spec check").refusal("0.0.1").is_none());
    }

    #[test]
    fn the_words_of_a_command_are_left_to_it() {
        let launch = asked("--called-from /a/scrumia-core --called-as scrumia-extends rules --needs nothing");
        assert_eq!(launch.words, ["rules", "--needs", "nothing"]);
        assert_eq!(launch.called_from, Some("/a/scrumia-core".into()));
        assert!(launch.by_its_former_name());
    }

    #[test]
    fn the_name_of_the_command_is_not_a_former_one() {
        assert!(!asked("--called-as scrumia rules").by_its_former_name());
        assert!(!asked("rules").by_its_former_name());
    }
}
