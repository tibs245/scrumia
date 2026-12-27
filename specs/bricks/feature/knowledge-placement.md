# Knowledge placement

- icon: library
- area: Specs and studio
- uses: constraint/no-secret-in-what-is-shared
- implemented: plugins/scrumia-core, plugins/scrumia-github-project
- impact: 3
- usage: 3

## Why

- `value`: For an agent that has just learned something during a run, and for whoever will need it in three weeks without knowing it was ever learned: one tree from "what did I just find out" to exactly one destination, and a test that says when the answer is "nowhere durable". The default destination costs nothing to write and everything to retrieve: a fact in one agent's local memory is invisible to every other agent, every other machine, and the human who will hit the same wall.
- `measure`: Measured on this repository first: the count of entries in agent memory that would have had a better destination, which is most of them.

## Scope

- `destinations-defined-elsewhere` (out): `feature/local-extension` says what the module and project destinations are and which a project may write to; `feature/module-authoring` what creating a module costs, and that none is created for a single rule; `feature/feature-format` what belongs in a feature and in which file; `feature/github-tracking` what an issue carries; `feature/dev-flow` the two paths a piece of work travels.
- `label-elsewhere` (out): The spelling and declaration of the discussion label, where such an issue is filed and whether it is listed at all are `feature/github-tracking`'s.
- `no-personal-data-processed` (out): The tree routes a project's own working material to places the project already writes to by other means. A preference about a person may reach a shared artefact this way: that is the project recording how it works, not personal data it processes.

## Rules

### choosing: Choosing one destination

- `one-fact-one-destination` [BR-1]: A fact is placed in exactly one destination. A second placement of the same fact is a finding, since a fact written twice will be corrected once. Where it seems to belong in two places, one is the authority and the other points at it: a pointer is not a placement.
- `six-destinations` [BR-2]: A rule that holds for every project running a given module goes to that module; a rule that holds for this project, to the project, in one of the shapes `feature/local-extension` names; something that changes what the product does or must do, to a feature; a discussion, a thought, an event or an unresolved disagreement, to a ticket; something to correct now, small enough to carry its own justification, to the change itself; everything else, and only after the handover test says so, to agent memory.
- `product-before-project`: The questions are asked in order and the first yes is the destination: a module, a feature, the project, a ticket, the change itself, and last the handover test for memory. The product comes before the project, since almost everything true of the product is also true of its repository.
- `chooses-defines-none` [BR-2] answers `maintainability`: The tree chooses between the destinations and defines none.
- `acting-now-is-a-destination` [BR-3]: Deciding to act now is a destination in the tree, not a question preceding it: whether to act or to file is the same decision as where to put the knowledge, taken once with the same information.
- `absent-destination-named` [BR-9] answers `errors`, `reliability`: Where the destination's capability is absent from the composition (no tracker for a discussion, no specs module for a feature), the tree names the gap, the module that would fill it or the empty slot itself where no module can be named, and improvises no substitute. It never writes project state into the repository to compensate.

### memory: What agent memory keeps

- `handover-test` [BR-4]: The single boundary of agent memory is: would this survive being handed to someone else, usefully? What a colleague cloning the repository would need does not belong there, since memory does not travel with the clone. A project prerequisite is the case that feels like memory and fails the test.
- `what-memory-holds` [BR-4]: Agent memory holds behaviour, procedure and this machine's prerequisites: how the machine is set up, what this person prefers, which reflexes to reach for first. It holds no documentation, no business rule and no module rule.
- `travels-not-path` [BR-4]: The test turns on whether the thing travels, never on the directory it sits in. A memory directory a project versions travels with the clone: its content is project material whatever its path, and the tree routes it like any other.
- `misplaced-entry-reported` [BR-5] answers `observability`: An entry in agent memory that would have survived the handover is a placement failure, not a category of memory. It is reported as one, with the destination it should have had.

### discussions: Open questions and tickets

- `search-every-state` [BR-6]: A discussion searches issues in every state before creating one, and never searches the board, which carries what is in flight and not what has been settled: an unresolved thought is more often about something closed than about something open.
- `discussion-label` [BR-7]: A new issue holding a discussion carries a label a query can select on, which the status and next-step readings exclude wherever they enumerate it: it is not work waiting to be refined, and counting it makes a backlog unreadable.

