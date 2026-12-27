# Reconciling what CLAUDE.md claims

- icon: file-check
- uses: data/module-location
- impact: 2
- usage: 2

## Why

- `serves`: Someone who clones a project is not told by its `CLAUDE.md` that they have a module which only its author's machine holds.

## Scope

- `section-shape-elsewhere` (out): What shape the composition section of `CLAUDE.md` takes is `feature/modular-composition`'s.

## Rules

### files: Which files are read

- `one-file-per-scope` [BR-8]: `scrumia-extends --claims` reads the root `CLAUDE.md` and every `apps[].path/CLAUDE.md` that exists, and holds each declaration against the file of its own scope: the root file for project-wide ones, the app's stub for that app's. It gives one row, and one verdict, per pair of a declaration and the file of its scope. A stub's reader is the app's reader. `scrumia-init` writes that stub, so it is covered as the root file is.
- `a-named-file-alone` [BR-8]: A file the caller names is read on its own, with every declaration held against it: the way to audit one file in isolation.
- `a-named-file-must-be-there` answers `reliability`: A file the caller names that is missing or cannot be read is an error. Read as empty it would clear every claim and exit clean.
- `no-file-no-claim`: A project with no `CLAUDE.md` anywhere claims nothing, at the root or in an app: that is reported and is not a failure. As soon as one exists, every scope is checked.

### matching: How a name is found

- `the-key-states-the-source` [BR-8]: A bare name promises a capability; the declaration key states the module and its source at once, an origin the reader can check. So for a module from a location a clone cannot reach, the file names the key or makes no claim about it.
- `never-reads-english` [BR-8]: The match is on strings, never on the file's shape or the sentence around the name, which is the human's; a tool grading English invents findings. A reconciliation parsing a table would pass by accident the day the table moved. A key anywhere in the file counts.
- `matched-at-its-edges`: A name matches at its edges, not as a substring, and a path is one token. Otherwise `tools` is found in `tools/validate.py` and `acme` in `acme-lint`, a correct file is accused, and the remedy printed talks the project into the defect this check exists to catch.

### failing: When the check fails

- `only-shared-can-be-claimed` [BR-8]: Only the shared checkout travels with nobody, so it is the only source whose absence is the reader's alone. A marketplace plugin not installed (or a session not restarted) and a directory missing from the project are missing for the author too: a module to restore, not a sentence to correct, and `--modules` names both.
- `bound-under-another-key`: A module another declaration bound is present whatever this one did, so it is `reachable`. Failing there would demand `shared:` over a module that ships in the repository after a promotion; the stale key is `--modules`' finding, where both rows show.
- `fails-on-the-sentence-only` [BR-8]: What may fail is the reconciliation, and what it reports belongs to the file, never to the absence.
- `silent-for-its-author`: On the machine that wrote the file everything resolves and the check says nothing. The clone gets the answer, which is the point: the claim is about a reader who is not the author.

## Contract

### verdicts: The answer for each module

- `honoured`: The declaration is `resolved` or `shadow` and the file names it, whichever way. The capability is here.
- `unclaimed`: The declaration is `resolved` or `shadow` and the file does not name it. The capability is here either way.
- `comes-with-another`: `comes with <key>`: the declaration was brought by another module, is `absent`, `conflict` or `withdrawn`, and the file does not name it. Nobody wrote it, so the file owes no sentence about it. Exit 0.
- `not-claimed` [BR-8] answers `observability`: `not claimed`: the project wrote the declaration, it is `absent`, `conflict` or `withdrawn`, and the file of its scope does not name it, a claim the composition makes that nobody stated. Exit non-zero.
- `unsourced`: The declaration is `absent` or `conflict`, states no source the grammar admits (from the retired list, no source, or a fourth thing such as `foo:x`), and the file names only the module. No wording could have repeated an origin the configuration does not give; keying the declaration by source is the fix. The test is the source, not the key's shape.
- `named-as-absent`: `named as absent`: the declaration is `absent` or `conflict` and the file names its key, so the reader sees what is missing and where it would come from.
- `reachable`: The declaration is `absent` or `conflict`, from a marketplace or inside the project, or bound under another key, and the file names only the module. What is missing is the module, not the sentence.
- `withdrawn-claim`: `withdrawn`: the declaration is `withdrawn` and the file names it. Exit 0: what to do is `--check`'s to say.
- `claimed` [BR-8] answers `observability`: The declaration is `absent` or `conflict`, from a shared checkout, and the file names only the module: a capability asserted to a reader who cannot reach it. Exit non-zero when the file is the root one or one the caller named; exit 0 when it is an app's stub, read in the app's context, the app owning its declarations.

