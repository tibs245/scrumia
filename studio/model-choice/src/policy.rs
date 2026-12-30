//! What the project wrote of its policy: the grid, and what stands where a label is missing.

use crate::choice::{Choice, Decision};
use crate::order::{cell, faults, Fault, SPLIT_OR};
use crate::ticket::Ticket;
use crate::{given, plain, Refused};
use composition::{Configuration, Nest};
use serde_json::{Map, Value};

/// Where the policy used to be, under `settings:`.
pub(crate) const RETIRED: &str = "team.execution";
/// The same with the key it is under now, as the settings are asked for.
pub const NEST: &str = "team.execution=execution";

/// The labels of one side of the grid.
#[derive(Clone, Debug)]
struct Axis {
    prefix: String,
    /// The words of the project, each with the one of the grid.
    aliases: Map<String, Value>,
}

impl Axis {
    fn of(&self, ticket: &Ticket) -> String {
        ticket.labels.iter().find_map(|label| label.strip_prefix(&self.prefix)).unwrap_or_default().into()
    }

    fn of_the_grid(&self, word: &str) -> String {
        given(self.aliases.get(word)).map_or_else(|| word.into(), plain)
    }
}

#[derive(Clone, Debug)]
pub struct Policy {
    /// The configuration, as it was named.
    file: String,
    matrix: Map<String, Value>,
    scope: Axis,
    risk: Axis,
    unlabeled: String,
    unrated_risk: String,
    is_ordered: bool,
    faults: Vec<Fault>,
    /// What no layer says, with the value used in its place.
    stood_in: Vec<String>,
}

const DEVIATION: &str = " Running on anything else is a deviation: record it on the ticket — what the policy chose, what ran, and why — before the work starts.";

impl Policy {
    pub fn read(configuration: &Configuration, key: &str) -> Result<Self, Refused> {
        let nests: Vec<Nest> = Nest::read(NEST).into_iter().collect();
        let settings = configuration.settings(key, "", &nests)?.settings;
        let execution = settings.get("execution");
        let part = |name: &str| execution.and_then(|e| e.get(name));
        let matrix = part("matrix").and_then(Value::as_object).filter(|m| !m.is_empty());
        let matrix = matrix.cloned().ok_or_else(|| Refused::NoGrid(key.into()))?;

        let mut stood_in = vec![];
        let mut or = |name: &str, said: Option<&Value>, otherwise: &str| {
            given(said).map(plain).unwrap_or_else(|| {
                stood_in.push(format!("{name}={otherwise}"));
                otherwise.into()
            })
        };
        let label = |name: &str| part("labels").and_then(|l| l.get(name));
        let aliases = |name: &str| label(name).and_then(Value::as_object).cloned().unwrap_or_default();
        let unlabeled = or("unlabeled", part("unlabeled"), "sonnet");
        let unrated_risk = or("unrated_risk", part("unrated_risk"), "medium");
        let scope = Axis { prefix: or("labels.scope_prefix", label("scope_prefix"), "scope/"), aliases: aliases("scope_aliases") };
        let risk = Axis { prefix: or("labels.risk_prefix", label("risk_prefix"), "risk/"), aliases: aliases("risk_aliases") };

        let order = part("order").and_then(Value::as_array).filter(|o| !o.is_empty());
        let ceiling = given(part("ceiling")).map(plain);
        let faults = order.map(|order| faults(&matrix, order, ceiling.as_deref())).unwrap_or_default();
        let file = configuration.file.display().to_string();
        Ok(Self { file, is_ordered: order.is_some(), matrix, scope, risk, unlabeled, unrated_risk, faults, stood_in })
    }

    /// What a person should know of the way it is written.
    pub fn notes(&self) -> Vec<String> {
        let mut notes = vec![];
        if !self.stood_in.is_empty() {
            let all = self.stood_in.join(", ");
            notes.push(format!("no layer carries {all} — this tool's own literals stand in for them; configure them under execution"));
        }
        if !self.is_ordered {
            notes.push("no capability order declared under execution.order (weakest first) — the grid is not checked".into());
        }
        if !self.faults.is_empty() {
            let first: Vec<String> = self.faults.iter().take(3).map(ToString::to_string).collect();
            notes.push(format!("the grid is out of capability order: {}", first.join("; ")));
        }
        notes
    }

