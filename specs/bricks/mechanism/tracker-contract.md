# What a tracker answers, whoever wrote it

- icon: ticket
- generic: whoever asks for a ticket relies on it: the command, the sprint, the specs, the studio
- impact: 3
- usage: 2

## Why

- `serves`: Whoever writes a tracker, or runs a project whose tickets are not on GitHub: what to answer is in one place, and the other modules work without knowing which tracker it is.
- `origin`: One module had always held the tickets. Put in its place, another one made the composition check fail and the model choice ask GitHub all the same. `docs/adr/0013`

## Scope

- `code-cycle` (out): Branches, pull requests, reviews and merges: they belong to the module that writes the code, which a tracker neither holds nor replaces.
- `writing-by-command` (out): A command to create a ticket, comment on it, label it, close it, put it on the board or under an epic. No tracker is asked for one: `says-how-to-write` says how it is done.
- `the-studio` (out): Showing another tracker's tickets in the studio, which reads GitHub itself and runs no command a module names. It says so where they would be: `feature/studio-board`.
- `statuses-of-the-mods` (out): Another tracker's columns in the issues table and in the roadmap. They use the default ones and say so: `data/tracker-columns`.

## Rules

- `declared-in-a-file`: A module says that it is a tracker in `answers.json`, at its root: `{"ticket": {"command": "acme-board", "name": "Acme"}}`, where `name` is the tool as people call it. The command is a name of its own, which it publishes under `bin/`. Publishing `scrumia-board` makes no module a tracker.
- `composed-and-read`: Only a tracker that is in the project's own configuration, not in that of one app, installed on this machine, and read by a person when that is required, is run. When none answers, the refusal names the modules of the project that are absent or unread, since one of them may be the tracker.
- `its-own-program`: What is run is the program in that module's own `bin/`, never another of the same name met first on `PATH`.
- `one-at-a-time`: Two composed trackers are a conflict that `scrumia ticket`, `scrumia check` and `scrumia doctor` name, and neither is run. One that is installed and not composed does not count.
- `changing-tracker`: A project changes tracker by replacing one key by the other in its configuration, in one change. ScrumIA copies no ticket: the open ones, the sprints and the records stay in the old tracker, and the same identifier may name another ticket in the new one. Whoever changes it through `scrumia-compose` is told so before the change. When the former tracker brought the module that writes the code, the project names that module in the same change.
- `said-where-it-is-looked-for`: What is not available with another tracker is said in the very place where a person would look for it, in one or two plain sentences: what is missing, that it comes from the tracker and not from a fault, and where to find it instead. `scrumia doctor` lists the same, among what is worth knowing.
- `empty-is-explained`: When a tracker holds no ticket at all, finished ones included, the answer and the studio say that if the project kept its tickets in another tool before, they are still there and were not copied.
- `without-a-tracker`: Without a tracker, the skill that asked says what it cannot do and goes on with the rest, and the model choice still answers for a size and a risk given by hand. The check passes, unless a module brings rules to a register that only a tracker opens: it then names that module and the register.
- `always-answered`: Every tracker answers `read`, `ready`, `find`, `move`, `issues` and `doctor`.
- `may-be-left-out`: A tracker may lack `epic`, `bugs` and `overlap`. The command then answers `unsupported`, and the skill that asked says that it was not looked at, never that there is nothing.
- `only-the-shipped-one`: `columns`, and `read --query` in the words of GitHub's search, are the shipped tracker's alone. No other module asks for them.
- `model-is-not-asked`: `scrumia ticket model` is never handed to the tracker: the command asks it for the ticket with `find`, and reads the size and the risk in its labels.
- `labels-are-common-words`: A tracker without labels gives its own fields as labels: `scope/M` and `risk/high`, or the words the project configured; `bug` for a ticket that says something promised does not hold; `discussion` for one that is no work.
- `says-how-to-write`: A tracker opens the register `write-ticket`, and says in it how a ticket is created, put on the board, labelled, commented on, closed and put under an epic, how a commit and a pull request name it, whether the merge closes it, and where the deviations and the scoping signals are kept and read back. The verdicts of the roles are not its concern: they are on the pull request. What it cannot do, it says there. Another module that writes on a ticket reads it first.
- `a-free-identifier`: A ticket is named by the text its tracker chooses, its `id`: `42`, `SHOP-12`. Nobody reads a number, an order or a project in it, except to sort a list for reading. It holds no space, and does not begin with a dash.
- `one-spelling`: A tracker may understand several spellings of a ticket. The `id` it answers is the one to keep, and two tickets are the same only when their `id` is the same, letter for letter.
- `shown-in-a-text`: Beside the `id`, a tracker gives `shown`, how the ticket is written in a commit, a pull request or a screen: `#` then its number on GitHub, `SHOP-12` elsewhere. A tracker that is not on GitHub never gives a number after `#`, which GitHub would take for a ticket of its own.
- `in-a-branch-name`: In the name of a branch or a folder, each character of the `id` other than a letter, a digit, a dot, a dash or an underscore becomes a dash. The work of a ticket is found by what its commits name, the whole reference compared, and never guessed from the name of a branch.
- `steps-not-columns`: A ticket is moved to a step, `backlog`, `ready`, `selected`, `in_progress`, `in_review` or `done`, and the tracker knows what it calls each. A step it has no place for is refused, which stops nothing for `selected`.
- `options`: `read` and `ready` take `--milestone`, the name of a sprint whatever the tracker calls one, `issues` requires `--search`, and `overlap` takes one `--milestone` or more. `read` leaves out what is done unless `--all` is given, and gives the text of each ticket with `--bodies`. `read` and `issues` take `--limit`.
- `asked-through-the-command`: Other modules ask `scrumia ticket`, never the name one tracker publishes nor one met on `PATH`, `scrumia-maturity` included, and declare `tibs245/scrumia:scrumia` as what they run. The check then holds whatever the tracker.
- `opens-two-registers`: A tracker opens `refine` and `write-ticket`, each with a skill of its own. It opens none of those about code.
- `skill-found-by-its-register`: Another module that needs a skill of a register takes the one that `scrumia rules --list` names for the register, never the name of the shipped tracker's.
- `refused-rather-than-short`: What could not be read is refused with its reason. An answer that lacks tickets says `truncated`, and an empty one that may come from a wrong name says `filter_suspect`.

