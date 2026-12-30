# What a merge without a human requires

- icon: git-merge
- impact: 4
- usage: 3

## Why

- `protects`: Every project that runs what was merged. A change that looks right but is wrong, or that nobody examined, would reach them with no one having seen it, and an agent could even loosen the settings that keep it in check.
- `origin`: Asking a person about everything wastes their attention, and automating everything removes the last guarantee when an agent is wrong in a plausible way. The answer was a written list of what may go through alone. `docs/adr/0005`

## Scope

- `trace-is-the-trackers` (out): How the verdict is read and the file list obtained is `feature/github-pull-requests`'s.

## Rules

- `changed-since-it-was-read`: A commit added after the one the verdict names was read by nobody. The same holds when the pull request is made to target another branch than the one it was read against; new commits on that same branch do not count. The change is read again, or a person merges; a person who merges weighs it as they wish.

### conditions answers `security`: When no person is needed

- `four-conditions` [AC-10, AC-18.5]: Gate 3 opens unattended only when four conditions all hold: (1) the level, (2) the paths, (3) CI, (4) the verdict. Each is necessary, none is sufficient alone, and failing any one falls back to the human. None makes up for another: a `not_run` verdict cannot be made up by widened paths, nor CI by a clean verdict.
- `condition-level` [AC-10]: (1) `settings.autonomy.level` is `autonomous`. `guided` and `assisted` keep the human at gate 3 unconditionally.
- `condition-every-path` [AC-10, AC-18.3]: (2) Every path in the change's full file set matches a pattern of `allow`, and none matches a pattern of `never` or a protected path. One path that fails sends the entire change to a person; there is no partial credit. A deleted file counts, and a renamed one counts under both its names.
- `condition-ci-green` [AC-10]: (3) CI is green. A red check never opens gate 3, whatever the other conditions say.
- `condition-verdict-on-record` [AC-10, AC-18.2]: (4) A clean, attributable verdict is on the pull request from each role the change needs, and from one at least: posted by a reviewer, with a verdict and a person attributed, for the very commit that would merge.
- `signed-by-an-account-of-the-project`: The account that posted the verdict may write to the repository. A comment from anyone else is no verdict: on a public repository, anybody can post one.
- `who-may-sign`: `settings.autonomy.verdict_from` says which of these accounts may sign. `another_account`, the default: any of them but the one that opened the change. `any_account`: that one too. Only this merge reads it; a person who merges weighs a verdict whatever its account.
- `silence-is-no-verdict` [AC-18.2] answers `reliability`: A verifier that did not run, errored before reporting, was not triggered, returned nothing or was asked for by no reviewer each reads as a refusal to author condition (4), the same answer as a blocker, never as its satisfaction. This is the only reading that survives a verifier that silently never fired.
- `eligible-change`: An eligible change is one whose full file set passes condition (2).
- `criteria-read-the-rule` [AC-18]: A criterion of this brick passes when the spec says what gate 3's input must look like, whether or not anything runs gate 3 yet: "waits for a person" means that the rule is stated. The eligibility script that makes it checkable at run time is separate work.

### paths answers `security`: Which files may merge

- `two-lists-of-paths`: `settings.autonomy.merge_without_person` holds two lists for the whole project: `allow`, the paths that may merge without a person, and `never`, those that may not. Each entry is a path pattern read from the root of the repository, where `**` crosses folders.
- `never-wins`: `never` wins over `allow`, whatever the order they are written in and however precise the patterns are.
- `nothing-allowed-by-default`: Without the setting, or without a pattern in `allow`, nothing merges without a person. `never` alone allows nothing.
- `everything-is-written`: `**` in `allow` means every path that is neither in `never` nor protected. A project may choose it, and has to write it: no default, and no skill on its own, does.
- `protected-paths`: Some paths always wait for a person, whatever `allow` says and without being written in `never`: `plugins/**` (the product: a `SKILL.md` is executable prose every consuming project runs), `features/**` and `specs/**` (the specs, in either format), `docs/adr/**` (the decisions) and `.scrumia/**` (the composition, with this setting itself).
- `never-widens-itself` [AC-18.4]: `.scrumia/**` is protected, so no change can widen a delegation and merge unseen: this setting, `settings.autonomy.level`, `settings.autonomy.verdict_from`, `settings.team.roles` (disabling a reviewer leaves no role to author a clean verdict) and the execution matrix with its declared ceiling all wait for a person.
- `read-off-the-default-branch`: The level, the two lists and `verdict_from` are read off the default branch at evaluation time, never off the change being evaluated, nor off the file of one machine, which nobody reviewed.

