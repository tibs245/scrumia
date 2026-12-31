---
name: scrumia-split
description: Splits a scoping into features, written in the project's own specs format, and creates the matching tickets. Use it after a brainstorm, or to split an existing EPIC into features and tickets.
---

# Splitting into a feature tree

Turns a scoping into written specs (under `specs_root`, if a specs module is documented) and ready issues. This is what replaces the PRD.

Prerequisite: a completed scoping. If the problem and the expected outcome don't fit in three lines, go back to `/scrumia-discovery:scrumia-brainstorm`.

**Check the specs contract first.** Read `CLAUDE.md`'s `## Specs contract` section for the plugged specs module's vocabulary — `specs_root`, `feature_index`, `global_index`, `acceptance_file`, `ac_id_format`, `changelog`, `catalog` (`docs/adr/0012-specs-contract.md`). Never assume `scrumia-specs`'s own file names directly: a different module can occupy the `specs` slot, and steps 1–3 and 5 below must keep working unchanged.

**If the section is absent** — no specs module documented, or `scrumia-init` not yet run — say so: *"no specs module documented — ask the human or proceed without spec updates"*. Skip straight to step 4 (create the issues): tickets can still be scoped and created without written specs. Step 5 has nothing to commit in that case; say so in the report at step 6.

**No secret in a spec or a ticket.** Before writing, replace a password, a key, a token or a customer's details by what it is, such as `<payment key>`, never by a part of it. Go on with the rest. In your report, say what you hid, where it was and that it has to be changed if others could read it, without its value ([the rule](https://github.com/tibs245/scrumia/blob/main/specs/bricks/constraint/no-secret-in-what-is-shared.md)).

## The tree

What the specs look like is the specs module's to say. The contract tells which of these two shapes the project has.

**One file per feature, which includes what it shares** (`feature_index` holds the feature's name). A feature is what a person gets; a rule, a kind of data or a way of working that several features need is a file of its own, and each includes it:

```
feature/checkout                        # its own rules and criteria
├── includes constraint/prices-with-vat     # a rule two features follow
└── includes mechanism/payment-callback     # how the apps talk, written once
feature/order-history
└── includes constraint/prices-with-vat
```

There is no feature per app: what is particular to an app goes in the feature's technical section, and the apps are told apart by the tickets.

**One directory per feature, business then app** (`feature_index` is the same file name in each):

```
EPIC (business feature)
├── business feature (unit of value)
│   ├── app/backend feature   (how the backend implements it)
│   └── app/frontend feature  (how the frontend implements it)
└── business feature
    └── ...
```

**In both, what the product does comes before how an app does it.** Written the other way round, business rules end up in the wrong place, and are then duplicated in every app.

## Flow

### 1. Identify the units of value

Split the scoping into units of value that are **independently verifiable**. The test: can you write a Given/When/Then scenario that validates this unit without depending on another unit in progress?

If not, it's not a feature — it's a piece of another one.

Apply the specs module's own splitting signals, documented in its writing skill. No rules of its own and a single scenario stays the "it's a ticket" signal regardless of which module is plugged in.

### 2. Write the features

**Search the existing specs first**, for each rule the scoping established: it may be written already, in another feature or in a shared spec. Then you include or reference it, never copy it.

For each feature, via the specs module's writing skill (for `scrumia-specs`: `scrumia-brick` when `specs_root` is `specs/bricks/`, `scrumia-feature` otherwise). That skill decides which files or sections its module requires of every feature — do not derive that set from which keys sit outside `catalog`, since a key names a place without mandating it. Bring it the subject matter, and whatever in `catalog` the subject demands on top — compliance, cross-app architecture, and so on.

Write what was established during scoping. **Don't invent the missing rules.** A rule invented at this step becomes everyone's reference without anyone having decided it. When a rule is missing, don't write it in the specs as if it were settled: record the open question where the specs module keeps them — the file named by `feature_index` when it has no other place — and create an issue.

### 3. Project onto the apps

For each feature, determine which apps implement it.

- **One file per feature**: nothing more to write per app. A technical choice goes in the technical section, and step 4 cuts the tickets per app.
- **One directory per feature**: one App feature **per app**, never one covering two. Each references its parent and records only what is its own. It copies no business rules.

When two apps must talk to each other, the interface contract is written once, where `catalog` places it: in the feature that **produces** it, or in a shared spec both sides include. The consumer references it. One authority per contract.

### 4. Create the issues

**First check that a tracker module is plugged in** (the ScrumIA section of `CLAUDE.md`). Without one — or with `gh` unavailable — don't fail: write the ticket list to the scoping report and into the specs PR description instead, and say explicitly that no issue was created. Degraded, not broken.

One ticket per executable unit of work, and one per app when several implement the same feature. A spec several features include gets its ticket before those that rely on it. Each issue carries:

- A title that states the expected outcome, not the task
- The feature it belongs to, by the name the contract gives it (`feature/checkout`, or its path under `specs_root` where a feature is a directory), if a specs module is documented
- The acceptance criteria involved, by their identifiers in `ac_id_format` (`feature/checkout.vat-by-country`), those of included specs too, if a specs module is documented
- The footprint, at the grain a split can know: which apps, which shared surfaces this unit **creates for the units after it** and which it **reuses** from the units before; refinement completes the four entries (reuses, creates, retires, surfaces)
- A `scope/*` label — apply the tracker module's grid: how many apps, whether a rule read beyond one feature or app changes, whether an interface contract changes. It measures what a change reaches, not which files it edits
- The label of its feature, where a specs module is documented and the tracker module keeps such labels: `f/checkout` with `scrumia-github-project`, whose `scrumia-project-setup` says how to spell and create it
- The `bug` label when it repairs what a rule already promises

A ticket without an acceptance criterion will not be executable. Create it anyway if needed, but leave it without a `scope/*` label: it will show up as unscoped in `scrumia-status`, which is exactly the intended signal.

### 5. Deliver on a branch, not on the main one

Scoping produces specs. They arrive like any other change: on a branch, in a PR.

```bash
git switch -c specs/<unit-of-value-slug>
```

Commit the written specs, open a PR that references the created issues, and leave it open. The human reviews the design in the same tool as the code — not in a conversation thread that will disappear.

It also provides an anchor point: tickets point to an already readable specs PR, and the refinement that follows starts from something frozen rather than from the memory of a discussion.

### 6. Report back

Show the features produced and what they share, the issues created with their numbers, the specs PR, and **the remaining open questions**. The latter are the most useful part of your report: they are what will cost dearly if forgotten.

## What the split has to satisfy here

```bash
scrumia-extends split
```

Whatever the composition requires of a feature tree or of the tickets it produces arrives
here, from the module that owns the rule. An empty table means the checks below are the
whole obligation.

## Check before concluding

- No business rule appears in two files, and a shared one says only what is true for every feature that includes it
- Every feature has at least one verifiable acceptance criterion
- No API contract has two authorities
- With one directory per feature: every App feature has a Business parent, or an explicit justification for being purely technical, and none covers two apps
- The specs module's own check passes, where it ships one

## What you don't do

- No merge: the specs PR stays open, the human validates it.
- No implementation, no code skeleton.
- No empty "fill in later" files.
- No ticket refinement: that's the next step, carried by the tracker module.
