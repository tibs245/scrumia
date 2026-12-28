# A proposal

- icon: lightbulb
- uses: constraint/names-not-numbers
- impact: 2
- usage: 2

## Why

- `serves`: The person deciding what comes next, and the agents that build: an idea not yet approved keeps its wording, its state and its reason, so it is neither built unasked nor studied all over again.
- `origin`: Agents add things nobody asked for, and a refused or postponed idea had no place to stay: it was studied again, built anyway or lost. `docs/adr/0028`

## Data

### content: What a proposal holds

- `file`: One Markdown file, `specs/proposals/<name>.md`.
- `reason`: Why it was thought of, or why it was decided so. Mandatory.
- `questions`: What a person still has to answer.
- `changes`: What it does to the specs: create a brick, include one, add, reword or remove a fact. It is written as the specs would read, not as an intention.
- `touches`: What it concerns without rewording it: a brick a question is about, or a feature still in the older format.
- `other-words`: Other ways the same idea could be said, used to notice it again and never written into the specs.

### fate: What becomes of it

- `state`: `undecided`, `next`, `later` or `declined`.

## Rules

### fate

- `written-against-a-wording` answers `reliability`: A change that rewords or removes a fact carries the fingerprint of the text it was written against, so a fact reworded since is noticed instead of overwritten.
- `deciding-keeps-the-changes`: Changing the state and the reason of a proposal leaves its changes as they were.
- `declined-ones-stay`: A declined or postponed proposal stays in the folder with its reason. Kept only in git history, it would be found by nobody, and the same idea would be studied again.

## Criteria

- `reason-required` (limit) proves `reason`, `state`: Given a proposal without a reason or with an unknown state, when the specs are checked, then each is an error. Test: `a_proposal_without_reason_or_with_an_unknown_state_is_an_error`.
- `decision-keeps-the-changes` (nominal) proves `deciding-keeps-the-changes`: Given a proposal, when its state and reason are changed, then its changes are untouched. Test: `deciding_needs_a_reason_and_keeps_the_changes`.
