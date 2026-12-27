# The README of a module

- icon: book-open
- uses: constraint/absence-is-a-statement
- impact: 1
- usage: 2

## Why

- `serves`: A person deciding whether to run a module can learn what it is for, where it stops and what it needs, without reading the instructions written for the agent.

## Scope

- `not-the-contract` (out) [BR-4]: It is not the `SKILL.md` contract, which `feature/modular-composition` requires and which addresses the agent, and does not restate it. Neither stands in for the other: a contract that explains what the module is for has the wrong audience too.

## Data

### always-there: Sections always present

- `name-and-paragraph` [BR-4]: Always. `# <module name>`, the published one, then one paragraph saying what the module is for in a reader's terms, not the composition's.
- `what-it-answers` [BR-4]: Always. "What it answers": the question a project has that makes this module the answer, not a feature list.
- `what-it-refuses` [BR-4]: Always. "What it refuses": the boundary, which lets a reader conclude the module is not for them, the most valuable thing a README does.
- `what-it-ships` [BR-4]: Always. "What it ships": skills, commands and names published on `PATH`, as a table.

### when-needed: Sections only when needed

- `settings-it-reads` [BR-4] answers `duplication`: "Settings it reads", when the module reads any. Absent means it reads none. It names what is read and points at the `SKILL.md` contract for the schema instead of reproducing it.
- `what-it-expects-to-find` [BR-4]: "What it expects to find", when the module needs something else present to be useful. Absent means it stands alone.
- `decisions` [BR-4]: "Decisions", when the module ships decision records. Absent means it ships none.
- `not-shipped-yet` [BR-4]: "Not shipped yet", when something described is not built. Absent asserts the module is complete as described.

## Rules

### writing: Writing and judging it

- `for-who-has-not-adopted-it` [BR-4]: Every module carries a README, addressed to whoever is deciding whether to run it, not to the agent running it: what it is for, what it refuses, what it ships, what it expects to find. Without one, every person who considers the module pays for reading its skills.
- `one-order` [BR-4]: The sections come in the order listed here, because a reader scanning four modules compares them by position. What varies between modules is which optional sections appear, never where the required ones sit.
- `eighty-lines-is-a-prompt-to-look` [BR-4]: Past roughly eighty lines a README has become documentation, which belongs in the module's skills or in `docs/`. It is a guardrail, not a rule: it calls for checking what the extra lines do, not for cutting, and the procedural check does not own it, since a length that raises a finding is the proxy `one-concern-per-file` refuses.
- `omitted-section-is-read` [BR-4] answers `observability`: Whether an optional section is wrongly missing is the audit's: whether a module reads a setting is not decidable from its tree. Without that question, the section whose absence asserts something could be omitted by a module the assertion is false for.

## Criteria

- `no-readme` (nominal) [AC-6, BR-4] proves `for-who-has-not-adopted-it`, `not-the-contract`: Given a module that ships skills, a contract and a changelog, and no README, when the procedural check runs over it, then a finding names the missing README, and the module's `SKILL.md` contract does not satisfy it. Test: `tools/test_module_check.py` > `test_ac6_no_readme_is_a_finding`.
- `required-section-missing` (limit) [AC-7, BR-4] proves `what-it-refuses`: Given a README carrying its name and paragraph, what it answers and what it ships, and no "What it refuses", when the procedural check runs, then a finding names the missing section. Test: `tools/test_module_check.py` > `test_ac7_required_sections`.
- `optional-sections-omitted` (nominal) [AC-7, BR-4] proves `constraint/absence-is-a-statement.absent-not-filled`: Given a README carrying the four required sections in order and none of the optional ones, when the procedural check runs, then no finding is raised: the module states by omission that it reads no setting, needs nothing else present and ships no decision record. A check requiring every section would fill modules with "none". Test: `tools/test_module_check.py` > `test_ac7_required_sections`.
- `wrong-order` (limit) [AC-7, BR-4] proves `one-order`: Given a README whose required sections appear in a different order, when the procedural check runs, then a finding names the order. Test: `tools/test_module_check.py` > `test_ac7_required_sections`.
- `needed-section-omitted` (limit) [AC-14, BR-4] proves `omitted-section-is-read`: Given a module that reads three settings and whose README carries no "Settings it reads", when the audit runs over it, then a finding names the omission; given instead a module that reads none and omits the section, then no finding is raised. Test: none automated. Run `scrumia-module-audit` on one module of each kind.
- `past-eighty-lines` (limit) [AC-14, BR-2] proves `eighty-lines-is-a-prompt-to-look`: Given a README past the eighty-line guardrail, when the audit runs, then it is judged on what the extra lines are doing, never on the count. Test: none automated. Read the audit's answer on a long README.
