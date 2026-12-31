# The studio: working on a branch and sharing it

- icon: git-branch-plus
- area: Specs and studio
- uses: data/decision
- leads: feature/studio-map (a changed brick is opened)
- leads: feature/decision-register (a decision of the branch is opened)
- reached: anywhere
- sketch: sketches/studio-branches.html
- sizes: half, computer
- implemented: studio
- impact: 4
- usage: 2

## Why

- `value`: For whoever decides or writes specs without knowing git: they work apart, keep what they did, show it to the others and take in what the others did, without fearing to lose anything.
- `measure`: Not instrumented today; read by watching someone who never used git share a decision.

## Rules

### sharing: Sharing one's work

- `one-move-at-a-time`: Receive, record, send and propose are four separate moves, each in an everyday word with git's own beside it. None sets off another, except that proposing sends first what is recorded.

### conflicts: When two sides clash

- `conflicts-are-settled-elsewhere`: When the same lines were written differently on both sides, the files are named and nothing changes. An agent settles it with the person, in their conversation, while it joins the two sides. The studio writes what to ask it, and chooses between two texts itself nowhere.

### safety: Never losing anything

- `nothing-is-ever-lost` (essential) answers `reliability`, `errors`: No move forces, sets aside or rewrites anything, and only what is kept elsewhere is ever deleted. What cannot be done safely is refused before anything changes, and the sentence says what to do.
- `deleted-only-when-kept-elsewhere` (essential) answers `reliability`: A branch is deleted from this machine only once all it holds is on the server or in everyone's branch. A folder is taken away only once all is recorded in it, never while a tool or an agent holds it, and its branch stays. The files git ignores there are named first, since they go for good. Nothing is ever deleted on the server.
- `everyones-branch-is-protected` answers `security`: On the branch everyone starts from, nothing is recorded or sent from here: the person is asked to start a branch, and what they changed comes along. Receiving stays possible there.
- `the-projects-checks-hold` answers `reliability`, `errors`: The checks a project runs before recording or sending run here too. When one refuses, everything is as before and its reason is shown. They do not run when two sides are joined.

## Screen

### sharing

- `where-you-are`: The page opens on the branch in use, then the moves, each with what it would do now: how many changes come in, wait to be recorded, wait to be sent. A move that has nothing to do says so.
- `files-by-their-title`: What is not recorded is listed file by file, a spec under its title, and the person chooses what goes in.
- `start-from-a-title`: A branch starts from what one is going to work on, in plain words. Its name is made from them.
- `draft-proposal`: The branch in use is proposed to the others as a draft, with a title and a text. Once done, its address takes the place of the form.
- `always-in-sight` answers `accessibility`: On every screen, under the project in the menu, the branch in use stands in full on a ground of its own colour, with what is not recorded. Everyone's branch looks different and says so in words. A click offers to start a branch, to see them all, and to work on one of the latest.
- `kind-in-the-name`: The person says what the branch is for: specs, a feature, a bug, the design, the documentation, a rework or upkeep. The name starts with the word the project's tickets use for it, `specs/` or `fix/` for instance. Rules, decisions and ideas are all specs. These purposes are a part of the commit types, which `feature/release-versioning` defines.
- `where-it-starts`: A branch starts from everyone's, or from the one in use to go on from it. The person chooses, and everyone's comes first.
- `one-card-to-share`: Receiving, sending and proposing stand in one card, with the branch the work is for chosen once at its head: everyone's unless the person names another. Catching up and proposing both aim at that one.
- `filled-to-be-corrected`: The sentence of a record is written from the titles of the files chosen, and a proposal from what the branch changes: the decisions, the specs, the lines its changelogs gain. They are in the language of the project, and the person corrects them before anything goes.

### conflicts

- `warned-of-a-conflict` answers `observability`: When the branch in use can no longer be joined with the one everyone starts from, or with what others sent to it, a banner at the top of the page says so: who it clashes with, the files by their title, and one button that copies the request to give an agent. The menu wears a mark while this lasts. The same banner shows while a join is under way with files still to settle.
- `request-for-an-agent`: The request that is copied names both sides and the files. It asks to be shown the two texts and what each protects before choosing, then to run the checks.

### comparing: Seeing what changed

- `all-the-branches`: Every branch, here or elsewhere, in one tree: everyone's at the top, and each under the one it goes on from. A line says who touched it last and when, how far it is from everyone's, how many decisions wait there, how many it took, how many specs it changes.
- `one-kind-at-a-time`: One control keeps only the specs, or any other kind there is, each with its count. Those with nothing left to bring are folded under the tree.
- `folders-side-by-side`: A branch can be opened in a folder of its own, beside the project, to work on two at once. What is not recorded stays in the first folder. All the folders are listed with their branch and what is not recorded there, to be opened or taken away.
- `what-a-branch-changes`: A branch is read without going to it: the decisions that wait, those it took, the rules it adds, rewords or removes, the ideas, the lines its changelogs gain and each of its records. A brick the main branch changed too is marked.
- `marked-where-it-is-read` answers `accessibility`: On every screen, a brick, a line, a journey, a decision or an idea that is not everyone's yet wears a mark: a dashed one when it is written here and not recorded, a full one when it is recorded on this branch only, each with its words. What is new says so, what was changed too. Nothing wears a mark on a project without git.
- `mostly-new-marks-less`: When more than half the bricks are new on the branch, only what is not recorded is marked: a mark worn by all tells nothing apart.
- `see-only-what-changes`: On the features, the journeys, the contracts, the decisions and the ideas, one control keeps only what wears a mark, and says how many there are. It is there only when something changes.

