# The studio: what a feature weighs

- icon: weight
- area: Specs and studio
- uses: data/brick
- uses: constraint/computed-never-stored
- leads: feature/studio-map (a feature or one of its bricks is read)
- leads: feature/maturity (the risk analysis is chosen, when the project looks at it)
- reached: anywhere
- sketch: sketches/studio-analysis.html
- sizes: half, computer
- implemented: studio
- impact: 2
- usage: 2

## Why

- `value`: For the person who designs the product: they see how big a feature really is once its shared rules come with it, what takes the room, and whether it should be split or tightened, before an agent has to hold it.
- `measure`: The figure itself: the words of a feature, before and after someone acts on what this shows.

## Scope

- `a-named-test-is-not-a-run-test` (out): Whether the test a criterion names exists or passes is not looked up.

## Rules

- `counted-not-judged`: Every figure and every state comes from counting the files, so the same specs always give the same answer. No single score is given to a feature; the levels of risk and of stability belong to `feature/maturity`.

### one: What one feature weighs

- `big-beside-the-others`: A size is compared with the middle feature of the project, not with a limit chosen in advance.

### checks: What can be checked

- `tested-is-named`: A criterion counts as tested when it names an automated test.

### state: How far a feature is

- `five-states`: A feature is a draft, complete for the product, ready to be built, implemented or obsolete. It is the state of the feature, not that of a ticket: a ticket can be under way on a feature that is implemented.
- `complete-for-the-product`: It says why it exists, its screen is drawn and one knows how to get there, it has criteria and one covers a limit or what goes wrong, no question about the product is open, nothing in it is broken, and nobody holds it back. Nothing technical is asked for yet.
- `ready-to-be-built`: A constraint, a contract, a kind of data or a technical note says how to build it, each criterion says how it is checked, no technical question is open, and all it relies on is sound and here to stay.
- `implemented-is-written`: It is implemented when its file names an app or a folder where it is built. What its specs still lack does not send it back: it becomes debt.
- `held-back-is-written`: A person may keep a feature as a draft though nothing is missing, by writing what is still to settle. Once it is implemented, that is owed.
- `obsolete-is-written`: It is obsolete when its file says why it goes. It owes nothing any more, and does not hold back the feature it is a part of.
- `debt-is-counted`: The debt of an implemented feature is a number of points: what was written as owed, what its specs lack, its rules that no criterion proves, its criteria checked by hand. A parent adds up what its parts owe.
- `a-parent-follows-its-parts`: A feature made of others is as far as the least advanced of them, and implemented when all are.

## Screen

### one

- `total`: The first thing shown is the number of words once everything is brought in, and how many times the middle feature that is.
- `bar`: One bar stands for the whole, one part for each brick, in proportion; a brick included several times with other values has one part for each. A colour stands for each kind: its own text, constraints, contracts, data, mechanisms.
- `every-part-explains-itself` answers `accessibility`: Pointing at a part of any bar, or reaching it with the keyboard, says what it is, how many words and which share, what that kind of brick means and whom a change to it would reach. A legend says the same without pointing.
- `parts`: The same parts are listed under the bar with their words, their share and how many others include them. Each unfolds on its text, read with this feature's values.

### checks

- `counted-checks` answers `accessibility`: It says why it exists, it has criteria, every criterion names a test, every rule is proved by a criterion, one covers a limit case, its screen is drawn: each is yes or no, never by colour alone. The rules that nothing proves are named. The longest sentence to read is given beside them.

### state

- `steps-then-what-lacks`: A narrow card beside why the feature exists shows the four steps from top to bottom, joined by a line, the one it is at marked. Each step says how many of its questions are answered, out of how many, and unfolds on them: those that hold, those that are missing, each leading to the rule, the brick or the question it is about. The next step is open when something is missing. Obsolete stands apart, under them, with why.
- `state-changed-from-the-card`: In the window, the card holds what a person may say: that it is implemented, that it goes back to draft, that it is obsolete, and the way back from the last two. Implemented asks in which apps, the two others for one sentence. Once implemented, the card says where and offers no way to change it: moving a feature to another app is a migration, not a state. A step that comes from what is written has no button: it leads to writing what is missing.
- `state-in-figures`: Under the steps, for the feature and those it is made of: its debt, with its points; its criteria that name a test; its rules that a criterion proves; what its specs lack; what the check finds wrong in it or in what it relies on, and the approved ideas about it that cannot be written in; the day it was last recorded with a change.
- `bugs-are-asked-for` answers `errors`: The open tickets of the board with a bug label (`data/github-labels.bug`) that name the feature are counted when the person asks, because reading them reaches the network. Where they cannot be read, it says so and shows no number. With a tracker the studio cannot read, it offers no count and says: "Unknown. This project keeps its tickets in Acme, which the studio cannot read yet. Nothing is broken: look for the bugs in Acme."

