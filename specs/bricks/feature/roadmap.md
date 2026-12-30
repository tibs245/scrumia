# The roadmap

- icon: map
- area: How work moves
- uses: constraint/session-mod
- uses: data/sprint
- uses: constraint/kept-on-the-machine (state = "the roadmap", owner = "the project root it was recorded in")
- uses: constraint/one-write-queue (store = "the roadmap", things = "sprints recorded", owner = "project")
- reached: anywhere
- sketch: sketches/roadmap.html
- implemented: plugins/scrumia-roadmap
- impact: 2
- usage: 1

## Why

- `value`: For the person who asks a session to take some lots of tickets into account: the agent plans them as sprints and records each one, and the person reads, from a pane, what each sprint holds and what they will really be able to try at its end.
- `measure`: Not instrumented today; the value is read by trying the roadmap in a session.

## Scope

- `what-it-is-not` (out): It is not the board and not a planner: it computes no plan.

## Rules

- `only-what-was-recorded`: The mod reads no ticket state, only the tracker's list of columns, so it holds only what the agent recorded and says when it did. The module `scrumia-github-project` is optional.

### card: What a card shows

- `progress` [BR-r5]: Progress is the number of a sprint's tickets in the done column over the number of its tickets, counted from the statuses the agent recorded and nothing else.
- `possibly-stale` [BR-r6] answers `observability`: A sprint the agent has not recorded in the current session is marked as possibly stale, since the board may have moved since. "This session" is the session id of the host, so a sprint recorded under another session id is possibly stale, also after a reload of the same process.

### disagreement: When state and tickets disagree

- `state-against-tickets` [BR-r10]: A sprint whose state disagrees with its tickets is refused, unless the call says which of the two holds with `overwrite: "tickets"`: the state then stands above the tickets, and that is meant. A done sprint with tickets not done disagrees with them, and so does a planned sprint whose tickets are all done. The refusal gives both ways out: correct the state, or write the overwrite.
- `overwrite-is-shown`: The card says the choice: "state done, over N ticket(s) not done", "state planned, over all N ticket(s) done". A sprint recorded before this choice existed carries the gap alone, as a warning: nobody said which holds.
- `overwrite-has-a-reason-to-be`: An overwrite given while the state and the tickets agree is refused: kept, it would hide the first real disagreement.

## Screen

### card

- `cards` [BR-r4]: The pane lists the sprints in order, each as a bordered card: its state, its objective, what is testable at its end, and its tickets, each with identifier, title, description and a colour for its status. The person can narrow the view to one state.
- `status-colours` [BR-r5]: The done column takes the success colour, `Unknown` the error colour, the columns after the first and before the done column the warning colour, the others are dim.
- `resolved-time` [BR-r6]: A sprint shows its progress and when it was last resolved from its source.
- `remove` [BR-r7]: The person may remove a sprint they no longer want on the roadmap, from the pane; it is gone, its number of order free for another.

## Contract

- `names`: The plugin is `scrumia-roadmap`, its tool `mcp__scrumia-roadmap__plan_sprint`.

## Technical

- `tests`: Each criterion names the test of `plugins/scrumia-roadmap/hooks/register.test.ts` that proves it, those of the bricks this feature includes too; a test that runs on two surfaces runs on the terminal and the desktop app.

## Criteria

