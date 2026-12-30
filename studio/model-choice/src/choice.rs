//! What the policy answers for one ticket.

use serde::Serialize;

#[derive(Clone, Copy, Debug, PartialEq, Eq, Serialize)]
#[serde(rename_all = "snake_case")]
pub enum Decision {
    Model,
    /// Split it; the model is for work that cannot be divided.
    SplitOrModel,
    /// Split it: there is no model.
    Split,
}

/// Written as it is: callers read these names, in this order, and do what `instruction` says.
#[derive(Clone, Debug, PartialEq, Serialize)]
pub struct Choice {
    pub ok: bool,
    /// The ticket, by the name its tracker gives it.
    pub id: Option<String>,
    pub shown: Option<String>,
    /// Its number, where it has one.
    pub issue: Option<u64>,
    pub title: Option<String>,
    pub scope: Option<String>,
    pub risk: String,
    pub scope_rated: bool,
    pub risk_rated: bool,
    pub decision: Decision,
    /// Empty when there is none.
    pub model: String,
    pub instruction: String,
    pub because: String,
    /// What a person should know, said beside the answer.
    #[serde(skip)]
    pub note: Option<String>,
}
