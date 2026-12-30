# Which test level runs when

- icon: flask-conical
- impact: 3
- usage: 3

## Why

- `protects`: Teams would either wait hours at each check for tests their change cannot affect, or skip the one that would have caught the fault. The person who accepts the sprint would then take a test nobody ran for a test that passed.
- `origin`: Settled in September 2026. Until then the first gate asked for "tests" without saying which, and skills could each carry a rhythm of their own. Which unit tests run was settled later, by what the change can concern. `specs/decisions/unit-tests-at-gate-1.md`

## Scope

- `levels-defined-elsewhere` (out) [AC-62]: What unit, integration and end-to-end are (what each needs to run, what each asserts, which invariant belongs to which) is defined by the module the app extends for its testing practice, today `scrumia-tdd`, which states no moment of its own. Which module it is for a given app is answered by `scrumia-extends implement --app <name>`, never assumed.

## Rules

### during-work: Tests while you build

- `three-moments`: There are three moments at which levels run, and only three: during a ticket, at a gate 1, at the end of a sprint.
- `during-a-ticket`: During a ticket, inside the TDD cycle: the touched app's unit suite, continuously; no integration test, no end-to-end.
- `at-gate-1` [AC-56]: At every gate 1 of a ticket or a lot, and after every rebase, the unit tests of the features and of the code the change touches run, with those of what relies on them, in whichever app they are. A test the change cannot concern is left out.
- `gate-1-never-asks-for-more` [AC-56] answers `performance`: At gate 1, only the integration tests the change impacts run, and no end-to-end: the full integration suite is never required. Taking the shared lock for a change that reaches nothing behind it holds the lock away from the lot that needs it.
- `cadence-stated-once` [AC-62] answers `duplication`: This is the one statement of the cadence. `scrumia-github-pull-requests:scrumia-ticket` (gate 1 of a ticket), `scrumia-teams:scrumia-sprint` (its execution outline and its gather) and `scrumia-teams:scrumia-sprint-fast` (its per-ticket merge, its autosquash and its post-squash re-check) cite it and restate no moment beside the citation. A skill whose cadence differs is the one that must change.

### choosing: Choosing what runs

- `derived-from-the-diff` [AC-57] answers `performance`: What a gate runs is derived from the diff, and what it does not run it names. A batch that replays every check on every pass pays hours for a red almost never in the part it replayed; one that picks by hand skips the one thing that would have gone red.
- `mapping-is-declared` [AC-57] answers `maintainability`: The gate reads `git diff --name-only <base>...HEAD` and maps those paths to the tests they reach, against a mapping the project declares (by module, package or adapter) under the params of the module that owns the levels, resolved through `scrumia-extends --settings`.
- `which-checks-run-at-all`: The same derivation says which checks run at all, from broadest to narrowest, first match wins: a change to the root build files or to a shared core reaches every check, without the full integration suite at a gate 1; to a server or a migration, that server's checks under its lock; to an app alone, that app's checks and the repo-wide guards; to documents alone, the guards.
- `doubt-widens` [AC-57]: When no row of the mapping covers a path, the whole unit suite runs, never the integration suite. When in doubt about a unit test, it runs: a test too many costs minutes, a missing one costs a red found by the next batch.
- `no-command-in-a-skill` [AC-57] answers `maintainability`: No skill hard-codes a stack's test command. The per-level commands and the mapping are project data.
- `skipped-level-is-named` [AC-58] answers `observability`: A level that did not run is named, with its reason, in the gate report. A silent skip reads as a green, as a review that did not run would at gate 2.
- `no-paid-or-random-gate` [AC-60]: A non-deterministic or paid measurement never enters a blocking gate. An evaluation that depends on a model provider, or that costs per run, runs on demand and is reported.

### sprint-end: The end of sprint run

- `at-the-end-of-a-sprint` [AC-59]: At the end of a sprint, the sprint branch rebased on the default branch, before gate 3: all unit tests, all integration tests, and all automated journeys or the declared manual walk.
- `started-together` answers `performance`: Once the autosquash or the rebase has produced the sprint branch's final head, every check that reads no other's output starts at once on it: the full run, the paid or non-deterministic measurements, the global review, the declared manual walk. One that reads another's output waits for that output and for nothing else. The sprint PR's body carries the start and end time of each.
- `red-reruns-its-reach` answers `performance`: The fix of a red is a new head. The checks whose inputs it changes run again on it; the others keep their result, with the head they ran on named beside it.
- `red-at-the-end` [AC-59]: The end-of-sprint full run is a routine against side effects and should never fire. When it goes red the red is fixed, and the sprint's retrospective asks why the per-lot impacted selection missed it: the answer is a row of the mapping, not a sentence about vigilance.
- `red-journey-blocks-gate-3` [AC-60]: A red end-to-end run blocks gate 3 of the sprint's PR, because that run is the only one that validates the whole batch as a batch.
- `manual-walk` [AC-59]: A project that declared its end-to-end automation deferred runs its declared manual walk at the end of the sprint instead, and the report says so. The declaration is dated up front, under the testing module's rules, never discovered at this gate.
- `coverage-is-a-map` [AC-61]: The coverage report runs with the end-of-sprint full run, per level and as a union, and its union summary goes in the sprint PR's body. It is a map of what no level reaches, not a threshold: nothing in this flow blocks on a coverage number.

