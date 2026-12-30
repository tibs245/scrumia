# How a skill learns what to apply

- icon: list-checks
- uses: constraint/contributions-name-no-consumer
- uses: mechanism/read-a-module-first
- impact: 3
- usage: 4

## Why

- `serves`: An agent about to write, review or specify: it gets in one table every instruction this project's modules add, instead of guessing which apply or following an outdated copy.
- `origin`: A review of the modules' skills found one provider's rule copied in five places, and the copies were what agents followed. `docs/adr/0019`

## Rules

### reading: Reading the table

- `skill-states-its-goal-and-stops` [BR-10] answers `duplication`: A main skill states its description and its goal, and stops. What it must apply is contributed by other modules as data and rendered on demand into one table, never recomposed by the agent from one module's prose about another: nothing checks such a recomposition, the prose copies it produces outlive their original.
- `never-merged-into-fragments` [BR-10]: The table is never merged into the fragments' content. It orders contributions; inside a module, that module's own routing table orders its files.
- `order-is-the-composition-s`: The order is the composition's, never a module's: project-local first, then the modules the app declares, then the project-wide ones; `required` before `optional` within a tier. Specific beats generic, and a project override beats both. A module does not rank itself against modules it has never heard of.
- `arbitrates-nothing` [BR-12]: The table arbitrates nothing. Two contributions whose prose contradicts each other are both printed, in the computed order; resolving them is a composition decision a person makes, not one a generator, which cannot read English, may make silently. What the mechanism claims is only that they are visible in one place.

### registers: Opening a list

- `register-is-a-question` [BR-1]: A register is a question, not a module. An extension point exists independently of whether any installed module currently contributes to it; a register nothing extends yields an empty table, which is an answer and not a failure.
- `one-skill-opens-it` [BR-8]: A module opens a register by naming it, the main skill that consumes it, and its purpose. A register is opened by exactly one main skill, and may be extended by any number of modules. Two modules opening the same register is a conflict named by the check, never arbitrated by declaration order: `modules` carries no order to arbitrate by.
- `open-vocabulary` answers `observability`: A module may open a register nobody had. There is no kernel-owned list: the vocabulary of a project is the union of what its installed modules open, so the only honest answer to "which registers exist here" is to ask the tool. A closed list would forbid a third-party module anything the kernel did not anticipate without a `scrumia-core` release. The cost is that a typo in a register name produces silence instead of an error, which is why an unmatched contribution is a named finding of the check.

### contributing: Writing an instruction

- `data-and-nothing-else` answers `security`: A contribution is data: no executable, no condition, no logic. Contributing costs one file, since a module is discovered from the environment the harness already provides. A fragment path that leaves the module is refused.
- `one-fragment-one-scope`: When writing an extension, one fragment has one scope. A guide covering three principles can only be contributed whole, to every register at once, at whatever obligation fits the loosest of the three; splitting buys the ability to require one for implementation and leave another optional for review.
- `summary-says-what-it-says`: The `summary` is written as what the fragment says, not what it is about. "One reason to change per unit" is usable without opening the file; "About the Single Responsibility Principle" is not, and an agent that must open every row has gained nothing over reading the whole module.
- `required-is-a-promise`: `required` is a promise that every unit of work in scope obeys the directive. One marked required that applies only sometimes teaches an agent to discount the column.
- `each-register-its-own-row`: A module contributes to `review` and `audit` separately, and differently. The same fragment usually enters `implement` as a `norm` (what to do) and `review` as a `refusal` (what to look for); an identical row in three registers means the module has probably not decided what each is for.

### computing: How it is computed

- `nothing-stored` answers `observability`: The table is computed when asked and thrown away: no artefact to commit, no digest to verify, no drift to gate, nothing to rebuild after adding a module. The accepted cost is that the answer depends on the environment at the moment of the call: a module enabled but not yet restarted into contributes nothing, silently, until the check is run.

## Technical

### reading

