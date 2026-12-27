# Feature format

- icon: file-text
- area: Specs and studio
- uses: data/spec-changelog
- implemented: plugins/scrumia-specs
- impact: 2
- usage: 1

## Why

- `value`: For everyone who writes or reads a spec, the humans steering the project and the agents executing its tickets: targeted files with declared boundaries, so a reader loads only what its task needs and an absence is an assertion rather than an oversight. Execution runs on the specs, so a format that drifts turns every ticket into archaeology.
- `measure`: Not measured today: this repository's features are composed specs, so no tree in this format is left for its CI to check.

## Scope

- `per-feature-format-only` (in): This is the format whose features are directories, which `scrumia-specs` keeps for projects not converted to composed specs. Composed specs are `data/brick`'s.
- `splitting-is-elsewhere` (out): When a feature should become two, and the numeric guardrails (`business.md` around 200 lines, `qa.md` around 12 scenarios), which belong to the splitting criterion of ADR-0004.
- `enforcement-is-tooling` (out): No tool is promised here to delete an empty file or to flag a duplicated rule: that belongs to whichever App feature implements it.

## Rules

### files: The files of a feature

- `targeted-files`: A feature is a directory of targeted files, each the output of one angle with a defined reader, not a single document that grows without bound.
- `four-mandatory-files`: `scrumia-specs` declares two categories, explicitly and together where its catalogue lives, never left to infer from a table cell. Mandatory in every feature: `index.md`, the single entry point; `qa.md`, since a feature nobody can test is not verifiable and ADR-0004 makes at least one independently verifiable scenario constitutive of a feature; `CHANGELOG.md`, since one nobody can follow over time is not maintainable; `business.md`, since one that cannot say who it serves is not a unit of value. Content-tested: every other file of the catalogue.
- `mandatory-files-escape-the-content-test`: The content test gates the optional catalogue only. A feature also carries files it must have whatever it is about, those without which it cannot be found, followed over time or tested; their absence asserts nothing except that nobody wrote them, and is a gap.
- `the-specs-module-declares-the-mandatory-set` answers `maintainability`: Which files are mandatory is declared by whichever module fills the `specs` slot; another specs module may require a different set and remain valid.
- `a-consumer-delegates`: A consumer does not resolve the mandatory set itself: it delegates the writing to the module's own writing skill. It does not reach into the module's files (`docs/adr/0012-specs-contract.md` rejected that), nor infer the set from `CLAUDE.md`'s `## Specs contract` block, which gives the names a module uses and marks nothing as required. Until the contract carries the set, a consumer treats it as undeclared.

### levels: Business and app levels

- `business-stratum`: `features/business/<feature>/` is the what: business value, business rules, domain vocabulary, invariants, and what makes the feature worth building (personas, use cases, impact on the business, the user journey as intent). No screen, no API, no tech choice. This is the EPIC, the reference the other stratum points back to.
- `app-stratum`: `features/app/<app>/<feature>/` is the how of a single app: the share of a Business feature in exactly one app, never two (`docs/adr/0004-feature-splitting.md`).
- `app-without-a-parent`: An App feature with no Business parent is acceptable only if it is purely technical, and its `index.md` says so explicitly. Otherwise the Business feature is missing and is written first.
- `references-go-up-or-across`: References flow from App to Business and from App to App, never from Business to App: the `Links` of a Business index may point to an App feature that implements it, but the business rules stay implementation-blind.
- `referenced-never-copied` answers `duplication`: A rule has one authoritative location, the Business feature that owns it. An App feature's `business.md` references its parent and records only what is specific to this app: the value of this app's share, a local restriction, an interpretation, a case only this app encounters. Two copies diverge as a matter of time, not of discipline.
- `app-to-app-stays-in-its-app`: An App feature may reference another one, a frontend consuming a backend's `api-contract.md` for instance, but stays within its own app's directory tree and does not become a second App feature covering that other app.
- `archi-only-in-a-cross-app-epic`: `archi.md` exists only in a Business feature whose EPIC's implementation touches two or more apps; not in an App feature, not outside `features/` (`docs/adr/0003-cross-cutting-architecture.md`). It carries how those apps talk to each other for this EPIC: the contracts at stake, the data flow, the deployment order if it matters, the degraded modes.
- `archi-dies-with-its-epic`: `archi.md` is deleted once the EPIC closes, not merely left unmaintained. The test is ADR-0003's: "if the EPIC is shipped and closed, does this document still have value? Yes: ADR. No: `archi.md`." A decision that outlives the EPIC is a project ADR under `docs/adr/`.

