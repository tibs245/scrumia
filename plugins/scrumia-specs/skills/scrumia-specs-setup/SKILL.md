---
name: scrumia-specs-setup
description: Installs the specs tree in a project — composed bricks under specs/, or the former per-feature directories where a project already has them. Invoked by scrumia-init when this module occupies the specs slot, or by hand to check the installation.
---

# Installing the specs

Creates the ground this module works on. Idempotent: run again, it checks without overwriting.

## What this module assumes

One thing only: the specs live **in the repository, next to the code**. No separate specs repository.

That's a choice, not a given. It costs: the repository grows, and the specs follow the code's lifecycle. It pays: no synchronization between two repositories, and the agent that implements reads the spec in the same place as the code.

## Step 1 — Which format

| What the project has | Format |
|---|---|
| `specs/bricks/` | **Composed.** Check the tree, change nothing |
| Features written as directories holding an `index.md` | **Per-feature.** They keep working as they are, and nothing is created. Say that composed specs exist. The person wants to move to them: create the composed tree beside, and convert nothing here |
| Both | A conversion under way. The contract is the composed one, and the per-feature directories stay until each is converted |
| Neither, or a `features/` tree with no feature in it | **Composed**, unless the person asks for the other |

Composed specs are read and checked by the `scrumia` command, installed apart. Run `scrumia spec check`: when the command is missing or too old, [here is how to install it](https://github.com/tibs245/scrumia/blob/main/docs/studio.md#installing-it). Tell the person, and go on: the files are plain Markdown and can be written without it, but nothing checks them until it is there.

## Step 2 — Create the tree

Composed:

```
specs/
├── bricks/
│   ├── feature/      # what a person gets from the product, one file each
│   ├── constraint/   # what several features must respect
│   ├── mechanism/    # how something several features share works
│   └── data/         # what is written down, and in what shape
├── areas.md          # the groups features are sorted under
└── languages.md      # the languages summaries are written in
```

Its place is fixed. Once the contract is the composed one, `root`, under this module's `params:` in `.scrumia/config.yaml`, says `specs/bricks`; correct it when it says otherwise.

A `.gitkeep` in each empty directory. Ask for the two files' content rather than inventing it: three to six areas of the product, and the main language, with any other one people read in.

```markdown
# The areas of the product

- inbox Orders (violet): From a basket to a parcel.
```

```markdown
# The languages of the project

- en English (main)
```

Per-feature, only when Step 1 says so:

```
<root>/
├── business/          # the "what" — business value, business rules
└── app/
    └── <app>/         # the "how" — one directory per declared app
```

`<root>` is `root` under this module's `params:` in `.scrumia/config.yaml`, `features` when absent, and the apps come from `apps:`. An app not listed there has no specs directory — that's consistent, not an oversight. The global index at its root, named by the contract's `global_index` key, lists every feature: write it, and correct it when a feature is added.

**No example feature, in either format.** An example never deleted becomes a reference by accident, and it's then harder to fix than to write.

## Step 3 — Provide its composition line

This module describes itself in `CLAUDE.md`. Return to `scrumia-init` the line to insert, and which block to copy under `## Specs contract`:

| Format | Line | Block |
|---|---|---|
| Composed | `Specs live in specs/bricks/, as small files that include each other. Read them with scrumia spec find and scrumia spec show.` | *Composition block* of the `scrumia-brick` skill |
| Per-feature | `Specs live in features/, one directory per feature, as targeted files.` | *Composition block* of the `scrumia-feature` skill |

That block is what every other module reads to find the specs, so `root` in `params:` and `specs_root` in the block must name the same place. Where they differ, correct the block.

## Step 4 — Report back

The format and why, what was created, what already existed, whether the engine answers.

Then state what's next: `scrumia-brick` to write a first feature (`scrumia-feature` in a per-feature project), or the scoping module if it's plugged in.
