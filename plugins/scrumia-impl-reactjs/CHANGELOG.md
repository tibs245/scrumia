# Changelog — scrumia-impl-reactjs

All notable changes to this module, on [Keep a Changelog 1.0.0](https://keepachangelog.com/en/1.0.0/).

## [Unreleased]

## [0.2.1] - 2026-12-30
### Fixed
- Claude Code 2.1.358 and later finds this module, installed and enabled, instead of reporting it absent.

## [0.2.0] - 2026-12-28
### Added
- `studio.json` — ScrumIA Studio shows this module's own guides in its documentation, and
  searches them.
- `studio.json` gives this module its `look`: the icon and the colour that tell its rules and
  its guides apart in the studio.
- `studio.json` — ScrumIA Studio lists the official documentation this module relies on, in
  its links and its quick search.
- `studio.json` — ScrumIA Studio says what this module is for, its commands and its settings, in
  English and in French (#490).

### Changed
- Wording: an app lists the module in its `modules`.
- **Breaking — the project override moves to `.scrumia/overrides/scrumia-impl-reactjs.md`,
  from `.scrumia/impl/scrumia-impl-reactjs.md`.** `.scrumia/impl/` and
  `.scrumia/practices/` only ever differed by a category of module that no longer
  exists, so they collapse into one directory
  ([ADR-0024](https://github.com/tibs245/scrumia/blob/main/docs/adr/0024-no-category-of-module.md)).
  A project with an override file must move it; left where it is, it is not read.
- Settings are read from this module's own `params:` through `scrumia-extends`, now a declared
  dependency; `settings.implementation.scrumia-impl-reactjs` is still read (#490).

### Fixed
- The example test cites a criterion by its name, `feature/checkout.empty-cart`, and the guide says
  the form is the one the project's specs give.
- A criterion is cited by its identifier, whatever form the specs module gives it, no longer by
  `AC-n` alone.
- The form and data rules give way to a module that refines them, for a form library or a
  server-state one. An app running both was told two opposite things.
- When end-to-end tests run is left to the project's development flow.

## [0.1.0] - 2026-08-13
### Added
- The `implementation` slot for React 19, plugged in app by app: Server Components by default, Actions and `useActionState` for mutations and forms, derived state calculated during render, behaviour-first component tests, feature-based structure.
- `scrumia-reactjs` — the routing index; `scrumia-reactjs-audit` — the audit against it.
- Six guides: components-and-props, state-and-derivations, control-flow, data-boundary, project-layout, testing.
- Four refusals (`D-01` through `D-04`) — each cites the React 19 docs passage that grounds it: `useEffect` for derived state, imperative DOM, effects where event handlers belong, unnecessary `"use client"`.
