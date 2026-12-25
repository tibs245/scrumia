# On the site, every string exists in every language

- icon: languages

## Rules

- `same-keys-in-every-language`: The strings of every page are loaded from `site/i18n/<lang>/`, through the same `load_strings` and `render` path. A key present in one language and absent in another fails the build of `tools/build_site.py`.
- `leftover-string-fails`: A page-level string that no template reads fails the build too, in whichever language carries it.
- `shared-strings-not-checked-for-leftovers`: The leftover check stops at page-level keys. Chrome strings (`common.json`) are shared across pages and some are read by the builder rather than through a template token (`mod_no_slot`, taken from `labels` by `module_specials`), so the check would fail on a string in use. Left open on purpose.
