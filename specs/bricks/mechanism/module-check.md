# The procedural check of a module

- icon: clipboard-pen
- uses: constraint/one-module-standard
- uses: data/module-manifest
- impact: 2
- usage: 3

## Why

- `serves`: A module's author, even before any project runs it, and whoever publishes it: they learn at once about a broken link, a missing script or unreadable data, which an agent would otherwise hit while working.
- `origin`: Modules are mostly text, so nothing compiled them: a renamed file or a script never shipped went unnoticed until an agent tried to use it.

## Scope

- `not-a-linter-nor-the-gate` (out): It is not a linter for a language and not the marketplace gate, which is a consumer of it.
- `not-the-compositions-question` (out): Whether a module should be present is `scrumia-extends`'s question, whether it is well-formed is this one's; neither answers the other's.
- `what-it-cannot-see` (out) [BR-5]: A rule about the specs tree or about two modules together is invisible from one module's tree. It stays with the marketplace gate or `mechanism/composition-check`: handed to this check, it would go unenforced.

## Rules

### judged: What gets judged

- `what-is-a-module`: A directory is a module when it carries `.claude-plugin/plugin.json`: that file and only that file. A directory without it is refused as not a module instead of judged against every rule it happens not to meet.
- `decides-from-the-tree` [BR-5]: It takes what a program can decide from one module's tree without reading for meaning: a README exists, the manifest carries the schema's fields, a link resolves, a script a skill invokes ships, a `bin/` folder is there, a name under `bin/` can run, nothing resolves outside the module, and the extension data the module ships parses and names real things.
- `reads-nothing-else`: It reads one module's own tree. It does not read `.scrumia/config.yaml`, does not ask which modules a project runs, nor whether the module is installed: conformity belongs to the module, not to the composition it sits in. That is what lets it run on a module being authored, before it is declared anywhere.

### answer: What the answer holds

- `reported-with-the-rule-and-its-url` [BR-7] answers `errors`: A finding names its rule by the qualified identifier of the feature that owns it, `module-anatomy/BR-4` or `modular-composition/BR-7`, since a bare `BR-7` names two different rules. A document it cites is an absolute URL: the check runs in projects that never had this repository's `specs/` tree (`docs/adr/0020-skill-extension-protocol.md`).

## Contract

### answer

- `the-envelope` answers `contracts`: `--json` emits an object with `ok` (a boolean), `state` (`clean`, `findings`, `not_a_module` or `error`), `module` and `findings`, a list of objects with `module`, `file`, `rule` and `message`. The envelope is fixed because two independent surfaces emit it.
- `state-is-authoritative` answers `contracts`: `state` says the outcome; a consumer never infers it from whether `findings` is empty.

### running: Running the check

- `the-command`: `scrumia-module check [<path>]` judges one module, by default the working directory; `scrumia-module check --json` gives the same verdict unrendered. It runs `scrumia module check`, whose verdict and codes are the same. `check` is a subcommand because `scrumia-board` already has some, and authoring will need a sibling on the same noun rather than a second binary answering about the same object.
- `reached-by-name` [BR-7]: `scrumia-core` publishes `scrumia-module` under its `bin/`, on `PATH` for every enabled plugin. A consumer invokes the name and never composes a path into the owning module (`docs/adr/0018-modules-reach-by-name.md`). It works in a project that never heard of this repository: the module being installed is enough.
- `only-the-process-boundary` answers `maintainability`: The tool speaks through its exit status and `--json`, and a subprocess call is the only integration guaranteed. No consumer depends on the language it is written in. One wanting more than an exit status parses `--json`; importing it as a library would be reaching into another module, which the tool itself reports.

### exit-codes answers `contracts`: What each exit code means

- `exit-0`: `0`, checked with no finding: the module meets the standard.
- `exit-1`: `1`, the tool failed: an input could not be read, or the binary is older than the module accepts. With no binary at all the name exits `127` (`mechanism/command-line.refusals-by-exit-code`).
- `exit-2`: `2`, bad usage: an unknown flag or a missing argument.
- `exit-3`: `3`, checked with findings: the module was fully read and does not meet the standard.
- `exit-4`: `4`, not a module: the target carries no plugin manifest. A gate that treats it as clean passes the targets most likely to be broken; one that treats it as findings makes an unreadable directory look like a non-conformity.
- `codes-not-free-to-reassign`: `1` and `2` keep the meaning every name published from a `plugins/*/bin/` gives them (`scrumia-extends` and `scrumia-board` exit `1` when they cannot answer and `2` when they are asked wrongly), so the two states this tool adds take codes of their own.
- `non-zero-is-not-a-finding`: A non-zero exit is not a finding: `127` on a missing binary and `3` on a malformed module mean opposite things. A gate that branches on truthiness reports a clean module as non-conformant the day the binary goes missing.

## Technical

### running

- `reached-in-ci`: `tools/validate.py`, its only named consumer, runs in CI, where no harness puts a plugin's `bin/` on `PATH`. CI builds the binary first, and the gate runs the published name by its path in this repository, never by a bare name. On someone's machine it takes the binary built in `studio/`, and without one it fails once and says how to build it.
- `one-module-per-run`: Checking many modules is the consumer's loop, not a batch flag. The gate runs the check once per module and aggregates; any `4` or `1` is a run that could not conclude, reported as such and not folded into the finding count.

## Criteria

