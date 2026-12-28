# On the site, every string exists in every language

- icon: languages
- impact: 2
- usage: 3

## Why

- `protects`: A visitor who reads one language meets a hole where the other shows a sentence, and nobody on the team is told. Whoever maintains the site also keeps translating sentences that no page shows any more.
- `origin`: For the unused texts: they only raised a warning at first, and one stayed there unnoticed until it was deleted. The warning then became a failure.

## Scope

- `shared-strings-not-checked-for-leftovers` (out): The leftover check stops at page-level keys. Chrome strings (`common.json`) are shared across pages and some are read by the builder rather than through a template token (`mod_no_slot`, taken from `labels` by `module_specials`), so the check would fail on a string in use. Left open on purpose.

## Rules

- `same-keys-in-every-language` answers `observability`: The strings of every page are loaded from `site/i18n/<lang>/`, through the same `load_strings` and `render` path. A key present in one language and absent in another fails the build of `tools/build_site.py`.
- `leftover-string-fails` answers `maintainability`, `observability`: A page-level string that no template reads fails the build too, in whichever language carries it.

## Assessment

- `maintainability` (treated): The scope says unused texts shared by all pages are not checked. Probability 2.
