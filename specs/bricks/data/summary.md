# The summary of a brick

- icon: scroll

## Data

- `file`: One Markdown file per language, `specs/summaries/<en|fr>/<kind>/<name>.md`, beside the bricks and not in them: agents work from the rules, and never pay for the summaries.
- `line`: ``- `<rule>, <rule>` [<fingerprint>]: <what they say>``. A line sums up one rule, or several of the same type that say one thing. The order of the lines is the order they are read in.
- `fingerprint`: Computed from the text of those rules. `scrumia-spec reread <brick>` writes it, in every language, once somebody has compared the summary with its rules.

## Rules

- `the-rule-wins`: A summary decides nothing. When it differs from its rule, the rule is right.
- `plain-words`: A summary holds in one or two short sentences, with no word of the trade a reader outside the project would have to look up.
- `true-for-all`: The summary of a shared brick is read on the page of every feature that includes it, so it speaks of none of them.
- `limits-are-kept`: What a rule does not cover is said in its summary too: left out, it would promise more than the rule.

## Criteria

- `changed-rule-is-said` (nominal): Given a summary compared with its rules, when one of them is reworded or removed, then the check asks for that line to be read again, and nothing fails. Test: `a_summary_is_known_to_be_old_once_its_rule_changes`.
- `out-of-place-refused` (limit): Given a summary of a brick that does not exist, in a language the studio does not speak, or that sums up a rule twice, when the specs are checked, then it is an error. Test: `a_summary_out_of_place_or_twice_is_refused`.