- `card-content` (nominal) [AC-51, BR-r4, BR-r5] proves `cards`, `progress`: Given a sprint of two tickets, one done, with a testable item, when the pane is opened on a terminal surface and on a desktop surface, then the card shows its source, its objective, the testable item, each ticket with its title, its description and its status drawn, and the progress one over two. Test: the pane draws sprints as cards with tickets and progress (terminal, desktop).
- `drawn-in-order` (nominal) [AC-52, BR-r4] proves `cards`: Given two sprints recorded in the reverse of their order, when the pane is opened, then the one of lower order comes first. Test: the sprints are drawn in their order, not in the order they were recorded.
- `narrowed-to-a-state` (nominal) [AC-53, BR-r4] proves `cards`: Given a planned sprint and a running one, when the person narrows the view to running, then to planned, then back to all, then each view shows only the sprints of that state, and all shows both. Test: the state filter narrows the view (terminal, desktop).
- `stale-mark` (limit) [AC-54, BR-r3, BR-r6] proves `possibly-stale`, `resolved-time`: Given a sprint stored by an earlier session and a sprint recorded now, when the pane is opened, then both show a resolved time, the first carries the mark possibly stale and the second does not, and recording the first again removes its mark; a sprint recorded under one session id carries the mark once the session id is another. Test: a sprint stored by an earlier session is marked possibly stale, one recorded now is not; a sprint recorded under another session id is possibly stale; the stamp is the clock at recording.
- `one-project-only` (limit) [AC-55, BR-r8] proves `constraint/kept-on-the-machine.one-owner`: Given a sprint recorded in one project and another in a second project, when the pane is opened in the second, then it shows only its own sprint. Test: two project roots do not see each other.
- `parallel-sprints` (limit) [AC-56, BR-r8] proves `constraint/one-write-queue.nothing-lost`: Given three sprints recorded at the same moment, when the calls resolve, then all three show. Test: three parallel calls keep three sprints.
- `removed` (nominal) [AC-58, BR-r7] proves `remove`: Given a recorded sprint, when the person presses Remove on its card, then it no longer shows. Test: Remove takes a sprint out (terminal, desktop).
- `done-column-counts` (nominal) [AC-69, BR-r1, BR-r5] proves `progress`, `data/tracker-columns.done-column`, `data/tracker-columns.never-a-written-list`: Given a tracker with the columns `Todo`, `Doing`, `Shipped`, and another whose `board.flow.done` names `Shipped` among `Todo`, `Shipped`, `Archived`, when a sprint with one ticket in `Shipped` is recorded and the pane opened, then one with a ticket in `Done` is recorded on the first tracker, and one with the tickets `Shipped` and `Archived` on the second, then the first shows one over one done, the `Done` status is refused with `Todo, Doing, Shipped, Unknown`, `Unknown` in any case is accepted, and the second shows one over two done; the tool registered at start lists the columns. Test: the statuses are the columns of the tracker > a tracker whose last column is Shipped counts it as done; the done column named by board.flow.done wins over the last; a status outside the columns is refused with the list; Unknown is allowed; the tool registered at start lists the columns.
- `default-columns-then-read-again` (limit) [AC-70, BR-r1, BR-r5] proves `data/tracker-columns.defaults`, `data/tracker-columns.failure-not-kept`: Given a tracker that cannot be read, then one whose first read fails and whose second gives the columns `Todo`, `Doing`, `Shipped`, when tickets are recorded as `Done` and as `Shipped`, and the pane is opened, then on the first the six default columns serve, `Shipped` is refused with them and `Unknown`, the pane says default columns are in use, and one over two is done; on the second a status of the default columns is accepted at first and refused with the tracker's columns once it can be read. Test: the statuses are the columns of the tracker > an unreadable tracker falls back to the default columns, says so, and reads again next time; a failed first read is not kept.
- `mismatch-refused` (limit) [AC-72, BR-r10] proves `state-against-tickets`: Given a done sprint with three tickets of which one is done, and a planned sprint whose two tickets are done, when each is recorded without an overwrite, then each is refused with the gap and both ways out, and nothing is stored; a running sprint is never refused for its tickets. Test: a state that disagrees with the tickets is refused until the overwrite is said.
- `overwrite-recorded-and-shown` (nominal) proves `overwrite-is-shown`: Given the same two sprints with `overwrite: "tickets"`, when they are recorded and the pane is opened on a terminal surface and on a desktop surface, then the first card reads "state done, over 2 ticket(s) not done" and the second "state planned, over all 2 ticket(s) done". Test: an overwrite is recorded and shown (terminal, desktop).
- `needless-overwrite-refused` (limit) proves `overwrite-has-a-reason-to-be`: Given a running sprint with one ticket done and one not, when it is recorded with an overwrite, then it is refused, and so is an overwrite of anything but the tickets. Test: an overwrite with nothing to overwrite is refused.
- `older-mismatch-still-marked` (limit) proves `overwrite-is-shown`: Given a done sprint stored by a former version with a ticket not done, when the pane is opened, then it reads "state done, 1 ticket(s) not done". Test: a disagreement stored before overwrites is still marked.
- `tried-by-a-person` (nominal) [AC-59] proves `cards`: Given the plugin installed in a terminal session and in a desktop-app session, when the agent records a sprint in each and the person opens the pane, then the result is recorded where the work is tracked, with the surface it was tried on. Test: none automated. What a mocked surface cannot prove is whether the pane draws and stays readable on the real surface; a person tries it and records the result.

## Assessment

- `security` (irrelevant): It stays on the person's machine, shows what their own session recorded and changes nothing on the board.
- `performance` (irrelevant): It holds a few sprints and reads no ticket state, so nobody waits for it.
- `personal-data` (irrelevant): It keeps goals, ticket titles and statuses, and nothing about a person.