- `five-outcomes` (nominal) [AC-1, BR-5] proves `the-envelope`, `codes-not-free-to-reassign`, `exit-4`: Given any directory carrying a plugin manifest, when the check is asked for a verdict, then it returns findings, possibly none, each naming the module, the file, the qualified rule and one line of what was not met; it exits with the code of its state, so a clean module, a malformed one, a target that is not a module, a bad invocation and the tool's own failure are five distinguishable outcomes; and `--json` names the state in a field. Test: `tools/test_module_check.py` > `test_ac1_verdict_and_five_states` (four of the five, and that none of them uses `1`); `tools/test_validate.py` > `test_a_run_that_could_not_conclude_is_not_read_as_clean` (the tool's own failure, seen by the gate).
- `finds-something-on-malformed-modules` (nominal) [AC-2, BR-1] proves `decides-from-the-tree`: Given a deliberately malformed module, when the check runs, then the finding list is not empty and every finding names a module and a file that exist: a check returning nothing there checks nothing. Test: `tools/test_module_check.py` > `test_ac1_verdict_and_five_states` (partial: not that the file named exists).
- `the-owner-is-checked` (nominal) [AC-3, BR-10] proves `constraint/one-module-standard.no-exemption-for-the-owner`: Given the module that publishes the check, when it runs over every module the marketplace ships, then that module appears like any other and a finding against it has the same form: no skip, no exemption, no separate tier. Test: `tools/test_module_check.py` > `test_ac3_the_owner_is_checked_like_any_other`.
- `a-path-leaving-the-module` (nominal) [AC-8, BR-7] proves `decides-from-the-tree`, `reported-with-the-rule-and-its-url`: Given a module containing a relative path that leaves its own root, when the check runs, then a finding names the file and the reference, cites `modular-composition/BR-7`, and gives any document it points at as an absolute URL. Test: `tools/test_module_check.py` > `test_ac8_containment`.
- `permitted-references` (limit) [AC-8, BR-7] proves `decides-from-the-tree`: Given a module reaching another by a bare name published on `PATH`, or citing a document by absolute URL, when the check runs, then neither raises a finding. A check enforcing only the refusal flags every citation and is unusable. Test: `tools/test_module_check.py` > `test_ac8_containment`.
- `missing-link-and-script` (nominal) [AC-9, BR-7] proves `decides-from-the-tree`: Given a skill that links to a relative path and invokes a script, when either target is absent from what the module ships, then each is a separate finding naming the referring file and the missing target. Test: `tools/test_module_check.py` > `test_ac9_links_and_scripts`.
- `published-name-that-cannot-run` (limit) [AC-9, BR-7] proves `decides-from-the-tree`: Given a name under `bin/` that cannot be run (present and not executable, dangling, unreadable, or any other shape the platform resolves to no program at that path), when the check runs, then a finding names it. Test: `tools/test_module_check.py` > `test_ac9_links_and_scripts` (not executable); `tools/test_validate.py` > `test_a_published_name_resolving_nowhere_is_a_finding` (dangling).
- `dangling-name-said-as-such` (limit) [AC-19, BR-7] proves `decides-from-the-tree`, `reported-with-the-rule-and-its-url`: Given a symlink under `bin/` whose target does not exist, when the check runs, then the finding says a published name resolves nowhere, distinct from "not executable" (a file on disk with a permission the platform refuses), and cites `modular-composition/BR-7` with any document as an absolute URL. Test: `tools/test_validate.py` > `test_a_published_name_resolving_nowhere_is_a_finding`.
- `no-extension-data` (nominal) [AC-10, BR-8] proves `decides-from-the-tree`: Given a module that opens no register and contributes no directive, shipping none of the extension data files, when the check runs, then no finding claims a missing declaration. Test: `tools/test_module_check.py` > `test_ac10_extension_data`.
- `malformed-extension-data` (limit) [AC-10, BR-8] proves `decides-from-the-tree`: Given an `extends.json` that does not parse, a `registers.json` naming a register the module never opens, a `dependencies.jsonl` line that is not a record, or one naming a published name with no source, when the check runs, then each is a finding. Test: `tools/test_module_check.py` > `test_ac10_extension_data`.
- `unknown-source-not-judged` (limit) [AC-10, BR-8] proves `reads-nothing-else`: Given a `dependencies.jsonl` naming a source, when the check runs, then whether that source exists is not judged: a source names a marketplace, not a file, so the tree holds no answer, and that belongs to whatever resolves the composition. Test: `tools/test_module_check.py` > `test_ac10_extension_data`.
- `not-a-module-refused` (limit) [AC-11, BR-5] proves `what-is-a-module`, `exit-4`: Given a directory with no `.claude-plugin/plugin.json`, when the check is asked for a verdict, then it exits `4`, distinct from a bad invocation, says this is not a module and returns no finding. An unbounded finding list on an arbitrary directory teaches people to ignore the check. Test: `tools/test_module_check.py` > `test_ac11_not_a_module`.
- `invented-key` (limit) [AC-22, BR-13] proves `data/module-manifest.only-what-the-schema-defines`, `data/module-manifest.always-present`: Given a module's manifest, when the check runs, then there is no finding if every key is one the plugin schema defines (`types`, `author`, `license` and `keywords` included) and the three always-present ones are there; a key the schema does not define raises a finding naming the file and BR-13. Test: `tools/test_module_check.py` > `test_ac22_manifest_fields`.
- `omitted-conditional-field` (nominal) [AC-22, BR-13] proves `constraint/absence-is-a-statement.absent-not-filled`: Given a manifest that omits `repository`, `homepage`, `author`, `license` or `keywords`, when the check runs, then no finding is raised against the omission. Test: `tools/test_module_check.py` > `test_ac22_manifest_fields`.
