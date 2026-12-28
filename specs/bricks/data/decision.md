# A decision

- icon: gavel
- uses: constraint/names-not-numbers
- impact: 3
- usage: 3

## Why

- `serves`: Whoever later wonders why something was chosen, person or agent: they find what was picked, by whom and what was set aside, before arguing it again. The person responsible also sees what still waits for them.
- `origin`: A first tool kept questions on one machine until they were answered, then forgot them. The project chose to keep them in the repository instead. `specs/decisions/where-decisions-are-kept`

## Data

### content: What a decision holds

- `question`: The title is the question, and ends with a question mark.
- `situation`: One concrete case where the question arises, in everyday words, without the vocabulary of the project. Mandatory: whoever answers has to picture it first.
- `answer-first`: Then, in this order: the answer, why, the context, the options. A reader who stops early has the most useful part.
- `options`: At least two, each with what it gains and what it costs. The answer is one of them. While the question is open, it is the suggested one.
- `drawing`: Optional: a drawing of `specs/sketches/`, when seeing it says more than reading it.

### settling: Who settled it

- `state`: `open`, `settled-by-agent` when an agent chose alone, `settled-by-person`. Settled carries its day.
- `by`: Optional, on one a person settled: their GitHub account.

### sorting: Which one comes first

- `sorted-by`: What it is about (bricks or rules), its impact if it is wrong (high, medium, low), its domain (product, UX, security, technical, data, legal, process), the moment it came up (design, development, review), and whether it blocks work.

### keeping: Where it is kept

- `file`: One Markdown file, `specs/decisions/<name>.md`, so two branches that each add one never conflict.
- `other-words`: Other ways the same question could be asked, used to notice it again and never shown as part of the answer.
- `archived`: Optional: the day it was put away.

## Rules

### settling

- `person-in-their-words` answers `security`: A decision settled by a person carries their words, in the language they used. An agent that has none cannot give the decision as theirs. Someone who chooses in the studio without giving a reason is not made to say one: the file records that they chose there, and which answer.
- `too-heavy-for-an-agent` answers `security`: An agent settles nothing alone when the impact is high or the domain is security or legal: it leaves the question open, with its suggestion.

### sorting

- `priority-is-computed`: Open ones first, then those an agent settled alone; within each, what blocks, then the impact, then how many features it reaches. Nobody maintains a second scale.

### keeping

- `short-form`: The question, the answer, who settled it, when and the impact make one line, computed from the file. It is all an agent is shown until it opens the decision. The studio shows the question and who settled it beside a feature, and adds the situation and the answer on a card.
- `about-what-exists`: A decision that is not archived names only bricks and rules that exist.
- `archived-is-not-checked`: Once archived, a decision is about the past: what it names may be gone, and that is no error.

## Criteria

- `incomplete-is-refused` (limit) proves `situation`, `options`: Given a decision with one option, no situation, no context, an answer outside its options, or an answer without a why, when the specs are checked, then each is an error. Test: `a_decision_that_cannot_be_judged_is_an_error`.
- `agent-never-signs-for-a-person` (limit) proves `person-in-their-words`, `too-heavy-for-an-agent`: Given a decision marked as settled by a person without their words, or settled by an agent on a legal, security or high-impact matter, when the specs are checked, then it is an error. Test: `an_agent_never_signs_for_a_person_nor_settles_what_is_too_heavy`.
- `about-something-real` (limit) proves `about-what-exists`: Given a decision about a rule that no longer exists, when the specs are checked, then it is an error. Test: `a_decision_about_nothing_is_an_error`.
