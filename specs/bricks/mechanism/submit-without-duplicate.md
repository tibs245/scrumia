# Taking in an idea without studying it twice

- icon: copy-check
- uses: data/decision
- uses: data/proposal

## Why

- `serves`: An agent or a person about to suggest something: they find out that it was already settled or turned down, and why, before spending effort on it again.
- `origin`: A turned-down idea was kept nowhere, so it came back and was weighed all over again. `docs/adr/0028`

## Rules

- `compared-on-entry`: A new decision or a new proposal is compared with all those already written, declined ones included. When some resemble it, nothing is written yet: their short forms are shown. A plain search is wider and gives the five nearest, since it blocks nothing.
- `look-then-judge`: Whoever submits opens those that resemble and decides. Same question, reasons that still hold: they stop there, it is a known choice. A reason that had not been weighed: they say it in their text and submit again, naming those they looked at.
- `resembles-by-its-words`: Two texts resemble each other when they share enough of their rarer words. The words every spec uses count little.

## Technical

- `limit-other-words`: Known limit: the same idea said in entirely different words is not noticed.

## Criteria

- `known-choice-is-shown` (nominal): Given a settled decision, when someone submits the same idea in a proposal, then nothing is written, and the decision's answer, who settled it and when are shown. Test: `an_idea_already_settled_is_shown_before_anything_is_written`.
- `written-once-looked-at` (nominal): Given that refusal, when it is submitted again naming the decision looked at, then it is written. Test: `an_idea_already_settled_is_shown_before_anything_is_written`.
- `unrelated-goes-through` (nominal): Given an idea that resembles nothing, when it is submitted, then it is written at once. Test: `an_idea_that_resembles_nothing_goes_through`.
- `never-over-another` (limit): Given a name already taken, when something is submitted under it, then it is refused and the file is untouched. Test: `an_idea_that_resembles_nothing_goes_through`.
