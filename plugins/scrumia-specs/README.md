# scrumia-specs

The specs slot. A spec is a set of small files, **bricks**, that include each other by name:
a rule several features follow is written once, and changing it says which features it
reaches. Criteria have names, are written before the code that satisfies them, and become
the tests.

Projects that began with one directory per feature keep that format, which this module
still writes and reads. They move one feature at a time, when they want to:
[the guide](https://github.com/tibs245/scrumia/blob/main/docs/migrating-to-1.0.md).

A project with no specs yet starts with bricks. Whichever format, the module's contract is written into the project's `CLAUDE.md` by
`scrumia-init`, so every other skill reads it there rather than this module's file names.

## What it answers

Where a rule lives before it becomes code, and how to find it again without reading the
whole tree: a question gets the few sentences that answer it, and a ticket or a review the
minimum context it needs.

## What it refuses

- No rule written twice. A second feature needs it: it becomes a brick both include.
- No idea studied twice. What is submitted is first shown beside what is nearest, declined
  ideas included.
- No number for a rule or a criterion in composed specs: two branches would take the same one.
- No empty section to fill. A spec carries only what it has something to say about.
- No history inside a spec. A spec states current truth; what it used to say lives in git,
  never narrated in the file itself.
- No loading the whole specs tree to answer one question. `scrumia-specs-find`
  exists so a ticket or a review reads the minimum instead.

And where each feature has its directory:

- No fixed template. A feature carries only the files its activated angles demand —
  `index.md`, `qa.md`, `CHANGELOG.md` and `business.md` are the only mandatory four.
- No judgment left implicit. Whether a content-tested angle applies is decided by that
  angle's closed questions, each with the answer to take when unsure — and what was
  declined is reported, because an absence nobody can see was considered asserts nothing.
- No invented link vocabulary. An index's `Links` section uses nine fixed keys; four of
  them are structural and validated on both sides.

## What it ships

| Skill | Role |
|---|---|
| `scrumia-brick` | The format a new project starts with. Writes, changes or converts a spec made of bricks under `specs/bricks/`: one rule in one place, included by name. Also the moves between screens and the journeys people take. |
| `scrumia-feature` | For the per-feature format. Creates, updates or audits one feature — the angle catalog, not a fixed template. Ships eleven angles, each with its questions, template and checklist. |
| `scrumia-specs-find` | Finds the feature that owns a rule, traces dependencies between features, or loads the minimal context a ticket needs. |
| `scrumia-specs-setup` | Installs the specs tree, in the format the project has or will have, and hands `scrumia-init` this module's composition line. |
| `scrumia-proposal` | Decides what to do with something no ticket asked for, and keeps ideas tied to the specs, declined ones included. |
| `scrumia-decision` | Records a question and its answer, answer first, finds what was already settled, and tells agents at work what changed. |
| `scrumia-spec` | On PATH, deprecated: the former name of `scrumia spec`, which reads, checks and changes composed specs. Without the `scrumia` command, or with one too old, it says how to get it. |
| `/feature` | Slash command — loads the skill of the project's format and passes its argument through. |

## Settings it reads

Under this module's own `params:` in `.scrumia/config.yaml`: `root`, where the specs live,
`specs/bricks` for composed specs, read by `scrumia-specs-setup` at install time — no other skill in this module reads it back.

`compare.model` and `compare.address` say which model notices that something is already
written, and where it answers: any address that serves OpenAI-compatible embeddings. Unless
the project says otherwise, it is `voyage-4-nano` on the machine, through Ollama; `none`
compares words. An address elsewhere receives the text of the specs, and its key is read from
`SCRUMIA_MODEL_KEY`, never from the project. Without a model everything works, and the answer
says that words were compared.

For the per-feature format, `params.angles`: one key per content-tested angle, valued
`always`, `context` (the default) or `never`. It overrides that angle's activation
questions for the whole project; the mandatory four ignore it.

## What it expects to find

Specs living in-repo, next to the code, not in a separate repository. For composed specs,
the `scrumia` command, installed apart: the skills run `scrumia spec`. For the per-feature format, a global index at
the root of `specs_root` — `scrumia-specs-find` falls back to walking the tree and reports
the gap if it is missing.
