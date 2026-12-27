# The questions inbox

- icon: inbox
- area: How work moves
- uses: constraint/session-mod
- uses: data/question
- uses: constraint/typed-by-the-person
- uses: constraint/delivered-when-the-prompt-passes (carried = "a sent answer")
- uses: constraint/kept-on-the-machine (owner = "the project root the questions were asked in", state = "the inbox")
- uses: constraint/one-write-queue (owner = "project", store = "the inbox", things = "questions parked")
- reached: anywhere
- sketch: sketches/questions-inbox.html
- implemented: plugins/scrumia-questions
- impact: 3
- usage: 2

## Why

- `value`: For the person who drives long agent sessions, and the agent working in them. What is the person's to decide waits at their own pace instead of interrupting the work or sinking in the scrollback, and the agent carries on without guessing at a decision that is not its own. Without it, every such decision either blocks the session on a question typed in chat, or is taken silently by the agent.
- `measure`: Not instrumented today: nothing counts parked questions, answers lost or sessions unblocked. The value is read by trying the mod in a session.

## Scope

- `what-it-is-not` (out): It is not a tracker and not a chat: it keeps no record of decisions, and it asks nothing of the person on its own. It reads nothing of the other modules; the linked ticket is free text.

## Rules

### parking: Parking a question

- `park-instead-of-block` (essential): The model parks a question that belongs to the person instead of blocking the session on it; the person reads and answers from a pane when they choose; the answers return together, with their next prompt.
- `what-to-do-next` [BR-q2]: Parking answers the model at once and says what to do next. A question that blocks tells the model not to go ahead on what depends on it and to carry on with what does not; a question that can wait tells it to carry on. The answer arrives later, in a prompt.
- `not-kept-is-said` (essential) answers `reliability`, `errors`: When the inbox cannot be read or written on this machine, nobody believes it was. The call that parks is refused and the model asks in the conversation; the band and the pane say the inbox cannot be read; an answer that could not be kept says so. What was stored is never written over, and the prompt of the person passes all the same.
- `numbers-without-a-hash`: A question's number is written "question 3", never with a leading hash, so nothing reads it as a ticket.

### delivery: How answers go back

- `beside-the-prompt` (essential) [BR-q9]: A sent answer reaches the model as context beside the next prompt the person typed. The text the person typed is never altered. A prompt the person did not type leaves the answers where they are.
- `whose-words` (essential) [BR-q9] answers `security`: The question texts are labelled as the model's own and the answers and notes as the person's, so the model's words never pass for the person's voice.
- `what-an-answer-carries` [BR-q9, BR-q11] answers `contracts`: Each returned answer carries the question's number, its linked ticket when there is one, the question, the answer and the notes. When a ticket is linked, the agent that receives the answer writes the decision on it, as a comment, before going on, because state lives in the tracker: what the inbox held is gone once delivered and purged.
- `shared-by-the-project` [BR-q12]: Two sessions open on the same project share its inbox: an answer given in one session is delivered at the next typed prompt of whichever session reads the project first.
- `dropped-after-thirty-days` [BR-q14] answers `personal-data`: A delivered question is dropped thirty days after it was delivered, at the next delivery that follows. A question stored without its delivery time counts from the day it was asked. A question not yet answered or not yet delivered is never dropped by age.

## Screen

### waiting: Seeing what waits

- `band` [BR-q16]: While a question waits, a band above the prompt says how many wait and how many of them block, and offers to open the inbox. It is absent when nothing waits.
- `blocking-first` [BR-q7]: Blocking questions are shown first, and the person can narrow the view to the blocking or the non-blocking ones.
- `remove` [BR-q8]: The person may remove a question they no longer want to answer; it is gone, its answer never sent.

### answering: Answering a question

