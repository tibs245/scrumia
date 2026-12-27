# The manifest of a module

- icon: file-json
- uses: constraint/absence-is-a-statement
- impact: 3
- usage: 4

## Why

- `serves`: Whoever installs or checks a module can learn its name and version, and what it ships, from one file the platform can load, without guessing from the folder.
- `origin`: ScrumIA ships as native Claude Code plugins rather than with an installer of its own, and the manifest belongs to that platform. `docs/adr/0001`

## Data

- `the-file` answers `contracts`: `.claude-plugin/plugin.json`, a file the module ships.
- `always-present` [module-anatomy/BR-13]: `name`, `version` and `description`.
- `publication-fields` [module-anatomy/BR-13, module-authoring/BR-8]: `repository` when the module is hosted on a public git forge, `homepage` when it publishes a docs URL. A module without that publication carries no such field.
- `other-conditional-fields` [module-anatomy/BR-13]: `author`, `license` and `keywords`, when the module has one to state.
- `component-fields` [module-anatomy/BR-13]: `skills`, `commands`, `hooks`, `mcpServers` and the others the plugin schema defines, each present when the module ships the component. `types` is one: a hooks mod that adds a noun to the engine names there the file declaring that noun's contract, so a module that keeps values in `$.state` states it there and is not pushed to keep them elsewhere to conform.

## Rules

- `only-what-the-schema-defines` [module-anatomy/BR-13] answers `contracts`: A manifest carries fields the plugin schema defines, and only those. The set is the schema's, not this standard's: forbidding a field the platform defines would make conforming to the standard and to the loader exclusive, and a module has to do both. What is refused is the invented key, and the conditional field filled in on the way out.
