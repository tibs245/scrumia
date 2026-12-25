# State kept on the machine, never in the repository

- icon: hard-drive
- params: state, owner

## Rules

- `not-in-the-repository` [BR-q12, BR-i13, BR-r8]: {state} is kept on the machine; nothing is written in the repository.
- `one-owner` [BR-q12, BR-i12, BR-r8]: {state} belongs to {owner}, and nothing outside it ever sees it.
- `a-buffer` [BR-q11, BR-i13]: {state} is a buffer, not a record: it holds what is in flight between the person and the model, and the tracker holds the project's state.
