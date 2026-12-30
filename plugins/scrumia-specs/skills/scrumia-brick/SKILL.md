---
name: scrumia-brick
description: Writes, changes or converts a spec made of composed bricks (specs/bricks/) — one rule in one place, included by name. Use it whenever a spec needs to be written, modified or checked, except in a project whose features are directories, and to move such a feature to bricks.
---

# Writing composed specs

A **brick** is one file, `specs/bricks/<kind>/<name>.md`. The kind is `constraint`, `contract`, `data`, `mechanism` or `feature`. A brick includes others by name, so a rule several features follow is written once.

This is the format a new project starts with. One that has features in the per-feature format keeps them, and converts them one at a time when it wants to. A feature exists in one format only.

**Is this the project's format?** Where `CLAUDE.md`'s `## Specs contract` gives another `specs_root` than `specs/bricks/`, or for a feature that still is a directory, use `scrumia-feature`, unless you were asked to convert. No contract and no specs at all: `scrumia-specs-setup` first.

## The format

```markdown
# Writes go through one queue

- icon: list-end
- params: store, things
- uses: constraint/names-not-numbers
- sketch: sketches/inbox.html

## Rules

- `nothing-lost`: Writes to {store} go through one queue, so {things} at the same moment are all kept.

## Criteria

- `parallel-writes` (limit) proves `nothing-lost`: Given two writes at the same moment, when both resolve, then both are there. Test: `two_writes_are_kept`.
```

