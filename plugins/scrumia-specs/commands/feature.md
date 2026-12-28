---
description: Create, update or audit a feature in the specs root, in the format the project uses.
argument-hint: <feature name or what to specify>
---

Read `specs_root` in `CLAUDE.md`'s `## Specs contract`. When it is `specs/bricks/`, load the `scrumia-brick` skill and follow it; otherwise load `scrumia-feature`. One exception, in a project that is converting: a feature that still is a directory is updated or audited with `scrumia-feature`, unless converting it is what was asked.

$ARGUMENTS

The argument names the feature, or describes what needs specifying. Ask if it is unclear which feature is meant: writing a rule into the wrong feature is the defect that costs the most later, because two features then define the same rule differently.

**What follows is for `scrumia-feature` only.** Beyond `index.md`, `qa.md`, `CHANGELOG.md` and `business.md`, which this module requires of every feature — the last because every feature states its value — write the file the content calls for and no more. An absent optional file is information — it says the question does not arise — while an empty one says nobody looked.

Each file is one angle's output, and each angle ships its own activation questions, template and review guard-rails. Answer the questions rather than deciding by feel, and report at the end which angles you declined and on which answer — an absence nobody can see was considered asserts nothing.

A spec holds only its current version. History lives in git and in the tickets, and a spec cites no ticket — the changelog is the one file that points at them.
