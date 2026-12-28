# Setting it up

Everything this module offers is optional. Setting it up asks nothing more of the specs, and
removing it breaks nothing: what is already written in them stays valid.

The skill `scrumia-maturity-setup` writes these lines for you. In `.scrumia/config.yaml`:

```yaml
modules:
  "tibs245/scrumia:scrumia-maturity":
    params:
      aspects:
        contracts: true
        duplication: true
        security: true
        observability: true
        performance: false
        reliability: true
        maintainability: true
        personal-data: true
        accessibility: true
        errors: true
        dark-mode: "Does each screen stay readable in the dark?"
      areas: ["Orders", "Payments"]
```

## `aspects`

- `true` switches an aspect on. `false` switches it off: it is neither asked, counted nor shown,
  and what the specs already say of it stays in them.
- One that is not listed is off.
- An aspect of your own takes a name in lowercase letters, digits and hyphens, and a sentence
  that says what it asks. Changing it is done in the file; the studio only has switches for the
  ten built-in ones.
- Without `aspects`, the module is not set up and nothing shows.

## `areas`

The areas to measure, as `specs/areas.md` names them: a list, or a text with commas. Without it,
all are measured. A shared brick is measured when a measured feature includes it. An area no
feature hangs from is named, because a typing mistake there would hide everything.

## Where to see it

- In ScrumIA Studio: the card of a feature, the risk analysis and the settings of the module.
- In a terminal: `scrumia-maturity` for all bricks, `scrumia-maturity feature/<name>` for one.
