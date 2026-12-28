# Who decides

- icon: user-check
- impact: 2
- usage: 2

## Why

- `serves`: Whoever contributes, person or agent, who knows whom to ask before building on a guess. And whoever is asked, who sees what waits for them among what waits for others.
- `origin`: Asked for so that people from outside can contribute: a question was said to wait for "a person", and nothing said which one.

## Data

- `file`: One file, `specs/deciders.md`, one line for each person: ``- `<GitHub account>`: product, ux (from medium)``. `all` stands for every domain.
- `account`: The GitHub account is the only thing kept about someone. Their picture comes from it, and nothing else is written about them.
- `from`: The lightest impact they are asked about: `low`, which is every question and needs not be written, `medium` or `high`.

## Scope

- `rights` (out): What a person may change in the project is settled by GitHub, not by this file.

## Rules

- `asked-by-domain-and-impact`: A question is asked of those whose domains hold its own and whose threshold it reaches. This is computed when it is read, never written in the question.
- `informs-and-locks-nothing` answers `security`: Being named gives no right, and not being named takes none away: anyone may still settle a question.
- `nobody-named`: A project without the file, or a question that is nobody's, waits for anyone, and nothing is said about it.

## Criteria

- `asked-of-the-right-ones` (nominal) proves `asked-by-domain-and-impact`: Given one person for security at any impact and another for everything from medium, when a low question about the product, then a high one about security are read, then the first is asked of nobody and the second of both. Test: `a_question_goes_to_those_who_decide_and_keeps_who_answered`.
- `unreadable-line-is-said` (limit) proves `file`, `account`: Given a line with an unknown domain, an account written twice, or something that is no account, when the specs are checked, then each is an error. Test: `a_question_goes_to_those_who_decide_and_keeps_who_answered`.

## Assessment

- `personal-data` (treated): The data part says a GitHub account is the only thing kept about a person. Probability 1.
