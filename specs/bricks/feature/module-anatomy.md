# Module anatomy

- icon: bone
- area: Modules
- uses: constraint/one-module-standard
- uses: constraint/absence-is-a-statement
- uses: data/module-readme
- uses: data/module-manifest
- uses: mechanism/module-check
- uses: mechanism/module-audit
- implemented: tools
- impact: 2
- usage: 2

## Why

- `value`: For whoever writes a ScrumIA module, audits one before adopting it, or has to change one line inside one: a stated internal shape, and a verdict on any module that something other than a careful reader produces. A module made of prose has no compiler: nothing else fails when a skill grows to answer four questions, when a link points at a renamed file, or when a module ships with no way to tell what it is for without opening its skills.
- `measure`: The count of findings returned on this repository's own modules, and the count of checks `tools/validate.py` performs that are already covered elsewhere.
- `slow-not-silent` [BR-1]: The failure answered here is slow: an agent loads a whole skill to change one paragraph and pays for the rest every time, a defect ships because only a reader was ever going to catch it, a human choosing between two modules has to read both. A module can fail every rule here and still compose perfectly, which is why something must check them.

## Scope

- `not-pluggability` (out) [BR-1]: What a module owes to be pluggable is `feature/modular-composition`'s list, admitted on silent breakage when composed with another set of modules. Nothing on it is restated here and nothing here is added to it: this standard is about whether a module can be navigated and verified.
- `not-what-a-change-costs` (out): What a change to a module costs a project that adopted it is `feature/release-versioning`'s: this standard says what a module looks like, not what moving it promises.
- `unshipped-role-elsewhere` (out): A role a project enables and no module ships is reported when the team is convened (`mechanism/convene-a-role`).

## Rules

### files: Splitting a module into files

- `the-one-test` [BR-1] answers `maintainability`: A module's shape is judged on one test: an agent finds and changes the right line without loading what it does not need, and a defect does not ship because only a reader could have caught it.
- `one-concern-per-file` [BR-2] answers `maintainability`: One file answers one question. A file a reader must read past to reach the answer they came for is two files and an index that lists them. It holds for the whole module, not only its skills: a document that only grows is reloaded in full to read three lines and past a point nobody verifies it (`docs/adr/0011-rules-hierarchy.md`, `docs/adr/0003-cross-cutting-architecture.md`).
- `three-concerns-before-splitting` [BR-2]: The threshold is not a line count but whether a reader with one question reads past the answer to another. Below roughly three distinct concerns on a topic, splitting produces ceremony, as `scrumia-rules` already states for rule sections.
- `an-index-routes` [BR-3]: An index says what exists and when to open each, and carries no other content. One that still carries content was never split, only prefixed.

### contents: What a module must hold

- `absences-are-rules-too` [BR-7]: The standard states what must be absent as well as what must be present, and an absence rule is checked like any other. The one that matters most, a module reaching outside itself, is `feature/modular-composition`'s: the check enforces it and it is not restated here.
- `never-inside-a-module` [BR-7] answers `duplication`: A module does not carry a file that duplicates another module's rule instead of pointing at it, a link to a path that does not exist, a script a skill invokes that was never shipped, or a name under `bin/` that cannot run. Each fails only when an agent follows it; the last fails in the caller, which cannot see why, since a published name is how every other module reaches this one.
- `always-a-bin-folder` [BR-7] answers `reliability`: A module ships a `bin/` folder even when it publishes no name, kept by a `.gitkeep`. The harness puts on `PATH` only a `bin/` that exists, and `PATH` is how a composition learns a published module is there: without the folder the module is installed, enabled, and contributes nothing.
- `shipped-data-is-checked` [BR-8]: An extension data file is optional: a module that opens no register and contributes no directive is complete without any. A file a module ships parses and declares only things that exist. An `extends.json` that does not parse, a `registers.json` naming a register the module never opens, a `dependencies.jsonl` line that names no source, an `answers.json` naming a command the module does not publish, a `studio.json` that is not an object and a file under `bricks/` that is not a brick a module may ship are each a finding. Otherwise the module composes, contributes nothing, and its silence looks like a decision.
- `a-role-ships-its-agent` [BR-9]: A module declaring a standing role ships the agent that role names.

### documents: Documents a module carries

- `carries-the-docs-it-needs` [BR-12]: A document a skill of the module needs to do its work ships inside the module, which is read where nothing of this repository sits around it (`docs/adr/0022-a-skill-carries-the-doc-it-needs.md`). The official documentation may point at a module's doc, not the reverse for something the module needs.
- `lost-when-unreachable` [BR-12]: The test is what the reader loses when the target cannot be reached. A target carrying a rule, a method or a refusal the skill applies moves in. A target carrying only the reason, where the skill states the rule itself, may stay outside: provenance is a legitimate reason to point outward. An external source nobody can vendor (a standard, a licence) stays outside and is cited with its licence.
- `the-act-not-the-form` [BR-12]: A path written in prose and a markdown link are the same act and are judged the same; a rule reaching only the link would leave the act legal in the form harder to see.
- `the-modules-copy-runs` [BR-12]: Such a copy is not an accidental duplicate: the module's copy is the one that runs, which keeps two texts from drifting with no way to tell which was meant.

