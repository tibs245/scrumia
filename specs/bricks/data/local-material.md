# What a project adds without a module

- icon: house
- impact: 2
- usage: 2

## Why

- `serves`: A project that needs something no published module gives can add it in a small form of its own, without having to create and maintain a whole module.

## Scope

- `not-a-contracts-root` (out) [local-extension/BR-3]: Project-owned material another module's contract in `CLAUDE.md` declares (the `specs_root` that `scrumia-specs` names, the `design_root` that `scrumia-design` names, any other contract-defined root) is not local material and this list does not cover it. It lives by the contract that names it: its shape, the file it is filed in and the reading of it are that contract's.

## Data

- `a-directive` [local-extension/BR-3]: The project contributes a directive to a register it did not open. It reaches every skill that consults that register, and is data: no skill, no version, no installation. It sits in the project's own `extends.json`, beside its configuration.
- `a-rules-section` [local-extension/BR-3]: A topic grown past what one file can carry. It is a fragment like any a module ships (the file a directive points at), owned by the project and named by the `read:` of a project-local directive, so it needs no home of its own; one no directive names is an ordinary document, not a defect.
- `a-skill` [local-extension/BR-3]: The project ships a skill to itself, when what is needed is a procedure and no register asks for it.

## Rules

- `an-end-not-a-stage` [local-extension/BR-3]: Each of the three is legitimate as an end state. None is a degraded module or a step before becoming one.
- `only-these-three`: Local material is what a project adds without creating a module, bounded to these three shapes. Anything larger is a module and is treated as one.
- `the-only-list` answers `duplication`: The three shapes are listed here and nowhere else; `feature/knowledge-placement` routes toward this list when its answer is "the project".
