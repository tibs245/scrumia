//! What a person asks of a program before trusting it: which version it is, who makes it, where help
//! is, and whether a later one came out.

use crate::github;
use crate::tools::is_older;
use serde::Serialize;

const REPOSITORY: &str = "tibs245/scrumia";
const VERSION: &str = env!("CARGO_PKG_VERSION");

/// The pages the screen leads to, and the only ones it may open.
#[derive(Debug, Clone, Copy, Serialize)]
pub struct Pages {
    pub site: &'static str,
    pub help: &'static str,
    pub source: &'static str,
    pub versions: &'static str,
    pub problem: &'static str,
    pub licence: &'static str,
    pub developer: &'static str,
    pub developer_site: &'static str,
}
pub const PAGES: Pages = Pages {
    site: "https://tibs245.github.io/scrumia/",
    help: "https://github.com/tibs245/scrumia/blob/main/docs/studio.md",
    source: "https://github.com/tibs245/scrumia",
    versions: "https://github.com/tibs245/scrumia/releases/latest",
    problem: "https://github.com/tibs245/scrumia/issues",
    licence: "https://github.com/tibs245/scrumia/blob/main/LICENSE",
    developer: "https://github.com/tibs245",
    developer_site: "https://tibs245.github.io/tibs245/",
};
impl Pages {
    pub fn holds(&self, address: &str) -> bool {
        let about = [self.site, self.help, self.source, self.versions, self.problem, self.licence];
        about.contains(&address) || [self.developer, self.developer_site].contains(&address)
    }
}

#[derive(Debug, Serialize)]
pub struct About {
    pub version: &'static str,
    /// The day of the code it was built from; nothing when it was built away from its history.
    pub dated: Option<&'static str>,
    pub pages: Pages,
}

pub fn about(dated: Option<&'static str>) -> About {
    About { version: VERSION, dated: dated.filter(|d| !d.is_empty()), pages: PAGES }
}

#[derive(Debug, Serialize)]
pub struct Published {
    #[serde(flatten)]
    pub release: github::Release,
    /// Whether it came out after this one.
    pub later: bool,
}

/// Asked when the person asks, never before.
pub fn published() -> Result<Published, String> {
    let release = github::latest(REPOSITORY)?;
    let later = is_older(VERSION, &release.version);
    Ok(Published { release, later })
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn only_the_pages_of_the_screen_are_opened() {
        assert!(PAGES.holds(PAGES.site) && PAGES.holds(PAGES.developer_site));
        assert!(!PAGES.holds("https://github.com/tibs245/scrumia/issues/1") && !PAGES.holds(""));
    }

    #[test]
    fn a_build_without_its_history_gives_no_day() {
        assert_eq!(about(Some("")).dated, None);
        assert_eq!(about(Some("2026-12-31")).dated, Some("2026-12-31"));
    }

    #[test]
    fn the_licence_that_is_shown_is_the_one_of_the_repository() {
        let licence = include_str!("../../../LICENSE");
        assert!(licence.starts_with("MIT License") && licence.contains("WITHOUT WARRANTY OF ANY KIND"));
    }
}
