//! The closed lists the specs are written with. Each is a type: a word that is none of them is
//! refused where it is read, and one mistyped in the code does not compile.

macro_rules! words {
    ($(#[$about:meta])* $name:ident { $first:ident = $first_word:literal $(, $other:ident = $word:literal)* $(,)? }) => {
        $(#[$about])*
        #[derive(Clone, Copy, Debug, Default, PartialEq, Eq, PartialOrd, Ord, Hash)]
        pub enum $name {
            #[default]
            $first,
            $($other),*
        }

        impl $name {
            /// In their order: the first comes first wherever they are sorted.
            pub const ALL: &'static [Self] = &[Self::$first $(, Self::$other)*];

            pub const fn as_str(self) -> &'static str {
                match self {
                    Self::$first => $first_word,
                    $(Self::$other => $word),*
                }
            }
            pub fn from_word(word: &str) -> Option<Self> {
                Self::ALL.iter().copied().find(|x| x.as_str() == word)
            }
            /// The same, saying which `what` was expected.
            pub fn read(what: &str, word: &str) -> Result<Self, String> {
                Self::from_word(word).ok_or_else(|| format!("{what} `{word}`: expected one of {}", Self::list()))
            }
            pub fn list() -> String {
                Self::ALL.iter().map(|x| x.as_str()).collect::<Vec<_>>().join(", ")
            }
        }

        impl std::fmt::Display for $name {
            fn fmt(&self, f: &mut std::fmt::Formatter<'_>) -> std::fmt::Result {
                f.pad(self.as_str())
            }
        }

        impl serde::Serialize for $name {
            fn serialize<S: serde::Serializer>(&self, s: S) -> Result<S::Ok, S::Error> {
                s.serialize_str(self.as_str())
            }
        }

        impl<'de> serde::Deserialize<'de> for $name {
            fn deserialize<D: serde::Deserializer<'de>>(d: D) -> Result<Self, D::Error> {
                let word = <String as serde::Deserialize>::deserialize(d)?;
                Self::read(stringify!($name), &word).map_err(serde::de::Error::custom)
            }
        }
    };
}
pub(crate) use words;
