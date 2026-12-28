# Choose the modules of a project

- who: A visitor of the site
- goal: Leave with a composition that fits their project

## Steps

- `feature/site-hero.reading-order`: Reads what this is, and goes on.
- `feature/site-composer.implementation-is-per-app`: Chooses a module for each need, and sees what an empty one costs.
- `feature/site-module-pages.two-sections-two-forms`: Checks what one module plugs into before installing it.
- `feature/site-start-page.one-step-one-action`: Installs, step by step.

## Alternative `reads-on-first`: They want to see how it runs before choosing

- after: `feature/site-hero.reading-order`
- `feature/site-run-horizon.the-section`: Sees the seven steps, and which three are a person's.
- `feature/site-slot-index.the-section`: Sees what this very project answers to each question.
- rejoins: `feature/site-composer.implementation-is-per-app`

## Failure `nothing-fits`: No module covers one of the needs

- after: `feature/site-composer.implementation-is-per-app`
- `feature/site-composer.empty-is-an-offered-option`: Leaves it empty, and reads what its absence costs.
- rejoins: `feature/site-module-pages.two-sections-two-forms`
