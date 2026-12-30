---
name: scrumia-extend
description: The ScrumIA extension protocol — how a main skill opens a register, how any module contributes directives to it as pure data, and how scrumia-extends renders the table an agent picks from. Load it before writing or changing a module's extends.json, registers.json, dependencies.jsonl, studio.json or bricks/, or before adding an extension point to a skill.
---

# Extending a skill

A main skill states a **description** and a **goal**, and stops there. What it must
actually apply — the principles, the norms, the methods, the refusals — is not written
inside it. It is contributed by whichever modules the project runs, and assembled at the
moment the skill needs it:

```bash
scrumia-extends implement            # every directive that extends `implement` here
scrumia-extends implement --app api  # …plus the ones that app's own modules add
```

The skill gets a table. It takes what the task needs. Nothing about that table is written
into the skill, so a project that runs different modules gets different directives from
the same skill, and adding a module changes what the skill applies without editing it.

## The data a module may ship

All of it sits at the **module root**, next to `.claude-plugin/`. It is all pure data:
no path outside the module, no condition, no prose that instructs. A module ships the ones
it needs and omits the rest — omitting everything is a valid module.

The first two are JSON because they are keyed — a register groups its directives, and the
key is written once. The third is JSONL because it is a flat list, where a grouping key
would have nothing to group.

| File | Answers | Shape |
|---|---|---|
| `registers.json` | which registers this module **opens** | register → `{ skill, purpose }` |
| `extends.json` | what this module **contributes** | register → array of directives |
| `dependencies.jsonl` | what this module **runs** | one `<source>:<name>` per line |
| `studio.json` | which parts of ScrumIA Studio it **configures** | part → its settings |
| `bricks/` | spec bricks a project may **include** | `<constraint\|data\|mechanism>/<name>.md` |

### `registers.json` — what this module opens

A **register** is a named extension point. Opening one is a promise: this module has a
main skill that will ask for the register's directives and apply them.

```json
{
  "implement": {
    "skill": "scrumia-ticket",
    "purpose": "Write the code that satisfies a ticket's acceptance criteria"
  }
}
```

The register vocabulary is **open**. It is not a list this module owns and hands out: it
is the union of what every installed module opens, which is why a new module can introduce
a register nobody had, and why `scrumia-extends --list` is the only honest answer to
"which registers exist here".

### `extends.json` — what this module contributes

The keys are register names. **Nothing here names a consumer.** A module that contributes
SOLID does not know, and must not encode, which skill will read it — that is the whole
point, and it is why the same fragment reaches implementation, review and audit without
being written three times.

```json
{
  "implement": [
    { "name": "Single Responsibility",
      "type": "norm",
      "when": "required",
      "summary": "One reason to change per unit — where a responsibility is cut, and where it is not",
      "read": "skills/scrumia-solid-principles/guides/01-srp.md" }
  ]
}
```

| Field | Means |
|---|---|
| `name` | what the directive is called, as a reader would name it |
| `type` | `norm` (a rule that governs), `method` (a way of working that is offered), `refusal` (something this module forbids), `reference` (context, governs nothing) |
| `when` | `required` — applies to every unit of work in scope; `optional` — offered, the agent decides |
| `summary` | one line, what the fragment *says*, not what it is about |
| `read` | the fragment's path **inside this module**, resolved by the tool at print time |

