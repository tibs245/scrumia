# The framework scope is a default

- icon: scan
- params: modules, gained, others
- impact: 2
- usage: 3

## Why

- `protects`: Teams outside the expected setup, who would be shut out of help that is just as useful to them, and teams the module does not concern, who would otherwise receive instructions about tools they do not use.

## Rules

- `extends-the-implementation-modules` [BR-1]: The module is written for {modules}. The app's module list decides what applies: an app that lists the module gains its {gained}, and any other app pays nothing.
- `taken-directly` [BR-2]: The module can be taken directly as an implementation module by {others}. The scoping to a framework is a default, not a requirement.
