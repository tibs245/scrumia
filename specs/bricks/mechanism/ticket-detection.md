# How a ticket reaches the table without the agent

- icon: radar
- uses: constraint/typed-by-the-person
- uses: constraint/delivered-when-the-prompt-passes (carried = "the reminder for a ticket")
- impact: 2
- usage: 2

## Why

- `serves`: The person following a long session: a ticket that they or the agent mention reaches the table even when the agent does not think to record it, so it does not drop out of sight.

## Rules

- `named-in-a-prompt` [BR-i8]: Every ticket number written with a leading hash in a prompt the person typed is added to the table at once as not assessed. A prompt the person did not type is never read for ticket numbers.
- `reminder` [BR-i8]: A typed prompt that names a ticket carries a reminder, labelled with the mod's name, asking the agent to read its status on the board and record it. A ticket already recorded or already reminded gets none.
- `named-by-the-agent` [BR-i11]: The final text of each turn the agent completed is read as the person's prompt is: the tickets it names are added as not assessed, and the next prompt the person types carries the reminder. So a ticket the agent names alone reaches the table without depending on the agent remembering to call the tool.
- `unfinished-turn` [BR-i11] answers `reliability`: A turn that was interrupted, refused or failed is not read.
- `never-its-own-words` [BR-i10]: The mod never reads what it wrote itself. Lines carrying the mod's own label are left out, so its reminder pasted back or quoted by the agent names nothing.
- `not-a-ticket` [BR-i10]: Code spans and fenced code are left out. A number preceded by a word character, `&` or `/` (an entity, a link fragment) is not a ticket. A hash followed by a number with a leading zero (`0012`, `000`) is not a ticket, since a ticket number starts with 1 to 9. A number of more than six digits is not a ticket.
- `limit-colours` [BR-i10]: Known limit: a colour written in digits only and not starting with 0 (`111`), outside code, is read as a ticket.
- `limit-final-text` [BR-i11]: Known limit: only the final text of a turn is seen. A ticket named only in text the agent wrote before a tool call within the turn is missed, and that is stated rather than hidden.
- `another-tracker-not-detected`: With a tracker that is not on GitHub, no ticket is looked for in a text: a number after a hash would name something else there, and nothing tells the shape of its identifiers. The agent records the tickets with the tool, and the pane of the issues table says: "Tickets you write about are not picked up by themselves: ask the agent to add them." While it is empty, it says that no ticket is recorded in this session yet, not that none was mentioned.

## Criteria

- `reminder-once` (nominal) [AC-29, BR-i2, BR-i8] proves `reminder`, `constraint/delivered-when-the-prompt-passes.once`: Given a prompt typed by the person naming tickets 3528 and 12, then another naming 3528 and 99, when each goes through, then the first carries a reminder naming the first two, the second names only 99. Test: what is detected, and from where > a prompt the person typed that names new tickets asks the agent to record them, once.
- `no-number-no-reminder` (limit) [AC-30, BR-i8] proves `reminder`: Given a typed prompt naming no ticket, when it goes through, then its context is unchanged. Test: what is detected, and from where > a prompt without a ticket number passes untouched.
- `refused-prompt-keeps-the-reminder` (limit) [AC-31, BR-i8] proves `constraint/delivered-when-the-prompt-passes.counted-after`: Given a typed prompt naming a ticket and refused further down, then another, when each goes through, then the second carries the reminder. Test: what is detected, and from where > a reminder carried by a prompt refused below is carried again.
- `recorded-not-reminded` (limit) [AC-32, BR-i8] proves `reminder`: Given a ticket recorded by the agent, when the person types a prompt naming it, then no reminder is added. Test: what is detected, and from where > a ticket recorded by the agent is not reminded.
- `untyped-prompt-not-read` (limit) [AC-33, BR-i9] proves `named-in-a-prompt`, `constraint/typed-by-the-person.not-typed`: Given a prompt naming a ticket and arriving as a task notification, a peer message, a coordinator hand-off, a scheduled trigger, an unclassified prompt, a prompt submitted by another plugin, or with no origin, when it goes through, then the ticket is not in the table and no reminder is added. Test: what is detected, and from where > a prompt the person did not type is not read (seven cases).
- `bridge-is-read` (nominal) [AC-34, BR-i9] proves `constraint/typed-by-the-person.typed`: Given a prompt naming a ticket, arriving from the Remote Control bridge, and another submitted by a plugin as the person, when each goes through, then both tickets are in the table. Test: what is detected, and from where > the Remote Control bridge is the person typing; what is detected, and from where > a prompt the person did not type is not read > a plugin that submits as the person is read.
- `own-note-not-read` (limit) [AC-35, BR-i10, BR-i11] proves `never-its-own-words`: Given the mod's reminder naming ticket 77 pasted into a typed prompt beside ticket 78, and the same reminder quoted by the agent beside ticket 78, when the prompt goes through and the turn completes, then ticket 78 is in the table, ticket 77 is not. Test: what is detected, and from where > the note the mod injected is not read, even pasted into a prompt; what is detected, and from where > what the agent says > the mod's own note quoted by the agent is not read.
- `code-and-links-not-read` (limit) [AC-36, BR-i10] proves `not-a-ticket`: Given a typed prompt carrying a colour of zeros, an inline code span with a number, a link fragment, an entity, a fenced block with a number, and one real ticket, when it goes through, then only the real ticket is in the table. Test: what is detected, and from where > numbers in code, a colour of zeros, a url fragment and an entity are not tickets.
- `agent-names-a-ticket` (nominal) [AC-37, BR-i11] proves `named-by-the-agent`: Given a turn that completed with a final text naming ticket 321, when the turn completes, then ticket 321 is in the table as not assessed. Test: what is detected, and from where > what the agent says > a ticket the agent names alone reaches the table, as not assessed.
- `reminder-for-the-agents-ticket` (nominal) [AC-38, BR-i8, BR-i11] proves `named-by-the-agent`, `constraint/delivered-when-the-prompt-passes.once`: Given a ticket named only by the agent, when the person types two prompts in a row, then the first carries the reminder, the second nothing. Test: what is detected, and from where > what the agent says > the next prompt the person types asks the agent to record it, once.
- `unfinished-turn-not-read` (limit) [AC-39, BR-i11] proves `unfinished-turn`: Given a turn ended by interruption naming ticket 400, and one that failed naming ticket 401, when they complete, then neither ticket is in the table. Test: what is detected, and from where > what the agent says > a turn that was interrupted or failed is not read.
- `leading-zero` (limit) [AC-65, BR-i10] proves `not-a-ticket`: Given a typed prompt naming a hash followed by `0012`, `007` and `000`, beside a hash followed by `12`, when it goes through, then only ticket 12 is in the table. Test: what is detected, and from where > a number with a leading zero is not a ticket.
- `hash-of-another-tool` (limit) proves `another-tracker-not-detected`: Given a project on another tracker and a typed prompt naming `SHOP-12` and a number after a hash, when it goes through, then neither enters the table, no reminder is added, and the pane says why. Test: none automated yet. Run with a stand-in tracker and read the result.