### nesting: Features inside features

- `what-licenses-nesting`: Within a stratum a feature sits inside another only when the parent states what any answer to its question is held to and the child is one such answer. Dependency, a shared subject or a mention are not nesting: those features sit side by side, linked. Nesting says the child cannot be understood without its parent, juxtaposition that the two are peers.
- `a-parent-is-a-full-feature`: A parent carries every mandatory file with content of its own. There is no grouping directory at any depth: one that exists only to hold children is flattened.
- `depth-bounded-by-structure`: Depth is bounded by structure, not by a number. A child of a child is legitimate when each node carries its own content, the relationship is declared on both sides, and the deeper level expresses a constraint the parent does not state.
- `nesting-declared-on-both-sides`: The parent and the child both declare the relationship, and a child's stratum is its parent's.
- `closed-link-keys`: An index's links use a closed set of keys. Four are structural: they say where the feature sits, in which stratum and in which directory, and are declared on both sides. The rest are referential, pointing at an authority that owes nothing back; `Cited by` is the referential key for a feature that names this one as the home of a finding rather than as something it consumes. An open vocabulary grows one key per writer and nobody can check its links; the closed set makes a one-sided structural link detectable.

### where-to-write: Which file gets what

- `three-part-boundary`: For every file the catalogue states what it holds, what it may hold and what it must not hold, and every exclusion names the file where that content goes instead. A scope that only described its subject would leave the boundary to taste. Where two files collide, one membership test settles it, stated once and applied by the catalogue's entries.
- `business-or-ux`: The journey: a step stated as actor intent and value delivered, naming no screen, no control and no click path, belongs to the business file; the moment it names one, to the UX file. Business says why the steps exist, UX what the user sees at each.
- `tech-or-archi`: Data flow: a flow that never leaves the app's own boundary belongs to the tech file; one that crosses apps, scoped to an EPIC, to `archi.md`.
- `business-or-tech`: Mechanisms: a rule that constrains what the product promises, whatever tool enacts it, belongs to the business file; how a tool, command or flag achieves it, and what happens when it is misused, to the tech file.
- `ux-or-qa`: Accessibility: a property the journey must have, stated in prose, belongs to the UX file; anything testable against a named technical criterion is an acceptance criterion, tagged as such. A rule the design system owns is cited, never restated.
- `the-index-indexes`: The index is the entry point and nothing else: the brief, the links with one line of key info each, and the file table saying when to read each file. A rule, a decision or a rationale in an index is a defect, whatever heading it hides under; its home is the file whose subject it is.
- `index-sections-declared-once` answers `maintainability`: The sections an index may carry are declared in exactly one place, the specs module's index template, so a section outside the set is detectable.
- `global-index` answers `observability`: The specs root carries a global index, one line per feature (stratum, status, one-line brief), so a feature is reachable without a pointer and without walking the tree. A committed tool generates it, nobody edits it by hand, and validation fails on any drift, since a stale index is believed. The contract key naming it is `global_index` (`docs/adr/0016-global-feature-index.md`).

### writing: What to write or leave

