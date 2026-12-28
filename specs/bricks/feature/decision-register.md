# The register of questions and decisions

- icon: scale
- area: Specs and studio
- uses: data/decision
- uses: data/decider
- uses: mechanism/submit-without-duplicate
- uses: mechanism/news-for-agents
- leads: feature/studio-map (a brick the answer concerns is opened)
- reached: anywhere
- sketch: sketches/decision-register.html
- sizes: half, computer
- implemented: plugins/scrumia-specs, studio
- impact: 3
- usage: 3

## Why

- `value`: For the person responsible for the product, who sees in one place what waits for them and what was chosen without them, and can choose otherwise before more is built on it. For the agents, who find why something is done this way before proposing to do it differently.
- `measure`: Not instrumented today. What would show it: choices found in review that nobody had written down, and ideas argued again after being settled.

## Scope

- `architecture-choices` (out): A choice of structure for the whole project is written as an ADR, not as a decision here.

## Rules

### reading: Reading the questions

- `shown-with-the-feature`: Reading a feature lists, in short form, the decisions about it and about what it includes.

### deciding: Giving your answer

- `confirm-or-choose-otherwise`: A person may confirm what an agent settled alone, choose another option, or give an answer of their own. The reasons argued for the former answer go with it.

### translating: Reading in another language

- `translation-only-helps-reading`: A decision is written in the language of the project alone. A translation is made for the person who asks, by the `claude` command of their machine, and forgotten once they decide or the window closes. No file holds it, and what is recorded is the original or the person's own words.
- `doubtful-translation-refused`: A sentence whose numbers or names in backticks changed stays in the original. When the sentences do not match one for one, the whole translation is refused.
- `translation-that-fails` answers `errors`: When the translation cannot be made, the original stays on the page, a line says why in plain words, and it can be asked again.

### keeping: Writing down and putting away

- `an-agent-writes-its-choices`: An agent that settles something the specs do not say writes it down when it does so, with what it set aside.
- `the-rule-goes-in-the-spec` answers `duplication`: Once settled, what the product does is written in the brick; the decision keeps the why and what was set aside.
- `archived-or-deleted`: A decision that serves no more is archived: it keeps its reasons, asks nothing, and stays out of the lists until it is asked for. Deleting it removes its file, and is refused while a brick cites it.

## Screen

### reading

- `one-list`: One view lists every question with its answer, the most pressing first, narrowed by state, domain or impact.
- `sorted-by-colour` answers `accessibility`: The domain of a decision is a tag with its own colour, picture and word. Its impact is a scale: one, two or three bars, and only the highest fills the tag.
- `answer-first`: A decision opens on the question, the situation it arises in and its answer, then why, then the drawing if there is one, then the options side by side with what each gains and costs, then where the question comes from and which features another answer would reach.
- `settled-alone-stands-out`: What an agent settled alone is marked so wherever it shows, in the colour of what waits for a person, and is counted in what waits.
- `settled-stands-out` answers `accessibility`: What a person settled is green wherever it shows, with a check and the day. On its page the answer and the option chosen are framed in it, the others step back, and changing one's mind is folded away. A choice made by an agent alone never looks like this.

### deciding

- `decide-there`: The person picks an option or writes their own answer, says why if they wish, and decides.
- `message-for-agents`: From the list, one action writes the message that tells agents at work what changed.
- `who-is-asked`: A question that waits shows whom it is for, with their picture, and a settled one shows who settled it. Whoever gave their own account sees, in what waits, those that are for them.
- `named-in-the-settings` answers `maintainability`: Those who decide are added and changed on the team tab of the project's settings.

### translating

- `translate-on-request`: When the person reads in another language than the project's, the page says which language the project writes in, and one action translates what waits, decisions and ideas, or the one that is open. The translation is said to be automatic, the original is one action away, and each option to choose keeps its original sentence under it. The person's own words are never translated.

### keeping

- `put-away-from-its-page`: Archiving and deleting are at the foot of a decision, folded. Deleting asks to be confirmed, and says that git alone may still have the file.

## Criteria

- `waits-until-confirmed` (nominal) proves `confirm-or-choose-otherwise`, `settled-alone-stands-out`: Given a decision an agent settled alone, when the studio opens, then it is among what waits for the person, until they confirm it or choose otherwise. Test: `studio/tests/window.js`.
- `own-answer` (nominal) proves `confirm-or-choose-otherwise`, `decide-there`: Given a person who picks none of the options, when they write their own and decide, then the file holds it as the answer, with their words, as settled by a person. Test: `studio/tests/window.js`, `a_person_confirms_or_answers_otherwise`.
- `reads-answer-first` (nominal) proves `answer-first`: Given any decision, when it is opened, then the question, the situation, the answer, the options and the context come in that order. Test: `studio/tests/page.js`.
- `person-and-agent-look-different` (nominal) proves `settled-stands-out`: Given a decision a person settled and one an agent settled alone, when each is opened, then only the first is framed as settled, and its form to choose is folded. Test: `studio/tests/page.js`, `studio/tests/window.js`.
- `narrowed-by-state` (nominal) proves `one-list`: Given decisions in several states, when one state is chosen, then only those remain. Test: `studio/tests/page.js`.
- `translated-for-reading` (nominal) proves `translation-only-helps-reading`, `translate-on-request`: Given a decision that waits, when the person has it translated, then it is read in their language, the original stays under each option, and once they decide the file holds the original sentence and no word of the translation. Test: `studio/tests/window.js`.
- `changed-number-refused` (limit) proves `doubtful-translation-refused`: Given a translation that changes a number, drops a name in backticks or misses a sentence, when it arrives, then it is not shown. Test: `a_translation_that_cannot_be_trusted_is_not_shown`.
- `named-then-asked` (nominal) proves `who-is-asked`, `data/decider.asked-by-domain-and-impact`: Given someone added in the settings for every domain, when a question that waits is opened, then it shows it is asked of them. Test: `studio/tests/window.js`.
- `archived-waits-no-more` (nominal) proves `archived-or-deleted`: Given a decision that waits, when it is archived, then it leaves what waits and its file stays; taken out of the archive, the file is as it was. Test: `studio/tests/window.js`.
- `cited-is-not-deleted` (limit) proves `archived-or-deleted`: Given a decision a brick cites, when it is deleted, then it is refused and names the brick. Test: `a_decision_put_away_asks_nothing_and_one_that_is_cited_is_not_deleted`.
- `no-translator` (limit) proves `translation-that-fails`: Given a computer without Claude Code, when a translation is asked for, then the original is still there and a line says that Claude Code is missing. Test: none automated. Tried on such a computer.

## Assessment

- `accessibility` (treated): Colour is never alone, but no rule speaks of the keyboard or a screen reader to choose an answer. Probability 2.
