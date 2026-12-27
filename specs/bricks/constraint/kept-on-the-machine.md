# State kept on the machine, never in the repository

- icon: hard-drive
- params: state, owner
- impact: 3
- usage: 2

## Why

- `protects`: Everyone who opens the project later. Notes from one person's session, saved with the code, would soon be out of date and still be believed, by colleagues and agents alike. Left out, they mislead no one and never clutter a review.
- `origin`: Progress files saved in projects, observed over six months of using another method, stopped matching reality within days and went on being read as true. `docs/adr/0008`

## Rules

- `not-in-the-repository` [BR-q12, BR-i13, BR-r8]: {state} is kept on the machine; nothing is written in the repository.
- `one-owner` [BR-q12, BR-i12, BR-r8] answers `security`, `personal-data`: {state} belongs to {owner}, and nothing outside it ever sees it.
- `a-buffer` [BR-q11, BR-i13]: {state} is a buffer, not a record: it holds what is in flight between the person and the model, and the tracker holds the project's state.
