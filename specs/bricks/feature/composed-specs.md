# Specs composed of bricks

- icon: blocks
- area: Specs and studio
- uses: data/brick
- uses: data/contract
- uses: constraint/one-place-per-rule
- uses: constraint/computed-never-stored
- uses: mechanism/cross-two-branches
- uses: mechanism/module-contribution
- implemented: plugins/scrumia-specs, studio
- impact: 4
- usage: 4

## Why

- `value`: For whoever writes, reads or builds from a spec, person or agent. A rule shared by several features is written once and read where it applies, a reader gets the few sentences they need instead of a whole directory, and changing a brick says which features it reaches.
- `measure`: The words an agent reads to answer a question. In one trial on another project's specs, the same questions took 62 % fewer words than with the per-feature format, for answers graded the same; part of that comes from the text also being condensed, and each case was tried once.

## Rules

- `ask-then-open` answers `performance`: A reader asks a question or names a brick, gets it with the list of what it includes and their sizes, then opens the ones they lack. Everything included is never poured in unasked.
- `reach-is-said`: The dependents of a brick are each given with the path that leads to it.
- `one-feature-at-a-time` answers `reliability`: A project converts its features one at a time. Those still in the per-feature format are searched and listed beside the others, and a feature exists in one format only.
- `new-projects-start-composed`: A project that has no specs yet starts with composed ones, unless the person asks for a directory per feature. One that already has such directories keeps them, and nothing converts them unasked.
- `conversion-is-reviewed` answers `reliability`: A conversion keeps every rule and criterion. Someone who did not write it compares both versions before the older one is deleted.
- `parts-by-need`: A reader may ask for the part that serves them: `product`, `dev`, `screen` or `test`. A program gets the same answer with `--json`, no more poured in than for a person.
- `general-then-flat`: A feature made of others is read in two ways: its own few lines with the list of its parts, then, on request, laid flat, with each part after the other and what several include given once.
- `places-on-request`: One command lists where every shared brick belongs, from the most local to what serves the whole product, with the features that use it.
- `state-on-request`: One command says how far each feature is, or one of them with what the next step lacks and what it owes. The studio shows the same answer: `feature/studio-analysis` says how it is worked out.
- `drawings-and-titles-translated`: The sentences of the drawings and the titles of decisions and ideas are translated once, in `specs/summaries/<language>/words.md`, since they show on many screens. What is missing there is read in the main language, and `scrumia-spec languages` lists it.
- `one-door` answers `maintainability`: Agents read the specs through the `scrumia-spec` command, whether the studio is open or not. They write the brick files, then run `scrumia-spec check`. The window and the checks of a pull request use the same engine, so all of them get the same answer.

## Criteria

- `flat-gives-the-parts` (nominal) proves `general-then-flat`: Given a feature made of two others, when it is read laid flat, then the rules of both come after its own. Test: `a_feature_gathers_its_parts_and_each_has_one_place`.
- `includes-are-listed` (nominal) proves `ask-then-open`: Given a feature that includes a brick, when it is shown, then the brick is listed with its size and its text is not; asked for by name, the text comes with this feature's values. Test: `showing_a_brick_lists_what_it_includes_without_pouring_it_in`.
- `reach-is-given-with-its-path` (nominal) proves `reach-is-said`: Given a brick included through another, when its dependents are asked for, then each comes with the path that leads to it. Test: `dependents_come_with_the_path_that_leads_to_them`.
- `empty-project-is-sound` (nominal) proves `new-projects-start-composed`: Given a project whose specs tree was just created and holds no brick, when the specs are checked, then nothing is wrong. Test: `a_new_project_starts_sound_and_draws_with_our_pencil`.
- `both-formats-are-searched` (nominal) proves `one-feature-at-a-time`: Given a rule in an unconverted feature, when a question about it is asked, then its section answers. Test: `a_question_finds_bricks_proposals_and_old_specs`.
- `broken-composition-refused` (limit) proves `data/brick.includes-hold`: Given a brick that includes one that does not exist, forgets a parameter or includes itself, when the specs are checked, then each is an error. Test: `broken_links_parameters_and_cycles_are_errors`.
- `untranslated-sentence-is-said` (limit) proves `drawings-and-titles-translated`: Given a language with such a file, when a drawing gains a sentence it lacks, then the check says so, and names it. Test: `the_words_of_a_drawing_and_the_titles_are_translated`.

## Assessment

- `security` (irrelevant): It reads and writes spec files on the person's own machine, with the rights they already have.
- `accessibility` (irrelevant): It has no screen of its own: the studio features say how specs are shown.
- `personal-data` (irrelevant): The specs describe a product and keep nothing about a person.
