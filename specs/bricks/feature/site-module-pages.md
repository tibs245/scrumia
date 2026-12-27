# The page of each module

- icon: files
- area: The site
- uses: constraint/site-both-languages
- uses: constraint/site-tokens-only
- uses: constraint/site-absence-in-words (thing = "A register a module opens and nobody contributes to", words = "no contribution")
- reached: start
- sketch: sketches/site-module-pages.html
- implemented: site
- impact: 3
- usage: 2

## Why

- `value`: For a visitor evaluating one module, come from a link, a search or a mention of its name: a page of its own saying what it does, what it depends on and how to install it, without wading through the others. A module a visitor cannot find is a module they cannot adopt.
- `search-surface`: One page per module and per language is what a search engine can index and rank one by one, instead of one marketplace page competing for every query.
- `measure`: Not instrumented today: neither traffic nor search ranking per module is tracked.

## Scope

- `presents-does-not-define` (out): What a module is and what it owes belong to `feature/modular-composition`, its Business parent. This feature decides how one is shown and adds no rule.
- `site-mark-is-not-a-module-emoji` (out): The emoji of the site's own favicon is not the concern of `site/modules.json`. That it reuses a module's glyph is a coincidence for the designer to settle, not a second declaration.
- `design-is-not-decided-here` (out): The template carries the structure and the tokens and no design decision: the look of the page belongs to the site's redesign.

## Rules

### pages: Which pages exist

- `the-manifest-enumerates`: A module is on the site because it is in `.claude-plugin/marketplace.json`, what a user installs from: a page the manifest does not know would be a page nobody can install. The build knows neither the number of modules nor the number of languages.
- `generated-not-written` answers `duplication`: One page per module per language, generated from one template. Prose is the only thing written by hand, one file per module per language, and the only thing that exists twice.

### facts: Where the facts come

- `english-only-facts-stay-off-the-prose`: The manifest is English-only, so it gives facts and never prose: a module's description comes from the i18n file, not from the manifest's `description`, or a French page would carry an English sentence the build cannot see.
- `skills-named-not-described`: A page names a module's skills and stops there: their descriptions live in an English-only frontmatter, which whoever installs the module already gets.

## Screen

### shown: What a page shows

- `two-sections-two-forms`: What a module plugs into is a table (register, direction, module), because the data is tabular, in the existing `.table-wrap`; what it goes well with is one prose sentence with inline links and no list. Two adjacent lists would hide that they answer different questions: whom the module mechanically connects to, and what to install beside it. Each may vanish alone.
- `absence-drawn-as-an-empty-slot`: A register nobody fills is drawn as `feature/site-slot-index` draws an empty slot, dashed leader and `--text-faint`, not with the gap idiom reserved for a degradation: an unfilled register is an answer, not a loss.
- `module-names-in-text-colour`: Module names in both sections are `--text` at rest and `--accent` on `:hover` and `:focus-visible`, never accent at rest: several links in a block that already spends an accent rule is the inflation of pointing `design/identity.md` refuses.
- `no-module-card`: Neither section draws a module as `module-card`: a reference would be drawn heavier than the module the page is about.

### links: Links to each module

- `reached-from-index-and-reference`: Every module card of the index page and every module heading of the reference page links to the module's own page: being in the sitemap is not a way in.

## Data

### facts

- `from-the-manifest` answers `contracts`: Which modules exist, their name, version and tags come from `.claude-plugin/marketplace.json` and are never retyped.
- `from-the-skills-directory`: The skills are the `plugins/<name>/skills/*/SKILL.md` files: a count would go stale and a hand-written list would lie.
- `from-the-name`: The install command and the source link are derived from the name, one rule for every page.
- `from-the-declarations`: What a module plugs into is derived from every `plugins/*/registers.json` and `extends.json` of the whole marketplace, so a module this repository does not run still shows its connections.
- `from-modules-json`: The emoji, the slot and the names in `pairs_with` are language-neutral and live in `site/modules.json`, keyed by plugin name.
- `from-the-prose`: Everything else, the reason for each pairing included (`pairs_with`), comes from `site/i18n/<lang>/modules/<name>.json`.

## Technical

### pages

- `language-root`: Module pages do not sit at their language root. `@root` leads back to the site root and `@lroot` to the language root, for the shared chrome's links; `@lroot` is empty on the pages at that root, so their output does not change.
- `in-the-sitemap`: Both language addresses of every module page are in `site/sitemap.xml`.
- `build-input-in-the-published-tree`: `site/modules.json` is data, not a page. It sits in the published tree because Pages serves `site/` alone and the build has no staging step.

### links

