# The summary of a brick

- icon: scroll
- impact: 2
- usage: 3

## Why

- `serves`: The person who wants to understand what a feature asks without reading the precise wording written for agents, possibly in a language other than the one the specs are written in.
- `origin`: For its list of languages: two were once built into the tool for every project, and nothing told anyone that a sentence was missing in one. `specs/decisions/which-languages-a-project-is-read-in`

## Data

- `file`: One Markdown file per brick and per language, `specs/summaries/<language>/<kind>/<name>.md`.

### writing: How a summary reads

- `line`: ``- `<rule>, <rule>` [<fingerprint>]: <what they say>``. A line sums up one rule, or several of the same type that say one thing. The order of the lines is the order they are read in.
- `group-line`: ``- `### <group>` [<fingerprint>]: <its name>: <one sentence>``. It names the group in that language and says in one sentence what its rules do together.

### languages: Reading in several languages

- `languages`: `specs/languages.md` lists those the project is read in, one line each: `- <code> <name>`, with `(main)` after the one the specs are written in. The others translate it. Adding a line adds a language.
- `translated-title`: A translation starts with the title of the brick, `# <title> [<fingerprint>]`. The main language has none: the brick already gives it.
- `areas-translated`: `specs/summaries/<language>/areas.md` holds the name of each area and what it covers.
- `navigation-translated`: `specs/summaries/<language>/navigation.md` holds the sentences of the journeys and of the moves between screens, one line each: ``- `<journey>.title`: ``, the same for `who` and `goal`, ``- `<journey> <step>`: `` and ``- `<feature> > <feature>`: ``, each with its fingerprint. `scrumia-spec reread navigation` writes these.

### upkeep: Knowing what is late

- `fingerprint`: Computed from the text of the rules, and in a translation from every sentence of the main language that speaks of one of them, even grouped otherwise. `scrumia-spec reread <brick>` writes it once somebody has compared them, in every language, or in one with `--language`.
- `where-each-stands`: `scrumia-spec languages` says for each language how many bricks are up to date, which to read again and which are missing.

## Rules

- `never-in-the-prompt`: Agents work from the rules. No command that reads a brick prints its summaries, and `specs/.ignore` keeps searches out of their folder: another language never costs an agent a word.

### writing

- `the-rule-wins` answers `duplication`: A summary decides nothing. When it differs from its rule, the rule is right.
- `plain-words`: A summary holds in one or two short sentences, with no word of the trade a reader outside the project would have to look up.
- `true-for-all`: The summary of a shared brick is read on the page of every feature that includes it, so it speaks of none of them.
- `limits-are-kept`: What a rule does not cover is said in its summary too: left out, it would promise more than the rule.
- `sums-up-what-exists`: A summary is of a brick that exists, in a language the project lists, and sums up each rule once.

### languages

- `told-with-the-others`: A rule summed up with others, when it is shown alone, is told by the sentence they share. Its own wording, in another language, never takes the place of a summary that exists.

### upkeep

- `late-is-said` answers `observability`: A translation that is missing or late is said by the check and in the studio, and blocks nothing: the change to the rule does not wait for it.

## Criteria

- `changed-rule-is-said` (nominal) proves `fingerprint`, `late-is-said`: Given a summary compared with its rules, when one of them is reworded or removed, then the check asks for that line to be read again, and nothing fails. Test: `a_summary_is_known_to_be_old_once_its_rule_changes`.
- `translation-follows` (nominal) proves `fingerprint`: Given a translation up to date, when the sentence of the main language or the title changes, then the translation has to be read again, and marking the main language does not mark it. Test: `a_translation_follows_the_sentence_it_translates`.
- `new-language-in-one-line` (limit) proves `late-is-said`: Given a language just added, when the specs are checked, then one line says what it lacks. Test: `what_a_language_lacks_is_said_in_one_line`.
- `summaries-stay-out-of-the-prompt` (limit) proves `never-in-the-prompt`: Given a brick summed up, when it is shown, found or listed by the command line, then no word of its summary is printed. Test: `agents_are_never_given_a_summary`.
- `out-of-place-refused` (limit) proves `sums-up-what-exists`: Given a summary of a brick that does not exist, in a language the project does not list, or that sums up a rule twice, when the specs are checked, then it is an error. Test: `a_summary_out_of_place_or_twice_is_refused`, `what_a_language_lacks_is_said_in_one_line`.
- `navigation-whole` (nominal) proves `navigation-translated`: Given journeys and moves in a project read in two languages, when a sentence of one is reworded or has no translation, then the check names it, and a translation of a sentence nobody writes any more is an error. Test: `the_navigation_is_translated_whole`.
- `no-rule-in-another-language` (limit) proves `told-with-the-others`, `navigation-translated`: Given a project summed up whole in French, when its screens are opened in French at the shortest reading length, then no sentence of a rule, a journey or a move is shown in English. Test: `studio/tests/page.js`.
