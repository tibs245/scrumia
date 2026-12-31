# ADR-0030 — The commit types live in the release-versioning spec

**Status**: accepted — 2026-12-31
**Supersedes**: the type vocabulary of [0017](0017-version-bump-and-commit-signal.md) — see *What is superseded*

## Context

ADR-0017 wrote the table of commit types into itself and said what that would cost: admitting
a type takes a superseding ADR, and *"the tempting shortcut is to mistype a commit rather
than open one"*. It was not the shortcut taken. The history now holds `test`, `ci`, `style`
and `revert` commits, none of them in the table (#230). The list was frozen on paper and
extended in practice, with no level and no category for what was added.

## Decision

The commit types, with the level and the changelog category of each, are defined once, in
[`specs/bricks/feature/release-versioning.md`](../../specs/bricks/feature/release-versioning.md).
They change the way any rule of a spec changes. This record lists none of them.

The same list still names branches and titles pull requests.

A change to the list applies to the commits written after it. No published number is computed
again, which answers what made ADR-0017 freeze the table: a derivation reads the list in force
when the commit was written, and git holds it.

## What is superseded

In ADR-0017, and nothing else:

- section 3's table and its claim to be the vocabulary's one definition. The rules around the
  table that still hold are stated by the specs, which now carry their current version;
- the line under *Where these rules live* that keeps the type table out of any spec;
- the accepted cost *"The vocabulary is frozen in a document that is never modified"*;
- its reopening on a type in daily use being missing.

The promise of a bump, the scope and its namespaces, the `0.x` shift, the deprecation window,
breakage authority and the rule on `--fixup` stand as written.

## Consequences

**What we gain**

- Admitting a type costs a spec change and its review, no more.
- The four types already in use have a level and a category.

**What we accept**

- The list can change without a record of why. git holds what it was, not what was rejected.
- A reader of ADR-0017 finds a table that is no longer current, and only the line at its head
  says so.
- A consuming project still cannot follow a relative link out of a plugin: skills cite the spec
  by absolute URL, which reads the current list of this repository, not the one in force when
  the installed module was published.

## Rejected alternatives

**Keep the list frozen and enforce it.** It would make the four types in use non-conforming, and
no gate reads a commit message today.

**A new ADR with a longer table.** The next missing type would cost the same again.