- `links-computed` answers `maintainability`: `@modlink_<name>` is computed in `build()` from the same list of modules as `@emoji_<name>`, and passed to every page, `reference.html` included. No template types a `href="modules/…"`, and the names of `pairs_with` become links the same way, never typed into the prose, so a name that does not resolve fails the build: the string an author could get wrong lives in one expression.
- `cards-still-hand-written` answers `maintainability`: The content of the module cards on the index page is hand-written per module; only the URL each points to is generated.

### build: What the build checks

- `not-in-the-manifest` answers `contracts`: The emoji and the slot are not in `marketplace.json`: `claude plugin validate --strict`, the mode a marketplace author is told to run in CI, rejects an unknown field, and a repository whose product is a marketplace does not ship a manifest that fails it. A guard that compares both files keeps the source single, not the location.
- `silent-gap-becomes-a-red-build` answers `observability`: The build fails on a manifest plugin with no i18n file in either language, an i18n module file naming no plugin, a plugin missing from `site/modules.json`, an entry there naming no plugin, and an emoji used twice.
- `pairs-are-checked` answers `observability`: The build fails on a `pairs_with` naming a module absent from the marketplace or the declaring module itself, and on a module with `pairs_with` names whose i18n file has no `pairs_with` prose in either language. That prose is read directly and declared as consumed (`preused`), because the section must vanish for a module with nothing to say.
- `facts-escaped` answers `security`: Names from the manifest and the skills tree are HTML-escaped before entering markup: harmless today, since every entry is written here and gated by `tools/validate.py`, and required the day the marketplace takes an outside contribution.
- `broken-strings-reported-once` answers `errors`: A string file that does not parse is reported once, as an `error:` line, never as a traceback.
- `root-is-read-at-call-time`: `load_extends_map` resolves against `ROOT` as it is when called. The extension figure of the home page reads the real repository's `plugins/` instead, passed explicitly under a name that says so.
- `whole-marketplace-for-a-module-page`: `load_extends_map` takes the list of modules it walks: the figure of `feature/site-extends-map` passes this repository's composition, a module page passes every plugin of the marketplace. Reading the composition here would show no connection for modules that do declare one.

## Criteria

