# Ceremonies

- icon: party-popper
- area: How work moves
- uses: mechanism/retrospective
- uses: mechanism/debt-audit
- implemented: plugins/scrumia-teams
- impact: 2
- usage: 1

## Why

- `value`: For the humans and standing roles deciding whether an occasion beside the ticket path is worth holding, or checking a candidate before proposing it: three tests that keep such an occasion from becoming busywork driven by the calendar, a uniform cost against a value that is not.
- `measure`: Not instrumented today: nothing counts how many candidates were admitted or refused. The tests are applied by reading, not by a tool.

## Scope

- `not-a-gate` (out): A gate (`docs/adr/0005-validation-gates.md`, `feature/dev-flow`) sits inside the execution path and decides whether one change proceeds; a ceremony decides nothing about a change in flight and reads what finished runs left behind. A gate is never called nor counted as one: three gates and two ceremonies are five things, not five ceremonies.
- `not-a-standup` (out): Convening the roles (`scrumia-standup`) is not a ceremony: it is a question with an answer, with no trigger, no cadence and nothing left behind.
- `out-of-scope` (out): Not here: the gates (`feature/dev-flow`); what a deviation record contains (`feature/execution-policy`) and where it lives on this tracker (`feature/github-tracking`), which this feature reads and does not shape; the venue and shape of the retrospective's mark; building either ceremony as a skill.
- `no-surface-of-its-own` (out): No interface, library or implementation of its own, and no app touched: the ceremonies work only on the project's own records, with no personal data, payment or user content.

## Rules

### admission: What earns a ceremony

- `what-a-ceremony-is`: A named occasion beside the ticket path that looks at several runs at once, mobilising a human or the standing roles. The word is reserved for what passes the three tests: a candidate that fails one is not "a light ceremony", it is dropped.
- `test-one-not-a-calendar` [BR-1]: No ceremony triggers on time alone. A calendar may bound when it is convenient to look, at a sprint's end or a milestone; what fires a ceremony is a recorded fact or a human call. An occasion fired by a date mobilises the human whether or not there is anything to decide.
- `test-two-input-exists` [BR-2]: A ceremony reads artefacts written before it starts. One whose first job is to collect facts by conversation is a recording defect wearing a ceremony's name: what gets fixed is the recording.
- `test-three-its-own-artefact` [BR-3]: A ceremony that leaves no artefact of its own, queryable once everyone has left, is dropped and not kept for form's sake. An artefact the ordinary ticket path would have produced anyway, such as a pull request, is not its own.
- `the-class-is-judged-not-the-run` answers `observability`: The tests judge the ceremony, not one run of it. A run that reads the facts and finds nothing worth changing is a correct outcome; what a run may never do is leave no trace of having looked.
- `sync-or-async-with-its-reason` [BR-4]: Synchronous or asynchronous is decided per ceremony and stated with its reason. Asynchronous is the expected answer, because an input already written needs nobody present at the same moment. A human's decision inside an asynchronous ceremony is a decision point, not a reason to make it synchronous.

### admitted: What was kept or dropped

- `two-are-admitted`: The retrospective and the debt audit are admitted.
- `refactor-session-dropped`: The refactor session fails the third test: its output is a pull request, which the execution path already produces from a scoped ticket. It would add only a second route, execution on an intent nobody wrote down, where `feature/dev-flow` refuses execution without a verifiable acceptance criterion.
- `refactoring-is-a-ticket`: Refactoring is work, and work is a ticket; where nobody filed it, the debt audit does.
- `refactor-skills-kept`: The drop is of the occasion, not of `scrumia-tdd-refactor` and `scrumia-solid-refactor`, which each resolve one finding named before they start: from the paired audit's list, from an issue, or stated by the person opening them. That finding is the scoped intent: no issue is required, which would make this depend on a filled tracker slot. Opening one on nothing in particular, at no one's request, is what is dropped.
- `no-work-called-a-session`: "Session" is deliberately not used as a name for work: calling a ticket a refactor session is what let it skip the acceptance criterion.
- `sprint-gather-not-admitted`: The gather that closes `scrumia-sprint` (for each ticket the pull request opened or why not, and what needs a human) fails the third test: everything it reports is a second copy of a record already on the ticket, and it survives nothing. It relays one session's outcome to the human waiting on it; the retrospective reads what several sessions left in order to change the project, and is the occasion for acting on what a gather surfaced.
- `batch-approval-is-a-gate`: The sprint's validation step, where the human approves the batch, is no ceremony either: it decides on work in flight, which makes it a gate's shape. Deciding on records already written does not.

### module: Why no module

