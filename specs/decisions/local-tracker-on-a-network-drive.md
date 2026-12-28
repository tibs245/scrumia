# Is the local tracker supported on a network drive?

- situation: Without GitHub, tickets are kept in files. Two people open them at the same time from a shared network folder: do we promise nothing gets lost?
- state: settled-by-person
- answer: not-supported
- impact: medium
- domain: technical
- moment: design
- about: feature/local-tracking.one-machine-one-filesystem
- about: feature/local-tracking.why-mkdir
- settled: 2026-12-27
- said: Chosen in the studio: No, and the documentation says so.
- other-words: Can two teammates safely edit ticket files stored in a shared office folder?
- other-words: Is it safe to keep the work list on a server share used by several people?
- other-words: Peut-on stocker les tickets sur un partage réseau utilisé par plusieurs personnes ?
- other-words: Deux collègues qui ouvrent les mêmes fichiers depuis un dossier partagé risquent-ils de tout perdre ?

## Why

- Its lock is not certain there, and a lock that fails loses tickets without a word.

## Context

- Converting the former specs put side by side two sentences that disagree. Both were kept, because choosing is not a conversion's to do.
- One rule says no guarantee holds across a network share. The reason given for the lock says it works on such directories.

## Options

- `not-supported`: No, and the documentation says so.
  - for: No promise that cannot be kept.
  - against: Whoever works from a network folder has to put the store elsewhere.
- `supported`: Yes.
  - for: Works wherever the project is.
  - against: Has to be proven on each kind of drive, and cannot be on the oldest.