### checking: Who checks which rule

- `one-authority-two-surfaces` [BR-5]: The standard is one authority applied through two surfaces, split on one question: can a program decide the rule from the module's tree without reading for meaning? Yes, it is the procedural check's; no, it is the audit's. A regular expression standing in for `one-concern-per-file` would flag long files, miss short muddled ones, and be argued with until nobody ran it.
- `both-may-reach-one-rule` [BR-5]: Both surfaces may take a rule where each reaches part of it: the check confirms a README exists, the audit judges whether it addresses the right reader. The same question asked twice, in two wordings that will drift, is refused.
- `who-judges-an-outward-reference` [BR-5, BR-7, BR-12]: That a link or a path leaves the module at all is the procedural check's. Whether what it reaches is operative or only provenance has to be read, so it is the audit's. Both are one rule reported in one shape.
- `a-consumer-adds-only-its-own` [BR-5] answers `duplication`: Whatever invokes a surface and checks more on top (this repository's marketplace gate, a module's own CI) verifies only what neither surface covers, and re-verifies nothing they cover. A check performed in two places is two renderings of one rule, and they diverge; the duplication is itself a defect.
- `kept-until-taken` [BR-5]: A rule a surface could decide and does not apply yet stays with the consumer, named there as such, until the surface takes it: deleting it from the consumer hands it to nobody.

### verdict: What a verdict gives

- `nothing-is-written` [BR-6]: Neither surface writes: no repair, no reformatting, no `--fix`, no scaffolding of a missing file, which belongs to `feature/module-authoring` with a human in front of it. A tool that fixes what it finds cannot be trusted to report what it did not fix, and a verdict that changed what it judged cannot be reproduced.
- `nothing-is-ranked`: Neither surface gives a finding a severity: tiers would order a list nobody has seen yet.
- `a-finding` answers `errors`: A finding is one stated non-conformity naming the module, the file and the rule. It is not a failure of the run: a surface that found things ran correctly.

## Criteria

- `four-runs-write-nothing` (nominal) [AC-4, BR-6] proves `nothing-is-written`: Given a module with findings against it in a clean working tree, when the procedural check runs over it twice and the audit twice, then the working tree is unchanged after all four runs, no file was created, repaired or reformatted, and each second run reports what its first did. Test: `tools/test_module_check.py` > `test_ac4_neither_surface_writes` (the check); none automated for the audit, whose two runs are compared by hand.
- `the-gate-delegates` (nominal) [AC-5, BR-5] proves `a-consumer-adds-only-its-own`: Given this repository's marketplace gate, when it runs, then every rule it applies that a surface also applies comes from that surface, and no rule is verified in both places. Test: `tools/test_validate.py` > `test_doc_links_leaves_plugins_to_the_procedural_check`, `test_delegation_still_catches_what_the_gate_stopped_checking` (partial: links, references leaving the module and published names; not that no other rule is verified twice).
- `what-the-gate-keeps` (limit) [AC-5, BR-5] proves `a-consumer-adds-only-its-own`, `kept-until-taken`: Given the same gate, when its own rules are read, then they are what no surface applies: the manifest listing the plugins, their versions and sources; the rules governing the specs tree and the repository's own prose; the rules about the relationship between two modules; and any module rule a surface could take and has not taken yet, each named where it is kept. Test: none automated. Read the checks `tools/validate.py` keeps.
- `a-module-without-bin` (limit) [BR-7] proves `always-a-bin-folder`: Given a module with no `bin/` folder, when the procedural check runs, then a finding names `bin/`; with a `.gitkeep` there, none, and that file is not read as a published name. Test: `tools/test_module_check.py` > `test_a_module_ships_a_bin_folder`.
- `one-shape-for-both` (nominal) [AC-16, BR-5] proves `a-finding`, `mechanism/module-check.the-envelope`: Given findings from the procedural check and findings from the audit, when a consumer merges the two lists, then every row carries module, file, rule and one line of what was not met, and nothing in its shape reveals which surface produced it. Test: `tools/test_module_check.py` > `test_ac16_one_finding_shape` (partial: the check's rows only); none automated for the audit's, compared by hand.

## Assessment

- `personal-data` (irrelevant): Only an author's name may sit in a module file, when the module chooses to give one.
- `accessibility` (irrelevant): It has no screen of its own: what it prints is plain text in the person's own tool.
- `reliability` (irrelevant): The check writes nothing, so a check that stops halfway is simply run again.
