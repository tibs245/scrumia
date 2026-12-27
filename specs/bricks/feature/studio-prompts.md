# The studio: prompts ready to paste

- icon: wand-sparkles
- area: Specs and studio
- leads: feature/studio-map (the prompt is about a feature)
- reached: anywhere
- implemented: studio
- impact: 2
- usage: 3

## Why

- `value`: For whoever works with an agent: they ask for something about what is on screen without finding its name, nor writing out rules the agent can read by itself.
- `measure`: Not instrumented today; read by asking which prompts are still typed by hand.

## Scope

- `nothing-is-sent` (out): The studio starts no agent and sends nothing: it writes a text, and the person pastes it where they want.

## Rules

- `names-what-is-on-screen` (essential): A prompt names exactly what it is about, by its title and its identifier: a brick, one of its rules, a decision, an idea or a journey. It tells the agent the command that reads it.
- `reads-rather-than-copies` answers `duplication`: The rules are not in the prompt unless the person asks for it, for an agent that cannot read the project: copied, they would cost their words twice and grow old.
- `replaced-rules-left-out`: A rule another one replaces is never in a prompt (`data/brick`): an agent would follow it.
- `an-exception-is-prepared`: On a shared rule opened from a feature, one prompt asks for the rule that replaces it there, with the `overwrite` line already written.

## Screen

- `prompt-button`: Beside the way to the page, in the panel of a brick and under each opened rule, one button opens the prompts.
- `what-to-ask`: A few requests, the most usual first: build or apply, change, check, explain. A request the person has to complete ends where they type.
- `which-part`: For a brick, the person chooses what the agent reads: everything, what it does, its screen, what a developer needs, its criteria.
- `edited-then-copied` answers `errors`: The text can be changed before it is copied. Where copying is refused, the text is selected and that is said.

## Criteria

- `prompt-names-the-page` (nominal) proves `names-what-is-on-screen`, `what-to-ask`, `which-part`: Given the page of a feature, when its prompts are opened, then the text holds its identifier and the command that reads it; when another request or another part is chosen, then the text follows. Test: `studio/tests/page.js`.
- `no-replaced-rule-in-a-prompt` (limit) proves `replaced-rules-left-out`, `reads-rather-than-copies`: Given a feature that overwrites a shared rule, when the rules are written in the prompt, then the rule that replaces is there and the replaced one is not. Test: `studio/tests/page.js`.
- `exception-prompt` (nominal) proves `an-exception-is-prepared`: Given a shared rule opened from a feature, when the prompt to replace it is chosen, then the line `overwrite` names that rule. Test: `studio/tests/page.js`.

## Assessment

- `security` (irrelevant): It only writes a text that the person reads and pastes themselves.
- `observability` (irrelevant): The person sees at once when a copy fails.
- `performance` (irrelevant): It writes one short text.
- `reliability` (irrelevant): It only writes a text; opening the prompts again gives it back.
- `personal-data` (irrelevant): A prompt names specs and holds nothing about a person.
