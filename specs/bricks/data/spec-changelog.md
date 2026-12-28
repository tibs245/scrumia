# The changelog of a feature

- icon: history
- impact: 1
- usage: 1

## Why

- `serves`: Whoever follows a feature over time, person or agent: they see what changed in it, when, and whether it breaks something, in a few lines and without rereading the whole spec or digging through git.
- `origin`: Its kinds of change come from Keep a Changelog 1.0.0, minus the two that mean nothing for a document. `plugins/scrumia-specs`

## Scope

- `per-feature-only` (in): The `CHANGELOG.md` of the per-feature format. Composed specs keep none: git holds their history.
- `categories-in-the-catalogue` (out): Which categories exist, and why the set of Keep a Changelog 1.0.0 is narrowed for a document, is the catalogue's to state.

## Rules

- `never-the-why`: The changelog never explains why; the issue does. An entry that explains is a spec that has started growing again, which is how the monolithic document this format replaces comes back.
- `three-places-for-history` answers `duplication`: History lives in three places, one per use: `CHANGELOG.md` for what changed and when, in one line; the commits for who changed it; the issues for why, and which alternatives were rejected.
- `only-what-exists-when-written`: An entry names only what exists when it is written: the issue does, the number of the PR it ships inside does not. A field nobody can fill gets a placeholder, and a placeholder reads as a filled one.
- `one-change-per-entry`: An entry classifies one change. A change spanning two categories is two entries, since a single label would be false about half of it.

## Data

- `an-entry`: One entry per notable change, in reverse-chronological order: the date, a one-line title, the issue that carries the change, the category of change, and whether it is breaking.

## Criteria

- `no-reasoning-in-an-entry` (nominal) [AC-6] proves `an-entry`, `never-the-why`: Given a notable change to a feature, when the entry is added to `CHANGELOG.md`, then it states the date, a one-line title, the issue, the category and whether it is breaking, and nothing that explains why the change was made. Test: `tools/validate.py` for the fields the entry carries; none automated for the absence of reasoning. The entry is read.
- `issue-yes-pr-no` (limit) [AC-16] proves `only-what-exists-when-written`: Given an entry being written as part of the change it describes, when it is added, then it carries the issue number, knowable at that moment, and no PR number, which the tracker reaches from the issue; no field, whichever it is, stands in for a value with a placeholder. Test: `tools/validate.py`, exercised by `test_spec_entry_with_pr_line_is_caught` and `test_spec_entry_with_unfilled_placeholder_is_caught` in `tools/test_validate.py`.
- `two-categories-two-entries` (limit) [AC-17] proves `one-change-per-entry`: Given a change that both adds a rule and alters an existing one, when it is recorded, then it produces two entries, one per category, and neither title describes the other's change, so each stays one line. Test: none automated. The entries are read.
