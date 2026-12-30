---
name: scrumia-maturity-setup
description: Sets up the optional evaluations of the specs in a project — which aspects to look at, which areas, and the project's own aspects. Use it after adding scrumia-maturity, invoked by scrumia-init or by hand, or to check what is switched on.
---

# Choosing what to look at in the specs

Writes the settings of this module. Run again, it checks and overwrites nothing.

**Everything here is optional.** What a spec must say is asked by the specs module and does not
change. An aspect switched on holds back no ticket, no step and no agent, and adds no debt. Say
so to the person first: it is what makes every answer below a free choice.

## Step 1 — Look at what is there

```bash
scrumia-extends --settings tibs245/scrumia:scrumia-maturity
```

Use the key the project declares under `modules:` in `.scrumia/config.yaml`; its source may differ.

| What you find | What to do |
|---|---|
| The module is not declared | Say so, and offer to declare it with `scrumia-compose` of `scrumia-core`. Write nothing before |
| No `specs/bricks/` directory | These evaluations read composed specs only. Say so and stop |
| `aspects` is already there | Write nothing over it. Say which are on, which are off, and which of the ten are not listed and therefore off. Change only what the person then asks for |
| No `aspects` | Go on |

`scrumia spec check` tells whether the engine answers. When it is missing,
[here is how to install it](https://github.com/tibs245/scrumia/blob/main/docs/studio.md#installing-it).
Go on: the settings can be written without it, but nothing shows until it is there.

## Step 2 — Ask three things

One message, with the ten aspects and their question, from
[what each aspect asks](../../guides/what-each-aspect-asks.md):

1. **Which ones to switch off?** All are on to begin with. Suggest one only for a reason you can
   see in the project: `accessibility` where nothing has a screen, for example.
2. **Which areas to measure?** Give those of `specs/areas.md`. Without an answer, all of them, and
   no `areas` line is written.
3. **Any aspect of its own?** A short name, and the question it asks in one sentence.

No answer is a valid answer: write them all on.

## Step 3 — Write

Under this module's key, all ten each time, so that switching one off is changing a word:

```yaml
    params:
      aspects:
        contracts: true
        duplication: true
        security: true
        observability: true
        performance: true
        reliability: true
        maintainability: true
        personal-data: true
        accessibility: true
        errors: true
```

`false` for those switched off. An aspect of the project's own is its name and its sentence:
`dark-mode: "Does each screen stay readable in the dark?"`. Areas go beside `aspects`:
`areas: ["Orders"]`. Touch no other line of the file. The rest is in
[setting it up](../../guides/setting-it-up.md).

## Step 4 — Check, and hand over the line

Run `scrumia-maturity --no-bugs`: it lists the bricks measured, and names an area no feature hangs
from. Correct a mistyped area with the person.

Give `scrumia-init` this module's line for `CLAUDE.md`:

`Optional evaluations of the specs, with scrumia-maturity. They hold back nothing: never treat one as a requirement.`

## Step 5 — Report

- What is on, what is off, the areas, and what was already there.
- The views now show in ScrumIA Studio: a card on the page of each feature, and the risk analysis.
  Its settings switch an aspect on or off.
- Without a tracker module, stability is unknown and everything else works:
  [what shows without a tracker](../../guides/without-a-tracker.md).
- Next, if the person wishes: `scrumia-maturity-assess` on one feature. Most points will read “not
  analysed” until then, and that is no fault.