- `rank`: The three scopes are ranks 0 (project-local, from `.scrumia/extends.json`), 1 (the app's `modules`) and 2 (the top-level `modules`). Within a rank, `required` comes before `optional`, then rows sort by module name and by directive name, so two runs on the same inputs print the same table.

### contributing

- `no-grain-field`: Refused: a field in which each module declares itself a technology or a cross-cutting module, to be ranked on. It is a claim about its standing relative to modules it has never heard of, unverifiable, and wrong the first time a cross-cutting module should win. Scope puts the judgement where the information is: the project, which decided what to plug in where, and which writes the row itself at rank 0 when it wants a different answer.
- `keyed-files-and-a-flat-one`: `registers.json` and `extends.json` are keyed, a register name written once grouping what belongs to it. `dependencies.jsonl` is a flat list, one record per line: a record is appended without touching its neighbour, and a diff shows exactly what changed.
- `extends-not-jsonl`: Refused: `extends.json` as JSONL. Measured on `scrumia-impl-rust`, the register name, the one field whose typo silently orphans a directive, would go from 3 occurrences to 11, for a 4% saving in bytes.

### computing

- `pipeline`: Four steps, nothing stored in between: discover the module roots; keep the ones this project runs, for this app; collect from each `<root>/extends.json` the rows for the asked register; add the project's own `.scrumia/extends.json` and order everything. One table is printed.
- `resolved-at-every-call`: A module's contributions are read from its own `extends.json` at every call, and a fragment's path, the module root joined with `read`, is worked out at print time. Every input is already on disk, so recomputing is cheap.
- `writes-nothing-anywhere` answers `reliability`: The tool writes nothing: not a cache, not a temporary file, not a lock. It is therefore safe to call from inside any skill, at any point, including concurrently across the worktrees a sprint opens.
- `nothing-beside-the-command`: The table is computed by the `scrumia` command and needs no other program in a session, YAML reader included, because nothing else may be installed there. Outside one, or where a declared module is not on `PATH`, Claude Code is asked for the modules (`mechanism/find-a-module`).
- `yaml-read-one-way`: The configuration is read as YAML 1.2: only `true` and `false` are booleans, so `yes`, `no` and `on` are words, a date is a word, and of a key written twice the last counts. A word written like a number too large to be held, such as the id `12e45678`, stays that word. One file gives one composition on every machine. A whole number too long for 64 bits is refused.

## Criteria

- `empty-register-answers` (nominal) [AC-1, BR-1] proves `register-is-a-question`: Given a main skill that opens a register, in a project whose modules contribute nothing to it, when the skill asks for that register's directives, then it receives an empty table, stated as such (no module the project runs speaks to this), and continues on its own criteria; it does not error, and nothing treats the absence as though the extension point had ceased to exist. What the empty table looks like on screen is the tool's business, not this criterion's. Test: in part, `tools/test_scrumia_extends.py` > `test_a_composition_declaring_nothing_does_not_look_correct` (the answer says that nothing extends the register, and differs from the answer of a project that runs no module); none automated for the skill going on with its own criteria, checked by running such a skill.
- `same-yaml-as-before` (limit) proves `yaml-read-one-way`: Given one configuration that uses the quotes, blocks, anchors, numbers and dates YAML allows, when it is read, then each value is the one `yq` gives, and PyYAML where the two agree. Test: `studio/composition/tests/yaml.rs` > `every_value_is_the_one_yq_gives`, `what_is_not_one_document_is_refused`.
- `a-word-too-large-for-a-number` (limit) proves `yaml-read-one-way`: Given a configuration that holds an unquoted `12e45678`, when it is read, then every value is read and that one stays the word `12e45678`. Test: `studio/composition/tests/yaml.rs` > `a_word_that_looks_like_too_large_a_number_stays_that_word`.
- `two-openers-reported` (limit) [AC-3, BR-8] proves `one-skill-opens-it`: Given two installed modules that both open the same register, when the composition is checked, then the conflict is reported, naming both modules and the register, rather than one being picked silently or the order of the declaration deciding. Test: none automated. Checked by running `scrumia-extends --check` on such a composition.
- `many-contributors-accepted` (nominal) [AC-3, BR-8] proves `one-skill-opens-it`: Given several modules contributing directives to one register, when the composition is checked, then all of them are accepted, because a register has as many contributors as the project runs and only one skill that consumes it. Test: none automated. Checked by running `scrumia-extends --check` on such a composition.
- `one-principle-three-registers` (nominal) [AC-4, BR-9] proves `constraint/contributions-name-no-consumer.no-consumer-named`: Given a cross-cutting module contributing a principle that implementation, review and audit all need, when its contribution is written, then it names the register and nothing else (no skill name, no module name, no condition about who is asking), and the same fragment is reachable from all three registers without being restated, so adding a new implementation module requires no edit to this one. Test: none automated. Checked by reading the module's `extends.json`.
- `rendered-in-a-stated-order` (nominal) [AC-5, BR-10] proves `order-is-the-composition-s`, `rank`: Given a project whose composition has an app declaring two modules, project-wide modules contributing to the same register, and a project-local `.scrumia/extends.json`, when the directives for that register are asked for, for that app, then every contribution appears exactly once, carrying its name, its type, whether it is required, one line of what it says and the file to open, ordered project-local first, then the app's own modules, then the project-wide ones, required before optional within a tier; and the order rule is stated alongside the table rather than only applied to it. Test: none automated for the whole order. Checked by reading the table; `tools/test_scrumia_extends.py` > `test_ac9_ac10_no_versioned_path_and_no_installation` proves only that the project's own row takes scope 0.
- `change-shows-at-once` (nominal) [AC-6] proves `nothing-stored`: Given a project whose directive table was consulted, and whose composition has since changed (a module added to `modules`, or a module's own contributions edited), when the table is asked for again, then it reflects the change immediately, with no build step, no artefact in the repository to regenerate, and no staleness to detect or refuse. Test: none automated. Checked by changing the composition and asking again.
- `override-beats-specific-beats-generic` (limit) [AC-8] proves `order-is-the-composition-s`: Given an implementation module and a module refining it contributing to the same register for the same app, and a project that has written its own row for the contested point, when the directives are asked for, then the project's own row is printed first, then the app's modules, then the project-wide ones, and no module has declared any ranking of itself against another. Test: none automated. Checked by reading the table and the modules' `extends.json`.
- `contradiction-printed-twice` (limit) [AC-14, BR-12] proves `arbitrates-nothing`: Given two modules whose directives, in prose, contradict each other on the same point, when both are printed for the same register, then both rows appear, in the computed order, with nothing dropped and nothing marked as superseded, and resolving the contradiction is left to the person composing the project. Test: none automated. Checked by reading the table of such a composition.

## Assessment

- `observability` (treated): Two silent cases are written as known limits, in `nothing-stored` and `open-vocabulary`, until the check is run. Probability 3.
