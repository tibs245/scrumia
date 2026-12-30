# Changelog — scrumia-questions

All notable changes to this module, on [Keep a Changelog 1.0.0](https://keepachangelog.com/en/1.0.0/).

## [Unreleased]

## [0.2.1] - 2026-12-30
### Fixed
- Claude Code 2.1.358 and later finds this module, installed and enabled, instead of reporting it absent.

## [0.2.0] - 2026-12-28
### Fixed
- An inbox that cannot be read or written on this machine says so, to the model and to the
  person, instead of failing in silence. What was stored is never written over.

### Added
- `studio.json` — ScrumIA Studio says what this module is for and its commands, in English and in
  French (#490).

### Changed
- An answered question that names a ticket asks for the decision to be written on it.
- A question's number is written `question 3`, no longer with a hash: the tickets table of
  `scrumia-issues` took it for a ticket that does not exist.

## [0.1.2] - 2026-10-10
### Changed
- The answers are delivered only with a prompt the person typed (prompt box, Remote Control
  bridge, or a plugin submitting as the person); a task notification, a sub-agent's return,
  a scheduled trigger or a prompt of unknown origin leaves them waiting.
- The delivered questions are purged thirty days after their delivery, not after they were
  asked; a stored question without a delivery time falls back to the day it was asked. The
  stored shape gains an optional `deliveredAt`.
- The question, ticket, options and recommendation refuse a line break or a control
  character, so the model cannot forge a line that passes for the person's answer.
### Fixed
- The README says unanswered questions are never purged, is no longer called a proof of
  concept, and gains an `## Install` section.

## [0.1.1] - 2026-10-10
### Changed
- The README links the feature that specifies the module and the decision placing it, and
  says the inbox is a buffer whose decisions are reported in the linked ticket.
- Tests added for the thirty-day purge, the send limited to the filtered view and the
  question texts labelled as the model's own. No change to the code.

## [0.1.0] - 2026-10-10
### Added
- The module, a proof of concept: a Claude Code mod (function hooks), not a skill module.
- `mcp__scrumia-questions__ask_later` — the tool the model calls to park a question with
  its context, linked ticket, impact, whether it blocks (`isBlocking`), suggested answers
  and a recommended one. A question stored without the field counts as non-blocking.
- A band above the prompt counting the questions waiting, and `/questions` to open the pane.
- A pane: an All / Blocking / Non-blocking filter with counts, the waiting questions
  blocking first with a coloured badge, the open one as a bordered card, a picker over the
  suggested answers (the recommended one starred and preselected) that always ends with
  `Other`, an `Additional notes` field always sent with the answer (required with `Other`),
  a `ready` mark per question and one `Send N answers` button that sends the ready answers
  of the filtered view. The preselected recommendation is the answer unless another is picked.
- Answers return once, as context beside the next prompt, once it went through; questions
  persist across sessions, per project root.
- A malformed call is refused with its reason, a blocking question tells the model not to go
  ahead on what depends on it, and `Remove` takes a question out; delivered questions are
  dropped after 30 days.
- Data shape, to read again by any later version: `$.store`, key `project:<root>`: `{ nextId, questions, drafts }`. A question stored without
  `isBlocking` still draws, as one that can wait.
