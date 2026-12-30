# A brick

- icon: brick-wall
- uses: constraint/names-not-numbers
- impact: 3
- usage: 4

## Why

- `serves`: The people and agents who write specs or work from them. Each finds a given kind of information at the same place in every file, reads only that part, and the tools can tell when something is missing or misplaced.
- `origin`: Under one folder per feature, rules shared between features were written several times over, and correcting one copy left the others. `docs/adr/0027`

## Data

### file: The shape of the file

- `file`: One Markdown file, `specs/bricks/<kind>/<name>.md`. The kind is `constraint`, `contract`, `data`, `mechanism` or `feature`.
- `head`: A title, then optional lines: `icon` the picture that tells it from the others, `area` the branch of the tree a feature hangs from, `part` a feature it is made of, `params` the names it asks for, `uses` one brick it includes with a value for each of that brick's parameters, `overwrite` a rule it includes that one of its own replaces, `leads` a screen this one leads to and what one does to go there, `reached` how people arrive (`data/journey.moves`), `sketch` a drawing of its screen, `sizes` the widths that screen is made for, `generic` why it is meant for the whole product, `implemented` the apps or the folders where a feature is built, `draft` what is still to settle, `debt` one thing that does not hold yet in what is built, `obsolete` why it is to go and what takes its place. A contract adds who provides and calls it and its effect, and a kind of data that is one value its `type`: `data/contract` says how. With the maturity of the specs, a brick may give its `impact` and its `usage`, each from 1 to 4.
- `facts`: One line each under a section: a name, an optional case, the identifiers it used to have, for a criterion the rules it `proves`, then the text. One line per fact keeps two branches that touch two facts from conflicting on a reflowed paragraph. A rule may name the aspects it `answers`, before its colon.
- `case`: For a criterion, `nominal`, `limit` or `a11y`. For a scope, `in` or `out`. For a rule, `essential`: without it, the person loses something, is misled, or the feature is of no use. A few per feature, or the word says nothing.
- `sections`: Why, Scope, Rules, Screen, Contract, Data, Technical, Criteria; for a contract, Sends, Receives and Refusals too; for a kind of data, Fields or Values. A reader asks for the ones they need; an absent section says there is nothing to say. `Assessment`, always optional, holds what was assessed, aspect by aspect: it is given only to whoever asks for it.

### looks: Pictures, areas and drawings

- `icon`: A name of the studio's family of pictures, chosen for what the brick is about. `scrumia spec icons <words>` lists those nobody carries, `scrumia spec icon <brick> <name>` writes one. Without it, a brick shows the picture of its kind.
- `drawing`: A sketch is a fragment of HTML in `specs/sketches/`. An element that draws a rule names it with `data-rule`: a fact of the brick, or `kind/name.fact` for one it includes.
- `sizes`: Among `phone`, `half` (half a computer screen) and `computer`, in that order. Without this line, a drawing is looked at in all three.
- `areas`: `specs/areas.md` lists the areas in the order they are shown, one line each: `- <icon> <name> (<colour>): <what it covers>`. The icon is a name of the same family, or a character such as an emoji. The colours are violet, gold, pink, green and slate. Without this file, areas are shown by name.

## Rules

- `marks-are-optional`: The marks of an assessment are read with or without the maturity module, which alone makes them counted and shown. None is ever asked for. A line of `Assessment` may bear the same name as a rule.

### file

- `nothing-outside-the-format` answers `contracts`, `reliability`: A line the tool cannot place, a line of the head written twice, or an unknown mark is an error. It would be served to nobody, and lost when an approval rewrites the file.
- `rewritten-as-read` answers `reliability`: A well-formed brick that is read and written again stays the same file.

### looks

- `only-a-feature-has-an-area`: The area is a few words the project chooses, the same for features read together. A shared brick has none: it belongs to all that include it.

### saying: What a brick must say

- `a-feature-says-why`: A feature has at least one Why and one criterion. One that is made of others may leave the criteria to them.
- `a-shared-brick-says-why`: A constraint says what it `protects`: what is lost, and for whom, the day it is not followed. A mechanism, a contract or a kind of data says what it `serves`: who needs it, and for what. Each gives its `origin` too, the event, decision or law that made it exist, but only when that is written somewhere: a guessed origin would be believed.
- `scope-apart-from-rules`: What a brick covers and what it leaves to others goes under Scope, marked `in` or `out`: a rule asks for something, a scope says where to stop. An agent is always given it, whatever part it asks for. It names who owns what is left out, and is written only where somebody would plausibly go wrong.
- `groups`: Rules that go together stand under a heading, `### <name>: <title>` where the group is first met in the file, then `### <name>` in the other sections. The groups keep one order in the whole file, after the lines that stand alone. A title may say which aspect its group `answers`.
- `no-ticket`: A brick cites no ticket: the tracker holds those.
- `built-debt-and-end-are-said`: How far a feature is gets computed. Only four things are written, because nobody can guess them: where it is built, among the apps of the configuration or the folders of the repository; each thing it owes, one sentence a line; what is still to settle when somebody keeps it as a draft; and, for any brick, that it is to go. A shared brick is not built on its own: the features that use it are.

### proving: Criteria and what they prove