- `value-stated-first`: `business.md` exists in every feature and opens with four answers: who the feature is for, what it brings them, why it matters, and whether that can be measured (the measure named, or the honest note that it is not instrumented today). A feature whose value cannot be stated is a splitting or deletion candidate, not one missing a paragraph.
- `absence-is-information`: An optional file is created only when it has content. There is no fixed template with sections filled with "N/A", which nobody can tell apart from one its author had not got to. The absence itself asserts "nothing to say on this subject", and lets an agent decide what to read without reading everything.
- `closed-questions`: Each optional subject carries the closed questions that decide whether it applies, each with the answer to take when unsure. The writer answers them rather than deciding by feel, since a judgement left to prose is applied differently by every writer and defaults to "no" for a reader in a hurry.
- `declined-subjects-reported`: The writer reports which subjects were declined and on which answer. An absence nobody can see was considered asserts nothing.
- `project-may-fix-a-subject`: A project whose obligations do not vary by feature may set each subject through its configuration: `always` required, decided by `context` (the default), or `never`. When one is always required, a feature with nothing to state says so explicitly, with a date, rather than leaving an empty file. The mandatory set ignores the setting.
- `risks-on-one-scale`: Risks are rated on the catalogue's one ordinal scale, so that two features compare. A risk accepted rather than mitigated records its rating, the reason, a named acceptor and a revisit condition.
- `no-ticket-in-a-spec`: A spec cites no issue and no PR: a number caches tracker state and goes stale the day the ticket closes. The changelog is the one exception, pointing at the tickets that carry the why being its job. Elsewhere the fact or the open question is stated in words, and the tracker is searched for whatever tracks it.
- `no-inline-history`: A spec holds only its current version: no "formerly", no "since v2", no struck-through section left for context.

## Technical

### files

- `the-operational-catalogue`: `plugins/scrumia-specs/skills/scrumia-feature/references/catalog.md` holds the angle table, the two existence categories, the membership tests and the disposition rule. Each angle's boundary, activation questions and review checklist sit in `angles/<angle>/` beside it.
- `enacted-by`: No App feature implements the format. `plugins/scrumia-specs`, which fills the `specs` slot, enacts it: `scrumia-feature` scaffolds a feature, `scrumia-specs-find` walks them.

## Criteria

