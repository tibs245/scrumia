# What a module owes to be pluggable

- icon: plug
- impact: 3
- usage: 4

## Why

- `protects`: A project that installs only some modules, or swaps one, gets agents that follow dead links or improvise, with no message saying why. Its team finds out from wrong results, while everything still looks fine for the module's author.
- `origin`: Twenty references worked in this repository and led nowhere once installed, while the automatic check stayed green. Starting a sprint could not reach the board's script, so the agent read the board by hand, unfiltered. `docs/adr/0018`

## Scope

- `own-configuration-elsewhere` (out): A module that cannot resolve its own configuration is not missing a collaborator: `mechanism/settings-cascade` says it stops.

## Rules

### owed: What every module owes

- `three-things`: A module owes three things to be pluggable, no more: a `SKILL.md`, never assuming another module is present, and every reference it writes resolving inside itself. A module that skips one still runs, until a project composes it with a different set of modules than the one it was written against, and then breaks silently.
- `silent-breakage-is-the-test`: The list admits an item only when skipping it breaks silently. The extension data files are deliberately not a fourth entry: a module without them is fully composable, contributes nothing, and its silence is reported by name rather than discovered later.
- `skill-md`: The `SKILL.md` is the module's own entry point and the place it documents its contract with the rest of the composition: the settings it reads, and the one sentence (the `CLAUDE.md` line) that tells an agent what it must know about the module without opening it. A module without one cannot be composed: there is nothing for `scrumia-init` to point an agent to.

### neighbours: Relying on other modules

- `never-assumes-another` [BR-3] answers `errors`, `reliability`: A module never assumes another module's capability is present. It checks, and on finding the capability unprovided it names the gap in a message a human or an agent can act on, and proposes the next step, rather than failing, silently changing behaviour or guessing a substitute.
- `cited-by-name` [BR-4] answers `maintainability`: A module cites another by name where the sentence needs the specific one, in its own prose, `SKILL.md` or `CLAUDE.md` line, and that name is one the harness resolves, never a relative path. Nothing resolves a name to a module at runtime. Replacing a module means checking the others that name it, a few minutes of search, done rarely.
- `another-module-s-file` [BR-7]: A file another module ships is reached by running the name that module publishes under its own `bin/`, which the harness puts on the session's `PATH` with the install path already resolved, never by a path climbing out of the caller's own root. The caller holds no path at all.
- `running-a-name-is-not-resolving` [BR-7, BR-4]: Running a published name is not the dynamic resolution `docs/adr/0009` rejected: the name is written down, constant and greppable, which a relative path is not. One exception, `scrumia ticket`: it runs the name declared by the tracker module the composition names, which is read from what the project wrote and never guessed.

### links: Links that must work

- `reaches-nothing-outside` [BR-7]: Every reference a module writes resolves inside that module, or it does not resolve. A module is installed at a path it does not choose: `plugins/<name>/` in this repository, one segment deeper under a version from a marketplace, a version neither knowable when the reference is written nor unique in a cache. A relative path climbing out of the module's root therefore lands elsewhere in the two layouts, and nowhere in a project that is not its home repository, silently.
- `document-of-no-module` [BR-7]: A document belonging to no module, a rationale or a spec in the home repository, is inlined or cited by absolute public URL. A repository-relative link assumes a consuming project has a file it has never had.
- `own-home-rule-restated` [BR-7]: When the cited document is a spec of the plugin's home repository, a file the plugin owns in source but not at install time, the operative rule is restated inline before the citation. The citation is then a provenance pointer: a load-bearing one would resolve to whatever specs the consuming project has, which may differ under the same path shape.

## Criteria

- `resolves-in-either-layout` (limit) [AC-9, BR-7] proves `reaches-nothing-outside`, `another-module-s-file`, `document-of-no-module`: Given a module whose installed root carries a version segment the repository layout does not, and which needs a script another module ships, plus a rationale belonging to no module at all, when every reference it writes is resolved from its own root (the `CLAUDE_SKILL_DIR` paths in its skills, the relative links in its markdown, and the fragment paths in its contributions), then each one lands inside that root: the other module's script is reached by running the name that module publishes on `PATH`, with no path held by the caller, and the rationale is inlined or cited by absolute URL. The layout to check against is the installed one: neither a green validator nor a working session in the home repository is evidence. Test: in part, `tools/test_module_check.py` > `test_ac8_containment` (a markdown link leaving the module is a finding, a published name and an absolute URL are not); none automated for a fragment path that leaves the module, nor in the installed layout, checked by resolving the references there.
- `named-gap-then-continues` (limit) [AC-10, BR-3] proves `never-assumes-another`: Given a capability a skill would consume with nothing providing it in the current composition, for example `scrumia-ticket` needing the specs contract when no specs module is documented, when that skill runs, then it states the gap with a specific, named message ("no specs module documented — ask the human or proceed without spec updates") and continues the rest of its work in that degraded mode; it does not raise an error, and it does not silently guess a file layout that happens to work for one module. Test: none automated. Checked by running such a skill in a composition without the capability.
- `reaches-another-by-name` (nominal) [AC-13, BR-4] proves `cited-by-name`: Given two modules that need to interoperate, for example the tracker's ticket skill reading the specs module's acceptance-file vocabulary, when one module's skill reaches a capability the other provides, then it names the other module in its own prose, in a form the harness resolves, never a relative path, and there is no runtime call, verb, or registry that resolves the name to a module on the agent's behalf, except `scrumia ticket`, as `running-a-name-is-not-resolving` says. Test: none automated. Checked by reading the skill's prose.
- `restated-for-a-consumer` (limit) [AC-23, BR-7] proves `own-home-rule-restated`: Given a plugin whose installed root is no longer its home repository, and which cites a spec rule owned by that home repository while the consumer's own specs have the same path shape and content that may differ under the same name, when the citation is read in a consumer's installation, in a session that has resolved neither the plugin's home repository nor any plugin named for its specs, then the plugin's own prose restates the operative rule inline, in a form a reader can apply without following the link; the citation is a provenance pointer, not a load-bearing reference, and the reader's session is not asked to mediate. Test: none automated. Checked by reading the citation without its link.
- `restated-at-home-too` (limit) [AC-23, BR-7] proves `own-home-rule-restated`: Given the reader is in the plugin's own home repository, where the cited link resolves to the rule it was written against, when the same citation is read from there, then the rule is still restated inline, and the inline statement and the cited content agree. The home repository is where the inline statement looks redundant and is easiest to drop silently, so the obligation is not optional there. Test: none automated. Checked by reading the inline statement beside the cited rule.

## Assessment

- `reliability` (treated): The brick says twenty dead references were once found while the automatic check stayed green. Probability 2.
