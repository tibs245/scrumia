# ADR-0029 — What merges without a person is two lists of paths

**Status**: accepted — 2026-12-27
**Amends**: [0005](0005-validation-gates.md) — see *What this changes in 0005*

## Context

[ADR-0005](0005-validation-gates.md) lets a project delegate some merges through a whitelist of named categories, `auto_merge`: `docs-only`, `dependency-patch`. In use, a category name does not say which files it covers, two documents showed two ways to write "none", and nothing could say "everything except these folders".

## Decision

**`merge_without_person` holds two lists of path patterns: `allow`, what may merge without a person, and `never`, what may not.** `never` wins. Without a pattern in `allow`, nothing merges without a person.

The rules are in [`specs/bricks/constraint/unattended-merge.md`](../../specs/bricks/constraint/unattended-merge.md), and nowhere else. What to write in the lists is [advice](../../plugins/scrumia-github-project/guides/what-may-merge-without-a-person.md), kept apart from them.

`auto_merge` is no longer read. A project that still has it is told what replaces it, and every merge waits for a person until then.

### What this changes in 0005

- The whitelist names paths, no longer categories. It stays explicit, versioned and empty by default.
- Its three conditions become four: the autonomy level is now one of them, and the verdict of gate 2 has to be on the record, where it was enough that gate 2 raised no blocker.
- The four gates, the three levels and the refusal of a confidence score do not change.

## Consequences

**What we gain**: what may merge can be checked against the list of files a change touches, with no judgement about what kind of change it is. A project can open everything except what it fears.

**What we accept**

- A path says nothing of what changes inside the file. A dependency patch and a major upgrade touch the same one, so a project can no longer delegate the first alone.
- A folder added later is allowed by a wide `allow` until somebody writes it in `never`. Only the product, the specs, the decisions and the composition are protected without being written.
- A project that wrote `auto_merge` goes back to merging by hand until it writes the new setting.

## Rejected alternatives

- **Keeping the categories, each with its paths.** Two things to read for one answer, and still no "everything except".
- **One list, with exclusions marked `!`.** The order of the lines would decide, and a misplaced one would open what it meant to close.
