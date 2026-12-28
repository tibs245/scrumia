# The plugin has its own emoji and its prose on the marketplace page

- icon: smile
- impact: 1
- usage: 3

## Why

- `protects`: Visitors to the marketplace page confuse two modules that show the same picture, and those who read the other language find a module with nothing that says what it is for.

## Rules

- `an-emoji-of-its-own-and-both-languages`: A module's entry in `site/modules.json` carries an emoji no other module uses, and the site's `en` and `fr` files carry its prose.

## Criteria

- `emoji-and-prose` (nominal) [AC-5, AC-7] proves `an-emoji-of-its-own-and-both-languages`: Given the plugin's entry in `site/modules.json`, when it is read with the site's i18n files, then its emoji is distinct from every other module's, and the files for both `en` and `fr` carry the prose the marketplace page reads. Test: `tools/build_site.py` refuses a missing or reused emoji; the prose is read in both languages.