### compare: All features side by side

- `states-counted`: How many features are at each step, then the five that owe the most, each with its points.
- `all-features`: The table of all features compares them on the same scale, the heaviest first, each with its own bar. Before it, what stands out is said: how many weigh more than twice the middle one, with the heaviest named; the shared brick whose size times the features it reaches is the largest; the features with criteria and no automated test, each named. Under a feature, what it does not have yet is written out.
- `said-twice`: In the window and on request, the screen lists the sentences that may say one thing, side by side, the closest first. It says that many are two different things: a person decides.

## Criteria

- `weighed-with-its-values` (nominal) proves `total`, `parts`: Given a feature that includes a brick with a parameter, when it is weighed, then the words are those of the text with its value in place. Test: `a_feature_weighs_what_it_includes_with_its_own_values`.
- `manual-check-is-not-a-test` (limit) proves `tested-is-named`: Given criteria of which one names a test and another says none is automated, when they are counted, then only the first counts. Test: `a_criterion_counts_as_tested_only_when_it_names_an_automated_test`.
- `pointing-names-the-part` (nominal) proves `every-part-explains-itself`: Given the analysis of a feature and that of all, when the pointer is on a part of a bar, then its name, its words, its share and what it means show, and in the first its line is marked. Test: `studio/tests/page.js`.
- `pair-is-named` (nominal) proves `said-twice`: Given one rule written in two features in other words, when repetitions are looked for, then both sentences stand side by side. Test: `studio/tests/editing.js`.
- `unproved-rules-are-counted` (limit) proves `counted-checks`: Given a feature with three rules of which its criteria prove two, one of them in a brick it includes, when it is weighed, then two of three are proved. Test: `a_criterion_says_which_rule_it_proves`.
- `next-step-says-what-lacks` (limit) proves `five-states`, `complete-for-the-product`, `ready-to-be-built`: Given a feature with no criterion for a limit, when its state is asked for, then it is a draft and this is what is missing; given one with nothing on how to build it, then it is complete for the product. Test: `a_feature_says_how_far_it_is_and_what_the_next_step_lacks`.
- `each-question-answered` (nominal) proves `steps-then-what-lacks`, `state-in-figures`: Given a step with one question answered no, when its card opens, then that question is counted among those asked and not among those that hold, and the figures of the feature stand under the steps. Test: `each_step_says_all_it_asks`, `studio/tests/page.js`.
- `kept-as-a-draft` (limit) proves `held-back-is-written`: Given a feature where nothing is missing, when somebody writes what is still to settle, then it is a draft and says that. Test: `a_person_can_hold_a_feature_back_as_a_draft`.
- `sent-away-and-kept` (nominal) proves `state-changed-from-the-card`: Given an implemented feature, when it is marked obsolete with a reason, then kept after all, then its file is what it was before. Test: `studio/tests/editing.js`.
- `last-change-is-recorded` (limit) proves `state-in-figures`: Given a brick changed and not recorded, when its last change is asked for, then it is the one recorded before. Test: `the_last_change_of_a_brick_is_the_one_that_was_recorded`.
- `built-then-owed` (nominal) proves `implemented-is-written`, `obsolete-is-written`, `debt-is-counted`: Given a feature that names an app and one debt, when its state is asked for, then it is implemented and owes one point; said to go, then it is obsolete and owes nothing. Test: `once_built_what_is_missing_is_owed`.
- `least-advanced-part` (limit) proves `a-parent-follows-its-parts`: Given a parent with one part built and one not, when its state is asked for, then it is not implemented; the second said to go, then it is. Test: `a_feature_made_of_others_is_as_far_as_the_least_of_them`.
- `step-is-marked` (nominal) proves `steps-then-what-lacks`: Given the page of a feature, when it opens, then one step is marked as the present one. Test: `studio/tests/page.js`.

## Assessment

- `observability` (irrelevant): The person asks and reads the result on the screen, and nothing goes on behind it.
- `personal-data` (irrelevant): Its figures come from the spec files and tickets, and nothing about a person is kept.
