---
name: scrumia-specs-find
description: Navigates a project's specs — finds the feature that owns a rule, traces dependencies between features, or loads the minimal context useful to a ticket. Use it before implementing or reviewing, rather than reading all of them.
---

# Navigating the specs

Specs in small files are only worth anything if you read little. This skill finds the useful minimum and stops there.

## The rule that governs everything

**Load as little as possible, in order from most general to most specific, and stop as soon as you know enough.**

Reading the whole tree cancels the entire benefit of the splitting. If you catch yourself doing it, the question asked is too vague: rephrase it before reading.

`specs_root`, in `CLAUDE.md`'s `## Specs contract`, says which format the project has: `specs/bricks/` for composed specs, another folder for one directory per feature. A project that is converting has both.

## Composed specs

Ask the command before opening files. It searches both formats at once.

```bash
scrumia spec find <words>            # the few sentences that answer
scrumia spec near <a sentence>       # what says the same in other words, or in another language
scrumia spec show <brick> --view dev # one brick, and the list of what it includes
```

- **The feature that owns a rule**: `find` gives each sentence with its brick. Nothing fits: the specs may use other words, so say what you look for in one sentence to `near`.
- **The context of a ticket**: it cites its criteria by name, `feature/inbox.parallel-writes`, and what comes before the dot is the brick. `show <feature> --view dev`, then `show <feature> --view test` for every criterion, those of what it includes too. `--view screen` when it touches a screen.
- **What it includes**: `show` lists it with sizes. Open the bricks you lack with `--with <id,id>`; `--full` pours in everything and is rarely what you want.
- **What depends on it**: `scrumia spec dependents <brick>`, before changing a shared one.
- **Why it is so**: `scrumia spec decisions <words>`.
- **Said twice**: `scrumia spec duplicates <brick>`, or all the specs when no brick is named. Asked for a clean-up or a review of the specs only: it names candidates, and reading them decides.

What `show` prints under "Not approved, do not build" is exactly that.

If the command says it is not installed, `specs/bricks/` is plain Markdown: read the feature's file, then the files its `uses` lines name.

## One directory per feature

### Finding the feature that owns a rule

1. Read the global index first: the file named by the contract's `global_index` key, at the root of `specs_root`. One line per feature: stratum, status, brief. It narrows the search before any per-feature file is opened.
2. `grep` on the `index.md` files of the candidates it surfaces — they carry the summary, so most searches resolve there.
3. If nothing comes up, widen to `business.md`.
4. Only as a last resort, search all files.

If the global index is missing, fall back to walking the tree from step 2 and report the gap: its absence is worth flagging rather than silently working around.

### Loading a ticket's context

In this order, stopping as soon as possible:

1. The `index.md` of the feature it's attached to — it says which files exist and when to read each
2. Its `qa.md` — the criteria to satisfy
3. Its `business.md` if the ticket touches a rule
4. Its `api-contract.md` and `tech.md` if the ticket touches an interface or a technical choice
5. The parent Business feature, if the ticket concerns an App feature and the rule is at stake

The other files are only read if the `index.md` indicates they are relevant. That is exactly the role of its "Read it when" column.

### Tracing dependencies

The links are declared in the `index.md` files. For a given feature:

- **Upward** — its parent Business feature
- **Downward** — the App features that implement it
- **Lateral** — the App features it consumes (frontend → backend)

A declared link to a nonexistent feature is a defect to report; a real link that isn't declared is one too, and it's harder to spot. When you find that a feature consumes another without declaring it, say so.

## What else this project loads with a spec

```bash
scrumia-extends find-spec
```

A module the project runs may hold context a spec alone does not carry — the design identity behind a UX rule, a security baseline behind a constraint. It arrives here from the module that owns it, rather than being listed in this skill about modules it does not own. An empty table means the specs tree is the whole context.

## What deserves reporting along the way

Without launching an audit — just what you come across while searching:

- Two features that say the same rule, alike or differently: a rule has one authority. Report it rather than picking the most plausible one. In composed specs, it is a brick both should include. `scrumia spec near <the rule>` says whether there are others
- With one directory per feature: an App feature with no Business parent and no explicit justification, an `index.md` that lists absent files or omits some, a `draft` feature referenced by an active ticket

Report, don't fix. An unrequested correction in a spec is a behavior change in disguise.
