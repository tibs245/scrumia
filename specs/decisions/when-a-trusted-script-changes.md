# What happens when a script of a trusted folder changes?

- situation: A person opened a project and said they trust the scripts git runs in it. A month later, a colleague changes one of them, and it arrives with the other changes.
- state: settled-by-person
- answer: ask-again-when-it-changes
- impact: high
- domain: technical
- moment: design
- about: feature/studio-projects.asked-again-when-it-changes
- settled: 2026-12-27
- by: tibs245
- said: Oui, redemander seulement quand un script change
- other-words: Does saying yes to a folder once cover whatever it runs later?
- other-words: Should the studio warn me when a git hook was modified?
- other-words: Un oui donné une fois vaut-il pour les scripts modifiés ensuite ?
- other-words: Le studio prévient-il quand un crochet git a été modifié ?

## Why

- A yes is worth what was read. Asking only for what changed keeps the question rare, so that it is still read.

## Context

- Until then the studio asked once per folder, and named the scripts without showing them. A script changed later ran without a word.
- Git runs them when someone records, sends, receives or changes branch. A plain clone brings none; a project that keeps them among its files passes on every change to them once they are switched on.

## Options

- `ask-again-when-it-changes`: Ask again, only when a script is new or has changed, and show what moved.
  - for: No script runs that nobody could read.
  - against: One more question, from time to time.
- `once-for-all`: Ask once, and never again.
  - for: Nothing more to answer.
  - against: A script changed later runs unseen.
