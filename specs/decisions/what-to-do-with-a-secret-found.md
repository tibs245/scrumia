# What does an agent do with a secret found while writing a ticket?

- situation: An agent prepares a ticket about a payment bug. The error message it wants to copy holds an access key, and others can read the ticket.
- state: settled-by-person
- answer: hide-and-tell
- impact: high
- domain: security
- moment: design
- about: constraint/no-secret-in-what-is-shared.hidden-before-it-is-written
- about: constraint/no-secret-in-what-is-shared.the-person-is-told
- settled: 2026-12-27
- by: tibs245
- said: Masquer et prévenir
- other-words: May an error message be pasted whole into an issue?
- other-words: What happens when a password shows up in a log somebody quotes?
- other-words: Un agent peut-il copier un mot de passe dans un ticket ?
- other-words: Que faire quand une clé apparaît dans un message d'erreur ?

## Why

- The secret never leaves, and the work does not wait for an answer.

## Context

- Nothing forbade it. The same question came up for a module written inside a project, then published for everyone.
- The agent extended the answer to what points at a customer, and to modules about to be published.

## Options

- `hide-and-tell`: Hide it, go on, and tell the person where it was.
  - for: Nothing leaks, and nobody is waited for.
  - against: The person learns of it at the end only.
- `stop-and-ask`: Stop, and write nothing before an answer.
  - for: The person decides each time.
  - against: The work waits, for an answer that is nearly always the same.
