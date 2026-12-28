# What a brick says of its maturity

- icon: list-ordered
- impact: 2
- usage: 2

## Why

- `serves`: For who writes a spec and for the tools that count it: what was thought of, set aside or never looked at is written one way.

## Rules

- `reason`: An aspect `ignored` or `irrelevant` gives its reason. `irrelevant` counts as treated.

## Data

- `levels`: Two optional lines of the head of a brick, `impact` and `usage`, each from 1 to 4, written by a person, or by the assessing skill once they confirm.
- `marked-rule`: A rule that answers an aspect names it before its colon: `` - `token-expires` answers `security`: A token expires after an hour. ``
- `marked-section`: A group of rules that answers one aspect names it on its title, and each rule of the group answers it: `` ### tokens answers `security`: Tokens ``.
- `assessment`: A section `Assessment` holds at most one line per aspect: its name, its status among `treated`, `ignored` and `irrelevant`, then the reason and, when assessed, impact and probability: `` - `performance` (ignored): Proof of concept. Impact 2, probability 1. `` An aspect answered by marked rules needs a line only to carry its risk. An aspect with neither mark nor line is not analysed.
- `confirmation`: One more line of `Assessment` keeps the confirmation: who, the day, then the brick and each one it includes with its fingerprint: `` - `confirmed`: A. Person, 2027-01-05. feature/till@9c0d1e2f, constraint/names-not-numbers@1a2b3c4d. ``
- `bug-lines`: A bug ticket names its feature as every bug does, and carries two lines, `Impact: 1-4` and `Probability: 1-4`. One without them is counted as a bug, at an unknown spec risk.
- `assessment-template`: The template of an assessment is the head lines `impact` and `usage`, then `## Assessment` with one line per aspect switched on, to fill with a status, a reason, an impact and a probability.
- `bug-template`: The template of a bug ticket is the label `bug` and the lines `Impact:` and `Probability:`, above what happened and the name of its feature.
