# The retrospective

- icon: rewind
- uses: constraint/no-record-proves-nothing (record = "the facts a retrospective reads", claim = "a clean period")
- impact: 2
- usage: 1

## Why

- `serves`: The person steering the project can learn from several finished tickets at once and correct a rule or a setting that keeps proving wrong.
- `origin`: Compulsory meetings from the BMAD method were removed from ScrumIA. This one was let back because it starts from facts already recorded and leaves something behind. `specs/bricks/feature/ceremonies.md`

## Scope

- `a-venue-not-a-reader` (out): It is a venue where the deviation record is read when it is read. It settles neither who counts, nor the threshold at which a cell is edited, nor whether anything surfaces the record unprompted. It specifies its own timing only, and does not speak for the other two candidate venues, a sprint boundary and a status pass.
- `the-mark-has-no-venue-yet` (out): Where the mark is kept, and its shape, belong to the feature that fills the tracker slot and are not written yet: until then `leaves-a-mark` states an obligation no venue accepts.

## Rules

### held: When one is held

- `fired-by-recorded-facts`: A human calls it where facts have accumulated, usually a sprint's end, and what makes the call worth making is at least one fact recorded since the previous retrospective read: a deviation record (an override or a refused split, as `feature/execution-policy` defines them), a gate-2 Blocked verdict, a gap between the label and the diff recorded against its ticket (`feature/dev-flow`), or a ticket reopened after merge.
- `no-new-record-no-retrospective`: With no new record none is held, unless a person asks for one: mobilising a human to confirm that nothing was written down produces nothing, so acting on that zero is safe here. If the silence is itself suspected, the recording is what gets fixed.
- `sprint-verdict-counts`: A `sprint-fast` sprint has one role-signed verdict, on the sprint's pull request (`mechanism/sprint-fast`), and a `Blocked` there is one of the records read. The missing verdicts on its tickets are not silence; with none on either, the period is silent.

### reading: What it reads

- `reads-what-the-tracker-holds`: Its input is those records as the tracker holds them, all written before it starts; nothing is rebuilt from anyone's memory of the sprint.
- `says-how-it-read-the-gaps` answers `observability`: The deviation record can be found across a period; the gap between label and diff, today, only on the ticket it belongs to. A run that reports on that gap says whether it read ticket by ticket or in one read. The module that fills the `tracker` slot states what its own records carry, and until it serves this one across a period the input is only partly served.
- `counts-on-a-cell`: Repetition is counted on a cell of the grid, never on the person a record names. It looks for a cell the grid gets wrong, not a person who gets it wrong.

### result: What it leaves

- `what-it-leaves`: A change to project data or to a spec: a cell edited in the grid of the team module's `execution` settings, a rule changed in a feature, an ADR opened, an issue filed. An agent proposes; the human decides.
- `leaves-a-mark` [BR-6]: It leaves a queryable mark of how far it read, whether or not it changed anything, because its own trigger reads that mark. Without it the next one cannot tell a record read and judged harmless from one nobody opened, and would read everything again.
- `asynchronous`: It is asynchronous: its whole input is already written, so an agent prepares the reading and proposes the edits, and the human decides when they get to it. Held synchronously, it would spend its time collecting again, by conversation, facts already queryable.

## Criteria

- `nothing-recorded-nothing-held` (limit) [AC-7] proves `fired-by-recorded-facts`, `no-new-record-no-retrospective`, `constraint/no-record-proves-nothing.zero-is-not-clean`: Given a sprint that ends while the tracker holds no deviation record, gate-2 blocker, label/diff gap recorded against a ticket or reopened ticket since the last retrospective's mark, when the boundary is reached, then no retrospective is held on its own and no one writes that the period was clean. Test: none automated. Checked by reading the tracker.
- `no-edit-still-leaves-its-mark` (limit) [AC-8, BR-6] proves `leaves-a-mark`: Given a retrospective that reads the period's records and judges that none warrants an edit, when it closes, then it produced no grid edit, no spec change and no issue, which is a correct outcome, and it left a queryable mark of how far it read, so the next one can tell "read and judged harmless" from "never opened". Test: none automated. Checked by reading the tracker.
- `no-finding-about-a-person` (limit) [AC-9] proves `counts-on-a-cell`: Given deviation records that name the human who decided each override, when the retrospective looks for what to change, then it counts repetition on a cell and proposes an edit to that cell; a handle appearing twice is not a finding, and nothing is produced about a person. Test: none automated. Checked by reading what it proposes.
- `the-three-questions-stay-open` (limit) [AC-13] proves `a-venue-not-a-reader`: Given `feature/execution-policy` leaves open who counts deviations on a cell, at what threshold, and whether anything surfaces the record unprompted, when the retrospective is named as a venue where that record is read, then all three stay open, because a venue is not an accountable reader. Test: none automated. Checked by reading the specs.
- `sprint-level-blocked-is-read` (limit) [AC-14] proves `sprint-verdict-counts`: Given a `sprint-fast` sprint that has just ended with one role-signed verdict on its sprint pull request and none on its tickets' own, when the retrospective reads the period, then the sprint-level verdict is one of the records its trigger counts, and a `Blocked` there is read as a ticket's Blocked is. Test: none automated. Checked by reading the sprint's pull request.
- `no-verdict-anywhere-is-silent` (limit) [AC-14] proves `sprint-verdict-counts`: Given the same sprint with no role-signed verdict on its pull request nor on any ticket's, when the boundary is reached, then the trigger finds nothing recorded and the period reads as silent, no more clean than a normal sprint that landed without verdicts on its tickets. Test: none automated. Checked by reading the sprint's pull request and those of its tickets.
- `asked-for-on-a-silent-period` (limit) [AC-14] proves `no-new-record-no-retrospective`, `constraint/no-record-proves-nothing.zero-is-not-clean`: Given the same silent period, when a human notices the absence, asks for a retrospective and it runs, then it produces no edit on the claim that the period was clean. Test: none automated. Checked by reading what it proposes.
