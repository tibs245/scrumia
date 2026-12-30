//! Whether the grid climbs: a bigger or a riskier ticket never gets a weaker model.

use serde_json::{Map, Value};

const SCOPES: [&str; 4] = ["S", "M", "L", "XL"];
const RISKS: [&str; 4] = ["low", "medium", "high", "critical"];
pub(crate) const SPLIT_OR: &str = "split_or_";

/// What is wrong in one place of the grid.
#[derive(Clone, Debug, PartialEq, Eq, PartialOrd, Ord)]
pub(crate) struct Fault {
    /// `<scope>/<risk>`, or `ceiling`.
    pub at: String,
    pub says: String,
}

impl std::fmt::Display for Fault {
    fn fmt(&self, f: &mut std::fmt::Formatter<'_>) -> std::fmt::Result {
        write!(f, "{} {}", self.at, self.says)
    }
}

struct Cell<'g> {
    scope: usize,
    risk: usize,
    /// The model is only taken when the split is refused: it is no place on the order.
    is_fallback: bool,
    model: &'g str,
    rank: Option<usize>,
}

impl Cell<'_> {
    fn at(&self) -> String {
        format!("{}/{}", SCOPES[self.scope], RISKS[self.risk])
    }

    fn is_wrong(&self, says: String) -> Fault {
        Fault { at: self.at(), says }
    }

    /// At least as big and as risky, of the same kind, and weaker.
    fn descends_from(&self, other: &Self) -> bool {
        let weaker = matches!((self.rank, other.rank), (Some(own), Some(other)) if own < other);
        self.scope >= other.scope && self.risk >= other.risk && self.is_fallback == other.is_fallback && weaker
    }
}

pub(crate) fn cell<'g>(matrix: &'g Map<String, Value>, scope: &str, risk: &str) -> Option<&'g str> {
    matrix.get(scope)?.get(risk)?.as_str().filter(|cell| !cell.is_empty())
}

/// Each fault once, in the order of the alphabet. `order` goes from the weakest.
pub(crate) fn faults(matrix: &Map<String, Value>, order: &[Value], ceiling: Option<&str>) -> Vec<Fault> {
    let rank = |model: &str| order.iter().position(|m| m == model);
    let places = (0..SCOPES.len()).flat_map(|scope| (0..RISKS.len()).map(move |risk| (scope, risk)));
    let cells: Vec<Cell> = places
        .filter_map(|(scope, risk)| {
            let text = cell(matrix, SCOPES[scope], RISKS[risk]).filter(|text| *text != "split")?;
            let model = text.strip_prefix(SPLIT_OR).unwrap_or(text);
            Some(Cell { scope, risk, is_fallback: text.starts_with(SPLIT_OR), model, rank: rank(model) })
        })
        .collect();

    let mut faults = vec![];
    if let Some(ceiling) = ceiling {
        match rank(ceiling) {
            None => faults.push(Fault { at: "ceiling".into(), says: format!("({ceiling}) is not in the order") }),
            Some(top) => faults.extend(
                cells
                    .iter()
                    .filter(|c| c.rank.is_some_and(|rank| rank > top))
                    .map(|c| c.is_wrong(format!("({}) is above the ceiling ({ceiling})", c.model))),
            ),
        }
    }
    for c in &cells {
        if c.rank.is_none() {
            faults.push(c.is_wrong(format!("names {}, which the order does not list", c.model)));
        }
        let above = cells.iter().filter(|other| c.descends_from(other));
        faults.extend(above.map(|other| c.is_wrong(format!("({}) is below {} ({})", c.model, other.at(), other.model))));
    }
    faults.sort();
    faults.dedup();
    faults
}