- `one-template-one-source` (nominal) [AC-1] proves `generated-not-written`, `the-manifest-enumerates`, `from-the-manifest`, `from-the-name`: Given the marketplace manifest and the modules it declares, when the site is built for English and French, then one page per module per language is in the published tree with the facts derived from the manifest (install command, source link), there is one `site/templates/module.html` and not one per module, and neither the number of modules nor of languages appears in the builder. Test: `tools/test_build_site.py`, `test_ac1_one_page_per_plugin_per_language`.
- `gap-in-the-prose-fails` (limit) [AC-2] proves `silent-gap-becomes-a-red-build`, `constraint/site-both-languages.same-keys-in-every-language`, `constraint/site-both-languages.leftover-string-fails`: Given a string the template needs in one language and absent in the other, a manifest plugin with no i18n module file in either language, an i18n module file naming no plugin, or a page-level string no template references, when the site is built, then the build fails for each. Test: `tools/test_build_site.py`, `test_ac2_guards`.
- `one-file-declares-the-emoji` (nominal) [AC-3] proves `from-modules-json`, `silent-gap-becomes-a-red-build`, `not-in-the-manifest`: Given a module's emoji, when the build reads it, then `site/modules.json` is the only source that assigns it, the manifest, the templates and the i18n files restating none, and every module's emoji is distinct; given a plugin with no entry there, an entry naming no plugin or an emoji used by two modules, then the build fails. Test: `tools/test_build_site.py`, `test_ac3_one_file_owns_the_emoji`.
- `sitemap-covers-the-pages` (nominal) [AC-4] proves `in-the-sitemap`: Given the generated module pages, when `site/sitemap.xml` is read, then both language URLs of every module are in it. Test: `tools/test_build_site.py`, `test_ac4_sitemap`.
- `testable-with-a-stub` (limit) [AC-5] proves `design-is-not-decided-here`: Given a fixture template with the tokens the builder expects and nothing else, when the builder runs against it, then the build succeeds independently of any design decision. Test: `tools/test_build_site.py`, `test_ac1_one_page_per_plugin_per_language` (its stub template).
- `malformed-strings-reported` (limit) [AC-6] proves `broken-strings-reported-once`: Given a `site/i18n/<lang>/<page>.json` that does not parse, when `load_strings` reads it and the unused-key check of `render_page` reads it afterwards, then the failure is reported once, by `load_strings`, as a clean `error:` line, and no traceback reaches the build output. Test: `tools/test_build_site.py`, `test_ac6_malformed_page_json_is_reported_not_raised`.
- `manifest-facts-escaped` (limit) [AC-7] proves `facts-escaped`: Given `@mod_tags` and `@mod_skills`, built from names of `marketplace.json` and the skills tree, when they are placed in an HTML tag or attribute, then each name is HTML-escaped first, however trustworthy today's entries are. Test: `tools/test_build_site.py`, `test_ac7_manifest_facts_are_escaped`.
- `reachable-from-the-index` (nominal) [AC-8] proves `reached-from-index-and-reference`: Given the `#modules` section of the index page in both languages, when a reader looks at any module card, then it links to its own `modules/<name>.html`, so a page is reached without typing a URL: being in the sitemap is not a way in. Test: `tools/test_build_site.py`, `test_ac8_index_links_to_every_module`.
- `index-link-generated` (nominal) [AC-9] proves `links-computed`: Given the module card links of the index page, when their `href` is traced, then each comes from `@modlink_<name>`, computed from the same enumeration as `@emoji_<name>`, and no literal `href="modules/…"` is typed in the template. Test: `tools/test_build_site.py`, `test_ac9_link_is_generated_not_hand_written`.
- `reachable-from-the-reference` (nominal) [AC-10] proves `reached-from-index-and-reference`: Given the `#modules` section of the reference page in both languages, when a reader looks at any `<code>module-name</code>` heading, then it links to its own `modules/<name>.html`, and a reader who followed the back link of `module.html` (`{{@lroot}}reference.html`) can return to the module they left, not just to the section. Test: `tools/test_build_site.py`, `test_ac10_reference_links_to_every_module`.
- `reference-link-generated` (nominal) [AC-11] proves `links-computed`: Given the module heading links of the reference page, when their `href` is traced, then each comes from `@modlink_<name>` and no literal `href="modules/…"` is typed in the template. Test: `tools/test_build_site.py`, `test_ac11_reference_link_is_generated_not_hand_written`.
- `plugs-into-is-derived` (nominal) [AC-12] proves `from-the-declarations`, `two-sections-two-forms`, `constraint/site-absence-in-words.said-in-words`: Given a module that opens registers and modules that contribute to them, when its page is built in every language, then it names the registers it opens with the modules contributing to each, and the registers it contributes to with the module opening each, every row linked to its own page; all is derived from each module's `registers.json` and `extends.json`, with no field anywhere naming a relation; a register nobody contributes to is shown with `no contribution` in words; and a module declaring neither file has no such section and no empty heading. Test: `tools/test_build_site.py`, `test_ac12_module_page_shows_what_it_plugs_into`.
- `goes-well-with-cannot-be-invented` (nominal) [AC-13] proves `pairs-are-checked`, `from-the-prose`, `two-sections-two-forms`: Given a module whose usefulness beside another is expressed by no register (the kernel every composition needs, or a format written for implementation modules that declares no contribution), when its page is built, then it has a short editorial line naming those modules and the situation that calls for them, each linked to its page; a module naming one that does not exist fails the build rather than rendering a dead link; and a module with nothing to say has no such section and no empty heading. Test: `tools/test_build_site.py`, `test_ac13_module_page_shows_what_it_goes_well_with`.
- `root-read-at-call-time` (limit) [AC-14] proves `root-is-read-at-call-time`: Given the `ROOT` of `tools/build_site.py` reassigned to a fixture tree, when `load_extends_map()` is called with no `plugins_root`, then it resolves against the reassigned `ROOT` and not the value seen at import, as `skill_names()` does. Test: `tools/test_build_site.py`, `test_ac14_default_root_tracks_root_and_real_repo_is_named`.
- `real-repository-is-named` (limit) [AC-14] proves `root-is-read-at-call-time`: Given `extends_map_specials()`, which reads the real repository's `plugins/` whatever the fixture so that `tools/test_extends_map.py` does not regress, when it is read, then it passes the root explicitly under a constant or parameter whose name says so; and given one fixture build exercising both paths under one `run_fixture()`, then the call wanting the fixture reads the fixture and the one wanting the real repository reads it, both observable in the output. Test: `tools/test_build_site.py`, `test_ac14_default_root_tracks_root_and_real_repo_is_named`.

## Assessment

- `performance` (irrelevant): The pages are built ahead of time, so a visitor waits for nothing to be worked out.
- `maintainability` (treated): The module cards of the index page are still written by hand for each module (cards-still-hand-written). Probability 2.
- `personal-data` (irrelevant): Nothing about a visitor is kept or sent: the pages only describe modules.
