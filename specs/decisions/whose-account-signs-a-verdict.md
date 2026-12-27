# Whose account may sign the verdict that lets a change merge alone?

- situation: A project lets agents merge some files without a person. Before that, a role has to have reviewed the change. The review is a comment on GitHub, and only its words were read: the agent that did the work could write it itself.
- state: settled-by-person
- answer: the-project-chooses
- impact: high
- domain: technical
- moment: design
- about: constraint/unattended-merge.who-may-sign
- about: feature/github-tracking.gate-3-reads-who-posted
- settled: 2026-12-27
- by: tibs245
- said: On peux en faire une option ?
- other-words: Can an agent approve its own work before it is merged?
- other-words: Do the reviewer and the author need two GitHub accounts?
- other-words: Un agent peut-il valider son propre travail avant la fusion ?
- other-words: Faut-il un deuxième compte GitHub pour les relectures ?

## Why

- A second account is safer and has to be set up: a project alone on its repository may prefer to trust its agents. Each one decides.

## Context

- The person asked for an option. The agent chose its default, another account: a project that says nothing gets the safer answer, and it can only make a change wait.
- An account that cannot write to the repository never counts, whatever the option says: on a public repository, anybody can post a comment.

## Options

- `the-project-chooses`: The project chooses, and without a word from it another account is asked for.
  - for: Safe without doing anything, and still usable with one account.
  - against: One more setting to understand.
- `always-another-account`: Another account than the author's, always.
  - for: Nobody signs their own work.
  - against: A second account to create, even for a person who works alone.
- `the-words-are-enough`: The words of the comment are enough.
  - for: Nothing to set up.
  - against: An agent can approve its own work.
