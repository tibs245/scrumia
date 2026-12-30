# The board is read through a filter, never whole

- icon: funnel
- generic: The skills and the studio both read the board, and must give the same answer.
- impact: 3
- usage: 4

## Why

- `serves`: A person or an agent asking what is ready or running, from a skill or from the studio: they get the whole answer, or are told it is partial, instead of planning on a list that silently misses tickets.
- `origin`: GitHub hands back only the first 30 cards with no warning, and just after cards move it can return too few: one sprint read gave four of five. `plugins/scrumia-github-project/skills/scrumia-status/references/projects-v2.md`.

## Rules

- `the-studio-has-its-own`: The studio does not go through `scrumia-board`: `feature/studio-board` says how it asks GitHub. It is held to the same rules, a complete answer or one that says it is partial, and the same groups apart from the columns.
- `card-through-its-issue`: A card is found through its issue's own link to its project item, never by paging through the board, and only on the board the project configured.

### complete: Getting a complete answer

- `through-scrumia-board` answers `reliability`: No skill composes a `gh project` call to read the board. `gh project item-list` returns its first 30 items by default, with no error and no warning, shaped exactly like a complete answer. Every board read of a skill or an agent goes through `scrumia ticket`, which `scrumia-board` also names; it always passes an explicit limit, compares the result with GitHub's own `totalCount` and reports `truncated: true` as soon as the two disagree.
- `filter-not-a-bigger-limit`: A read is narrowed by milestone, by status or by query. Raising `--limit` is a workaround for one read: a bigger board outgrows it again.
- `empty-is-suspect` answers `reliability`, `observability`: A filtered read that returns nothing while the board holds items is flagged `filter_suspect`. Nothing is reported as nothing to do before that flag is checked.

### set-aside: Closed tickets and discussions

- `subtract-not-drop` answers `observability`: What a read takes out of the columns arrives in a group of its own, named and counted. A read that silently returned fewer items than the board holds would be a filtered read that lies.
- `discussion-subtracted-once`: Issues labelled `discussion` are taken out in the board read, not in each reading's prose, where each could forget it separately and its output would not show it. That covers the status reading, the next-step reading and any reading added later.
- `label-before-state`: The `discussion` label is applied before the split on the issue's state. A discussion is normally closed once settled and never had a pull request, so splitting on state first would report it as a ticket abandoned mid-flight, the opposite of what it is.
- `fallback-says-so` answers `observability`, `errors`: When the board is unreachable or not configured, the status reading falls back to a plain issue list; it then excludes the label itself and says in its report that it did. It is the only place where the subtraction is a reader's own.

### settled: Finding settled work

- `settled-is-searched-in-issues`: The board and the issues are two surfaces. Settled work is out of every ordinary board read (`Done` is filtered by default, a discussion never had a card), so looking there for something already raised comes back empty and reads as never raised.
- `issue-search`: The module publishes an issue search, open and closed together. It is not a board read with a wider filter, and its answer names the surface it read. `feature/knowledge-placement` says what sends a reader there.

## Contract

### set-aside

- `closed-without-pr-group` [AC-8]: Items carry the issue's own `state` (`OPEN` or `CLOSED`) and the reason it was closed for. A closed card outside `Done`, and one closed as not planned or as a duplicate wherever it stands, leaves its column and is returned under `closed_without_pr`, with `closed_without_pr_count` at the top level; a card in `Done` closed as completed is a normal merge and stays reported as usual.
- `three-groups` [AC-8, AC-13]: `columns`, `closed_without_pr` and `discussions` are disjoint and together hold every item the read returned; `count` and `total_matching` are unchanged by the split. A consumer reading only `columns` gets the work, discussions excluded; one reporting counts adds all three.

## Technical

### complete

- `short-read-confirmed` [AC-4] answers `reliability`: A filtered, non-empty read confirms its own `totalCount` before returning: it issues the same query again, backing off between checks, until two consecutive reads agree, twice more at most. Each disagreement is a warning on its error output, so a count that never settled is not taken for a sure one. This is internal to `scrumia-board` and changes no output field.

### set-aside

- `state-in-one-call` [AC-8] answers `performance`: The issues' `state` is fetched in one batched call, not one per item.

## Criteria

- `empty-filtered-read-is-suspect` (limit) [AC-3] proves `empty-is-suspect`: Given a board with at least one item and a filter that matches none (an unknown column, a misspelled milestone, a typo), when the filtered read returns zero items, then the response is flagged suspect, and "nothing to do" is never reported from it without checking that flag first. Test: none automated. Read with a misspelled milestone.
- `short-read-after-a-write` (limit) [AC-4] proves `short-read-confirmed`: Given several cards just moved to the same column, when the same filtered read runs again before GitHub's search index has caught up and returns fewer items than the true count, then it can be told from a read taken at rest and is not reported with the confidence of a complete one: a sprint built from it would silently drop a ticket. Test: `plugins/scrumia-github-project/scripts/test_board.sh`, the three checks named AC-4.
- `past-the-page-size-is-partial` (limit) [AC-5] proves `through-scrumia-board`: Given a board whose matching items exceed the read's page size, when it is read without narrowing the query, then the response says it is truncated and how many items it returned, and no consumer reports it as the whole board. Test: none automated. Read a board larger than the page size without a filter.
- `card-found-through-its-issue` (limit) [AC-6] proves `card-through-its-issue`: Given an issue that has a card, whatever the size of the board, when that card is looked up, then it resolves through the issue's own link to its project item, not through a paginated scan of the board. Test: none automated. Look up a card past the first page.
- `right-board-of-two` (limit) [AC-7] proves `card-through-its-issue`: Given an issue that is a card on two project boards, when its card is looked up for one configured project, then only the card of that project resolves, not the first one found and not the other board's. Test: `both_names_give_one_answer_from_the_configured_board`.
- `closed-is-not-in-progress` (limit) [AC-8] proves `closed-without-pr-group`: Given a ticket closed as won't-fix from `Ready for dev`, its card still carrying that Status, when the board is read, then it is not reported as work in progress. Test: `plugins/scrumia-github-project/scripts/test_board.sh`, the checks "closed-without-PR ticket is pulled out of the live columns" and those named AC-8.
- `not-planned-is-not-merged` (limit) proves `closed-without-pr-group`: Given a ticket closed as not planned or as a duplicate that the project's automation moved to `Done`, when the board is read, then it is under `closed_without_pr` and not in `Done`. Test: `plugins/scrumia-github-project/scripts/test_board.sh`.
- `discussion-is-not-waiting-work` (limit) [AC-13] proves `discussion-subtracted-once`: Given issues on the board, one of them labelled `discussion`, when the status reading and the next-step reading count what is waiting to be started, then it is not among them and neither recommends refining it; the label declared with no reading subtracting it fails this. Test: `plugins/scrumia-github-project/scripts/test_board.sh`, the checks named AC-13, for the board read; none automated for the two readings.
- `discussion-still-returned` (limit) [AC-13] proves `subtract-not-drop`, `three-groups`: Given the same board and a reader looking for the discussion itself, when the board is read, then the item is returned, in a group of its own and counted there, and the read's totals still account for it. Test: `plugins/scrumia-github-project/scripts/test_board.sh`, the checks named AC-13.

## Assessment

- `reliability` (treated): Short reads right after cards move were already seen, as `serves` and `origin` say. Probability 2.
