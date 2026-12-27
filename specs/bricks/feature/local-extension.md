# Local extension

- icon: puzzle
- area: Modules
- uses: constraint/one-module-standard
- uses: data/module-location
- uses: data/local-material
- uses: mechanism/find-a-module
- uses: mechanism/claude-md-claims
- implemented: plugins/scrumia-core
- impact: 2
- usage: 2

## Why

- `value`: For a project that needs ScrumIA to do something no published module does, and for a person with the same house rules across every project they run: three declared places a module may live, one resolution that finds all three, and an answer to the question before them, whether a module was needed at all. The alternative is forking the marketplace, and a fork stops receiving everything it did not fork for.
- `measure`: The number of steps between having a module on disk and seeing it in a register's table, expected to be one declaration and nothing else.

## Scope

- `precedence-is-elsewhere` (out): Where a project-local directive sits relative to a module's, and which wins, is `feature/modular-composition`'s.

## Rules

- `most-needs-are-smaller-than-a-module` [BR-3]: Most of what a project needs to add is smaller than a module, and creating one for it is the expensive answer.
- `home-of-what-fits-no-shape`: Something a project owns that fits none of the three shapes is a finding about this feature: `scrumia-place` sends it here.
- `extended-without-a-module` [BR-4]: A project with local material and no local module is correctly extended, and nothing reports it as carrying a malformed module: a project whose whole extension is four directives has none to be malformed. The directory the configuration sits in is not a module, and no surface reads it as one.
- `claims-stay-true-for-a-clone` [BR-8]: What a project's `CLAUDE.md` claims stays true for someone who clones it without any of the local material.
- `declared-absence` [BR-8] answers `reliability`, `errors`: A capability reachable only from a location a clone cannot reach is reported as a declared absence naming the module and the source its key states. It is never reported as present, and the absence itself never causes a failure.
- `the-cost-of-a-shared-checkout` [BR-8]: A module or directive inside the project travels with the clone; a person's shared directory travels with nobody. A project cannot be handed to someone else with a module that lives on one machine only; whoever chooses that location should be able to read so.

## Criteria

- `a-clone-is-told-and-works` (nominal) [AC-6, BR-8] proves `declared-absence`: Given a composition naming a module that lives only in a shared checkout on another machine, when it is read on a fresh clone, then the capability is a declared absence naming the module and the kind of location it would come from, every register that module contributed to renders without it, and nothing fails. Test: `tools/test_scrumia_extends.py` > `test_ac6_a_clone_that_cannot_reach_the_module_is_told_and_still_works`.
- `only-local-material` (limit) [AC-8, BR-3, BR-4] proves `extended-without-a-module`, `data/local-material.an-end-not-a-stage`: Given a project whose only extension is a set of directives and a rules section they name, with no module of its own, when the composition is checked and the anatomy checker is pointed at its configuration's directory, then it is reported as correctly extended, the directives appear in their registers, the checker answers that the directory is not a module, and no finding claims a module is missing or malformed. Test: `tools/test_scrumia_extends.py` > `test_ac8_local_material_without_a_module_is_not_a_malformed_module`.
- `a-directive-needs-no-installation` (nominal) [AC-10, BR-3] proves `data/local-material.a-directive`: Given a project adding one directive to a register a module opened, when that register is asked for, then the directive appears with no module created, versioned or installed for it. Test: `tools/test_scrumia_extends.py` > `test_ac9_ac10_no_versioned_path_and_no_installation`.
- `contract-roots-are-not-local-material` (limit) [AC-12, BR-3] proves `data/local-material.not-a-contracts-root`, `extended-without-a-module`: Given a project holding only a `specs_root` and a `design_root` named by their modules' contracts, with no directive, rules section or skill of its own, when the composition is checked and the anatomy checker runs, then it is reported as correctly extended, those roots are reported as read by the contracts that declare them, not by the list of local material, and no finding names one a malformed module, directive or rules section. Test: none automated. Check such a project by hand.
- `contract-roots-beside-a-directive` (limit) [AC-12, BR-3] proves `data/local-material.not-a-contracts-root`: Given the same project holding one directive as well, when the composition is checked, then the directive is reported as it would be without the contract roots, the roots are still reported by their contracts, and the two are not conflated. Test: none automated. Check such a project by hand.
- `the-bound-and-its-exclusion` (nominal) [AC-13, BR-3] proves `data/local-material.only-these-three`, `data/local-material.not-a-contracts-root`, `data/local-material.the-only-list`: Given the rules of `data/local-material`, when the brick is read end to end, then they name the bounded shapes and state that project-owned material declared by another module's contract is not local material, so a reader who knows the three shapes alone has the full claim and the full exclusion. `scrumia-place` cites that list. Test: none automated. Read the brick.
- `same-verdict-from-two-locations` (nominal) [AC-4, BR-2] proves `constraint/one-module-standard.no-local-tier`, `constraint/one-module-standard.no-sense-of-location`: Given a module inside a project that would produce findings if it were published, when the anatomy checker runs over the same tree from two locations, then the two verdicts are identical, in the same form, with no allowance for being local. Test: `tools/test_scrumia_extends.py` > `test_ac4_a_local_module_is_held_to_the_same_standard`.

## Assessment

- `personal-data` (irrelevant): Nothing about a person is kept: it only handles module files and project settings.
- `accessibility` (irrelevant): It has no screen of its own: what it prints is plain text in the person's own tool.
- `performance` (irrelevant): A project has a handful of local modules and rules, so nobody waits for them.
