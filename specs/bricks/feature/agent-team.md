# The agent team

- icon: users
- area: How work moves
- uses: data/scope-label
- uses: mechanism/convene-a-role
- uses: mechanism/consult-a-role
- uses: constraint/no-silent-substitute (missing = "a role a question or a review needs")
- implemented: plugins/scrumia-teams, plugins/scrumia-design
- impact: 3
- usage: 3

## Why

- `value`: For the humans who steer the project and the agents who execute its tickets: they know who is asked and who is not. Each role's ownership is bounded by what it refuses, so a disagreement comes to the surface instead of being averaged away, and a manager never decides a business rule nor a tech role a delivery priority.
- `measure`: Not instrumented today: nothing counts how often a role's refusal held or was crossed. What each role owns, and the escalation rule, are checked by reading the spec and the transcripts.

## Scope

- `out-of-scope` (out): Not here: the grid and the mechanics of `scrumia-pick-model`, and which model executes a ticket (`feature/execution-policy`); any mechanism that claims or enforces concurrent writes (session tags, leases, locks); personal data, payment or user content, which the team's own workflow does not touch.
- `the-gate-is-elsewhere` (out): Which changes are reviewed, who posts the verdict, the states a review's record may take and what happens when it is missing are `mechanism/role-review`'s. Where the verdict sits and how it is read back are `data/github-role-verdict`'s, whatever the tracker.

## Rules

### who: Who does what

- `standing-roles`: Four standing roles carry the execution. Manager, business and tech come from the `team` slot, designer from whichever module fills the `design` slot. They are permanent through the project's memory and the state kept on the board, not through a live process (`docs/adr/0002-standing-roles.md`).
- `manager` answers `security`: Owns the board, splitting value into tickets, routing a ticket to the role it belongs to, the sprint cadence, and arbitration between business and tech. Refuses to decide a business rule (routes to business), to judge architecture or implementation quality (routes to tech), and to merge: that decision is the human's, except where `constraint/unattended-merge` hands it over in advance.
- `business`: Owns business rules and domain vocabulary, consistency across business specs, legal and compliance constraints, business acceptance criteria. Refuses the architecture and the stack (tech), and delivery planning and priorities (manager).
- `tech`: Owns cross-cutting architecture, API contracts, technical debt, implementation quality. Refuses business rules (business) and delivery priorities (manager).
- `designer`: Owns visual identity, design-system consistency, legibility and visual hierarchy, and accessibility as far as it is visual. Refuses the message itself (business), the architecture (tech), delivery priorities (manager), and inventing a value the design system already answers.
- `every-role-refuses-something`: Each role states its scope and its explicit refusal. A role with no refusal could not be told from another and should not exist separately.
- `empty-slot-no-role`: A role whose slot is empty does not exist: it would have nothing to guard but its own taste.

### asked: Who is asked, and when

- `manager-comes-first`: The manager activates on every ticket, first: it routes it by giving it exactly one `scope/*` label.
- `unscoped-stays-out`: The manager prepares each sprint from the ready tickets, and leaves out as unscoped any ticket with no `scope/*` label.
- `business-needs-a-business-rule`: Business activates when a ticket is `scope/L` and changes a business rule, by the blast-radius test and not because a file under the business specs moved. `scope/L` alone does not convene it, since only one of the axis's questions concerns a business rule.
- `business-asked-by-the-manager`: The manager may also bring the business role an ambiguity in a business rule, a functional edge case or a compliance question, outside any ticket's routing.
- `tech-from-scope-m`: Tech activates when a ticket is `scope/M` or `scope/L`, or when the manager brings it a doubt about architecture, a dependency, debt or implementation quality.

### person: What reaches the person

- `three-always-escalate` answers `security`: Three things reach the human whatever `autonomy.level` says (`guided`, `assisted` or `autonomous`): a disagreement between roles, a missing business rule (a case nothing written settles) that the business role, asked first, cannot answer, and a contract change another app consumes. The level changes how much routine work runs unattended, never these.
- `arbitration-does-not-average`: When business and tech disagree on a ticket or a pull request, the manager relays both positions as given, adds its own recommendation and escalates to the human. It produces no compromise and picks no side on their behalf: "half-approved" would hide the disagreement, which is why roles report to the manager and do not negotiate with each other.
- `role-off-goes-to-the-human` answers `reliability`: When business or tech is disabled, the question that would have gone to it goes straight to the human. The manager does not settle it on the grounds that no one else is available.
- `manager-off-still-escalates` answers `reliability`: The manager carries out the escalation, so disabling it does not disable escalation: the skill that would have routed to it escalates to the human directly and says the manager is off. No composition lets a question reach nobody.

### running: Models and sessions

- `model-in-the-agent` answers `maintainability`: The model a role runs on is declared in its own agent's frontmatter, for the roles this module ships and for any a plugged-in module registers beside them (`docs/adr/0014-roles-ship-with-their-capability.md`). `team.roles` holds no model: a second place claiming it would drift from the frontmatter that runs.
- `opus-is-the-ceiling`: All roles run on `opus`, the most this project assigns without being asked. A stronger model exists (`fable`, twice the price per token) and no default reaches for it: moving a role there is an explicit human decision, case by case.
- `two-sessions-for-two-sprints`: Preparing sprint N+1 while sprint N runs takes two Claude Code sessions on the same repository, since a subagent cannot spawn subagents (`docs/adr/0002-standing-roles.md`). The two do not coordinate directly: they agree through the board, which each reads fresh and neither holds in memory.
- `last-writer-wins` answers `reliability`: Shared state has no compare-and-swap, no lock, no claim and no lease. No session may assume its write depended on what it last read: two sessions writing the same card race, no error comes back, and the last write stands. Each decides from a fresh read at the point of decision.

## Data

