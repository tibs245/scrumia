# One standard for every module

- icon: ruler
- impact: 3
- usage: 3

## Why

- `protects`: A team that wrote a module for itself could not share it without redoing it, so it would stay where it is. And whoever adopts a published module could not count on it having passed the same check as the others.
- `origin`: Settled in August 2026, when it was laid down that a module may live in a marketplace, in a folder shared between projects, or inside one: a lighter local version was turned down so that publishing a module stays a simple move.

## Rules

- `same-artefact-everywhere` [local-extension/BR-1]: A module is the same artefact in a marketplace, in a shared checkout and inside a project.
- `no-local-tier` [local-extension/BR-2, module-authoring/BR-3]: A module resolved outside a marketplace is held to the anatomy standard (`feature/module-anatomy`) unchanged: no local tier, no relaxed variant. A module that would fail the check in a marketplace fails it inside a project, for the same reasons. A looser local shape would make promotion a rewrite, and a rewrite is what nobody does.
- `no-exemption-for-the-owner` [module-anatomy/BR-10]: Every module the marketplace ships is checked, the one that publishes the checker and the audit included, and a finding on it is reported like any other: a standard its author does not meet is a recommendation.
- `no-sense-of-location`: The checker judges the tree it is handed and never asks where it sits. That blindness is what keeps the standard the same everywhere; a checker that gained a notion of location would need `no-local-tier` restated as a criterion of its own.
