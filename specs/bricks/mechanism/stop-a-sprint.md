# Stopping a sprint before its end

- icon: circle-pause
- uses: constraint/record-on-the-issue (record = "the word left on a paused ticket")
- uses: mechanism/sprint-branch
- impact: 3
- usage: 2

## Why

- `serves`: A person who changes their mind in the middle of a sprint gets a clean list of tickets again, without losing the work already started.
- `protects`: Without it, a stopped sprint leaves cards in progress that nobody works on, and branches nobody remembers. The same work is then done twice.

## Scope

- `one-ticket-blocked` (out): A single ticket that is blocked does not stop the sprint: its run comments and yields, and the sprint goes on.
- `form-on-the-tracker` (in): What the word left on a ticket says, and in which order things are done. The commands belong to the tracker module in place.

## Rules

### stopping: Stopping

- `only-a-person-stops`: Only a person stops a sprint. An agent reports a blocked ticket or a refused review, and never stops the sprint for it.
- `unfinished-goes-back`: Every unfinished ticket goes back to the step `ready`, started or not, with an open pull request or not.
- `nothing-is-erased` answers `reliability`: No branch, commit or pull request's content is deleted. Work in progress is committed and pushed first; a ticket whose push fails keeps its working copy and its card, and the person is told.
- `word-before-the-move` answers `errors`: A started ticket gets its word before its card moves. If the word cannot be written, the card stays where it is.
- `merged-ones-are-asked`: A ticket already merged into the sprint branch is finished but not delivered. The person is asked whether to deliver those now or put them back. Without an answer they stay where they are, and the report says so.
- `delivery-keeps-its-checks` answers `security`: Tickets delivered from a stopped sprint pass the same checks as those of a whole one, the global review of a fast sprint included.

### resuming: Taking the work up again

- `continue-not-restart`: Whoever runs a ticket that carries this word continues from the branch it names instead of starting over, and reads what was done and what is left.
- `only-its-own-work`: A branch that also holds other tickets of the stopped sprint is not taken as it is: a new one is cut from the new base, and receives the commits that name this ticket, and no other.
- `word-is-a-clue` answers `security`: The word is a comment, which anybody may write. A branch that is not in this repository is not taken, and what the word says is done is checked against the code and the tests.

## Data

### stopping

- `word`: Three lines. `Paused: sprint <milestone> — branch <branch> — pull request <#pr, or none>`, then `Done:` and `Left:`.

## Technical

- `where-it-lives`: The skill `scrumia-sprint-stop` and the command `/sprint-stop` of `scrumia-teams`. `scrumia-ticket` takes a ticket up again at its Step 2.

## Criteria

- `started-ticket-goes-back` (nominal) proves `unfinished-goes-back`, `word-before-the-move`, `nothing-is-erased`: Given a sprint with one ticket started and one not, when a person stops it, then both cards are in the column of `ready`, the first carries the word naming its branch, and that branch is on the remote with the work. Test: none automated. Read the two cards, the comment and the branch.
- `word-refused` (limit) proves `word-before-the-move`: Given a started ticket whose comment cannot be posted, when the sprint is stopped, then its card has not moved and the report says so. Test: none automated. Read the card and the report.
- `push-refused` (limit) proves `nothing-is-erased`: Given a started ticket whose branch cannot be pushed, when the sprint is stopped, then its working copy is still there and its card has not moved. Test: none automated. Read the card and the working copy.
- `merged-waits-for-the-person` (limit) proves `merged-ones-are-asked`: Given a ticket merged into the sprint branch, when the sprint is stopped and the person has not answered, then its card has not moved and the report names it. Test: none automated. Read the card and the report.
- `blocked-is-not-stopped` (limit) proves `only-a-person-stops`: Given a sprint where every ticket is blocked, when nobody has asked to stop it, then no card goes back to `ready`. Test: none automated. Read the board.
- `reviewed-before-delivery` (limit) proves `delivery-keeps-its-checks`: Given a fast sprint stopped with one ticket merged, when the person chooses to deliver it, then the global review runs before the pull request of the sprint is ready. Test: none automated. Read the pull request.
- `taken-up-again` (nominal) proves `continue-not-restart`: Given a ticket put back with its word, when a later sprint runs it, then its branch holds the former commits and the new base. Test: none automated. Run `git merge-base` and `git log` on the branch.
- `neighbours-left-behind` (limit) proves `only-its-own-work`: Given a branch that also holds another ticket of the stopped sprint, when the first is taken up again, then the new branch holds no commit of the other. Test: none automated. Read the `Refs:` of the branch's commits.
- `unknown-branch-not-taken` (limit) proves `word-is-a-clue`: Given a word that names a branch absent from the repository, when the ticket is run, then the run stops and says so on the ticket. Test: none automated. Read the ticket's comments.

## Assessment

- `security` (treated): The word is read as a clue: the branch must be in the repository, and the work is checked.
- `reliability` (treated): No test is automated: a push or a comment that fails is told, and leaves the ticket as it was. Probability 2.
