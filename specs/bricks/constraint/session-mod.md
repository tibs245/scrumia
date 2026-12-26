# What a session mod is

- icon: app-window

## Why

- `protects`: A project that wants one mod has to take others it did not choose, or loses it when it changes another module. And if a name changes without warning, the project's prompts and permissions stop working.
- `origin`: The review of the questions inbox, the first of them, asked where such a mod should live. Two more were planned, and the answer would be copied (`docs/adr/0026`).

## Rules

- `function-hooks`: A session mod is a Claude Code mod: a plugin whose behaviour is function hooks registered against the session, not skills an agent reads. It acts while the session runs: it adds a tool the model may call, a band above the prompt, a command, a pane.
- `a-plugin-of-its-own` [BR-i15]: Each session mod is a plugin of its own, without a slot in the composition: it answers none of the composition's six questions (specs, tracker, team, discovery, design, implementation), and a project that does not install it loses nothing the other modules owe. The decision is `docs/adr/0026-session-mods-are-plugins-of-their-own.md`.
- `a-technique-not-a-need`: Two session mods share a technique, not a need, so each has its own specification and its own plugin.
- `a-plugin-like-any-other`: It is a plugin like any other for module-anatomy: it passes `scrumia-module check`. "Mod" names the technique, not a category of module, and there is none (`docs/adr/0024-no-category-of-module.md`).
- `frozen-names`: The plugin name and the tool name are frozen, because the plugin name is part of the name the model calls (`mcp__<plugin>__<tool>`) and a project's prompts and permissions come to name it. A later version keeps the pair, or announces the change in its changelog.