## Contract

- `how-it-is-run`: The tracker is given the verb, then the words as they were typed, without `--json`, which the command keeps for itself: `acme-board move SHOP-12 ready`.
- `exit-codes`: One JSON object is printed, with `ok`. It exits 0 when it answered, 1 with `ok` false and `error` when it could not, 2 for a word it does not know. `doctor` alone exits 0 with `ok` false: what is missing is its answer. The rest of what a person should know goes to the error output.
- `checked-on-the-way`: The command checks the words before it runs the tracker, the `id` of a ticket included, and gives each as one word, never as text a shell would read. An exit 2 becomes `{"ok": false, "unsupported": true, "error": …}`, which names the module and the word; anything that is not JSON becomes a refusal that names the module.
- `only-grows`: A tracker may give more than what is written here, and who reads it ignores what it does not know. A verb added here later may be left out.

## Data

- `a-ticket`: `id`, `shown`, `title`, `state` (`OPEN` or `CLOSED`), `state_reason` (`COMPLETED`, `NOT_PLANNED`, `DUPLICATE` or null), `labels`, `url`, `milestone`, `due` and `type`. A tracker without web pages gives a null `url`; one without pull requests gives `Issue` as every `type`, and what is in progress is read from the columns alone.
- `answer-to-read`: `columns`, a list of `status`, `step`, null for a column of no step, `count` and `items`, in which the tickets nobody placed have the status `(no status)`; `order`, the names of the columns; `discussions` with `discussion_count` and `closed_without_pr` with `closed_without_pr_count`, set apart; `count`, `total_matching`, `truncated` and `filter_suspect`. `closed_without_pr` holds what was closed without being finished, pull requests or not. `ready` answers the same. Read by the status, the next step and the sprint.
- `answer-to-find`: `id`, `shown`, `title`, `found`, `state`, `status`, null when nobody placed it, `labels`, `milestone` and `body`. `found` says that it is on the board: a ticket that is not still gives the rest, and `found` is null when only the board could not be read. Read by the model choice, the refinement and the review.
- `answer-to-move`: `id` and `moved_to`, the tracker's own name for the step.
- `answer-to-issues`: `surface` and `states`, which say that tickets were searched and not the board, open and closed; `search`, `count`, `truncated`, and `issues` with `id`, `shown`, `title`, `state`, `url` and `labels`. Read by the skill that places what was learnt.
- `answer-to-epic`: `epic`, which holds its `id` and its `progress` (`total`, `completed`, `percentCompleted`), and `sub_issues`, each a ticket. The tracker counts, by whatever means it has, and nobody counts again. Read by the status.
- `answer-to-bugs`: `bugs`, each with `id`, `shown`, `title`, `url` and `features`, the names it holds such as `feature/basket`; `by_feature`, each with `feature`, `count` and `tickets`, their `id`; `unnamed`, the `id` of those that name none; `truncated`. With `--recent`, those of the last 120 hours, open or closed, without `by_feature`, with `since` and the `impact` and `probability` of each, 1 to 4 or null. Read by the status and by the stability of a feature.
- `answer-to-overlap`: `tickets`, the `id` of those that were crossed, and `findings`, each with `kind` (`shared_surface`, `retired_while_reused`, `duplicate_creation`, `stale_surface` or `no_footprint`), `tickets`, their `id`, and `detail`. Read by the sprint.
- `answer-to-doctor`: `ok` and `detail`, one sentence with the cause, then ` — ` and what repairs it. `checks` and `automation` are the shipped tracker's. Read by `scrumia doctor`.

## Technical