- `a-criterion-can-fail`: A criterion describes a situation that can turn out false, and names the test that proves it after `Test:`, or says that none is automated and how it is checked.
- `a-criterion-says-what-it-proves`: A criterion names the rules it proves, before its colon: `` proves `rule` ``, or `kind/name.rule` for a rule its brick includes, several separated by commas. It proves a rule of any section but a Why or another criterion. The examples of a contract name none: they show the contract itself. A rule that no criterion proves is not refused; it is counted and shown, so that someone chooses to leave it so.

### including: Including other bricks

- `includes-hold`: A brick includes only bricks that exist, gives a value to each of their parameters, and never includes itself, even through another.
- `overwrite-is-written` answers `duplication`: A brick may replace a rule it includes by one of its own, with `overwrite: <kind>/<name>.<rule> (<own rule>)`. The replaced rule is no longer read with this brick, nor with those that include it, and holds everywhere else. Two rules that contradict each other without this line are a mistake, not a choice. So are two bricks read together that replace the same rule, until one overwrites the other.
- `a-parent-names-its-parts`: A feature made of others names each on a `part` line of its head, and may leave the criteria to them. A part belongs to one feature only, in the same area, and never contains itself.

## Criteria

- `group-keeps-its-name` (limit) proves `groups`: Given a file whose group is given two titles, or whose groups change order between two sections, when it is read, then it is refused with the line that is wrong. Test: `rules_are_gathered_in_groups_that_have_a_name`.
- `one-parent-only` (limit) proves `a-parent-names-its-parts`: Given a feature named by two parents, or one that is a part of itself, when the specs are checked, then it is an error that names both. Test: `a_feature_gathers_its_parts_and_each_has_one_place`.
- `sketch-draws-real-rules` (limit) proves `drawing`: Given a sketch that names a rule its brick does not have, when the specs are checked, then it is an error; the rules it does have are numbered in the order they are drawn. Test: `a_sketch_numbers_the_rules_it_draws_and_refuses_unknown_ones`.
- `sizes-are-known` (limit) proves `sizes`: Given a brick that names a size that does not exist, gives them out of order, or gives some without a drawing, when the specs are checked, then it is an error. Test: `the_sizes_of_a_screen_are_known_and_go_with_a_drawing`.
- `read-and-written-unchanged` (nominal) proves `rewritten-as-read`: Given a well-formed brick, when it is read then written, then the file is identical. Test: `a_brick_survives_being_read_and_written`.
- `area-on-a-shared-brick-refused` (limit) proves `only-a-feature-has-an-area`: Given a shared brick that names an area, when the specs are checked, then it is an error. Test: `only_a_feature_hangs_from_the_tree`.
- `unknown-icon-refused` (limit) proves `icon`: Given a brick whose icon is not in the family, when the specs are checked, then it is an error; when two bricks carry the same one, it is a warning, because two branches may each have chosen it in good faith. Test: `an_icon_is_known_and_two_bricks_with_the_same_one_are_said`.
- `unknown-area-refused` (limit) proves `areas`: Given a project that lists its areas, when a feature names another one, then it is an error naming the area. Test: `areas_are_listed_once_with_a_known_colour`.
- `loose-sentence-refused` (limit) proves `nothing-outside-the-format`: Given a sentence outside a fact, when the specs are checked, then it is an error naming the line. Test: `a_line_outside_the_format_is_an_error`.
- `incomplete-feature-refused` (limit) proves `a-feature-says-why`: Given a feature with no Why or no criterion, when the specs are checked, then each is an error. Test: `a_feature_needs_a_why_and_a_criterion`.
- `built-where-it-exists` (limit) proves `built-debt-and-end-are-said`: Given a shared brick that says where it is built, when the specs are checked, then it is an error. Test: `only_a_feature_is_built`.
- `overwritten-rule-left-out` (nominal) proves `overwrite-is-written`: Given a feature that overwrites a rule of a shared brick, when the feature is read, then that rule is not there and its words are not counted; another feature that includes the brick still has it. Test: `an_overwritten_rule_holds_everywhere_else`.
- `overwrite-of-nothing-refused` (limit) proves `overwrite-is-written`: Given an overwrite naming a rule that does not exist, a brick not included, or a replacement the file does not hold, when the specs are checked, then each is an error. Test: `an_overwrite_names_two_rules_that_exist`.
- `two-overwrites-refused` (limit) proves `overwrite-is-written`: Given two bricks read together that overwrite the same rule, when the specs are checked, then it is an error naming both, until one overwrites the other. Test: `two_rules_overwriting_the_same_one_have_to_be_settled`.
- `scope-is-marked` (limit) proves `scope-apart-from-rules`, `case`: Given a line of a scope that says neither `in` nor `out`, when the specs are checked, then it is an error. Test: `a_scope_says_what_is_in_and_what_is_out`.
- `shared-brick-without-why-is-said` (limit) proves `a-shared-brick-says-why`: Given a shared brick with no Why, when the specs are checked, then it is a warning and not an error: an older one is still followed while its reason is looked for. Test: `a_constraint_says_what_it_protects`, `a_shared_brick_says_what_it_serves`.
- `proof-of-nothing-refused` (limit) proves `a-criterion-says-what-it-proves`: Given a criterion that proves a rule that does not exist, that its brick does not include, or a Why, when the specs are checked, then each is an error; one that names no rule is a warning. Test: `a_criterion_says_which_rule_it_proves`.
- `assessment-without-the-module` (nominal) proves `marks-are-optional`: Given a brick that carries an assessment, when it is read then written in a project without the module, then its file is identical. Test: `an_assessment_survives_being_read_and_written`.
