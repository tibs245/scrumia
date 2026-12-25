# The plugin has its own emoji and its prose on the marketplace page

- icon: smile

## Criteria

- `emoji-and-prose` (nominal) [AC-5, AC-7]: Given the plugin's entry in `site/modules.json`, when it is read with the site's i18n files, then its emoji is distinct from every other module's, and the files for both `en` and `fr` carry the prose the marketplace page reads. Test: `tools/build_site.py` refuses a missing or reused emoji; the prose is read in both languages.
