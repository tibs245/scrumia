---
name: scrumia-decision
description: Records a question and its answer so that anyone can judge it in a minute, answer first, and finds what was already settled. Use it when you are about to choose something the specs do not say, when a question is for the person, before proposing to do something another way, when the person answers, and to tell agents at work what changed.
---

# Decisions

A **decision** is a question, its answer, why, and what was set aside. One file each: `specs/decisions/<name>.md`. The rule itself goes in the brick; the decision keeps the reasons.

No `specs/bricks` directory in this project? Then there is no register: ask the person, or write an ADR.

## You want to do it another way

1. `scrumia spec decisions <your idea in one sentence>` gives the five nearest decisions and ideas, in a few lines each. Nearest is not close: most often none is your question. When the answer ends with “Compared by words only”, try once more in other words.
2. One is close? `scrumia spec decision <name>` for its reasons, and the options it set aside.
3. The reasons still hold: it is a known choice. Follow it, and do not raise it again.
4. You have a reason it did not weigh, or one of its reasons is no longer true: say that one thing to the person, or submit a new question that names it.

## The specs do not say, and you have to choose

| Situation | What to do |
|---|---|
| High impact, security or legal | Leave it `open` with your suggestion, and ask the person. Do not build on it |
| The work cannot go on without the answer | `open`, with `- blocks: yes`, and ask |
| Anything else that someone could reasonably have chosen differently | Choose, write it as `settled-by-agent`, carry on |
| Nobody would ever ask why | Write nothing |

## Writing one

A situation the reader can picture, the answer, then the reasons, then the rest: the reader may stop at any line and must already have the most useful part.

```markdown
# When does the pull request of a sprint open?

- situation: Five tickets are being built at the same time. Can you already open one page that shows the whole batch, or only when all five are finished?
- state: open
- answer: draft-at-design
- impact: medium
- domain: process
- moment: development
- about: mechanism/sprint-branch
- other-words: Should the page that gathers a batch of tickets open before they are finished?
- other-words: Faut-il ouvrir la relecture du lot dès le début, en brouillon ?

## Why

- Its body carries the order of the tickets, which whoever takes one needs from the start.

## Context

- Two rules disagree: one opens a draft after the design, the other waits for the end.

## Options

- `draft-at-design`: As a draft, right after the design.
  - for: One place to read the order while the sprint runs.
  - against: It stays open for the whole sprint.
- `at-the-end`: Once everything is merged.
  - for: What opens is ready to be read.
  - against: The order has to live somewhere else meanwhile.
```

- The title is one question, in words a person who was not there understands. Two questions, two files.
- `situation` is one concrete case, told to someone who has never opened the project: who does what, and what they wonder. No name of a role, a gate, a label, a file or a command. If you cannot write it, the question is not ready.
- The answer is the option you find most likely right, listed first.
- `Why` holds the reasons that carry the answer, strongest first, three at most, each one independent of the others.
- `Context` says what brought the question up, not the history of the project.
- Every option gets an honest `for` and an honest `against`, the suggested one included. Between two and four options.
- Say what it changes for whoever uses the product, not only for the code.
- `impact`: `high`, `medium`, `low`. `domain`: `product`, `ux`, `security`, `technical`, `data`, `legal`, `process`. `moment`: `design`, `development`, `review`.
- `other-words`: two to four lines, each asking the same question as somebody who never read this file would, in the languages of the project. They are how the next one who has the idea finds it. No sentence that would fit another question too.
- Settled: `- settled: <day>`, and for a person `- said: <their words, as they wrote them>`. Nothing private: the file is versioned.

**Draw it when the options are things one sees or a path things follow**: two layouts, who talks to whom, before and after. A small HTML file in `specs/sketches/`, without any script, using the classes of `specs/sketches/pencil.css`, then `- drawing: sketches/<name>.html`. Do not draw what a sentence says.

Then submit it instead of writing the file yourself:

```bash
scrumia spec submit decision when-the-sprint-pull-request-opens draft.md
```

It is refused with what is missing, or shows what is nearest: three decisions or ideas, then five rules, journeys or ADRs. No score says it is the same: read them as above, and only then submit again with `--seen <names>`.

A repetition you notice once it is written: keep the first one, delete the other, and `scrumia spec also <the first> <the words that missed it>`, so that it is found next time.

## Asking the person

- First sort: a question that is internal, reversible and not heavy is yours. Settle it as `settled-by-agent` and let them overturn it. A person asked about details stops answering.
- Ask one at a time, in their language: the situation, your suggestion, what it changes for them. Any word they would have to look up is replaced by what it means.
- They say it is not clear: rewrite the question in the register too, not only in the chat.

## The person answers

- `scrumia spec deciders` says who decides on what: name them when you put a question to the person. It locks nothing.
- `scrumia spec archive <name>` puts away a decision that serves no more, when the person asks for it. It keeps its reasons.
- `scrumia spec settle <name> <option> --said "<their words>"`, with `--by <GitHub account>` when they gave theirs; with an answer of their own, `--own "<it>"`. Only words they wrote: never settle for them, never read silence as a yes.
- They can also decide in the studio.
- Then write what it changes into the bricks named by `about`, and run `scrumia spec check`.

## Telling the agents at work

- You are working and something may have moved: `scrumia spec changes --since <the commit you started from> --for <your feature>`.
- You coordinate others: send them `scrumia spec changes --since <commit>` as it is. It holds names, not answers: each opens what concerns it.