- One line per fact, however long: a name, an optional case (`nominal`, `limit`, `a11y`; `in` or `out` under `Scope`), for a criterion the rules it proves, then the text.
- Sections, all optional: `Why`, `Scope`, `Rules`, `Screen`, `Contract`, `Data`, `Technical`, `Criteria`; and those of [contracts and data](#contracts-and-data). A feature needs a `Why` and one criterion, a constraint needs a `Why`.
- A feature may name its place in the tree with `- area: Follow-up` under its title. Take one of those `specs/areas.md` lists, or add it there: `- repeat Follow-up (violet): What is under way.`, its icon taken from the same list. A shared brick has none.
- `icon` is the picture people find the brick by, so choose one for what this brick is about, not for its kind: `scrumia spec icons queue list` names the free ones holding those words. Two bricks never carry the same. Give one to every brick you create; the person may change it in the studio.
- Including a brick with parameters gives each a value: `- uses: constraint/one-write-queue (store = "the inbox", things = "questions")`.
- A feature with a screen says how one moves from it: see [The moves between screens](#the-moves-between-screens).
- A rule or a criterion is cited by its name, in a ticket, a test or another brick: `feature/inbox.parallel-writes`. Renaming one means correcting what cites it.
- `- part: feature/basket` in the head of a feature names one it is made of: see [Parents and parts](#parents-and-parts). `- generic: <why>` says a shared brick is meant for the whole product: see [Where a brick belongs](#where-a-brick-belongs).
- `- implemented:`, `- draft:`, `- debt:` and `- obsolete:` in the head say what nobody can compute: see [How far a feature is](#how-far-a-feature-is).
- `- impact:` and `- usage:` in the head, `` answers `security` `` on a rule and a last section `Assessment` are how the maturity of the specs is written. They are optional, whole: never add them unasked, never delete those you find, and never take what they lack for something missing. Where the project runs `scrumia-maturity`, that module says how.
- Nothing else is allowed in the file. No ticket number, and nothing on what the rule used to be: git holds it.

## The criteria

They are written before the code, and become the tests. Each ends with `Test:` and the test that proves it; until one exists, `none automated` and how it is checked. What makes a criterion, and which cases to look for: [one test per criterion](../../rules/criteria-become-tests.md).

Before its colon, each names the rules it proves, so that anyone can tell what a criterion is there for:

```markdown
- `answer-comes-back` (nominal) proves `can-wait`, `constraint/one-write-queue.nothing-lost`: Given a parked question, when the person answers, then the agent gets it. Test: `an_answer_reaches_the_agent`.
```

- A name alone is a rule of this file, `kind/name.rule` one it includes. Any section but `Why`, and never another criterion.
- The rule has to become false when the criterion fails. One that proves nothing written: the rule is missing, or the criterion is of no use.
- A rule no criterion proves is allowed. The check counts them: look whether that is what you want.
- The examples of a contract name none.

## Gathering the rules

Past six or seven rules, nobody reads a list. Gather those that answer one question under a heading, the same one in every section that speaks of it:

```markdown
## Rules

- `holds-alone`: …

### asking: Asking a question

- `can-wait`: …

## Screen

### asking

- `waits-in-sight`: …

## Criteria

- `answer-comes-back` (nominal) proves `can-wait`: …
```

- The title is written once, where the group is first met. Later sections repeat the name alone, and keep the groups in the same order. What stands alone comes before the first group. `Why` and `Criteria` have none: a criterion is read with the rules it proves.
- A group is a subject the person would name, never a type: the sections already sort by type. Two lines at least, three to six groups.
- Each group has its line in the summaries: `` - `### asking`: Asking a question: what an agent may ask, and how it waits. ``

## Parents and parts

A feature with several screens, or more groups than one can hold in mind, is several features. Keep a parent above them:

- The parent names each with `- part:`, says why the whole exists and where it stops, and holds only the rules that are true of the whole. It needs no criterion.
- A part has one parent, in the same area. The person reads the short parent first, then opens a part, or lays it all flat: `scrumia spec show <parent> --flat`.
- Before adding a feature, look for the parent it goes under. Before adding a third neighbour with no parent, ask whether one is missing.

## How far a feature is

`scrumia spec state <feature>` says it, with what the next step lacks. It is computed: never write a state in a file, nor in place of the state of a ticket.

| State | What it takes |
|---|---|
| Draft | Something is missing to understand it |
| Complete for the product | Why, screens drawn and reached, criteria with a limit case, no question open about the product |
| Ready to build | A constraint, contract, data or technical note on how to build it, criteria that say how they are checked, no technical question open |
| Implemented | Built in at least one app |
| Obsolete | Still there, and meant to go |

Four lines of the head are written, because no count can tell:

- `- implemented: web, api` once the code is merged with the feature, in the same pull request. The names are the apps of `.scrumia/config.yaml`, or folders: `plugins/orders`. Only on a feature that is built itself, not on a parent whose parts are.
- `- debt: <what does not hold yet>` for a gap you know of in what is built: a constraint not followed, a conflict left as it is. One sentence a line. Remove the line with the gap. Unproved rules and checks by hand are counted alone: do not write them.
- `- draft: <what is still to settle>` when a person wants it kept as a draft though nothing is missing. Never write it yourself to delay. Remove it once settled.
- `- obsolete: <why, and what takes its place>` when a person decided it goes. Build nothing new on it. Delete the brick with its code.

## Why a shared brick exists

A constraint asks for something and gives nothing back on its own, so whoever meets it wonders what it is for, and drops it when it is in the way. A mechanism or a kind of data has the same trouble: it says how it works, never what it is for. Its `Why` comes first:

```markdown
## Why

- `protects`: Two questions asked at the same moment both reach the person. Without it the second erases the first, and nobody knows it was asked.
- `origin`: Seen in use: two agents wrote the inbox at once and one question was lost.
```

- `protects`, always, for a constraint: what is lost, broken or misled the day it is not followed, and for whom. True for every feature that includes it, and never the rule said again.
- `serves`, always, for a mechanism, a contract or data: who needs it, and what they can do thanks to it that they could not without. Not how it works.
- `origin`, for each of them, when it is written somewhere: the event, the decision, the law or the outside source, with the document that says it. Ask the person when they state the rule: it is the one moment somebody knows. Not found: leave the line out, the studio says it is missing. Never deduce it.

## Contracts and data

What two apps send each other is written before the code, by hand, in words that name no technology: no address, no protocol, no code number. The features that rely on it include it.

```markdown
# Place an order

- icon: handshake
- effect: changes
- provided: api
- called: web, mobile

## Why

- `serves`: The customer gets back an order to pay, or the reason why it is refused.

## Sends

- `lines` (list of data/basket-line, 1 to 100): What is in the basket.
- `discount-code` (text, 4 to 12, optional): A code they were given.

## Receives

- `order` (data/order): The order, to be paid.

## Refusals

- `out-of-stock`: An article is no longer there in the quantity asked for.

## Criteria

- `two-articles` (nominal): Given 2 coffees at 4.00, when the order is placed, then its total is 8.00. Test: `places_an_order_of_two_articles`.
- `last-one-gone` (limit): Given an article with 0 in stock, when it is ordered, then it is refused with `out-of-stock`. Test: none automated. Ordered from two windows.
```

- `effect` is `reads` when asking twice changes nothing, `changes` otherwise. The apps are those of `.scrumia/config.yaml`.
- Its criteria are its examples, and become tests on both sides. One goes well, and each refusal has its own.
- A kind of data is one brick, and says one of three things: its `Fields`, typed like those of a contract; its `Values`, an exact list where each value says what it means; or `- type:` in its head, for one value that is the same everywhere, such as an amount of money.

Every field says its type and its limits. One left out is an error, because each side would guess its own:

| Type | Written |
|---|---|
| Text, with its length | `text, 1 to 80` |
| Whole number | `integer, 1 to 999` |
| Exact number | `decimal, 0 to 9999.99, 2 decimals` |
| Exact list | `one of paid \| cancelled` |
| Yes or no | `yes or no` |
| Day, hour, moment with its time zone | `date`, `time`, `datetime` |
| What tells one from the others | `identifier` |
| Another kind of data, or several | `data/order`, `list of data/order, 0 to 50` |

Then `unique`, `optional` or both. Without `optional`, it is always there. Ask the person for a limit you do not know: how many at most, how long at most, what happens beyond. Never write a wide one to silence the check.

When you build one side:

- Its limits are checked where data come in, and each example is a test. The technology asks for a looser or a tighter type in the code or the database: take it, and say so where the code does it. What is sent keeps the limits of the contract.
- `scrumia spec contracts openapi`, or `graphql`, writes the standard file. Use it to generate types or a client. Never correct it by hand: correct the contract, and write it again.
- `params: contracts` of this module says which of the two this project uses. Read it with `scrumia-extends --settings`.
- An existing API nobody described: read the code to learn what it does, then ask what was meant. What the code does is not yet what was agreed.

## Where a brick stops

A line that only says what a brick does not cover goes under `Scope`, marked `(out)`, not under `Rules`: a rule asks for something, and this asks for nothing. Agents always read it; people find it folded.

```markdown
## Scope

- `not-the-board` (out): The board and its columns belong to `feature/github-tracking`.
- `every-page` (in): The header and the footer count as part of it, on every page of the site.
```

Write one only where somebody would plausibly go wrong: two things share a name, a neighbour does the next step, an agent has already added it. Name who owns what is left out. A list of all it is not teaches nothing and costs every reader.

## When one rule has to give way

A shared rule that does not suit one feature is not rewritten for everyone, and the feature does not quietly contradict it. The feature writes its own rule, and says in its heading which one it replaces:

```markdown
- uses: constraint/one-write-queue (store = "the inbox", things = "questions")
- overwrite: constraint/one-write-queue.nothing-lost (last-one-wins)
```

- `last-one-wins` is a rule of this file. The one it replaces stays true wherever else the brick is included.
- `scrumia spec show` no longer gives the replaced rule to whoever reads this feature. Replace its criterion too when it tested it.
- In the summaries, give the replaced rule a line of its own: a sentence that sums it up with others would still tell it.
- Two bricks read together that replace the same rule are an error: let one overwrite the other.
- Two rules that contradict each other without this line are a mistake to report, not a choice to guess.
- A replacement three features need is no exception: split the shared brick, or give it a parameter.

## The sketch

A fragment of HTML in `specs/sketches/`, drawn with the studio's pencil, or the project's own when it has a `specs/sketches/pencil.css`. Its classes: `box` a frame, `row` side by side with room between, `cols` columns, `btn` a button, `on` the chosen one, `dim` secondary. It shows what is on the screen and in what order, never a finished design.

- An element that draws a rule names it: `<p data-rule="nothing-lost">…</p>`, or `data-rule="kind/name.fact"` for a rule it includes. The studio numbers it and puts the sentence beside it.
- Name the rule on the whole place it concerns, never on its first word: the studio fills that place and frames it by its level. On a `.box`, or on what holds others, it reads as a card; on a line or a paragraph, as a section; on a `<span>`, as a detail.
- What the person already has without the feature takes `class="around"`: it shows grey, so what the feature brings stands out.

## The moves between screens

Two lines of the head, for a feature only, between `uses` and `sketch`. They include nothing: a move adds neither weight nor dependents.

```markdown
- leads: feature/ticket-page (a ticket is clicked)
- reached: start
```

- `leads`, as many as needed: from this screen one can go to that one, by doing what the parentheses say. Two ways to the same screen are two lines.
- `reached`, once: `start` where people arrive, `anywhere` when every screen offers it, as a menu does. Never write in `leads` what a menu already gives.
- You add, move or remove a link, a button or a menu entry that opens another screen: correct `leads` in the same change. A new screen needs one that leads to it.
- `scrumia spec sitemap` prints the screens from where people arrive, then those nothing leads to.

## The journeys

A journey is what one person goes through to get what they came for: `specs/journeys/<name>.md`.

```markdown
# Someone new finds the rules of a feature

- who: A developer who joined this week
- goal: Know what the inbox must do before touching it

## Steps

- `feature/home`: Unfolds the area and recognises the name.
- `feature/map.brick`: Reads the rules in order.
```

- Two steps at least, in order. A step names a feature, or one rule of that same feature, and says what the person does there, not what the screen shows.
- Write one when a goal takes several screens and losing the way would cost the person something. Not one per feature, nor one per path: a few that matter.
- `scrumia spec journeys` lists them, `scrumia spec journeys <name>` reads one with the move that leads to each step. Before changing where a screen leads, `scrumia spec show <feature>` names the journeys that cross it.
- The check warns when no written move offers a step. Either a `leads` is missing, or the product has a hole there: tell the person, do not write a move the screen does not have.

## The summary

People read a brick through its summary first: `specs/summaries/<language>/<kind>/<name>.md`, one line for one rule, or for several that say one thing. `specs/languages.md` lists the languages, the main one marked; a project without that file has no summary to keep.

You work from the rules, never from a summary: `scrumia spec show` does not print them. Open one only to write it.

```markdown
- `nothing-lost`: What is written at the same moment is kept.
```

- Plain, short sentences. Say the limits too. The summary of a shared brick speaks of no feature in particular.
- When you change a rule, correct its summary in the main language, then in each other one. A translation starts with the title, `# <title>`, and holds the same lines in the same order.
- After writing or correcting them, compare each line with its rules, then `scrumia spec reread <brick>`, with `--language <code>` when you did only one. Never run it to silence the check: it says somebody compared them.
- `scrumia spec languages` lists what is missing or late in each. A whole language to add is work for the smallest model, one agent for a few bricks, read again by another.
- Mark a rule `(essential)` after its name when, without it, the person loses something, is misled, or the feature is of no use. A few per feature.

## Before writing

1. The rule may exist already, in other words than yours. Say it in one sentence: `scrumia spec near <that sentence>`. One says the same: include its brick, or take it out of its feature into one that both include, and write nothing twice. Two that look alike may differ on purpose; when you cannot tell, ask the person. `find <words>` looks for the words themselves.
2. `scrumia spec show <brick> --view dev`: what it says, what it includes, and what was thought of and **not** approved.
3. `scrumia spec dependents <brick>`: what your change reaches. Read those features before changing a shared brick.
4. `scrumia-extends write-spec`: what the project's other modules ask of a spec. An empty table means nothing more.
5. Personal data, payment, a permission, or something that comes from outside? What it obliges or refuses is a rule, and a constraint when several features owe it. The questions to ask are those of [legal](../scrumia-feature/references/angles/legal/context.md) and [security](../scrumia-feature/references/angles/security/context.md); the files these pages describe belong to the other format. An obligation nobody checked is a question for the person, never a rule.

## When to make a brick

- A second feature needs the same rule: move it out, and include it from both.
- A shared brick says only what is true for **every** feature that includes it. This is the mistake conversions make: a rule true for one feature, moved into the shared brick, becomes false for the others.
- One reader, one feature: leave it where it is. Splitting further costs a jump and saves nothing.

## Where a brick belongs

What features share belongs as near to them as can be: to the only one that uses it, to the closest parent above several, or to their area. You never write that place: `scrumia spec places` works it out from who includes what, so it follows when a feature moves or when one more uses the brick.

- The check warns about a brick used in several areas. Read both uses. The same rule for everyone: `- generic: <why it is for the whole product>` in its head. Two things that only look alike: give each feature its own.
- A brick placed under one feature alone is a piece of it. Keep it apart only if it is worth reading alone.
- `generic` is for what is meant to be used anywhere from the start, whoever uses it today: writing it to silence the check hides the question.

## Converting a feature

1. Each file has its place:

| In the directory | In the brick |
|---|---|
| `index.md` | The title, `Why`, `uses`; its boundaries go under `Scope` |
| `business.md` | `Why`, `Rules` |
| `ux.md` | `Screen`, and `leads` |
| `api-contract.md` | A `contract` for each thing asked for, and the `data` it carries |
| `tech.md`, `archi.md`, `devx.md` | `Technical` |
| `legal.md`, `security.md` | `Rules`, or a constraint several features include |
| `qa.md` | `Criteria`; what is out of scope goes under `Scope` |
| `CHANGELOG.md` | Nowhere: git holds it |

2. Copy every rule and criterion, keeping its old identifier in square brackets: `` - `parked-in-order` (nominal) [AC-1, BR-q3] proves `in-order`: … ``.
3. Move out what other bricks already say, or what two features now share.
4. Have someone who did not write it compare both versions, rule by rule, looking for what was lost, weakened, invented or shared too far. Do not skip this: it finds something every time.
5. Delete the older directory and repoint what cited it.

## After writing

```bash
scrumia spec check
scrumia spec weigh <brick>
scrumia spec duplicates <brick>
scrumia spec places <brick>
scrumia spec state <feature>
```

`duplicates` names the sentences of this brick that may say what another says already. Read both: most pairs are two different things. The same thing: keep one, as above.

`state` says what the next step lacks: write it, or ask the person when it is theirs to say. Do not fill a gap only to change the state.

`weigh` counts the words once everything it includes is brought in. A part that is large and included by one feature only gains nothing from being apart.

Before merging beside other branches, `scrumia spec cross <branch> <other>` reports contradictions git merges without a word.

## Composition block

This module's contract with the rest of ScrumIA, for a project whose specs are composed. `scrumia-init` copies it verbatim into `CLAUDE.md`, under `## Specs contract`, and the other modules read it there.

```
specs_root: specs/bricks/
feature_index: feature/<name>.md
global_index: none, computed by `scrumia spec list`
acceptance_file: feature/<name>.md, section Criteria
ac_id_format: <brick>.<criterion-name>
changelog: none, git holds it
catalog: sections Why, Scope, Rules, Screen, Contract, Data, Technical
```

The criteria of a feature are its own and those of what it includes: `scrumia spec show <feature> --view test` gives both.
