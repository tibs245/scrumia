//! What a ticket says it reuses, creates, retires and touches, under `Footprint` in its text.

#[derive(Debug, Default, PartialEq)]
pub struct Footprint {
    pub reuses: Vec<String>,
    pub creates: Vec<String>,
    pub retires: Vec<String>,
    pub surfaces: Vec<String>,
}

const NOTHING: [&str; 6] = ["none", "aucun", "aucune", "—", "-", "empty"];

impl Footprint {
    /// None when the text has no such section.
    pub fn read(body: &str) -> Option<Self> {
        let mut lines = body.lines();
        lines.find(|line| opens(line))?;
        let mut read = Self::default();
        for (word, said) in lines.take_while(|line| !closes(line)).filter_map(entry) {
            let part = match word.to_lowercase().as_str() {
                "reuses" | "réutilise" | "reutilise" => &mut read.reuses,
                "creates" | "crée" | "cree" => &mut read.creates,
                "retires" | "retire" => &mut read.retires,
                "surfaces" | "surface" => &mut read.surfaces,
                _ => continue,
            };
            part.extend(
                said.split(';').map(bare).filter(|i| !i.is_empty() && !NOTHING.contains(&i.to_lowercase().as_str())).map(Into::into),
            );
        }
        Some(read)
    }
}

/// `### Footprint`, `**Footprint**`, or the word alone.
fn opens(line: &str) -> bool {
    let line = line.trim();
    let title = line.strip_prefix("**").unwrap_or_else(|| line.trim_start_matches('#').trim_start());
    title.trim_end_matches('*').eq_ignore_ascii_case("footprint")
}

fn closes(line: &str) -> bool {
    let line = line.trim_start();
    let title = line.trim_start_matches('#');
    title.len() < line.len() && title.starts_with(char::is_whitespace)
        || line.strip_prefix("**").is_some_and(|bold| bold.starts_with(|c: char| c.is_ascii_uppercase()))
}

/// `- Reuses: …`
fn entry(line: &str) -> Option<(&str, &str)> {
    let line = line.trim_start().strip_prefix(['-', '*'])?.trim_start();
    let (word, said) = line.split_once(':')?;
    let word = word.trim_end();
    (!word.is_empty() && word.chars().all(|c| c.is_ascii_alphabetic() || "éè".contains(c))).then_some((word, said))
}

/// Without its quotes, nor what it is for: `queue — for the refunds`.
fn bare(item: &str) -> &str {
    let item = item.trim().trim_matches('`').trim();
    let dashes = item.match_indices(['—', '-']).map(|(at, _)| at);
    let mut reasons = dashes.filter(|at| {
        let after = item[*at..].trim_start_matches(['—', '-']);
        let spaced = item[..*at].ends_with(char::is_whitespace) && after.starts_with(char::is_whitespace);
        spaced && after.trim_start().strip_prefix("for").is_some_and(|why| why.starts_with(char::is_whitespace))
    });
    reasons.next().map_or(item, |at| item[..at].trim_end())
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn a_footprint_is_read_as_tickets_write_it() {
        let body = "Need\r\n\r\n#### Footprint\r\n\r\n- Reuses: `the queue` — for the refunds; src/pay-card.ts\r\n* Crée : a-b - c\r\n- Retires: None\r\n- Surfaces: `studio/`; `plugins/a`\r\n- Other: x\r\n**Next**\r\n- Reuses: y";
        assert_eq!(
            Footprint::read(body),
            Some(Footprint {
                reuses: vec!["the queue`".into(), "src/pay-card.ts".into()],
                creates: vec!["a-b - c".into()],
                retires: vec![],
                surfaces: vec!["studio/".into(), "plugins/a".into()],
            })
        );
        assert_eq!(Footprint::read("**Footprint**"), Some(Footprint::default()));
        assert_eq!(Footprint::read("Its footprint is small"), None);
    }
}
