# Nothing to say is said by leaving it out

- icon: message-square-off
- impact: 1
- usage: 3

## Why

- `protects`: Someone weighing up a module could no longer trust what is missing. A place filled with "none" is noise nobody cleans up, and a blank left for later passes for something finished. Left out on purpose, it tells them the module has nothing there.
- `origin`: Decided first for the README of a module, which borrowed it from the catalog of specs: there, sections holding only "none" were noise nobody pruned.

## Rules

- `absent-not-filled` [module-anatomy/BR-4, module-anatomy/BR-8, module-anatomy/BR-13, module-authoring/BR-8]: Where a module has nothing to put in an optional file, section or manifest field, it is absent, never filled with "none", an empty value or a placeholder. The absence states something specific, and is no finding as long as it is true.
- `no-empty-heading` [module-anatomy/BR-4, module-authoring/BR-8]: A heading with nothing under it is worse than no heading.
