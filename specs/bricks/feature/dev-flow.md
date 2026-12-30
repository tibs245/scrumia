# From an idea to merged code

- icon: workflow
- area: How work moves
- uses: constraint/committed-before-a-yield
- uses: constraint/process-or-tracker
- uses: constraint/commits-and-history
- uses: constraint/no-secret-in-what-is-shared
- uses: constraint/test-levels-by-moment
- uses: constraint/unattended-merge
- uses: mechanism/role-review
- uses: mechanism/run-isolation
- uses: mechanism/sprint-branch
- uses: mechanism/sprint-design
- uses: mechanism/sprint-fast
- implemented: plugins/scrumia-discovery, plugins/scrumia-teams, plugins/scrumia-github-project
- impact: 4
- usage: 4

## Why

- `value`: For the humans steering brainstorming and the agents executing tickets, everyone whose next move depends on which of the two paths they are on: a clean split of who decides what, plus the code-cycle rules (a branch per ticket, a commit before every yield, the gates) that any tracker traces rather than redefines.
- `what-it-refuses`: A ticket with no verifiable acceptance criterion, a run whose in-flight work is not committed before it yields, and a tracker feature restating the process instead of tracing it.
- `measure`: Not instrumented today: no measure counts refused executions or compliance with committing before a yield; both are read from the ticket and the branch, not from a dashboard.

## Scope

