# A journey through the screens

- icon: goal
- uses: constraint/names-not-numbers

## Why

- `serves`: The person who designs a product with several screens: they write down what someone comes to do and the way they take, so that a missing passage between two screens shows before a user meets it.

## Data

- `file`: One Markdown file, `specs/journeys/<name>.md`: a title, `- who:` the person, `- goal:` what they came for, then under `## Steps` one line per step.
- `step`: A step names the feature where it happens, or one rule of it, then says what the person does there. A journey has at least two.
- `moves`: Where a screen leads is written on the feature it belongs to, not in the journeys: `leads` names the next feature and says what one does to go there; `reached` says that people arrive there by themselves, or can open it from anywhere.

## Rules

- `a-screen-is-a-feature-that-shows`: A feature is a screen as soon as it describes one. The others are not on the map of the screens.
- `asked-only-once-started`: A project that writes no move is asked nothing. As soon as one is written, a screen that nothing leads to is said.
- `a-dead-end-is-no-mistake`: A screen that leads nowhere shows on the map without being reported: some are the end of the way.

## Criteria

- `whole-or-refused` (limit): Given a journey without a person, without a goal or with a single step, when the specs are checked, then each is an error. Test: `a_journey_is_read_and_nothing_else_is_accepted`.
- `lost-screen-said` (nominal): Given screens of which one is named by none and says no way in, when the specs are checked, then it is named. Test: `a_screen_nothing_leads_to_is_said_and_a_dead_end_is_not`.
- `nothing-asked-before-the-first-move` (limit): Given screens and no move written, when the specs are checked, then nothing is said of them. Test: `a_project_that_writes_no_move_is_asked_nothing`.
- `missing-passage-shown` (nominal): Given a journey that goes from one screen to another the first does not lead to, when it is read, then that step says so. Test: `a_step_says_whether_the_screens_offer_it`.
