# Approving a proposal

- icon: stamp
- uses: data/proposal
- uses: constraint/computed-never-stored
- impact: 3
- usage: 2

## Why

- `serves`: The person who decides what comes next. Once a sprint takes an idea, its sentences reach the specs and its tickets are drafted without retyping, while the main branch keeps describing only what is built.
- `origin`: Keeping ideas as tracker issues was refused: the spec sentences would have to be written again later, and nothing would show that an idea no longer fits. So an idea holds the sentences, ready to apply. `docs/adr/0028`

## Scope

- `left-to-a-person` (out): A person completes a ticket with the code files, the size, the risk and its order against other proposals.

## Rules

- `what-approving-does`: Its changes are written into the bricks, its file is deleted, and its tickets are given. Git history keeps the file, and each ticket says how to get it back.
- `only-a-person-approves` (essential) answers `security`: Only a person approves. An agent writes proposals, says what it thinks of them and asks; no role, sprint or level of autonomy says yes in their place. In the studio, their click is the yes. An agent that runs the command gives their words, without which nothing is written, and each ticket carries them. Nothing proves that an agent quoted them truly: the words are there to be read again.
- `on-the-sprint-branch`: It is done on the branch of the sprint that takes it, when it takes it, so the main branch keeps describing what is built.
- `what-blocks-it` answers `errors`: A declined state, an open question, no criterion, a fact reworded since, a feature still in the older format, a file of the specs that cannot be read, or a result that would break the specs, a decision left about nothing included. Each is said in words, and nothing is written while one remains.
- `one-ticket-or-several`: A brick that two others include has its own ticket, which lands first, because each of them waits for it. A brick included by one other rides in that one's ticket, and so on up to a brick that several include. A feature always has its own.
- `what-a-ticket-holds`: The change before and after, the criteria, what has to land first, the features to check again.
- `nothing-is-sent`: Approving commits nothing and sends nothing to the tracker.

## Criteria

- `written-then-deleted` (nominal) proves `what-approving-does`, `what-a-ticket-holds`: Given a proposal nothing blocks, when it is approved, then the bricks hold its changes, its file is gone, and its tickets carry the text before and after. Test: `approving_writes_the_specs_and_deletes_the_proposal`.
- `no-words-no-approval` (limit) proves `only-a-person-approves`: Given a proposal nothing blocks, when an agent approves it without the words of a person, then it is refused and no file changed; with them, it is approved and its tickets carry them. Test: `an_agent_approves_only_with_the_words_of_a_person`.
- `blocked-writes-nothing` (limit) proves `what-blocks-it`: Given a proposal blocked for each of the reasons above, when it is approved, then the reason is given, and no file changed. Test: `what_blocks_an_approval_is_said_and_nothing_is_written`.
- `competing-becomes-stale` (limit) proves `what-blocks-it`, `data/proposal.written-against-a-wording`: Given two proposals that reword the same fact, when one is approved, then the other can no longer be. Test: `two_proposals_on_one_fact_compete_and_the_first_makes_the_second_stale`.
- `tickets-are-grouped` (nominal) proves `one-ticket-or-several`: Given a proposal with a brick two features include and a brick one includes, when its tickets are asked for, then the first has its own, ahead of the others, and the second rides with its feature. Test: `a_brick_two_others_use_has_its_ticket_and_a_brick_one_uses_rides_along`.
