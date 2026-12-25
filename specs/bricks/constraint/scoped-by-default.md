# The framework scope is a default

- icon: scan
- params: modules, gained, others

## Rules

- `extends-the-implementation-modules` [BR-1]: The module extends {modules}. A project running any of them gains the module's {gained}; a project running none pays no cost.
- `taken-directly` [BR-2]: The module can be taken directly as an implementation module by {others}. The scoping to a framework is a default, not a requirement.