## Technical

- `needs`: Git 2.38 or newer. Proposing needs GitHub and a key that may write pull requests (`feature/studio-machine`). The network is reached only by receiving, sending, proposing, and by opening the page, which asks whether a proposal exists.

## Criteria

- `whole-way-round` (nominal) proves `one-move-at-a-time`, `draft-proposal`: Given changes on the main branch, when a branch is started, its changes recorded, sent and proposed, then the others have them, a draft exists, and the main branch did not move. Test: `studio/tests/window.js`.
- `kept-work-is-not-deleted` (limit) proves `deleted-only-when-kept-elsewhere`, `nothing-is-ever-lost`: Given a branch whose work is nowhere else, when it is deleted, then it is refused; once sent, or joined to everyone's as one record, it is deleted. Test: `a_branch_is_deleted_only_when_all_it_holds_is_elsewhere`.
- `folder-taken-away-safely` (limit) proves `folders-side-by-side`, `deleted-only-when-kept-elsewhere`: Given a folder with something not recorded, a file git ignores or a hold on it, when it is taken away, then it is refused and the reason is said; otherwise it goes and its branch stays. Test: `a_branch_opens_in_a_folder_of_its_own`.
- `named-and-placed` (nominal) proves `kind-in-the-name`, `where-it-starts`, `all-the-branches`: Given a branch for specs and one for a bug started from it, when the branches are read, then their names say so and the second hangs under the first. Test: `a_branch_says_what_it_is_for_and_where_it_comes_from`, `studio/ui/tests/branches.test.ts`.
- `in-sight-and-filled` (nominal) proves `always-in-sight`, `filled-to-be-corrected`: Given changed specs, when a branch is started, then the menu says its name, and the record and the proposal already hold a text. Test: `studio/tests/window.js`, `studio/ui/tests/branches.test.ts`.
- `aimed-at-another` (nominal) proves `one-card-to-share`: Given a branch that goes on from another, when it is compared with that one, then only its own records and changelog lines are said, and it catches up with it. Test: `a_branch_is_compared_with_the_one_it_is_for`.
- `nothing-left-is-folded` (nominal) proves `one-kind-at-a-time`: Given branches of two kinds, one already joined, when one kind is chosen, then only its branches are left and the joined one is folded. Test: `studio/ui/tests/branches.test.ts`.
- `received-from-someone-else` (nominal) proves `one-move-at-a-time`: Given a branch someone else added to, when it is received, then their work is here. Test: `studio/tests/window.js`.
- `conflict-changes-nothing` (limit) proves `conflicts-are-settled-elsewhere`, `nothing-is-ever-lost`: Given the same line written differently on both sides, when the branch is received, then the file is named and nothing changed. Test: `a_conflict_changes_nothing_and_names_the_files`.
- `refused-check-leaves-all` (limit) proves `the-projects-checks-hold`, `nothing-is-ever-lost`: Given a project whose check refuses, when something is recorded, then nothing is, and what was chosen is as before. Test: `a_check_of_the_project_that_refuses_leaves_everything_as_it_was`.
- `unrecorded-is-not-left-behind` (limit) proves `nothing-is-ever-lost`: Given changes that are not recorded, when another branch is asked for, then it is refused until they are. Test: `switching_waits_until_everything_is_recorded`.
- `read-without-going` (nominal) proves `what-a-branch-changes`: Given a branch that settles a decision and rewords a rule, when it is read from another, then both are named and the files here are untouched. Test: `a_branch_is_read_without_going_to_it`.
- `mark-says-where-it-stands` (nominal) proves `marked-where-it-is-read`: Given a feature recorded on a branch and a rule changed since, when the project is read, then the first is marked as new on the branch and the second as not recorded; once everyone has them, neither is. Test: `what_is_not_everyones_yet_is_marked`.
- `no-mark-on-everything` (limit) proves `mostly-new-marks-less`: Given a branch where most bricks are new and one rule not recorded, when the project is read, then only that rule is marked. Test: `a_branch_where_nearly_all_is_new_marks_only_what_is_not_recorded`.
- `filter-keeps-the-marked` (nominal) proves `see-only-what-changes`: Given the tree, when only what changes is asked for, then the marked features are left, with the marked bricks they include. Test: `studio/tests/shop.js`.
- `only-the-chosen-files` (nominal) proves `files-by-their-title`: Given two changed files, when one is chosen, then only that one is recorded. Test: `recording_takes_the_files_named_and_no_other`.
- `clash-is-said-before-joining` (limit) proves `warned-of-a-conflict`, `request-for-an-agent`: Given a branch and the main one that reword the same rule, when the page of the branches is opened, then the banner names the file and the request to copy holds both sides, and nothing changed in the project. Test: `a_clash_is_known_before_joining`, `studio/tests/window.js`.
- `no-clash-no-banner` (nominal) proves `warned-of-a-conflict`: Given two branches that touch two rules of the same file, when the page is opened, then there is no banner. Test: `a_clash_is_known_before_joining`.

## Assessment

- `reliability` (treated): It relies on git and on GitHub, and no rule says what the page shows when GitHub does not answer. Probability 2.