## Criteria

- `gate-1-runs-unit-and-impacted` (nominal) [AC-56] proves `at-gate-1`, `gate-1-never-asks-for-more`: Given a ticket whose change touches one feature and a piece of code another app relies on, when its gate 1 runs, or runs again after a rebase, then the unit tests of that feature and of what relies on that code run, of the integration tests only those the change impacts, and no end-to-end journey. Test: none automated. Read from the gate report.
- `gate-1-too-wide` (limit) [AC-56] proves `at-gate-1`, `gate-1-never-asks-for-more`: Given a gate 1 that runs the unit tests of a feature the change cannot reach, the full integration suite, or an end-to-end journey, when it is checked, then it is the failure case. Test: none automated. Read from the gate report and the change.
- `selected-from-the-mapping` (nominal) [AC-57] proves `mapping-is-declared`, `doubt-widens`: Given a project that declares, under the params of the module owning the test levels, the per-level commands and a mapping from paths to the integration tests they reach, when a gate derives what to run from `git diff --name-only <base>...HEAD`, then the selection comes from that mapping, read through `scrumia-extends --settings`, and a path no row answers for runs the whole unit suite and never the whole integration suite. Test: none automated. Read from the settings and the gate report.
- `command-or-judgement-refused` (limit) [AC-57] proves `no-command-in-a-skill`, `derived-from-the-diff`: Given a skill that carries a stack's test command instead of reading the declaration, or a selection narrowed by judgement rather than by a row, when it is checked, then it is the failure case. Test: none automated. Read from the skills and the gate report.
- `skipped-integration-is-reported` (nominal) [AC-58] proves `skipped-level-is-named`: Given a gate that ran the unit level and skipped the integration level as unimpacted, when it reports, then the report names the skipped level and the reason; a report that names only what ran is the failure case, since it cannot be told apart from one where everything ran. Test: none automated. Read from the gate report.
- `full-run-before-gate-3` (nominal) [AC-59] proves `at-the-end-of-a-sprint`, `manual-walk`: Given a sprint whose lots are all merged into `sprint/<milestone-slug>`, when the sprint branch has been rebased on the default branch and before gate 3 opens, then all three levels run in full: every unit test, every integration test, every automated journey, or the declared manual walk where end-to-end automation is deferred. Test: none automated. Read from the end-of-sprint report.
- `one-after-another-refused` (limit) proves `started-together`: Given the sprint branch's final head, when its checks start, then a measurement or a review held back until the full run is green is the failure case, and the start and end times in the sprint PR's body show it. Test: none automated. Read from the sprint PR's body.
- `only-what-the-fix-touches` (nominal) proves `red-reruns-its-reach`: Given a red at the end of a sprint and its fix, when the checks run again, then only those whose inputs the fix changes do, and each result kept names the head it was obtained on. Test: none automated. Read from the sprint PR's body.
- `red-asks-for-a-row` (limit) [AC-59] proves `red-at-the-end`: Given that end-of-sprint run going red, when it is handled, then the red is fixed and the retrospective asks which row of the mapping missed it. Test: none automated. Read from the retrospective.
- `red-journey-stops-the-human` (limit) [AC-60] proves `red-journey-blocks-gate-3`: Given the end-of-sprint full run reports a red end-to-end journey, when the human reaches gate 3 on the sprint's PR, then the gate is blocked on that red. Test: none automated. Read from the end-of-sprint report and the sprint PR.
- `evaluation-does-not-block` (limit) [AC-60] proves `no-paid-or-random-gate`: Given an evaluation that depends on a model provider or costs per run, when it is run, then it is reported but blocks nothing; a gate blocking on it is the failure case. Test: none automated. Read from the gates' checks.
- `coverage-in-the-sprint-pr` (nominal) [AC-61] proves `coverage-is-a-map`: Given the end-of-sprint full run, when it completes, then a coverage report is produced per level and as a union, and the union summary is in the sprint PR's body. Test: none automated. Read from the sprint PR's body.
- `coverage-threshold-refused` (limit) [AC-61] proves `coverage-is-a-map`: Given a coverage threshold introduced anywhere in this flow, when the gates are read, then it is the failure case: no gate blocks on a coverage figure. Test: none automated. Read from the gates' checks.
- `skills-cite-the-cadence` (nominal) [AC-62] proves `cadence-stated-once`, `levels-defined-elsewhere`: Given `scrumia-ticket`, `scrumia-sprint` and `scrumia-sprint-fast`, each of which runs one of the three moments, when each names which levels its step runs, then it cites this brick and restates no moment, and what a level is comes from the module found through `scrumia-extends implement --app <name>`; a skill whose steps name a differing cadence is the one that must change. Test: none automated. Read from the three skills.
