# Tell a question number from a ticket number

- state: next
- reason: A known limit: the questions inbox writes its numbers like tickets, so the issues table lists tickets that do not exist.

## Changes

- add `feature/questions-inbox.numbers-without-a-hash` in Rules: A question's number is written "question 3", never with a leading hash, so nothing reads it as a ticket.
- remove `mechanism/ticket-detection.limit-question-numbers` @c23daf61
- add `feature/questions-inbox.number-is-not-a-ticket` in Criteria (limit): Given an answer returned for question 3, when the issues table reads the conversation, then it lists no ticket 3.