- `the-shipped-one-too`: The shipped tracker declares itself like any other, and is also known by its key when its folder is absent or older than `answers.json`. `scrumia ticket` answers for it without starting its script, and the answer is the same. Beside `id` and `shown`, it keeps giving `number` and `issue` as numbers, for whoever reads them already.
- `no-circle`: A tracker run by `scrumia ticket` that asks `scrumia ticket` in its turn is refused, instead of turning endlessly.
- `its-settings`: A tracker is run from the folder where it was asked, and reads its settings with `scrumia settings <its key>`.

## Criteria

- `two-composed` (limit) proves `one-at-a-time`: Given a project that composes two modules with a ticket command, when `scrumia ticket read`, `scrumia check` and `scrumia doctor` run, then each names both, none is run and each exits 1. Test: none automated yet. Run with a stand-in tracker and read the result.
- `namesake-is-not-run` (limit) proves `its-own-program`, `declared-in-a-file`: Given a program of the same name first on `PATH`, and a composed module that publishes `scrumia-board` without declaring it, when `scrumia ticket read` runs, then only the program of the module that declares itself is run. Test: none automated yet. Run with a stand-in tracker and read the result.
- `unread-is-not-run` (limit) proves `composed-and-read`: Given a tracker of another author that nobody read yet, when a ticket command runs, then nothing of it is run, and the refusal names it and how to read it. Test: none automated yet. Run with a stand-in tracker and read the result.
- `left-out-is-said` (limit) proves `may-be-left-out`, `checked-on-the-way`: Given a tracker that exits 2 on `overlap`, when `scrumia ticket overlap --milestone v2` runs, then the answer has `unsupported`, names the module and exits 1; with a tracker that prints a sentence in the place of JSON, it is refused and names the module. Test: none automated yet. Run with a stand-in tracker and read the result.
- `model-without-github` (nominal) proves `model-is-not-asked`, `answer-to-find`: Given a project on another tracker and no `gh` on the machine, when `scrumia ticket model SHOP-12` runs, then the model is chosen from the labels that tracker gave; without any tracker it says so, and never speaks of GitHub. Test: none automated yet. Run with a stand-in tracker and read the result.
- `check-holds-with-another` (nominal) proves `asked-through-the-command`, `opens-two-registers`, `changing-tracker`: Given a project that runs `scrumia-core`, `scrumia-teams`, `scrumia-tdd` and `scrumia-github-pull-requests` with another tracker that a person read, when `scrumia check` runs, then it passes, whether the shipped tracker is still installed or not, and `scrumia ticket` asks the other one. Test: none automated yet. Run with a stand-in tracker and read the result.
- `same-keys` (nominal) proves `always-answered`, `a-ticket`, `answer-to-read`: Given the shipped tracker and a stand-in without web pages or pull requests, when each of the six verbs is asked of both, then both answers hold every key written here. Test: none automated yet. Run with a stand-in tracker and read the result.
- `older-shipped-one-answers` (limit) proves `the-shipped-one-too`: Given a project that composes the shipped tracker in a version without `answers.json`, when `scrumia ticket read` runs, then it answers as before. Test: `studio/cli/tests/ticket.rs` > `the_shipped_tracker_answers_when_its_folder_is_absent_or_declares_nothing`.
- `free-from-end-to-end` (nominal) proves `a-free-identifier`, `shown-in-a-text`, `in-a-branch-name`: Given a tracker that names a ticket `SHOP-12`, when it is found, moved, given a model, recorded in the issues table and in a sprint, then each keeps `SHOP-12`; its branch is `feat/SHOP-12-basket`, and its commits carry `Refs: SHOP-12`. Test: none automated yet. Run with a stand-in tracker and read the result.
- `neighbour-is-not-the-same` (limit) proves `one-spelling`, `in-a-branch-name`: Given tickets `SHOP-1` and `SHOP-12`, each with commits, when the work of `SHOP-1` is looked up, then none of `SHOP-12` comes back. Test: none automated yet. Run with a stand-in tracker and read the result.
- `odd-identifier` (limit) proves `a-free-identifier`, `checked-on-the-way`, `in-a-branch-name`: Given the words `--all`, `SHOP 12` and an empty one in the place of a ticket, when it is asked for, then each is refused with its reason and the tracker is not run; `team/shop;12` reaches the tracker as one word, and gives the branch `feat/team-shop-12-basket`. Test: none automated yet. Run with a stand-in tracker and read the result.
- `missing-is-explained-in-place` (nominal) proves `said-where-it-is-looked-for`: Given a project on another tracker, when the person opens the tickets in the studio, the stability and the open bugs of a feature, the issues table and the roadmap, then each says what it cannot show, names the tracker and says where to look, and none shows an empty list as if there were nothing. Test: none automated yet. Run with a stand-in tracker and read the result.
- `nothing-yet-is-not-nothing-ever` (limit) proves `empty-is-explained`, `changing-tracker`: Given a tracker that holds no ticket, when `scrumia ticket read` runs, then the answer says that tickets of a former tracker were not copied. Test: none automated yet. Run with a stand-in tracker and read the result.