### reminder: The reminder after writing

- `reminds-never-blocks` [BR-8]: The tree runs after the write of an entry, as a reminder. It intercepts, refuses and redirects nothing. What it says names the entry written and the tree that answers for it; a line naming neither is noise, not this reminder.
- `why-not-refuse` [BR-8]: The known cost is that some reminders will be ignored. Refusing would stop a session over something just learned, and fail closed on every project that installed it. A module may refuse a write of state into the repository (`docs/adr/0008-state-lives-in-github.md`), because what that state should have been is already decided; where a piece of knowledge belongs is exactly what is not decided yet.
- `an-index-is-not-an-entry` [BR-8]: Nothing is asked about a memory directory's index: it is navigation and states nothing that could have been placed elsewhere. Telling the two apart may be imperfect and needs no mechanism: an index taken for an entry draws one question answered with "this is navigation", an entry taken for an index loses one reminder.
- `speaks-only-in-a-composition` [BR-10]: The reminder is unsolicited, so it speaks only where a composition is declared. Elsewhere the tree stays reachable to whoever invokes it and says nothing on its own.

## Data

### choosing

- `placement`: The assignment of one learned fact to one destination. Not storage: the writing is done by whatever owns the destination.

### memory

- `entry`: One thing an agent wrote down in its memory, as opposed to the index that lists the entries beside it.

### discussions

- `discussion`: Something unresolved that is not yet a rule and may never become one: a disagreement, a thought, an event worth remembering. Its destination is a ticket because a ticket is where ScrumIA already keeps the why.

## Technical

### choosing

- `where-it-lives`: The tree is a skill of `scrumia-core`, reachable on its own and cited from the registers where learning happens. A hook of the same module asks the question after a write to memory it does not intercept.

## Criteria