    /// The size and the risk its labels give, in the words of the project.
    pub fn rated(&self, ticket: &Ticket) -> (String, String) {
        (self.scope.of(ticket), self.risk.of(ticket))
    }

    /// An empty `scope` or `risk` is one nobody gave.
    pub fn choose(&self, ticket: Option<&Ticket>, scope: &str, risk: &str) -> Result<Choice, Refused> {
        let (scope, given_risk) = (self.scope.of_the_grid(scope), self.risk.of_the_grid(risk));
        let risk_rated = !given_risk.is_empty();
        let risk = if risk_rated { given_risk } else { self.unrated_risk.clone() };
        let told = |decision, model: &str, instruction: String, because: String, note: Option<String>| Choice {
            ok: true,
            id: ticket.map(|t| t.id.clone()),
            shown: ticket.map(|t| t.shown.clone()),
            issue: ticket.and_then(|t| t.issue),
            title: ticket.map(|t| t.title.clone()).filter(|t| !t.is_empty()),
            scope: Some(scope.clone()).filter(|s| !s.is_empty()),
            risk: risk.clone(),
            scope_rated: !scope.is_empty(),
            risk_rated,
            decision,
            model: model.into(),
            instruction,
            because,
            note,
        };

        let (unlabeled, prefix) = (&self.unlabeled, &self.scope.prefix);
        if scope.is_empty() {
            return Ok(told(
                Decision::Model,
                unlabeled,
                format!("Run on {unlabeled}, and say in the PR that this ticket carried no {prefix}* label. Ask for refinement rather than assuming a size.{DEVIATION}"),
                format!("no {prefix}* label -> execution.unlabeled"),
                Some(format!("issue has no {prefix}* label — falling back to execution.unlabeled")),
            ));
        }
        let Some(cell) = cell(&self.matrix, &scope, &risk) else {
            return Ok(told(
                Decision::Model,
                unlabeled,
                format!(
                    "Run on {unlabeled}. The matrix in {} has no cell for scope={scope} risk={risk} — report this gap.{DEVIATION}",
                    self.file
                ),
                format!("matrix[{scope}][{risk}] undefined -> execution.unlabeled"),
                Some(format!("no matrix cell for scope={scope} risk={risk} — falling back to execution.unlabeled")),
            ));
        };
        let at = format!("{scope}/{risk}");
        if let Some(fault) = self.faults.iter().find(|f| f.at == at) {
            return Err(Refused::Unsound(fault.to_string()));
        }

        let assumed = if risk_rated {
            String::new()
        } else {
            format!(" Risk was not rated, so {}{risk} was assumed — flag this if the ticket looks riskier.", self.risk.prefix)
        };
        let because = format!("scope={scope} risk={risk} -> {cell}");
        Ok(match cell.strip_prefix(SPLIT_OR) {
            Some(fallback) => told(
                Decision::SplitOrModel,
                fallback,
                format!("First try to split this ticket into independently executable tickets. If — and only if — the work is genuinely indivisible, execute it on {fallback} and record the refused split on the ticket, with the reason it could not be divided. Do not split into tickets that cannot ship on their own.{assumed}"),
                because,
                None,
            ),
            None if cell == "split" => told(
                Decision::Split,
                "",
                format!("Split this ticket before executing it. This cell allows no fallback model — return it to refinement.{assumed} Executing it anyway is a deviation, whatever it runs on: record it on the ticket — that the policy answered split, what ran, and why — before the work starts."),
                because,
                None,
            ),
            None => told(Decision::Model, cell, format!("Execute this ticket on {cell}.{assumed}{DEVIATION}"), because, None),
        })
    }
}
