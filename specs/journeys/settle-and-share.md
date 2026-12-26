# Settle a question and share the answer

- who: The person who decides, without knowing git
- goal: Answer what waits for them, and let the others have the answer

## Steps

- `feature/studio-home.to-do`: Sees what waits, the most pressing first.
- `feature/decision-register.answer-first`: Reads the situation and the choices, and settles.
- `feature/studio-branches.start-from-a-title`: Says what this work is about. The answer comes along.
- `feature/studio-branches.one-move-at-a-time`: Records, then sends.
- `feature/studio-branches.draft-proposal`: Proposes it as a draft, for the others to read.
- `feature/studio-sharing.share-button`: Gives a colleague the link to the answer.

## Alternative `an-agent-already-chose`: An agent already settled it, alone

- after: `feature/studio-home.to-do`
- `feature/decision-register.confirm-or-choose-otherwise`: Reads its reasons, then confirms or chooses otherwise.
- rejoins: `feature/studio-branches.start-from-a-title`

## Failure `a-check-refuses`: The checks of the project refuse

- after: `feature/studio-branches.one-move-at-a-time`
- `feature/studio-branches.the-projects-checks-hold`: Reads the reason. Everything is as before.
- rejoins: `feature/decision-register.answer-first`

## Failure `both-sides-wrote`: Somebody changed the same lines meanwhile

- after: `feature/studio-branches.one-move-at-a-time`
- `feature/studio-branches.conflicts-are-settled-elsewhere`: Sees which files, and passes them on to someone who knows git.