- `module-rule-to-the-module` (nominal) [AC-1, BR-2] proves `six-destinations`: Given something learned about how one of the composition's tools behaves (a call that silently truncates, an argument that must always be passed), true for every project running that module, when the tree is asked where it belongs, then the destination is that module, named, not this project's configuration and not agent memory. Test: none automated. The tree is asked with such a fact.
- `project-rule-to-the-project` (nominal) [AC-2, BR-2] proves `six-destinations`: Given a convention that applies to this repository and not to another project running the same modules, when the tree is asked, then the destination is the project, and the tree names which of the shapes of `feature/local-extension` it takes and why that one. Test: none automated. The tree is asked with such a fact.
- `product-change-to-a-feature` (nominal) [AC-3, BR-2] proves `six-destinations`: Given a behaviour decided during a run and written in no specification, when the tree is asked, then the destination is a feature, and the tree names it or states that none exists yet, without deciding which file inside it receives the rule. Test: none automated. The tree is asked with such a fact.
- `acting-now-by-the-same-tree` (nominal) [AC-4, BR-3] proves `acting-now-is-a-destination`: Given something small enough to correct at once and whose justification fits in the change, when the tree runs, then "make the change" is the destination it returns, through the same decision as every other, with no separate question asked first. Test: none automated. The tree is asked with such a fact.
- `handover-rejects-memory` (limit) [AC-5, BR-4] proves `handover-test`: Given a fact that whoever clones this repository would need to work on it, when it is offered to agent memory, then the tree rejects that placement, names the destination that fits and gives the handover test as the reason. Test: none automated. The tree is asked with such a fact.
- `machine-fact-accepted` (nominal) [AC-6, BR-4] proves `what-memory-holds`: Given a fact about how this machine is configured, useless to anyone cloning the repository, when the tree runs, then agent memory is the destination and no other is proposed; returning the project or a module fails. Test: none automated. The tree is asked with such a fact.
- `project-prerequisite-is-not-memory` (limit) [AC-7, BR-4] proves `handover-test`: Given a prerequisite stated as belonging to the project rather than to the machine, when the tree runs, then the destination is the project, because a clone needs it too, and the tree says so rather than accepting the framing it was given. Test: none automated. The tree is asked with such a fact.
- `versioned-memory-not-exempt` (limit) [AC-8, BR-4] proves `travels-not-path`: Given a project that commits an agent-memory directory, when an entry in it is submitted to the tree, then the handover test is applied to the entry's content and not to its path, and an entry a colleague would need is routed out of it like any other. Test: none automated. The tree is asked with such an entry.
- `existing-entry-re-placed` (nominal) [AC-9, BR-5] proves `misplaced-entry-reported`: Given an entry already in agent memory, when it is submitted to the tree, then the tree returns the destination it should have had, citing the handover test, or the statement that memory is correct for it, without the entry having to be explained again. Test: none automated. The tree is asked with such an entry.
- `closed-issue-found` (nominal) [AC-10, BR-6] proves `search-every-state`: Given a discussion about something a closed issue already covers, when the tree routes it, then the closed issue is found and proposed, and no new one is created. Test: `plugins/scrumia-github-project/scripts/test_board.sh`, the check named AC-10, for the closed issue being reachable; none automated for the proposal and for no new issue being created. The tree is asked with such a discussion.
- `discussion-carries-the-label` (nominal) [AC-11, BR-7] proves `discussion-label`: Given no existing issue matching a discussion, when one is created for it, then it carries the label `feature/github-tracking` declares for that purpose. Test: none automated. The created issue is read.
- `discussion-not-counted-as-work` (limit) [AC-11, BR-7] proves `discussion-label`: Given that issue placed where the readings would otherwise count it, when the status and next-step readings run, then neither counts it as a ticket awaiting refinement; an exclusion that holds only because the tracker files it out of reach proves no filter. Test: none automated. The readings are run with such an issue; `feature/github-tracking` holds the criterion that fails when nothing subtracts it.
- `board-never-searched` (limit) [AC-12, BR-6] proves `search-every-state`: Given a discussion whose subject was settled and whose issue has left the board, when the tree searches, then the search runs over issues in every state and not over the board, and the settled issue is reachable. Test: `plugins/scrumia-github-project/scripts/test_board.sh`, the checks named AC-12.
- `already-placed` (limit) [AC-13, BR-1] proves `one-fact-one-destination`: Given a fact already placed in a module, when it is submitted again, then the tree reports it as already placed, names where, and proposes a pointer rather than a second copy. Test: none automated. The tree is asked with such a fact.
- `asked-after-the-write` (nominal) [AC-14, BR-8] proves `reminds-never-blocks`: Given an agent writing something to its own memory mid-run, when the write happens, then it completes, the run is not interrupted, and the question arrives afterwards, naming the entry written and the tree that answers for it. Test: `plugins/scrumia-core/scripts/test_place_hook.sh`, the checks named AC-14.
- `index-asks-nothing` (limit) [AC-14, BR-8] proves `an-index-is-not-an-entry`: Given a memory directory's index rather than one of its entries, when it is written, then nothing is asked about it. Test: `plugins/scrumia-core/scripts/test_place_hook.sh`, the two checks named AC-14 on an index.
- `no-tracker-names-the-gap` (limit) [AC-15, BR-9] proves `absent-destination-named`: Given a composition with no module in the tracker slot, when the tree routes a discussion, then it names the gap (the module that would fill it, or the empty slot where no module can be named, which is a complete answer), creates nothing, and does not write the discussion into a file of the repository. Test: none automated. The tree is asked in such a composition.
- `quiet-without-a-composition` (limit) [AC-16, BR-10] proves `speaks-only-in-a-composition`: Given a repository that declares no composition, when something is written to agent memory in it, then nothing arrives unasked, not even the name of an empty slot; when someone invokes the tree there themselves, it answers. Test: `plugins/scrumia-core/scripts/test_place_hook.sh`, the checks named AC-16, for the silence; none automated for the tree answering when invoked. It is tried in such a repository.

## Assessment

- `observability` (treated): The brick itself says some reminders will be ignored. Probability 2.
- `contracts` (irrelevant): Nothing is sent between two apps: an agent reads a tree and writes to places defined elsewhere.
- `performance` (irrelevant): It asks one question after a note is written, and nobody waits for it.
- `accessibility` (irrelevant): It has no screen: it is a skill and a short reminder read by an agent.
- `personal-data` (irrelevant): The scope says it only moves the project's own working notes and processes no personal data.