## Technical

### matching

- `limit-quoted-configuration`: Known limit: a file that pastes its own `modules:` block puts every key in reach, so every unbacked claim becomes `named as absent` and the check is silently disarmed. It is the price of not reading the file's structure. Ends with a composition section the writer marks off, so the region is declared rather than guessed.
- `limit-undeclared-module`: Known limit: a claim about a module the composition no longer declares is invisible here. That stale `CLAUDE.md` is `feature/modular-composition`'s: the composing skill compares the file with the configuration, this compares it with what resolved, and both are needed. To reopen when a project is found carrying a claim neither caught.

## Criteria

- `bare-name-on-a-clone` (nominal) [AC-7, BR-8] proves `claimed`, `only-shared-can-be-claimed`, `the-key-states-the-source`: Given a root `CLAUDE.md` naming by its bare name a module that resolves only from a shared checkout on the author's machine, when `--claims` runs on a clone without it, then the module is named with its state and the origin its key states, and the exit is non-zero. Test: `tools/test_scrumia_extends.py` > `test_ac7_what_claude_md_claims_survives_a_clone`.
- `key-named-on-a-clone` (nominal) [AC-7, BR-8] proves `named-as-absent`, `the-key-states-the-source`: Given a `CLAUDE.md` naming the same module by its declaration key, when `--claims` runs on the same clone, then the claim is reported as an absence the file already states, and it exits zero. Test: `tools/test_scrumia_extends.py` > `test_ac7_what_claude_md_claims_survives_a_clone`.
- `everything-resolves` (nominal) [AC-7, BR-8] proves `honoured`: Given a project whose every declared module resolves for the reader, when `--claims` runs, then every claim is honoured and it exits zero, on any machine. Test: `tools/test_scrumia_extends.py` > `test_ac7_what_claude_md_claims_survives_a_clone`.
- `missing-for-everyone` (limit) [AC-7, BR-8] proves `reachable`, `only-shared-can-be-claimed`: Given a bare name nothing answers, declared from a marketplace or inside the project, when `--claims` runs, then it is reported without failing. Test: `tools/test_scrumia_extends.py` > `test_claims_matches_a_name_at_its_edges_and_only_where_reach_is_at_stake`.
- `no-other-surface-fails` (limit) [AC-7, BR-8] proves `fails-on-the-sentence-only`: Given any of the four cases above (a bare name, a key, everything resolved, a module missing for everyone), when the registers and the other surfaces run, then every register renders and none of them fails. Test: none automated on these four cases together. Run a register and `--check` on each.
- `stub-against-its-own-scope` (nominal) [AC-14, BR-8] proves `one-file-per-scope`, `claimed`: Given a root `CLAUDE.md` that says nothing of a module, and an app's stub that names it by its bare name, declared `shared:acme-web` under that app's `modules:`, when `--claims` runs at the project root, then the stub is held against the app's own scope, the declaration is reported `claimed` against the app's file, and that module does not make the exit non-zero; a module declared project-wide is held against the root file. Test: `tools/test_scrumia_extends.py` > `test_ac14_per_app_stub_is_reconciled_against_its_own_scope`.
- `stated-nowhere` (limit) [AC-14, BR-8] proves `not-claimed`: Given a module declared and mentioned in neither file, when `--claims` runs, then it is reported `not claimed` and the exit is non-zero. Test: `tools/test_scrumia_extends.py` > `test_ac14_per_app_stub_is_reconciled_against_its_own_scope`.

## Assessment

- `observability` (treated): A known limit: a file that pastes its own list of modules silences the check. Probability 2.