### setting: Writing the setting well

- `where-each-part-lives` [AC-18.5] answers `duplication`: The conditions of an unattended merge and the protected paths are stated here, once. The two lists and `verdict_from` are project data in `.scrumia/config.yaml`.
- `malformed-setting-is-reported` answers `errors`: A setting that holds anything but `allow` and `never`, each a list of path patterns, is reported as malformed and nothing merges without a person. A misspelt `never` is therefore never ignored in silence.
- `former-setting-allows-nothing` answers `errors`: `auto_merge` is no longer read. A project that still has it is told what replaces it, and until then nothing merges without a person.
- `unknown-signer-is-reported` answers `errors`: Any other value of `verdict_from` is reported as malformed and nothing merges without a person.
- `advice-is-documentation`: What a project should write in these settings is advice, not a rule. It is written once, in one page of the documentation of `scrumia-github-pull-requests`, declared in its `studio.json`; the skills, the advisor and `docs/` lead to that page and repeat none of it.
- `advice-content`: That page says: start with a narrow `allow` such as `docs/**`. With a wide one, put in `never` what signs people in, takes payments, holds personal data, runs the infrastructure or migrates the database, and the files that run the checks (`.github/workflows/**`) or instruct the agents (`CLAUDE.md`, `.claude/**`): a change could otherwise loosen its own checks and merge unseen. It also says what `any_account` gives up: the agent that did the work could then sign its own verdict. Nothing refuses or reports a setting that does without this advice.

## Criteria

