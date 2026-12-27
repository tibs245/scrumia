# A journey through the screens

- icon: goal
- uses: constraint/names-not-numbers
- impact: 1
- usage: 1

## Why

- `serves`: The person who designs a product with several screens: they write down what someone comes to do and the way they take, so that a missing passage between two screens shows before a user meets it.

## Data

### journey: Writing a journey

- `file`: One Markdown file, `specs/journeys/<name>.md`: a title, `- who:` the person, `- goal:` what they came for, then under `## Steps` one line per step.
- `step`: A step names the feature where it happens, or one rule of it, then says what the person does there. A journey has at least two.
- `detour`: After the steps, a journey may write what else happens, each under its own title: ``## Alternative `<name>`: <when>`` for another way to the same goal, ``## Failure `<name>`: <when>`` for what goes wrong. It says the step it leaves with `- after:`, then its own steps, and with `- rejoins:` the step where it comes back to the main way. Without it, the person stops there.

### screens: Moves between the screens

- `moves`: Where a screen leads is written on the feature it belongs to, not in the journeys: `leads` names the next feature and says what one does to go there; `reached` says that people arrive there by themselves, or can open it from anywhere.

## Rules

### journey

- `the-main-way-stands-alone`: The steps tell the journey when all goes well, from end to end. A detour is never needed to understand them.
- `a-detour-names-its-steps` answers `errors`: A detour leaves and rejoins steps of the main way, named as they are written there. A name that is none of them, or that two steps share, is an error: the drawing would have to guess.

### screens

- `a-screen-is-a-feature-that-shows`: A feature is a screen as soon as it describes one. The others are not on the map of the screens.
- `asked-only-once-started`: A project that writes no move is asked nothing. As soon as one is written, a screen that nothing leads to is said.
- `missing-passage-is-said`: A step that the screen of the step before does not lead to says so.
- `a-dead-end-is-no-mistake`: A screen that leads nowhere shows on the map without being reported: some are the end of the way.

## Criteria

- `whole-or-refused` (limit) proves `file`, `step`: Given a journey without a person, without a goal or with a single step, when the specs are checked, then each is an error. Test: `a_journey_is_read_and_nothing_else_is_accepted`.
- `lost-screen-said` (nominal) proves `asked-only-once-started`: Given screens of which one is named by none and says no way in, when the specs are checked, then it is named. Test: `a_screen_nothing_leads_to_is_said_and_a_dead_end_is_not`.
- `nothing-asked-before-the-first-move` (limit) proves `asked-only-once-started`: Given screens and no move written, when the specs are checked, then nothing is said of them. Test: `a_project_that_writes_no_move_is_asked_nothing`.
- `detour-placed-or-refused` (limit) proves `detour`, `a-detour-names-its-steps`: Given a detour without a name, without a reason, without a step, or that leaves a step the main way does not have, when the specs are checked, then each is an error and none of its steps lands on the main way. Test: `a_detour_out_of_place_is_refused`.
- `detour-leaves-and-comes-back` (nominal) proves `detour`: Given a detour, when the journey is read, then it says where it leaves, where it comes back or that it ends there, and whether the screens offer each passage. Test: `a_detour_leaves_the_main_way_and_says_where_it_ends`.
- `missing-passage-shown` (nominal) proves `missing-passage-is-said`: Given a journey that goes from one screen to another the first does not lead to, when it is read, then that step says so. Test: `a_step_says_whether_the_screens_offer_it`.
