//! The words of a command, told apart: its options, and the rest.

#[derive(Default)]
pub struct Words {
    pub plain: Vec<String>,
    options: Vec<(String, String)>,
}

impl Words {
    /// `valued` options take the word after them, `alone` ones none, and no more than `most`
    /// other words are expected.
    pub fn read(args: Vec<String>, valued: &[&str], alone: &[&str], most: usize) -> Result<Self, String> {
        let mut read = Self::default();
        let mut args = args.into_iter();
        while let Some(word) = args.next() {
            if valued.contains(&word.as_str()) {
                let value = args.next().ok_or_else(|| format!("{word} needs a value"))?;
                read.options.push((word, value));
            } else if alone.contains(&word.as_str()) {
                read.options.push((word, String::new()));
            } else if word.starts_with('-') {
                return Err(format!("unknown option `{word}`"));
            } else if read.plain.len() == most {
                return Err(format!("unexpected word `{word}`"));
            } else {
                read.plain.push(word);
            }
        }
        Ok(read)
    }

    pub fn has(&self, option: &str) -> bool {
        self.value(option).is_some()
    }

    /// The last one given.
    pub fn value(&self, option: &str) -> Option<&str> {
        self.options.iter().rev().find(|(name, _)| name == option).map(|(_, value)| value.as_str())
    }

    /// The value of the last one given of several that replace one another; empty for one that takes none.
    pub fn last_of(&self, options: &[&str]) -> Option<&str> {
        self.options.iter().rev().find(|(name, _)| options.contains(&name.as_str())).map(|(_, value)| value.as_str())
    }

    pub fn values<'a>(&'a self, option: &'a str) -> impl Iterator<Item = &'a str> {
        self.options.iter().filter(move |(name, _)| name == option).map(|(_, value)| value.as_str())
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    fn read(args: &[&str]) -> Result<Words, String> {
        Words::read(args.iter().map(ToString::to_string).collect(), &["--app"], &["--json"], 1)
    }

    #[test]
    fn an_option_is_read_wherever_it_is() {
        let words = read(&["--app", "site", "review", "--json"]).unwrap();
        assert_eq!((words.plain.as_slice(), words.value("--app"), words.has("--json")), (&["review".to_string()][..], Some("site"), true));
    }

    #[test]
    fn what_is_not_expected_is_refused() {
        for (args, why) in [
            (&["--app"][..], "--app needs a value"),
            (&["--apps"], "unknown option `--apps`"),
            (&["review", "too"], "unexpected word `too`"),
        ] {
            assert_eq!(read(args).err().unwrap(), why);
        }
    }
}
