# What fails in a composition, and what says so

- icon: triangle-alert
- impact: 3
- usage: 3

## Why

- `serves`: A person who has plugged several modules together, or a module's author: they learn that a command is missing or a contribution is lost, which otherwise passes for a module with nothing to say.
- `origin`: Until then a module called commands it never listed, and a broken call could only be found by reading its text. `docs/adr/0020`

## Scope

- `refusals-elsewhere` (out): What `--check` refuses on a conflict or a withdrawn module is `mechanism/find-a-module`'s. What `--claims` refuses in a sentence is `mechanism/claude-md-claims`'s.

## Rules

### commands: Commands a module runs

- `declares-what-it-runs` [BR-11]: A module declares the published names it executes, each qualified by the source that publishes it, in its `dependencies.jsonl`. The caller declaring its own edges is what lets a broken call site be found other than by reading prose.
- `absent-is-not-silent` [BR-11] answers `reliability`: A name that is absent is never read as "this module contributes nothing": that reading turns a plugin awaiting a restart into a silent claim that no rules apply.
- `source-is-a-claim` [BR-11]: The session `PATH` is one flat namespace shared with every enabled plugin, and a naming convention two marketplaces both follow does not separate them, so a dependency states whose name it is: a collision becomes something a check reports. Qualifying is not resolving: what a skill invokes is still the bare name, and nothing consults a source to decide what to run, which would be a capability registry through the back door.
- `limit-grep-matches-a-string`: Known limit: the search that proves a skill runs the tool matches a string, so renaming the tool, or invoking it through a variable, defeats it. It is a backstop; a stricter one would fail on legitimate phrasing.

### registers: Adding to a register

- `opening-is-the-promise` [BR-11]: Opening a register is itself the promise to consult it, so a register a module opens and never asks for is reported; it is not declared twice. A module that consults a register it does not open is simply a caller of the tool, which needs no declaration to be checked.
- `register-names-carry-no-source`: Register names carry no source: a register is a concept local to a composition, not an entry in a namespace the whole operating system shares.

### verdicts: What makes a check fail

- `reporting-never-fails`: Reporting what the composition is never fails.
- `strict-where-authored`: Strict where the code is authored, tolerant where it is consumed: a consuming project must not be blocked by a third-party module's laxness, and this repository must not ship one.
- `limit-check-not-automatic`: Known limit: `--check` is not run automatically in a consuming project, so a plugin enabled without a session restart contributes nothing, silently, until someone asks. It ends with a session-start hook, once the harness offers one that can report without blocking.

## Contract

### registers

- `orphan-contribution-is-an-error` answers `observability`: A contribution to a register nobody opens is an error because it is the silent one: a register name is a free string, one typo turns a module's whole contribution into a file nobody reads, and no other signal exists.
- `nothing-for-an-empty-register`: A register nothing contributes to raises nothing in either: an empty table is an answer.

### verdicts

- `error-in-both`: Both `scrumia-extends --check` and `tools/validate.py` make an error of a `runs` name nothing publishes, and of a `runs` name published from another source.
- `error-in-the-project-check`: Only `scrumia-extends --check` makes an error of a contribution to a register nobody opens, of two modules opening one register, and of two modules that answer `scrumia ticket`. Only composed modules count: one that is merely installed opens nothing and answers nothing.
- `error-in-the-validator`: Only `tools/validate.py` makes an error of a fragment path that leaves its module, a fragment path that names no file, a register naming a skill the module does not ship, a register the module opens that no skill of its own asks for, a line of `dependencies.jsonl` that is not a name, and a module brought with another that this marketplace does not carry.
- `softer-in-the-project`: A `runs` name with no source at all is reported and passes in `--check`, and is an error in the validator. A publisher declaring no repository is noted by `--check` and passes, in the validator too.

## Technical

### commands

- `publisher-on-check-only`: Which module publishes a name is read from its `bin/`, cross-checked against `PATH`, on `--check` only.

### registers

- `opened-and-never-asked`: That a skill asks for the register its module opens is checked by searching that module's skills for the invocation. It catches what a declaration check cannot: a skill that opens an extension point, reads as covered, and applies nothing.
- `no-second-list` answers `duplication`: The set that search runs over is `registers.json`, deliberately. Refused: a second list, `reads`, naming the registers a module consults. Two lists that must agree eventually will not, and where they differed the second hid the defect the check exists for: `scrumia-specs` opened `find-spec`, `scrumia-specs-find` never asked, and `reads` did not list it.

## Criteria

- `unsatisfied-edge-named` (limit) [AC-11, BR-11] proves `declares-what-it-runs`, `orphan-contribution-is-an-error`, `opening-is-the-promise`, `absent-is-not-silent`: Given a module declaring the published names it runs, and opening one or more registers, when one of those names is provided by no installed module (the commonest cause being a plugin enabled without a session restart), or the module contributes to a register nobody opens, or it opens a register no skill of its own ever asks for, then the check names each case and fails; the three cases do not collapse into one, and the absence is never read as "this module contributes nothing". Test: for the register never asked for, `tools/test_module_check.py` > `test_ac10_extension_data`, through `scrumia-module check`, to which `tools/validate.py` delegates; none automated for the two others, checked by running `scrumia-extends --check` on such a composition.
- `same-name-other-source` (limit) [AC-12, BR-11] proves `source-is-a-claim`, `error-in-both`: Given two marketplaces whose modules both publish an executable of the same name, and a module that declares running that name qualified by the source it expects, when the composition is checked, then the name is resolved to the module that actually publishes it, that module's own declared source is compared against the one claimed, and a mismatch is reported as a different command wearing the same name. Test: none automated. Checked by running `scrumia-extends --check` on such a composition.
- `sourceless-publisher-unverifiable` (limit) [AC-12, BR-11] proves `softer-in-the-project`: Given the publishing module declares no source of its own, when the composition is checked, then the claim is reported as unverifiable, never as satisfied. Test: none automated. Checked by running `scrumia-extends --check` on such a composition.
- `unqualified-refused-here-reported-there` (limit) [AC-12, BR-11] proves `softer-in-the-project`, `strict-where-authored`: Given a declaration that carries no source at all, when it is checked, then this repository's own validator refuses it, while a consuming project's check reports it and continues: an author's laxness does not block someone else's project. Test: for the refusal, `tools/test_module_check.py` > `test_ac10_extension_data`, through `scrumia-module check`, to which `tools/validate.py` delegates; none automated for the consuming project.

## Assessment

- `observability` (treated): A known limit: in a project that uses the modules, the check does not run by itself. A missing module stays silent until someone asks. Probability 3.