`type` and `when` are open vocabularies too — an unknown value is printed as written
rather than rejected. What is *not* open is `read`: a path that leaves the module is
refused by `tools/validate.py`, for the reason
[ADR-0018](https://github.com/tibs245/scrumia/blob/main/docs/adr/0018-modules-reach-by-name.md)
gives. Name a file, never a folder, with the same capitals as the file: in a module that a person
has to read first, any directive that reads something else than a file they were shown is refused.

### `dependencies` in `plugin.json` — the modules this one comes with

The plugin schema's own field, a list of module names from the same marketplace. Installing
the module installs them, and declaring it declares them, in the same scope. It is for a
preset, whose job is to bring a stack: a module that only runs another's command names it in
`dependencies.jsonl`, below.

### `studio.json` — what this module shows in the studio

What needs code is part of the studio and stays asleep until something asks for it; a module
only says which part it wants, and with what. Nothing here is executed. The parts that exist:

| Part | Shape |
|---|---|
| `links` | name → address, `http://` or `https://` only |
| `tickets` | `from`: where they are read, `github` today; `shown`: `board` or `sprints` first |
| `documentation` | title → a folder or a `.md` file inside this module |

Beside them, `look` tells this module from the others wherever the studio names it:
`{ "icon": "flask-conical", "colour": "pink" }`. The icon is one of those
`scrumia spec icons` lists; the colour is teal, red, blue, ink, violet, gold, pink, green or
slate. A person may choose others for themselves.

```json
{
  "links": { "Kotlin documentation": "https://kotlinlang.org/docs/" },
  "documentation": { "Kotlin rules": "rules" }
}
```

A module also says what it is for, so that a person can choose it, set it up and find its
commands without opening a file:

| Key | Shape |
|---|---|
| `about` | `says`: one short sentence; `group`: `work`, `code`, `quality`, `interface` or `mobile` |
| `commands` | name → `says`, what one wants to do with it; `group`: `start`, `ticket`, `review`, `quality` or `setup`; `with`: what follows the command, `<ticket>` |
| `settings` | path under this module's `params:` → `says`; `kind`: `text`, `number`, `switch` or `choice`; `usual`: what holds when nothing is written; `among`, for a choice: value → sentence |
| `words` | language → each sentence above in that language |

Name only the settings a person can fill in with one value: a list or a table is changed in
the file. A setting named here is one a skill really reads, through `scrumia-extends --settings`.

```json
{
  "about": { "group": "quality", "says": "Write the test before the code." },
  "commands": { "scrumia-tdd-audit": { "says": "Check the tests", "group": "quality", "with": "<folder>" } },
  "settings": {
    "ac_mapping": {
      "says": "When a criterion must have its test",
      "kind": "choice",
      "usual": "strict",
      "among": { "strict": "At every commit", "loose": "At review" }
    }
  },
  "words": { "fr": { "Check the tests": "Vérifier les tests" } }
}
```

A project asks for the same parts for itself, under `settings.studio` in
`.scrumia/config.yaml`; an address that only holds on one machine goes in
`.scrumia/config.local.yaml`, and a page exported from the studio leaves it out. A page
of documentation is Markdown already on the machine: a path that leaves the module, or the
project when the project names it, is refused and named. A part the
studio does not have is named on its screen and the rest shows, so a module may ask for one
that is newer than the reader's studio.

### `bricks/` — specs this module brings

A project whose specs are composed of bricks includes one by the module's name:
`- uses: scrumia-kotlin:constraint/null-safety`. The text is read from the installed module
each time and never copied. Inside the module, one brick includes another by its plain name.
Ship a constraint, a data or a mechanism, never a feature: what the product does is the
project's to say.

### `dependencies.jsonl` — what this module runs

The outward edges, declared by the caller rather than inferred from prose. One record per
line, because the content is a list and nothing else — a wrapper object around a single
array would be ceremony, and a line-per-entry file appends cleanly and diffs as one line:

```jsonl
"tibs245/scrumia:scrumia-board"
"tibs245/scrumia:scrumia-pick-model"
```

A line is a published name. An object carrying one under `run` is accepted too, so a
second field can arrive later without every module's file changing shape at once.

`runs` lists the published names this module executes, each **qualified by its source** —
`<source>:<name>`, where the source is the marketplace the publishing module ships from
(`owner/repo` for a GitHub marketplace). The qualification exists because PATH is one flat
namespace shared with every enabled plugin: a bare `scrumia-board` says *which command*
and never *whose*, so two marketplaces publishing the same name resolve first-come, with
nothing to notice it.

**What is executed stays the bare name.** A skill runs `scrumia-board`, exactly as
[ADR-0018](https://github.com/tibs245/scrumia/blob/main/docs/adr/0018-modules-reach-by-name.md)
says; the source is a claim to check, not something to invoke. Qualifying it does not name
a module either — the dependency is still the name, not whoever publishes it this month;
what is added is *from which marketplace*, which is the thing that stays true when the
publishing module is renamed or replaced.

**Registers are not declared here.** A module that opens one has already said so in
`registers.json`, and that declaration *is* the promise to consult it — restating it as a
dependency would be a second list that must agree with the first and eventually will not.
Every register a module opens must appear in one of its own skills as
`scrumia-extends <register>`; `tools/validate.py` greps for exactly that, because a skill
that opens an extension point and never asks reads as covered and applies nothing.

`scrumia-extends --check` fails on a name nothing publishes, on a name whose actual
publisher ships from a different source than the one declared, on two modules opening the
same register, on a declaration two distinct modules both answer, and on a contribution to
a register nobody opens — that last one being the silent case:
directives that will never be printed, and nothing else would ever say so. An unqualified
entry is reported without failing: this repository's own validator refuses one, but a
consuming project is not blocked by another author's laxness. A publisher that declares no
repository makes the source *unchecked*, reported as such and never as a match.

## Where the module contributing this may live

Nowhere in this protocol does it matter. A module contributes the same files and
gets the same rows whether it sits in a marketplace, in a directory of checkouts shared
between a person's projects, or at `.scrumia/modules/<module>/` inside one project — and
the anatomy standard is the same in all three, which is what makes moving between them
free. The project declares which one it comes from, keyed `<source>:<module>`, and
`scrumia-extends --modules` reports where each declaration actually resolved from.

Writing the extension locally first is therefore the cheap path, not a draft of the real
thing. The rules are
[`local-extension`](https://github.com/tibs245/scrumia/blob/main/specs/bricks/feature/local-extension.md)'s.

## One fragment, several registers

A fragment is a file with **one scope, one purpose**: one principle, one method, one
refusal. That is what lets the same file appear under `implement`, under `review` and
under `audit` with a different `type`, a different `when` and a different `summary` each
time — the fragment states the rule once, and each register says what that rule *does*
there.

Splitting a skill into fragments is therefore not cosmetic. A guide that covers three
principles can only ever be contributed as a whole, to every register at once, at whatever
obligation level fits the loosest of the three.

## Where the order comes from

`scrumia-extends` prints project-local rows first, then the ones the app's own modules
contribute, then the project-wide ones; `required` before `optional` within a tier, then
alphabetical. **A module never ranks itself.** The precedence is the project's
composition — which modules it runs, and which of them it runs for which app — so
"specific beats generic, and a project override beats both" is expressed where the project
can see and change it.

A project adds its own rows in `.scrumia/extends.json`, same shape as a module's, read
first. That is how a house rule wins without forking the module it disagrees with.

## What the table does not do

**It does not arbitrate.** Two directives whose prose contradicts each other are both
printed, in the stated order, because a generator cannot read English. What changed is
that they are now visible in one place, which they never were when each lived in a
different module's prose.

**It does not resolve a slot.** Nothing here decides *which* module answers a question:
every module the project runs contributes, and the agent reads the whole table. There is
no lookup from a verb to a module, which is the thing
[ADR-0009](https://github.com/tibs245/scrumia/blob/main/docs/adr/0009-documented-composition.md)
rejected.

**It computes nothing that is stored.** There is no built artefact, no digest, no drift
gate — the table is produced when asked and thrown away. Nothing can be stale, and nothing
has to be committed after adding a module.

## Adding an extension point to a skill

1. Add the register to the module's `registers.json`, naming the skill and its purpose.
2. In the skill, at the step where the directives apply, run
   `scrumia-extends <register>` — with `--app` or `--path` when the work is an app's —
   and state that the rows are applied, `required` first.
3. Leave `dependencies.jsonl` alone — it lists names this module *runs*, not registers.
   A register you open belongs in `registers.json` and nowhere else.
4. Run `scrumia-extends --check`, then this repository's validator if you are working in
   it — step 2 is checked by a grep, not by a declaration.
