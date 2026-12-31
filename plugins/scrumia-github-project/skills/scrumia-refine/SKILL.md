---
name: scrumia-refine
description: Refines a backlog ticket until it is ready for development — calls on the roles with the global view, splits into sub-issues when necessary, updates the specs. Use it to move a ticket from Backlog to Ready for dev.
---

# Refine a ticket

A backlog ticket carries an intent. Refinement turns it into something executable — or reveals that it must be split, or that a human decision is missing.

Usage: `/scrumia-github-project:scrumia-refine 42`

## What "ready for development" means

Four conditions, all verifiable:

1. A parent feature exists and is up to date — **or this ticket is what produces
   it**, the bootstrap case (an empty `specs_root` on the project's first ticket
   being the canonical instance). "A feature will probably show up" does not
   satisfy this.
2. The acceptance criteria are written, identified in the format named by `ac_id_format`, and can fail
3. The footprint is written and resolves: what the ticket reuses (cited where it is written), creates, retires, and which surfaces it touches
4. No open question blocks the start

A ticket that doesn't meet all four stays in the backlog. Moving it forward anyway shifts the problem to execution, where it costs more.

**No secret in a ticket, even copied from a log.** Before writing, replace a password, a key, a token or a customer's details by what it is, such as `<payment key>`, never by a part of it. Go on with the rest. In your report, say what you hid, where it was and that it has to be changed if others could read it, without its value ([the rule](https://github.com/tibs245/scrumia/blob/main/specs/bricks/constraint/no-secret-in-what-is-shared.md)).

## Step 1 — Read the intent

`gh issue view <n>`. Look for what the ticket wants to achieve, not how to do it. If the intent itself is vague, the ticket belongs to scoping: send it back to the scoping module rather than guessing.

Don't assume the card starts in `Backlog`. A card added to a board arrives with **no Status** — `gh issue create --project` does not place it in the first column, it places it in none. Ask `scrumia-board find <n>`, which gives `found` and `status`:

- `found: true` with a `status`: the card is placed. In the column of the step `backlog` or `ready`, go on. In any other, it is past `ready`: see below.
- `found: true` with `status: null`: nobody placed it. Set it (`scrumia-board move <n> backlog`) before refining, so the transition at Step 8 moves it from a real state rather than from nothing.
- `found: false`: the ticket has no card, and no move can work. Add one first (`gh project item-add <project number> --owner <owner> --url <the ticket's address>`), then set it as above.
- `found: null`: the board could not be read, and nothing says where the ticket is. Say so in your report with the reason it gives, and refine without moving it.
- `ok: false` whose `error` says that the ticket does not exist, or that GitHub refused the call or could not be reached: stop, as in the paragraph on `gh` below. There is no ticket to refine.
- any other `ok: false`, or no answer at all: the settings, the tracker or the `scrumia` command is at fault, not the ticket. Give the `error` in your report, and refine without moving it.

**A card past `ready` is work already started, or finished.** The columns of the two steps are in `board.flow`, read with `scrumia-extends --settings <this module's key>`; when `flow` does not name them, the column of `backlog` is `Backlog` and that of `ready` is `Ready for dev`. A column that is neither counts as past `ready`, one `flow` does not name included. Before you change anything, on the ticket, the specs or the board, tell the person the column and ask which they want, whatever the autonomy level:

- refine it and leave the card where it is;
- send it back to `ready`: Step 8 moves it, if the ticket meets the four conditions;
- stop.

With nobody to ask, stop: change nothing, and report the column.

**If `gh` fails** — not authenticated: say so and point to `gh auth login`; the human runs it, this skill doesn't. Network or API error: retry once, then report and stop, don't loop on a flaky call. No repo or no remote: name the missing prerequisite (`.git`, a GitHub remote) and stop. Refinement starts by reading the ticket — without it there's nothing to refine, so stop here rather than guess the intent from memory.

## Step 2 — Load what "ready" means here

```bash
scrumia-extends refine
```

Whatever the composition adds to the definition of ready — a module that requires a
security note, a legal review, a performance budget — arrives here rather than being
remembered. An empty table means the criteria below are the whole definition.

## Step 3 — Check against the specs

**Read `CLAUDE.md`'s `## Specs contract` section first** — it names the specs module's own vocabulary (`specs_root`, `feature_index`, `global_index`, `acceptance_file`, `ac_id_format`, `changelog`, `catalog`; `docs/adr/0012-specs-contract.md`). Never assume `scrumia-specs`'s own file names directly: a different module can occupy the `specs` slot with a different layout.

**If the section is absent** — no specs module documented, or `scrumia-init` not yet run — say so: *"no specs module documented — ask the human or proceed without spec updates"*, and skip to Step 4.

Through the plugged-in specs module: does the relevant feature exist? Does what the ticket asks contradict a rule already written? Is a rule missing to settle the question? Search the specs before answering: the rule may be written in another feature, or in a spec several of them include.