- `words-in-an-arbitration`: A verdict is a role's explicit answer: approved or blocked, compliant or non-compliant, or their "with reservations" variants.
- `verdict-line`: `Verdict: Approved | Reservations | Blocked — #<n> — by scrumia-<role>`. One of the three outcomes a role can sign, the pull request it was read on, and the role that produced it.

## Technical

- `where-the-roles-live`: The roles are agent definitions, not code of an app: `plugins/scrumia-teams/agents/` holds `scrumia-manager.md`, `scrumia-business.md` and `scrumia-tech.md`; `plugins/scrumia-design/agents/` holds `scrumia-designer.md`, registered in the same list. One definition serves as delegated subagent, as a session's main agent and as teammate in an agent team.
- `who-calls-them`: The `scrumia-ticket` skill routes the review at its Step 6. Its Step 0 invokes no role: it runs the refusal gate and calls `scrumia-pick-model`.

## Criteria

- `business-asked-on-its-trigger` (nominal) [AC-1] proves `business-needs-a-business-rule`, `tech-from-scope-m`: Given a ticket labeled `scope/L` that changes a business rule consumed beyond one feature or app, when the manager routes it, then the business role is asked at entry, alongside tech. Test: none automated. Checked by reading the ticket and the transcript.
- `contract-only-leaves-business-out` (limit) [AC-14] proves `business-needs-a-business-rule`, `tech-from-scope-m`: Given a ticket labeled `scope/L` whose only change is an interface contract between two apps, with no business rule at stake, when the manager routes it, then tech is asked at entry and the business role is not. Test: none automated. Checked by reading the ticket and the transcript.
- `manager-delegates-the-substance` (nominal) [AC-2] proves `manager`: Given a ticket that raises a question about architecture or the choice of a dependency, when the manager routes it, then it delegates the question to the tech role and does not answer it itself. Test: none automated. Checked by reading the transcript.
- `disagreement-reaches-the-human` (limit) [AC-3] proves `arbitration-does-not-average`, `three-always-escalate`: Given the business role finds a pull request non-compliant and the tech role approves it, when the manager arbitrates, then it escalates to the human with both positions summarized and its own recommendation, and neither averages nor overrules either verdict into a compromise. Test: none automated. Checked by reading the transcript.
- `disabled-tech-is-not-replaced` (limit) [AC-4] proves `role-off-goes-to-the-human`: Given the tech role set to `enabled: false` in the `team.roles` of `.scrumia/config.yaml`, when a question that would normally activate it arises, then it goes straight to the human and the manager does not settle it. Test: none automated. Checked by reading the transcript.
- `unlabeled-stays-out-of-the-sprint` (limit) [AC-5] proves `unscoped-stays-out`: Given a ticket with no `scope/*` label, when the manager prepares a sprint from the ready tickets, then the ticket is excluded as unscoped (`docs/adr/0015-scope-measures-reach.md`). Test: none automated. Checked by reading the sprint and the board.
- `autonomous-still-escalates` (limit) [AC-6] proves `three-always-escalate`: Given `autonomy.level` set to `autonomous` in `.scrumia/config.yaml`, when a role disagreement, a missing business rule the business role cannot answer or a cross-app contract change occurs, then it still escalates to the human. Test: none automated. Checked by reading the transcript.
- `one-session-cannot-prepare-the-next` (limit) [AC-7] proves `two-sessions-for-two-sprints`: Given a single Claude Code session executing sprint N's tickets as subagents, when it is asked to also scope and prepare sprint N+1, then it cannot, and preparing N+1 takes a second session on the same repository, consistent with the first through the board and not through direct coordination. Test: none automated. Checked by reading the transcripts.
- `foreign-role-survives-a-reconfiguration` (limit) [AC-8] proves `mechanism/convene-a-role.reconfiguration-keeps-foreign-roles`: Given `team.roles` carries an entry with `from: tibs245/scrumia:scrumia-design`, when `scrumia-team-setup` is run again to adjust the team, then the entry is reported as active and left untouched, not dropped as unknown to the team module. Test: none automated. Checked by reading the configuration before and after.
- `empty-design-slot-offers-no-designer` (limit) [AC-9] proves `empty-slot-no-role`, `constraint/no-silent-substitute.the-gap-is-said`: Given a project whose design slot is null, when a question about visual identity arises, then no designer role is invoked, and the missing capability is stated instead of the question being answered on taste. Test: none automated. Checked by reading the transcript.
- `review-not-run-as-the-role-says-so` (limit) [AC-10] proves `mechanism/consult-a-role.unreachable-is-reported`, `constraint/no-silent-substitute.a-stand-in-is-named`: Given a sprint executing a ticket that reaches its role review, when the role's agent type does not resolve, then the verdict reports that the review did not run as that role, and a general agent handed the role's definition is never reported as the role. Test: none automated. Checked by reading the ticket's pull request.
- `last-write-stands` (limit) [AC-15] proves `last-writer-wins`: Given two sessions that target the same ticket's card, when both write to it one after the other, then the write executed last stands, and the shared state raises no error and no lock. Test: none automated. Checked by reading the card.
- `stale-write-accepted` (limit) [AC-16] proves `last-writer-wins`: Given a session that decided its write from a read no longer current, when it writes anyway, then the write is accepted whatever state was read. Test: none automated. Checked by reading the card.

## Assessment

- `security` (treated): The limits of each role are written instructions, and nothing counts when one is crossed. Probability 2.
- `reliability` (treated): A known limit: two sessions can write the same card and no error comes back. Probability 2.
- `personal-data` (irrelevant): The scope says the team's work does not touch personal data.
- `accessibility` (irrelevant): It has no screen of its own.
- `performance` (irrelevant): It says who is asked about what; nothing in it has a time or a volume to hold.
