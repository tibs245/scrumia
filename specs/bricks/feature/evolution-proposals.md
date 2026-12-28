# Proposals for what comes next

- icon: sprout
- area: Specs and studio
- uses: data/proposal
- uses: mechanism/approve-a-proposal
- uses: constraint/unplanned-additions
- implemented: plugins/scrumia-specs, studio
- impact: 2
- usage: 2

## Why

- `value`: For the person who steers the project and the agents that build it. What was thought of, retained for the next version, postponed or declined stays readable with its reason, so ideas feed the roadmap instead of being built unasked, studied twice, or lost.
- `measure`: Not instrumented today. What would show it: additions found in review that no ticket asked for, and ideas proposed again after being declined.

## Rules

- `not-the-specs`: Nothing in a proposal is a rule. The specs describe the product; a proposal is only what they could become.
- `who-reads-what`: Someone building a brick is told the title, state and reason of the proposals that concern it or what it includes, only to know what not to build. Someone looking for ideas reads them all, declined ones included.
- `two-on-one-fact`: Two proposals that write the same fact are reported while both are open: one of them will have to go.

## Criteria

- `builder-is-told` (nominal) proves `who-reads-what`: Given an unapproved proposal on a brick a feature includes, when someone shows that feature, then the proposal's title, state and reason follow, under words that say not to build it. Test: `whoever_builds_a_brick_is_told_what_was_not_approved`, `showing_a_brick_lists_what_it_includes_without_pouring_it_in`.
- `declined-is-found` (nominal) proves `data/proposal.declined-ones-stay`, `who-reads-what`: Given a declined proposal, when a question describes the same idea, then the proposal is found with its state. Test: `a_question_finds_bricks_proposals_and_old_specs`.

## Assessment

- `performance` (irrelevant): A project holds a few dozen proposals and nobody waits for them.
- `accessibility` (irrelevant): It has no screen of its own: the studio's screen for proposals is another brick.
- `personal-data` (irrelevant): A proposal holds an idea and its reason, and nothing about a person.
