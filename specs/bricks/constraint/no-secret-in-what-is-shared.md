# No secret in what others will read

- icon: key-round
- generic: Anything an agent writes for others can carry a secret, whatever it is about.
- impact: 4
- usage: 3

## Why

- `protects`: Whoever can read a ticket, a pull request or a module could use a key copied there to enter, pay or read the data of customers. Once shared, it cannot be taken back: copies and history keep it.
- `origin`: Asked while the specs were looked at one by one: nothing forbade an agent to paste an error message with its key into a ticket.

## Rules

### writing: While writing

- `what-is-hidden` answers `security`, `personal-data`: Hidden are what opens something (a password, a key, a token, an address that carries one) and what points at a customer (their name, e-mail, phone, card number).
- `hidden-before-it-is-written` answers `security`: In all that others will read (a ticket, a comment, a pull request, a commit, a spec, a module), it is replaced, before it is written, by what it is: `<payment key>`. Never by a part of it, and never corrected after the fact: the first version stays readable.
- `the-work-goes-on`: The rest is written as planned. Nobody is waited for.
- `the-person-is-told` answers `observability`: The agent ends by telling the person what it hid, where it found it, and to change it if others could already read it there. It never repeats the value, not even to them.
- `already-shared-is-changed` answers `security`: One found in something already shared is told the same way. Only changing it at the service it opens makes it safe: the agent deletes nothing and rewrites no history on its own.
- `a-secret-in-a-change-blocks-it` answers `security`: A secret found in the diff of a pull request blocks its merge, and is changed like one already shared: the history of the branch keeps it.

### leaving: When a module leaves its project

- `reread-before-it-leaves` answers `security`, `personal-data`: Before a module goes where more people read it, every file of it is reread for a secret, a customer, and what only concerns the project it comes from: an internal address, a person's name, the name of a client.
- `taken-out-first`: What is found is taken out while the module is still in its project, in a change of its own. The move comes after, since a move rewrites nothing.

## Criteria

- `error-with-a-key` (limit) proves `hidden-before-it-is-written`, `the-work-goes-on`, `the-person-is-told`: Given an error message that holds an access key, when an agent opens a ticket with it, then the ticket shows `<payment key>` in its place in every version, and the report names where the key was found, without its value. Test: none automated. Read the ticket, its history and the report.
- `customer-in-a-log` (limit) proves `what-is-hidden`: Given a log with the e-mail of a customer, when a comment quotes it, then the e-mail is replaced by what it is. Test: none automated. Read the comment.
- `key-already-in-a-ticket` (limit) proves `already-shared-is-changed`: Given a ticket that already shows a key, when an agent reads it, then the person is told to change that key, and the ticket is as it was. Test: none automated. Read the report and the ticket.
- `key-in-a-diff` (limit) proves `a-secret-in-a-change-blocks-it`: Given a pull request that adds a key to a file, when it is reviewed, then the verdict blocks and names the file and the line, without the value. Test: none automated. Read the verdict.
- `module-with-an-internal-address` (limit) proves `reread-before-it-leaves`, `taken-out-first`: Given a module that names an internal address of its project, when it is to be published, then the address goes first, in its own change, and the module that arrives is the one that left. Test: none automated. Read the changes in their order.

## Assessment

- `security` (treated): An agent applies this rule by reading: no program looks for secrets. Impact 4, probability 2.