- `no-module-no-slot` [BR-7]: Ceremonies are specified here and enacted through the plugged-in modules. No `ceremonies` slot exists, no module claims one, and `scrumia-ceremonies` is not built. A candidate is admitted or dropped by the three tests, never by a module wanting content.
- `reason-one-no-new-question`: First and heaviest reason against the module: a slot is a question (`feature/modular-composition`), and neither ceremony asks a new one. Both read what the `tracker` slot holds and write into what existing slots own: the tracker's issues, the `team` slot's grid, the `specs` slot's features. A project wanting a different retrospective changes the module in one of those.
- `reason-two-cannot-degrade`: Second reason: a module may not assume another slot is filled (`feature/modular-composition`), and one whose entire input is the tracker's record has nothing left to do when that slot is empty. A capability that cannot degrade is in the wrong place.
- `reason-three-slotless-is-no-way-out`: Third reason: `scrumia-core` and `scrumia-rules` fill no slot because they describe the composition; ceremonies consume it, and nothing found justifies inventing a third kind of module.
- `refusal-has-no-adr-yet`: This refusal carries no stated cost or reopen condition, which is what an ADR is for (as `docs/adr/0013-tracker-stays-one-slot.md` does for a neighbouring one). Whether it belongs in an ADR is an open question; until it is settled, this is the decision's only home.
- `where-a-skill-would-land` answers `maintainability`: If automation is ever written, it is one more skill in an existing module (`docs/modules.md`), the one that holds the knowledge its findings need, not the one where the output is filed.
- `what-each-would-need`: The debt audit's missing part, the gap between spec and code, needs the `specs` slot's knowledge. The retrospective needs the grid and the roles' judgement, both the `team` slot's, which also makes the edits to its `execution` settings.

## Criteria

- `trigger-input-artefact-stated` (nominal) [AC-1] proves `test-one-not-a-calendar`, `test-two-input-exists`, `test-three-its-own-artefact`: Given a ceremony admitted by this feature, the retrospective or the debt audit, when its brick is read, then it states what fires it (an event or a human call), what it reads that already exists, and what it leaves that outlives it: all three, not two. Test: none automated. Checked by reading the brick.
- `asynchrony-stated-with-its-reason` (nominal) [AC-2, BR-4] proves `sync-or-async-with-its-reason`: Given a ceremony admitted by this feature, when its brick is read, then it names asynchronous or synchronous and gives the reason, so a project changing the answer knows which premise it contradicts. Test: none automated. Checked by reading the brick.
- `every-two-weeks-refused` (limit) [AC-3, BR-1] proves `test-one-not-a-calendar`: Given a ceremony proposed as "every two weeks" with no recorded fact behind it, when it is checked against the three tests, then it is refused on the first, and the calendar comes back only as a bound on when it is convenient to look, never as what says there is something to look at. Test: none automated. Checked by reading the proposal.
- `refactor-session-fails-test-three` (limit) [AC-4, BR-3] proves `refactor-session-dropped`, `test-three-its-own-artefact`, `refactoring-is-a-ticket`: Given the refactor session, whose output is a change to the code proposed as a pull request, when it is checked against the third test, then it is dropped, and refactoring stays a ticket instead of a second, ungated route into execution. Test: none automated. Checked by reading the proposal.
- `named-finding-is-not-refused` (limit) [AC-5] proves `refactor-skills-kept`: Given `scrumia-tdd-refactor` or `scrumia-solid-refactor` opened on one named finding, from its paired audit's list, from an issue, or stated by the person opening it, when the work runs, then nothing refuses it, whatever venue the finding was written in; the same skill opened on nothing named, at nobody's request, is the dropped session. Test: none automated. Checked by reading what the skill was opened on.
- `gather-fails-test-three` (limit) [AC-6, BR-3] proves `sprint-gather-not-admitted`, `test-three-its-own-artefact`: Given the closing gather of `scrumia-sprint`, a named occasion at a boundary reading across several runs, when it is checked against the third test, then it is not admitted, because all it reports is a second copy of something recorded and it survives nothing itself. Test: none automated. Checked by reading the skill.
- `module-refused-on-a-named-reason` (limit) [AC-12, BR-7] proves `no-module-no-slot`, `reason-one-no-new-question`, `reason-two-cannot-degrade`, `reason-three-slotless-is-no-way-out`: Given someone proposes `scrumia-ceremonies` as a module, or a `ceremonies` slot, when the proposal is checked against this feature, then it is refused, and the refusal names which of the three reasons it fails; a refusal that cites none has not applied this rule. Test: none automated. Checked by reading the refusal.
- `new-question-reopens-the-answer` (limit) [AC-12] proves `reason-one-no-new-question`, `reason-two-cannot-degrade`: Given a candidate capability whose question no existing slot asks, and which would still have something to do with the tracker slot empty, when it is checked against the same three reasons, then none refuses it, and which module owns it is reopened instead of settled by this feature's precedent. Test: none automated. Checked by reading the proposal.

## Assessment

- `contracts` (irrelevant): It has no app and no format of its own: it reads and writes records that other features shape.
- `performance` (irrelevant): It is run now and then on a few records, and nobody waits on it.
- `accessibility` (irrelevant): It has no screen: it is a way of working on the records of the project.
- `errors` (irrelevant): It is a set of rules for choosing occasions, with no program that can fail.
