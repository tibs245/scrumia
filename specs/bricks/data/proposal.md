# A proposal

- icon: lightbulb
- uses: constraint/names-not-numbers

## Data

- `file`: One Markdown file, `specs/proposals/<name>.md`.
- `state`: `undecided`, `next`, `later` or `declined`.
- `reason`: Why it was thought of, or why it was decided so. Mandatory.
- `questions`: What a person still has to answer.
- `changes`: What it does to the specs: create a brick, include one, add, reword or remove a fact. It is written as the specs would read, not as an intention.
- `touches`: What it concerns without rewording it: a brick a question is about, or a feature still in the older format.

## Rules

- `written-against-a-wording`: A change that rewords or removes a fact carries the fingerprint of the text it was written against, so a fact reworded since is noticed instead of overwritten.
- `declined-ones-stay`: A declined or postponed proposal stays in the folder with its reason. Kept only in git history, it would be found by nobody, and the same idea would be studied again.

## Criteria

- `reason-required` (limit): Given a proposal without a reason or with an unknown state, when the specs are checked, then each is an error. Test: `a_proposal_without_reason_or_with_an_unknown_state_is_an_error`.
- `decision-keeps-the-changes` (nominal): Given a proposal, when its state and reason are changed, then its changes are untouched. Test: `deciding_needs_a_reason_and_keeps_the_changes`.