Three possible outcomes:

- **The spec already covers the need** → the ticket cites the existing identifier in `ac_id_format`
- **The spec must evolve** → refinement produces the spec update, not just the ticket
- **The spec contradicts the ticket** → escalate, don't settle it

### Label its feature, and read its neighbours

A ticket carries one label per feature it belongs to, `f/checkout` for `feature/checkout`. It is made from the name written in the ticket, so write that name first if it is missing: the label never replaces it. A feature the ticket only waits for, or asks to check again, gets none.

```bash
gh label create "f/checkout" --color bfdadc --description "feature/checkout"   # "already exists" is fine
gh issue edit <n> --add-label "f/checkout"
scrumia-board issues --search 'label:"f/checkout" state:open' --limit 200
scrumia-board issues --search '"feature/checkout" state:open' --limit 200
```

How the label is spelled for a feature that is a directory, or a long name: [`scrumia-project-setup`](../scrumia-project-setup/SKILL.md), Step 3.

The second search finds the tickets nobody labelled, so run both, whatever the first gives. For a feature that is a directory, search its path. When an answer says `truncated: true`, say in your report that some tickets were not read.

Leave out the ticket itself, read the other titles, and open those that look close. One asks for the same thing: tell the person their numbers and ask which one stays, and close none yourself. Two tickets on one feature are otherwise normal, and may run side by side: when a sprint takes both, `scrumia-board overlap` says whether they change the same places.

A label that names another feature than the ticket does is corrected. If creating or putting one fails, go on and say so: the ticket is still found by the name it carries.

## Step 4 — Call on the roles whose domain owns the blocker

The condition under which a role must be consulted — not an invitation, a check —
is in [`rules/when-a-role-must-be-consulted.md`](../../rules/when-a-role-must-be-consulted.md).
Read it there; the table that used to live here restated it and is gone.

Apply that condition. Where it triggers, convene the role by its agent type — and
where a role is unreachable, follow the same spec's *Unreachable roles*. The role's
answer, or the gap, lands on the ticket: a report silent on the question is one
that did not consult, regardless of whether one was reached.

Without a team module plugged in, the human answers. It's slower and perfectly
viable — but the report still names the conditions the role would have covered, so
a reader knows what was asked of the human and why.

## Step 5 — Split if necessary

A ticket splits into sub-issues when:

- It touches several apps — one sub-issue per app, because the implementation context differs
- It mixes a spec change and an implementation
- Its parts can be delivered separately without breaking each other

A ticket with more than two `f/` labels probably holds several needs: propose a split to the person, and do not split it for that reason alone.

It does **not** split because it looks big. A splitting that produces pieces that can't be delivered independently adds coordination without reducing risk.

Each sub-issue gets its feature, its identifier in `ac_id_format`, its scope and its labels, that of its feature included. The parent becomes the tracking point and carries the `epic` label.

Link them as **native sub-issues**, not as a checklist in the parent's body:

```bash
gh issue edit <parent> --add-sub-issue <child>,<child>
```

GitHub then computes the parent's progress itself (`subIssuesSummary`), which is what `scrumia-board epic <n>` reports. A checklist typed into the body is a second count that stops matching the moment a child is closed without someone ticking the box.

## Step 6 — Set the scope and the risk

Two labels, two independent questions. Getting this wrong is not cosmetic: `scrumia-pick-model` reads both to decide which model executes the ticket. Who reviews the PR is **not** one of the consequences — gate 2 routes that by the diff's actual scope, not by this label ([`docs/adr/0005-validation-gates.md`](https://github.com/tibs245/scrumia/blob/main/docs/adr/0005-validation-gates.md)). A higher label buys a stronger model, never an extra reviewer.

One `scope/*` label, based on three objective questions: how many apps are touched, **does a rule consumed beyond one feature or app change**, and does an interface contract change.

| Label | Condition |
|---|---|
| `scope/S` | ≤1 app, no rule changes: it is already written |
| `scope/M` | ≤1 app, a rule changes, read only in its feature, or unclear |
| `scope/L` | ≥2 apps, a rule read beyond its feature, or interface contract |
| `scope/XL` | New value unit, pivot, data migration: back to scoping |

The second question is the one that gets misread, so read it as written: it measures **a rule's blast radius, not a file's location**. A rule read beyond its feature is a contract another app depends on, a vocabulary another feature reads, an invariant another feature enforces. A ticket that edits files under the specs root without changing any such rule has answered *no* to it. The label is then `scope/M`, or `scope/S` if no rule moved at all — unless question 1 or question 3 carries it to `scope/L` on its own.

