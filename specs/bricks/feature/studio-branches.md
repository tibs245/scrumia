# The studio: working on a branch and sharing it

- icon: git-branch-plus
- area: Specs and studio
- uses: data/decision
- leads: feature/studio-map (a changed brick is opened)
- leads: feature/decision-register (a decision of the branch is opened)
- reached: anywhere
- sketch: sketches/studio-branches.html
- sizes: half, computer

## Why

- `value`: For whoever decides or writes specs without knowing git: they work apart, keep what they did, show it to the others and take in what the others did, without fearing to lose anything.
- `measure`: Not instrumented today; read by watching someone who never used git share a decision.

## Rules

- `nothing-is-ever-lost` (essential): No move forces, deletes, sets aside or rewrites anything. What cannot be done safely is refused before anything changes, and the sentence says what to do.
- `one-move-at-a-time`: Receive, record, send and propose are four separate moves, each in an everyday word with git's own beside it. None sets off another, except that proposing sends first what is recorded.
- `everyones-branch-is-protected`: On the branch everyone starts from, nothing is recorded or sent from here: the person is asked to start a branch, and what they changed comes along. Receiving stays possible there.
- `conflicts-are-settled-elsewhere`: When the same lines were written differently on both sides, the files are named and nothing changes. The studio does not choose between two texts.
- `the-projects-checks-hold`: The checks a project runs before recording or sending run here too. When one refuses, everything is as before and its reason is shown. They do not run when two sides are joined.

## Screen

- `where-you-are`: The page opens on the branch in use, then the moves, each with what it would do now: how many changes come in, wait to be recorded, wait to be sent. A move that has nothing to do says so.
- `files-by-their-title`: What is not recorded is listed file by file, a spec under its title, and the person chooses what goes in.
- `start-from-a-title`: A branch starts from what one is going to work on, in plain words. Its name is made from them.
- `all-the-branches`: Every branch, here or elsewhere, the most recent first: who touched it last and when, how many decisions wait there, how many it took, how many specs it changes.
- `what-a-branch-changes`: A branch is read without going to it: the decisions that wait, those it took, the rules it adds, rewords or removes, and the ideas. A brick the main branch changed too is marked.
- `marked-where-it-is-read`: On every screen, a brick, a line, a journey, a decision or an idea that is not everyone's yet wears a mark: a dashed one when it is written here and not recorded, a full one when it is recorded on this branch only, each with its words. What is new says so, what was changed too. Nothing wears a mark on a project without git. When more than half the bricks are new on the branch, only what is not recorded is marked: a mark worn by all tells nothing apart.
- `see-only-what-changes`: On the features, the journeys, the contracts, the decisions and the ideas, one control keeps only what wears a mark, and says how many there are. It is there only when something changes.
- `draft-proposal`: The branch in use is proposed to the others as a draft, with a title and a text. Once done, its address takes the place of the form.

## Technical

- `needs`: Git 2.38 or newer. Proposing needs GitHub and its `gh` command, signed in. The network is reached only by receiving, sending, proposing, and by opening the page, which asks whether a proposal exists.

## Criteria

- `whole-way-round` (nominal): Given changes on the main branch, when a branch is started, its changes recorded, sent and proposed, then the others have them, a draft exists, and the main branch did not move. Test: `studio/tests/window.js`.
- `received-from-someone-else` (nominal): Given a branch someone else added to, when it is received, then their work is here. Test: `studio/tests/window.js`.
- `conflict-changes-nothing` (limit): Given the same line written differently on both sides, when the branch is received, then the file is named and nothing changed. Test: `a_conflict_changes_nothing_and_names_the_files`.
- `refused-check-leaves-all` (limit): Given a project whose check refuses, when something is recorded, then nothing is, and what was chosen is as before. Test: `a_check_of_the_project_that_refuses_leaves_everything_as_it_was`.
- `unrecorded-is-not-left-behind` (limit): Given changes that are not recorded, when another branch is asked for, then it is refused until they are. Test: `switching_waits_until_everything_is_recorded`.
- `read-without-going` (nominal): Given a branch that settles a decision and rewords a rule, when it is read from another, then both are named and the files here are untouched. Test: `a_branch_is_read_without_going_to_it`.
- `mark-says-where-it-stands` (nominal): Given a feature recorded on a branch and a rule changed since, when the project is read, then the first is marked as new on the branch and the second as not recorded; once everyone has them, neither is. Test: `what_is_not_everyones_yet_is_marked`.
- `no-mark-on-everything` (limit): Given a branch where most bricks are new and one rule not recorded, when the project is read, then only that rule is marked. Test: `a_branch_where_nearly_all_is_new_marks_only_what_is_not_recorded`.
- `filter-keeps-the-marked` (nominal): Given the tree, when only what changes is asked for, then the marked features are left, with the marked bricks they include. Test: `studio/tests/shop.js`.
- `only-the-chosen-files` (nominal): Given two changed files, when one is chosen, then only that one is recorded. Test: `recording_takes_the_files_named_and_no_other`.