- `not-the-model` (out): Out of scope: which model executes a ticket (`scope/*` and `risk/*` through `scrumia-pick-model`). `feature/execution-policy` specifies it.
- `not-the-ceremonies` (out): Out of scope: the ceremonies (retrospective, refactor session, debt audit), their trigger, cadence, artefact and which are admitted at all. `feature/ceremonies` specifies them. A gate is a decision point inside the path, not a ceremony, and stays here.
- `not-the-artefacts` (out): Out of scope: the concrete artefacts the cycle is traced through (the pull request, the board column, the milestone, the spellings of a commit's reference and of the closing keyword). The tracker's feature specifies those of the ticket, today `feature/github-tracking`, and `feature/github-pull-requests` those of the code; none redefines the process.
- `not-the-roles` (out): Out of scope: who the roles are and what each owns, the manager included. `feature/agent-team` specifies it.

## Rules

- `two-paths`: Two paths are kept deliberately apart. Brainstorming goes from an idea to a scoped ticket, human-led and agent-challenged; execution goes from a scoped ticket to a reviewable PR, agent-led with the human validating at the end.

### from-idea: From idea to ticket

- `human-decides-in-brainstorming`: In brainstorming, the human decides whether the idea proceeds, its scope, its priority, and any business rule invented along the way to move it forward.
- `agent-challenges`: The agent (`scrumia-discovery`, when plugged in) challenges: it questions the problem, the edge cases, the unstated assumptions, the legal exposure.
- `no-discovery-module` [AC-8]: If the discovery slot is empty, the human scopes by hand and says so rather than improvising a scoping pass. This is a degraded path, not a broken one.
- `gate-0` [AC-1]: Before an idea becomes a ticket it passes gate 0, content validation (ADR-0005): an agent proposes a verdict and the human decides on that proposal in all cases. It blocks on a refusal, a re-route or pending clarity.
- `five-criteria` [AC-1]: Gate 0 checks that the problem is real; that the solution solves it; that it belongs to a named feature, or is a stated bootstrap exception; that it contradicts no existing rule; that it carries at least one verifiable acceptance criterion. An idea that restates an existing rule is re-routed by the replacement test of `constraint/process-or-tracker`, not refused.
- `four-outcomes` [AC-1, AC-2, AC-3, AC-4, AC-5]: Gate 0 ends in one of four outcomes: refused (reason recorded), routed (belongs elsewhere), pending (questions remain open), ready (becomes one or more tickets).
- `the-ticket-is-the-boundary` [AC-3, AC-6]: A ticket is the boundary between the two paths: it exists once it carries at least one verifiable acceptance criterion and names the feature it belongs to. A unit of value is split and never executed, so it needs no criterion of its own.
- `feature-to-be-created` [AC-18]: A ticket whose deliverable is the parent feature itself, the bootstrap case, names that feature the same way; its acceptance criteria carry the intent, since the feature is what the ticket produces. On the feature's account a ticket is refused only when it names none, not when the named one does not yet exist.

### building: Building the ticket

- `agents-decide-the-implementation`: In execution, agents decide the implementation, within the ticket's scope.
- `roles-decide-what-they-own`: The standing roles decide within what they own, never outside it: `scrumia-tech` on architecture and implementation quality, `scrumia-business` on the consistency of business rules.
- `missing-rule-escalates` [AC-7]: A business rule found missing during an execution stops the run. `scrumia-business` is asked first, and the person when it cannot answer, per `settings.team.escalation.to_human` in `.scrumia/config.yaml`. `scrumia-tech` never settles it.
- `stopped-sprint-goes-back` answers `reliability`: When a person stops a sprint, every unfinished ticket goes back to the ready step. A started one first gets a comment naming the branch that holds its work, pushed. Nothing is deleted.

### checks: Checks before merging

- `gate-1` [AC-39, AC-56]: Gate 1, automatic, on execution: CI, linter and tests. It blocks on a red check, at the levels `constraint/test-levels-by-moment` gives this gate.
- `gate-2` [AC-11]: Gate 2, agent, on execution: the roles, routed by the diff's actual scope. It blocks on a Blocked verdict (`mechanism/role-review`).
- `gate-3` [AC-10] answers `security`: Gate 3, human, on execution: the merge, always, unless the four conditions of `constraint/unattended-merge` hold (level, paths, CI, verdict).
- `autonomy-level` [AC-9, AC-10] answers `maintainability`: `settings.autonomy.level` in `.scrumia/config.yaml` widens or narrows how far into execution the human reaches, without ever removing gate 3. `guided` adds a human check on each ticket's scoping, a second decision before any agent starts; `assisted` and `autonomous` do not.

## Technical

- `enacted-by-the-plugins`: No app code implements this feature: the plugin composition enacts it directly (`scrumia-discovery`, `scrumia-github-project`, `scrumia-github-pull-requests`, `scrumia-teams`).

## Criteria

- `agent-proposes-human-decides` (nominal) [AC-1] proves `gate-0`: Given an idea an agent assesses against the five criteria of gate 0, when the agent proposes a verdict (refused, routed, pending or ready), then the human decides: no agent closes or routes an idea without the human's decision. Test: none automated. Read from the idea's record.
- `refusal-keeps-its-reason` (limit) [AC-2] proves `four-outcomes`: Given an idea an agent judges non-pertinent or contradicted by an existing rule, when it reports the refusal, then it cites the rule or principle contradicted, and the reason is recorded so it can be revisited if the idea is proposed again. Test: none automated. Read from the idea's record.
- `incomplete-idea-is-pending` (limit) [AC-3] proves `the-ticket-is-the-boundary`, `four-outcomes`: Given an idea that carries no verifiable acceptance criterion, or is not assigned to a named feature, when it is checked against the ticket boundary, then it is marked pending rather than refused: the agent names what is missing, and the idea remains available for the human to address. Test: none automated. Read from the idea's record.
- `misplaced-idea-is-routed` (limit) [AC-4] proves `five-criteria`, `constraint/process-or-tracker.replacement-test`: Given an idea that is sound and verifiable, but which the replacement test says belongs to a different feature than where it was proposed, when the agent makes this assessment, then it proposes re-routing with the target feature named, and the human decides whether to move it or close it. Test: none automated. Read from the idea's record.
- `ready-idea-becomes-tickets` (nominal) [AC-5] proves `four-outcomes`, `the-ticket-is-the-boundary`: Given an idea that passes all five criteria and carries at least one verifiable acceptance criterion and a feature name, when it is marked ready, then it becomes a ticket, or several if it spans more than one, naming the feature and carrying its acceptance criteria. Test: none automated. Read from the tickets.
- `no-criterion-no-execution` (limit) [AC-6] proves `the-ticket-is-the-boundary`: Given a ticket with no acceptance criterion that can fail, when execution starts (`scrumia-ticket` Step 0), then it is refused, a comment on the issue names precisely what is missing, and nothing is executed on a guessed intent. Test: none automated. Read from the ticket and its comments.
- `feature-it-produces-is-enough` (limit) [AC-18] proves `feature-to-be-created`: Given a ticket whose deliverable is the parent feature it names (an empty `specs_root` on the project's first ticket being the canonical instance), when execution starts (`scrumia-ticket` Step 0), then it runs and produces the feature rather than being refused for the feature's absence. Test: none automated. Read from the ticket and the specs it produced.
- `missing-rule-stops-the-run` (limit) [AC-7] proves `missing-rule-escalates`: Given an execution run that finds a business rule missing, or contradicted by another feature, when the contradiction surfaces, then the run stops, comments on the issue, and asks the business role, then the person when the role cannot answer, instead of deciding the rule itself. Test: none automated. Read from the ticket's comments.
- `scoped-by-hand-and-said` (limit) [AC-8] proves `no-discovery-module`: Given the discovery slot is empty in `.scrumia/config.yaml`, when an idea needs scoping, then the human scopes it by hand into a ticket, and the absence of a scoping pass is stated rather than silently improvised. Test: none automated. Read from the configuration and the ticket.
- `stopped-ticket-names-its-branch` (nominal) proves `stopped-sprint-goes-back`: Given a sprint with one ticket started and one not, when a person stops it, then both are ready again, and the first carries a comment naming its branch, which is on the remote. Test: none automated. Read the two tickets and the branch.
- `guided-asks-before-execution` (nominal) [AC-9] proves `autonomy-level`: Given `settings.autonomy.level` is `guided`, when a ticket finishes scoping, then the human validates the transition to execution before an agent starts it. Test: none automated. Read from the configuration and the ticket.

## Assessment

- `security` (treated): No test is automated, and every change goes through these checks. Probability 2.
- `contracts` (irrelevant): No app implements it, so nothing is sent between apps.
- `personal-data` (irrelevant): It says who decides what from idea to merge; it keeps no data about anyone.
- `accessibility` (irrelevant): It has no screen of its own.