That test is stated once, in [`specs/bricks/data/scope-label.md`](https://github.com/tibs245/scrumia/blob/main/specs/bricks/data/scope-label.md), and this table applies it rather than defining it. The Condition cells are [ADR-0015](https://github.com/tibs245/scrumia/blob/main/docs/adr/0015-scope-measures-reach.md)'s, copied word for word — including their terseness, which exists so the same wording fits the `scope/*` label descriptions a fresh install seeds. Do not smooth them out here; a smoothed cell is a second definition. Where the deliverable *is* specs, the file-location reading this replaced made every ticket `scope/L` and the axis stopped discriminating.

When hesitating between two levels, take the higher one: one tier too high costs a stronger model than the ticket needed, one tier too low costs a botched ticket. Round up for capability, not to buy a reviewer — the diff decides that either way.

Then one `risk/*` label, answering a different question: **what does it cost if this is wrong in production?** Not how hard it is — how expensive the mistake is.

| Label | Condition |
|---|---|
| `risk/low` | Reversible in a commit, no data touched, no user-visible behaviour |
| `risk/medium` | Visible to users, but a revert restores the previous state |
| `risk/high` | Money, personal data, authentication, or a contract other apps consume |
| `risk/critical` | Irreversible: a migration that drops data, a payment, an outbound notification |

Size and risk are independent, and their independence is the point. A one-line change to a VAT rate is `scope/S risk/critical`; a thousand-line mechanical rename is `scope/L risk/low`. A ticket small enough to look harmless is exactly the one that gets executed casually — the risk label is what stops that.

If the ticket carries no risk label, execution assumes `execution.unrated_risk` and says so; the assumption is visible, not silent. Setting it here is still better than having it guessed.

### A bug says so, and names its feature

A ticket that repairs what a rule or a criterion already promises carries the label `bug` beside the two others. A new behaviour, or a rule that changes, is not one. Its body names the feature it is about, the way the specs contract does (`feature/checkout`): that name is what `scrumia-board bugs` and ScrumIA Studio count by. Before refining one, `scrumia-board bugs <feature>` lists those already open on it: the same defect may be there under other words.

A bug reported without a feature: find which one with the specs module, write its name in the issue. If none fits, say so on the issue; a feature nobody described is the first thing missing.

Only where the project composes `scrumia-maturity`, whose row is then in the table of Step 2: propose the two lines `Impact:` and `Probability:`, each from 1 to 4, on the scale that row points to. They are optional. A bug without them is refined and counted like any other, so their absence keeps nothing in `Backlog`.

## Step 6b — Write the footprint

The footprint replaces the free-text scope: four entries under *Additional information*, under a `Footprint` heading, one bullet each, items separated by `;`:

- **Reuses** — every rule, port, decision or symbol the ticket builds on, cited where it is written: a rule, a criterion or a section of the specs, named the way the specs module names it (`constraint/prices-with-vat.rounded-once` in composed specs), or a symbol of the code. **Search before you write it**: the decision the ticket needs is often already written in a technical spec nobody cited — this entry is what makes it findable, and the sprint's design reads it.
- **Creates** — what the ticket adds that others will reuse, and for whom, by ticket number when known.
- **Retires** — what it removes or renames. This is what the sprint design and the global review grep for.
- **Surfaces** — apps, directories, files, spec files it touches. Paths as they exist today.

Then check that every citation under *reuses* resolves — the rule, criterion or section exists under the specs root, the symbol is in the code. One that does not is a blocker of the same weight as an open question: the ticket stays in `Backlog` and the report names the entry. An empty entry is written as empty, never omitted.

## Step 7 — Decide whether the human must validate

Escalate to the human when:

- A business rule had to be invented to move forward
- The splitting changes the scope of what was asked
- The ticket is `scope/L` or touches a contract consumed by other apps
- A role gave an opinion with reservations

Otherwise, no validation is needed: go on to Step 8, which alone says whether the card moves. The configured autonomy level (`autonomy.level`, under this module's own `params:` in `.scrumia/config.yaml`, read with `scrumia-extends --settings <this module's key>`) widens or narrows what you can decide alone: in `guided`, the human validates every transition; in `assisted` and above, only the cases above get escalated.

## Step 8 — Report back

On the issue: what was clarified, the specs updated, the sub-issues created, the scope chosen and why, the footprint and what it resolved against, the questions left open.

**The report names the roles consulted, their answers, and where the answer is recorded — or states that no role was needed and which condition of the rule did not apply.** A silent report has not consulted, regardless of whether one was reached.

Then move the card to the `ready` step — or leave it in `Backlog` and say what's missing. A card Step 1 found past `ready` moves only if the person chose to send it back; otherwise it stays where it is, and you say so:

```bash
scrumia-board move <n> ready
```

`ready` is a flow step, not a column name; the mapping to this board's actual column lives in the config ([`projects-v2.md`](${CLAUDE_SKILL_DIR}/../scrumia-status/references/projects-v2.md)). If the move fails, continue and report it — a dead column is not a blocked ticket.

## What you don't do

- You don't implement anything.
- You don't decide a missing business rule: you ask the business role first, and the person when it cannot answer.
- You don't close the parent ticket when you split it — it tracks its children.
