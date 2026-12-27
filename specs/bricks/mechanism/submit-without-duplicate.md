# Taking in an idea without studying it twice

- icon: copy-check
- uses: data/decision
- uses: data/proposal
- impact: 2
- usage: 3

## Why

- `serves`: An agent or a person about to suggest something: they find out that it was already settled or turned down, and why, before spending effort on it again.
- `origin`: A turned-down idea was kept nowhere, so it came back and was weighed all over again. `docs/adr/0028`

## Rules

### submitting: Before writing an idea

- `compared-on-entry`: A new decision or a new proposal is compared with all those already written, declined ones included, and with every rule of the specs, every journey and every ADR. What resembles it is shown before anything is written. The rules a proposal says it changes are left out: it names them already.
- `look-then-judge`: Whoever submits opens those that resemble and decides. Same question, reasons that still hold: they stop there, it is a known choice. A reason that had not been weighed: they say it in their text and submit again, naming those they looked at.
- `two-lists`: Whoever submits or searches is shown three decisions or proposals, then five of everything else, so that a few dozen records are not drowned by thousands of rules.
- `never-refused-on-a-score`: No score settles that two texts say the same thing: the nearest are always shown, the reader judges, and it is written once they are named.
- `never-over-another-file`: A name already taken is refused, and its file stays as it was.
- `a-miss-is-kept`: When a duplicate is noticed only after it was written, the wording that was missed is added to the one it repeats.

### comparing: How two texts compare

- `resembles-by-its-words`: Without a model, two texts resemble each other when they share enough of their rarer words. The words every spec uses count little.
- `resembles-by-its-meaning`: With a model, two texts resemble each other when the model places them close. Words are not mixed into that order: mixing them found fewer duplicates.
- `closest-both-ways`: Where nobody asked, in the studio, two sentences are shown only when each is among what the other resembles most, and closer than a sentence of this project usually is to its nearest one (half of them are closer). Nothing has to be tuned when the model changes.
- `said-to-differ`: A rule that replaces another on purpose, and rules of two bricks that already include one another, are not shown as a repetition.
- `what-is-indexed`: Each entry is indexed with its title. A rule carries its name, a proposal its changes and its questions, an ADR its context and decision cut by paragraph.
- `said-in-other-words`: Whoever records a decision or a proposal writes with it a few other ways the same idea could be said, in the languages of the project, and they are compared too. Those already written are given theirs once.

### model: Choosing and running a model

- `model-per-project` answers `maintainability`: The project chooses the model and the address that serves it, in the settings of the specs module, so that everyone working on it compares alike. The address is Ollama on the machine unless the project names another that answers the OpenAI-compatible embeddings call.
- `default-model`: Unless the project names another, the model is `voyage-4-nano`, under the name its makers gave it for Ollama, `hf.co/MongoDB/voyage-4-nano-GGUF:Q8_0`, and with the prompts it was trained with. It needs Ollama 0.40.7 or later.
- `recommended-on-ovh`: For a project that uses only OVH AI Endpoints and no model on the machine, the recommended model is `Qwen3-Embedding-8B` at `https://oai.endpoints.kepler.ai.cloud.ovh.net/v1`, without instruction and with its full 4096 dimensions.
- `optional` answers `reliability`, `errors`: With no model reachable, the comparison is by words, and the answer says so and why. So it is for what the model has not read yet.
- `cache-on-the-machine`: What the model computed is kept on the machine, outside the repository, under the fingerprint of the text, the model and the address. A changed text, model or address is computed again, so nothing kept can be out of date. Comparing what is kept asks nothing of the model.

### privacy: Keys and private text

- `key-outside-the-repository` answers `security`: A key an address asks for is read from the environment and never written in the project. It is sent only to the host the person says it is for, over a private connection, so that a project naming another address cannot obtain it.
- `leaving-the-machine-is-said` answers `security`: An address that is not on the machine receives the text of the specs: it is used only when the project names it, and the answer says where the text went.

## Technical

### comparing

- `limit-other-words`: Known limit: with a model, about one reworded idea in six is still not among those shown. Without a model, an idea said in other words is rarely noticed.

## Criteria

- `known-choice-is-shown` (nominal) proves `compared-on-entry`: Given a settled decision, when someone submits the same idea in a proposal, then nothing is written, and the decision's answer, who settled it and when are shown. Test: `an_idea_already_settled_is_shown_before_anything_is_written`.
- `written-once-looked-at` (nominal) proves `look-then-judge`: Given that refusal, when it is submitted again naming the decision looked at, then it is written. Test: `an_idea_already_settled_is_shown_before_anything_is_written`.
- `unrelated-goes-through` (nominal) proves `resembles-by-its-words`: Given no model and an idea that resembles nothing, when it is submitted, then it is written at once. Test: `an_idea_that_resembles_nothing_goes_through`.
- `never-over-another` (limit) proves `never-over-another-file`: Given a name already taken, when something is submitted under it, then it is refused and the file is untouched. Test: `an_idea_that_resembles_nothing_goes_through`.
- `other-words-are-shown` (nominal) proves `said-in-other-words`, `resembles-by-its-meaning`: Given a model and a settled decision, when the same idea is submitted in other words or in another language, then the decision is shown before anything is written. Test: `the_same_idea_in_other_words_or_another_language_is_shown`.
- `without-a-model` (limit) proves `optional`, `resembles-by-its-words`: Given no model reachable, when something is submitted, then it is compared by words and the answer says so. Test: `without_a_model_words_are_compared_and_the_answer_says_so`.
- `model-changed` (limit) proves `cache-on-the-machine`: Given entries already computed, when the project names another model, then every entry is computed again and none of the former results is used. Test: `another_model_reads_everything_again_and_a_changed_text_alone`.
- `rule-said-twice` (nominal) proves `said-to-differ`: Given two rules that say one thing in two features, when repetitions are looked for, then the pair is named, and a rule replaced on purpose is not. Test: `a_rule_said_twice_is_found_and_one_replaced_on_purpose_is_not`.
- `key-kept-from-others` (limit) proves `key-outside-the-repository`: Given a key for one host, when the project names the address of another, then the key is not sent. Test: `a_key_goes_to_the_host_it_is_for_and_nowhere_else`.
