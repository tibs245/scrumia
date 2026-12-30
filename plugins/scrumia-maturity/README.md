# scrumia-maturity

Optional evaluations of composed specs: which subjects were thought of, which were left out on
purpose, and how much each gap could cost.

**Nothing here is required.** What a spec must say is asked by `scrumia-specs`, and stays the
same with or without this module. An aspect nobody looked at, one ignored on purpose or a high
risk is no error and no debt. It holds back no step and no ticket, and stops no agent.

## What it answers

- Did anyone think of security, errors or personal data for this feature? Each project chooses
  its aspects, and adds its own.
- Which gaps did we accept, why, and how serious would it be if one went wrong?
- Has the text changed since a person last confirmed the assessment?
- Which features had bugs in the last 120 hours?

## What it refuses

- To count something nobody looked at as a low risk. It is shown as not analysed.
- To add an accepted gap to the debt of a feature. The two are counted apart.
- To write an assessment before a person confirms it.
- To say a feature is stable when the tickets could not be read.
- To ask again for what the specs already require, such as criteria or a reason to exist.

## What it ships

| What | Role |
|---|---|
| `scrumia-maturity-setup` | Skill. Writes the settings: every aspect on, then the ones you switch off, your areas and your own aspects. |
| `scrumia-maturity-assess` | Skill. Reads a brick or a feature aspect by aspect, proposes an assessment, and writes it once you confirm. |
| `scrumia-maturity` | Command on PATH. `scrumia-maturity [<brick>] [--json] [--no-bugs]` gives what the studio shows; `scrumia-maturity confirm <brick> <who>` writes who confirmed. |
| [`guides/setting-it-up.md`](guides/setting-it-up.md) | The settings, and what each one changes. |
| [`guides/what-each-aspect-asks.md`](guides/what-each-aspect-asks.md) | The ten aspects: the question, a rule that answers it, when it does not matter. |
| [`guides/the-written-format.md`](guides/the-written-format.md) | What is written in a brick, with a filled example. |
| [`guides/how-levels-are-computed.md`](guides/how-levels-are-computed.md) | The spec risk, what counts as not analysed, and stability. |
| [`guides/without-a-tracker.md`](guides/without-a-tracker.md) | What shows when no ticket can be read. |
| [`templates/assessment.md`](templates/assessment.md) | The lines of an assessment, to fill. |
| [`templates/bug.md`](templates/bug.md) | A bug ticket with its two optional lines. |

ScrumIA Studio shows the views once the module is set up. It ships them itself; this module only
says what to look at.

## Settings it reads

Under this module's own `params:` in `.scrumia/config.yaml`: `aspects`, one switch per name, or a
sentence for an aspect of your own; `areas`, optional. Without `aspects` nothing shows.

## Its CLAUDE.md line

`Optional evaluations of the specs, with scrumia-maturity. They hold back nothing: never treat one as a requirement.`

## What it expects to find

Composed specs in `specs/bricks/`, and the `scrumia` command, [installed](https://github.com/tibs245/scrumia/blob/main/docs/studio.md#installing-it)
apart: without them the command says what is missing. A tracker the project composes, such as
`scrumia-github-project`, is optional. Without one, only stability is unknown.