- `other` [BR-q4]: The person is always offered `Other`, after the suggested answers. `Other` needs a note: with no note it says nothing, so it is not ready to be sent.
- `additional-notes` [BR-q5]: `Additional notes` are offered with every question and travel with the answer whichever choice was picked, suggested answer or `Other`.
- `recommended-is-preselected` [BR-q6]: The recommended answer, when there is one, is preselected, and counts as the answer if the person picks nothing else. A question with no recommendation and no pick is not ready.
- `one-pass` [BR-q7]: Picking and noting only prepare a draft. One action, labelled with the number of answers it sends, sends every ready answer of the view the person is looking at, and leaves the others waiting.

## Contract

- `names`: The plugin is `scrumia-questions`, its tool `mcp__scrumia-questions__ask_later`.

## Technical

- `tests`: Each criterion names the test of `plugins/scrumia-questions/hooks/register.test.ts` that proves it, those of the bricks this feature includes too; a test that runs on two surfaces runs on the terminal and the desktop app.

## Criteria

- `told-what-to-do-next` (nominal) [AC-3, BR-q2] proves `what-to-do-next`: Given a blocking question and one that can wait, when each is parked, then the first answers that what depends on it must not go ahead, the second that work carries on. Test: a blocking question says not to go ahead, a non-blocking one says to carry on.
- `other-needs-a-note` (nominal) [AC-4, BR-q4] proves `other`: Given a question with suggested answers, when `Other` is picked with no note, then a note is typed, and the answers are sent, then with no note nothing is sent and the next prompt carries nothing; with the note the answer `Other` and the note reach the model. Test: Other needs a note, and the note travels with it (terminal, desktop).
- `notes-travel` (nominal) [AC-5, BR-q5] proves `additional-notes`: Given a suggested answer picked and a note typed, when the answers are sent, then the answer and its note reach the model together; without a note, none is shown. Test: an answer with its notes reaches the model by the context, once (terminal, desktop); the recommended answer is sent as is when nothing else is touched (terminal, desktop).
- `recommended-counts` (nominal) [AC-6, BR-q6] proves `recommended-is-preselected`: Given a question with a recommendation, and one without, when the person sends without touching either, then the first is sent with its recommended answer; the second is not ready and is left waiting. Test: the recommended answer is sent as is when nothing else is touched (terminal, desktop); one button sends every ready answer and leaves the others (terminal, desktop).
- `one-action-sends-the-view` (nominal) [AC-7, BR-q7] proves `one-pass`, `blocking-first`: Given several questions, some ready, one not, when the person sends from the whole view, then from a view narrowed to the non-blocking ones, then every ready answer of the view is sent, the answers outside the view and the ones not ready are left waiting, and the filter separates blocking from non-blocking. Test: one button sends every ready answer and leaves the others (terminal, desktop); the send button sends only the answers of the filtered view; the filter keeps blocking questions apart (terminal, desktop).
- `removed` (nominal) [AC-8, BR-q8] proves `remove`, `data/question.number`: Given a waiting question, when the person removes it, then it no longer shows and its number is not reused. Test: Remove takes a question out (terminal, desktop).
- `delivered-once` (nominal) [AC-9, BR-q9] proves `beside-the-prompt`, `constraint/delivered-when-the-prompt-passes.once`: Given an answer sent, when the person submits two prompts in a row, then the first carries the answer as context and its text is unchanged; the second carries nothing. Test: an answer with its notes reaches the model by the context, once (terminal, desktop); a prompt passes untouched while nothing is answered.
- `labelled-texts` (nominal) [AC-10, BR-q9] proves `whose-words`: Given an answer sent, when the next prompt goes through, then the context says the question texts are the model's and the answers and notes the person's. Test: the texts of the questions reach the model labelled as its own.
- `refused-prompt-keeps-answers` (limit) [AC-11, BR-q10] proves `constraint/delivered-when-the-prompt-passes.counted-after`: Given an answer sent and a prompt refused below the mod, when the person submits a prompt, then another that is accepted, then a third, then the answer rides the accepted prompt and is not sent again with the third. Test: a prompt refused further down does not consume the answers.
- `carries-its-ticket` (nominal) [AC-12, BR-q11] proves `what-an-answer-carries`: Given a question linked to a ticket, answered, when the answer returns, then the context carries the question's number and the ticket beside the answer. Test: an answer with its notes reaches the model by the context, once (terminal, desktop).
- `one-project-only` (limit) [AC-13, BR-q12] proves `constraint/kept-on-the-machine.one-owner`, `data/question.number`: Given a question asked in one project and answered, when a prompt is submitted from another project, then back in the first, then the other project receives nothing and numbers its own questions from one; the first receives the answer. Test: questions belong to the project they were asked in.
- `parallel-questions` (limit) [AC-14, BR-q13] proves `constraint/one-write-queue.nothing-lost`, `data/question.number`: Given three questions parked at the same moment, when the calls resolve, then three questions are numbered one to three and all show. Test: three parallel calls keep three questions.
- `dropped-from-delivery` (limit) [AC-15, BR-q14] proves `dropped-after-thirty-days`: Given a question asked, answered and delivered twenty days later, a second delivered fifteen days after that, and a third delivered sixteen days after the second, when each is delivered, then the first is still stored when thirty-five days have passed since it was asked and fifteen since its delivery, and is gone once thirty-one days have passed since its delivery, the recent ones kept. Test: a question is dropped thirty days after its delivery, not after it was asked.
- `band-counts` (nominal) [AC-17, BR-q16] proves `band`: Given a blocking question waiting, when the band above the prompt draws, then it offers to open the inbox and counts one blocking question. Test: the band offers to open the inbox when a question waits.
- `tried-by-a-person` (nominal) [AC-18] proves `park-instead-of-block`: Given the plugin installed in a terminal session and in a desktop-app session, when a person parks, answers and sends a question in each, pane included, then the result is recorded where the work is tracked, with the surface it was tried on. Test: none automated. What a mocked surface cannot prove is whether the pane draws and answers on the real surface; a person tries it and records the result.
- `untyped-prompt-carries-nothing` (limit) [AC-62, BR-q9] proves `beside-the-prompt`, `constraint/typed-by-the-person.not-typed`: Given an answer sent, when a prompt arrives from a task notification, a peer, a coordinator, a scheduled trigger, an unclassified origin, another plugin, or with no origin, then the person types a prompt, then the first carries nothing and the answer is not marked delivered; the typed one carries it. Test: the answers wait for a prompt the person typed (each untyped origin leaves them where they are; a prompt with no origin leaves them where they are).
- `typed-prompt-takes-answers` (nominal) [AC-63, BR-q9, BR-q12] proves `constraint/typed-by-the-person.typed`, `shared-by-the-project`: Given an answer sent, in a project that two sessions share, when a prompt typed by the person reaches the session that reads the project first, then that prompt carries the answer, once. Test: the answers wait for a prompt the person typed (composer, bridge and a plugin submitting as the person take them).
- `dropped-from-asking` (limit) [AC-64, BR-q14] proves `dropped-after-thirty-days`: Given a delivered question stored without a delivery time, asked forty days ago, and another asked five days ago, when the next delivery happens, then the first is dropped and the second kept. Test: a delivered question stored without deliveredAt is purged from the day it was asked.
- `number-is-not-a-ticket` (limit) proves `numbers-without-a-hash`: Given an answer returned for question 3, when the issues table reads the conversation, then it lists no ticket 3. Test: a parked question is numbered without a hash by the inbox's own tests; `plugins/scrumia-issues/hooks/register.test.ts` > a question number is not a ticket.
- `question-not-kept` (limit) proves `not-kept-is-said`: Given an inbox that cannot be written, when a question is parked, then the call is refused and says so. Test: the model is told its question was not kept.
- `inbox-not-read` (limit) proves `not-kept-is-said`: Given an inbox that cannot be read, when the pane is opened and a prompt is typed, then the pane says it and the prompt passes. Test: the person reads it in the pane and the prompt still passes; what is stored but is not an inbox is not written over.

## Assessment

- `performance` (irrelevant): It holds a handful of questions for one person, so speed with many is not a concern.