- `all-four-hold` (nominal) [AC-10] proves `four-conditions`: Given `settings.autonomy.level` is `autonomous`, every path of the change is in `allow` and none is in `never` or protected, CI is green, and a clean attributable verdict is on the record, when gate 3 is evaluated, then the change merges unattended. Test: none automated. Read from `.scrumia/config.yaml`, the change and its record.
- `one-is-not-enough` (limit) [AC-10] proves `four-conditions`: Given exactly one of the four conditions holds and the other three do not, when gate 3 is evaluated, then the change does not merge unattended. Test: none automated. Read from `.scrumia/config.yaml`, the change and its record.
- `lower-level-keeps-the-human` (limit) [AC-10] proves `condition-level`: Given `settings.autonomy.level` is `guided` or `assisted`, when gate 3 is evaluated, then the human merges, whatever the other three conditions say. Test: none automated. Read from `.scrumia/config.yaml` and who merged.
- `value-space-is-a-list` (nominal) [AC-18, AC-18.1] proves `two-lists-of-paths`: Given a config, skill, doc or site page offered by this repository, when it shows this setting, then it shows `allow` and `never`, each a list of path patterns, and never a single word such as `all`, `none` or `docs-only`. Test: none automated. Read from the config, skills, docs and site pages.
- `no-verdict-blocks` (limit) [AC-18, AC-18.2] proves `silence-is-no-verdict`, `condition-verdict-on-record`: Given a change for which gate 2's reviewer produced no verdict (a verifier that did not run, errored before reporting, or was not triggered), when gate 3 is evaluated, then the change does not merge unattended: "no verdict" reads as a refusal to author condition (4), never as a silent approval. Test: none automated. Read from the rule, then from the change's record.
- `defined-once` (nominal) [AC-18, AC-18.5] proves `where-each-part-lives`: Given the conditions of an unattended merge and the protected paths, when a reader, human or skill, looks them up, then they are stated once, here; the two lists are in `.scrumia/config.yaml`; the trace is in `feature/github-pull-requests`; and the consumers (`scrumia-review`, `scrumia-init`, `scrumia-ticket`) cite this definition rather than restating it. Test: none automated. Read from those files.
- `no-allow-merges-nothing` (limit) proves `nothing-allowed-by-default`: Given a project whose `allow` is absent or empty, when gate 3 is evaluated, then nothing merges without a person, whatever `never` and the three other conditions say. Test: none automated. Read from `.scrumia/config.yaml` and who merged.
- `everything-but-a-folder` (nominal) proves `everything-is-written`, `never-wins`: Given `allow` is `**`, `never` is `src/auth/**` and the three other conditions hold, when a change touches only `src/cart/total.ts`, then it merges without a person. Test: none automated. Read from the rule, then from the change's file set.
- `one-forbidden-file-holds-all` (limit) proves `condition-every-path`, `never-wins`: Given `allow` is `**` and `never` is `src/auth/**`, when a change touches `src/cart/total.ts` and `src/auth/login.ts`, then the entire change waits for a person. Test: none automated. Read from the rule, then from the change's file set.
- `path-outside-allow-waits` (limit) proves `condition-every-path`: Given `allow` is `docs/**`, when a change touches `docs/guide.md` and `src/cart/total.ts`, then the entire change waits for a person. Test: none automated. Read from the rule, then from the change's file set.
- `moved-out-still-waits` (limit) proves `condition-every-path`: Given `allow` is `**` and `never` is `src/auth/**`, when a change moves `src/auth/login.ts` to `src/login.ts`, then it waits for a person. Test: none automated. Read from the rule, then from the change's file set.
- `protected-path-waits` (limit) proves `protected-paths`, `never-widens-itself`: Given `allow` is `**` and `never` is empty, when a change touches `.scrumia/config.yaml`, then it waits for a person. Test: none automated. Read from the rule, then from the change's file set.
- `misspelt-list-waits` (limit) proves `malformed-setting-is-reported`: Given `allow` is `**` and `never` is written `nevr`, when gate 3 is evaluated, then the setting is reported as malformed and nothing merges without a person. Test: none automated. Read from `.scrumia/config.yaml` and the report.
- `former-setting-waits` (limit) proves `former-setting-allows-nothing`: Given a project that still has `auto_merge`, whatever it holds, and no `merge_without_person`, when gate 3 is evaluated, then the change waits for a person and the report names the new setting. Test: none automated. Read from `.scrumia/config.yaml` and the report.
- `own-verdict-waits` (limit) proves `who-may-sign`: Given a project without `verdict_from`, whose three other conditions hold, when the only clean verdict was posted by the account that opened the change, then the change waits for a person. Test: none automated. Compare the accounts of the verdict and of the change.
- `other-account-merges` (nominal) proves `who-may-sign`, `signed-by-an-account-of-the-project`: Given the same project, when another account that may write to the repository posted a clean verdict, then the change merges without a person. Test: none automated. Read the two accounts and what the second may do.
- `one-account-chosen` (nominal) proves `who-may-sign`: Given `verdict_from` is `any_account` and the three other conditions hold, when the account that opened the change posted the clean verdict, then the change merges without a person. Test: none automated. Read from `.scrumia/config.yaml` and the change's record.
- `stranger-is-no-verdict` (limit) proves `signed-by-an-account-of-the-project`: Given `verdict_from` is `any_account`, when the only verdict was posted by an account that may only read the repository, then the change waits for a person. Test: none automated. Read what that account may do.
- `misspelt-signer-waits` (limit) proves `unknown-signer-is-reported`: Given `verdict_from` is `other`, when gate 3 is evaluated, then it is reported as malformed and nothing merges without a person. Test: none automated. Read from `.scrumia/config.yaml` and the report.
- `one-machine-changes-nothing` (limit) proves `read-off-the-default-branch`: Given a machine whose `.scrumia/config.local.yaml` says `autonomous`, and a default branch that says `guided`, when gate 3 is evaluated on that machine, then the change waits for a person. Test: none automated. Read the setting as the review skill does, on that machine.
- `pushed-after-approval` (limit) proves `changed-since-it-was-read`, `condition-verdict-on-record`: Given a change approved by an account that may sign, whose level, paths and checks all hold, when a commit is pushed after the one the verdict names, then it no longer merges without a person until the role has read it again. Test: `tools/test_role_verdict.py` for the commit each verdict names. That it then waits is read from the comments and the commits of such a pull request.
- `each-role-read-this-commit` (limit) proves `condition-verdict-on-record`, `changed-since-it-was-read`: Given a change that needs two roles, one that approved the commit that would merge, the other an earlier commit or nothing, when gate 3 is read, then a person merges. Test: `tools/test_role_verdict.py` for the commit each verdict names. That it then waits is read from the comments and the commits of such a pull request.

## Assessment

- `security` (treated): `criteria-read-the-rule` says the script that checks this at run time is still to be built, and `advice-content` that nothing refuses a risky setting. Probability 2.