- `created-because-it-has-content` (nominal) [AC-1] proves `absence-is-information`: Given a feature being written and a catalogue file for which the author has something concrete to say, when the feature is written, then that file exists and carries that content. Test: none automated. The written feature is read.
- `no-file-saying-nothing` (limit) [AC-2] proves `absence-is-information`: Given a feature whose optional rubric does not apply, when the feature is written, then no file exists for it, not even one saying "N/A". Test: none automated. The written feature is read.
- `mandatory-files-whatever-the-subject` (limit) [AC-3] proves `four-mandatory-files`, `mandatory-files-escape-the-content-test`: Given a feature with no legal, cross-app, interface or technical rubric, when it is written, then the files the plugged specs module declares mandatory exist regardless (for `scrumia-specs`: `index.md`, `qa.md`, `CHANGELOG.md` and `business.md`, at both strata); an audit reports any missing one as a defect, never as "nothing to say"; and the module declares its two categories together where its catalogue lives. Test: `tools/validate.py` for the four files being there; none automated for the rest. The audit and the catalogue are read.
- `parent-referenced` (nominal) [AC-4] proves `referenced-never-copied`: Given a business rule already stated in a Business feature's `business.md`, when an App feature implementing it is written, then its `business.md` references the parent and records only what is specific to this app, without copying the wording. Test: none automated. The App feature is read.
- `one-app-each` (limit) [AC-5] proves `app-stratum`: Given a Business feature implemented by more than one app, when the App layer is written, then each app gets its own App feature directory and none covers two apps. Test: none automated. The tree is read.
- `archi-in-the-epic` (nominal) [AC-7] proves `archi-only-in-a-cross-app-epic`: Given an EPIC whose implementation touches two or more apps, when the view of how they talk to each other is written, then it is `archi.md` inside that Business feature, not in an App feature and not outside `features/`; what is meant to outlive the EPIC is written as an ADR under `docs/adr/` instead. Test: none automated. The tree is read.
- `archi-deleted-at-close` (limit) [AC-7] proves `archi-dies-with-its-epic`: Given an EPIC that closes, shipped or abandoned alike, when the closing change is made, then it deletes `archi.md`; one found in a feature whose EPIC is closed is a defect. Test: none automated. The closing change is read.
- `mandatory-set-never-assumed` (limit) [AC-8] proves `a-consumer-delegates`: Given a consumer that needs a feature to carry the files its specs module requires, when it acts, then it delegates the writing to that module's own writing skill, rather than deciding the set or inferring it from the `## Specs contract` block of `CLAUDE.md`. Test: none automated. The consumer's instructions are read.
- `entry-states-its-boundary` (nominal) [AC-9] proves `three-part-boundary`: Given the catalogue's entry for any file, when it is read, then it states what the file holds, may hold and must not hold, each exclusion naming the file where that content goes; an entry that only describes its subject is a defect of the catalogue. Test: none automated. The catalogue is read.
- `rule-hidden-in-an-index` (limit) [AC-10] proves `the-index-indexes`: Given an index carrying a rule, a decision or a rationale, under an invented section or a conformant heading, when the feature is audited, then it is reported as a defect with the destination file the catalogue names; relocating it never deletes it, unless the same rule is shown to live already in an authoritative home, which the relocation cites. Test: none automated. The audit's report is read.
- `stray-section-detected` (limit) [AC-11] proves `index-sections-declared-once`: Given the index template whose headings are the declared section set, when a feature's index carries a section outside it, then automated validation reports an error naming the section and the allowed set. Test: `tools/validate.py`.
- `global-index-cannot-drift` (limit) [AC-12] proves `global-index`: Given the global index generated by the module's committed tool, when a feature is added, removed or renamed and the index is not regenerated, then validation fails, naming the missing or dangling entry. Test: `tools/validate.py`.
- `one-risk-scale` (limit) [AC-13] proves `risks-on-one-scale`: Given two features whose risk files each rate a risk on the same axis, when the ratings are compared, then both use the catalogue's one ordinal scale for that axis; and a risk assumed rather than mitigated records its rating, the reason it is accepted, a named acceptor and a revisit condition, any of the four missing being a defect. Test: none automated. The risk files are read.
- `ticket-reference-refused` (limit) [AC-14] proves `no-ticket-in-a-spec`: Given any file of a feature except its changelog, when it references an issue or a PR by number, then automated validation reports an error, and the fact or open question it carried is stated in words instead, so nothing is lost with the number; the changelog points at the tracker by its issue number alone. Test: `tools/validate.py` for the reference; the wording is read.
- `value-is-readable` (nominal) [AC-15] proves `value-stated-first`: Given any feature at either stratum, when its `business.md` is read, then it states who the feature is for, what it brings them, why it matters and whether that is measured; one whose value cannot be stated is reported as a splitting or deletion candidate. Test: `tools/validate.py` for a `## Value` section with content; none automated for the four answers. The file is read.
- `dependency-is-not-nesting` (limit) [AC-18] proves `what-licenses-nesting`: Given two features where the second merely depends on the first, when their disposition is decided, then they sit side by side, linked; one sits inside the other only when the parent states what any answer to its question is held to and the child is one such answer. Test: none automated. The tree is read.
- `nested-on-both-sides` (nominal) [AC-19] proves `nesting-declared-on-both-sides`, `a-parent-is-a-full-feature`: Given a feature that sits inside another, when both indexes are read, then the child declares the parent, the parent declares the child, and the parent carries every mandatory file with content of its own. Test: none automated. The two indexes are read.
- `unknown-link-key` (limit) [AC-20] proves `closed-link-keys`: Given an index whose links use a key the format does not define, when the index is checked, then the key is reported as outside the fixed set, and a structural link declared on one side only is reported as incomplete. Test: `tools/validate.py`.
- `declined-subject-named` (nominal) [AC-21] proves `declined-subjects-reported`: Given a feature whose optional subjects have been considered, when the writing is reported, then each declined subject is named with the answer that declined it; one absent from the report cannot be told apart from one nobody considered. Test: none automated. The report is read.
- `no-error-on-depth-alone` (limit) [AC-22] proves `depth-bounded-by-structure`, `a-parent-is-a-full-feature`: Given a feature nested more than one level below another, when the tree is checked, then no error is raised on depth alone; an error is still raised when a directory holds a child but no content of its own, and when a structural link is declared on one side only. Test: `tools/validate.py`.

## Assessment

- `observability` (treated): No tree in this format is left in this repository to check, as `measure` says. Probability 2.
- `security` (irrelevant): It only says how text files are laid out, and grants no right to anyone.
- `performance` (irrelevant): These are text files that are read; nobody waits on a time.
- `reliability` (irrelevant): Writing these files can be done again, and git keeps the earlier text.
- `accessibility` (irrelevant): It has no screen; the files are plain text, read in any editor.
