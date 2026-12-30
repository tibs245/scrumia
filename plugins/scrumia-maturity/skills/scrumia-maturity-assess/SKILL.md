---
name: scrumia-maturity-assess
description: Reads a brick, or a feature with the bricks it includes, one optional aspect at a time — security, performance, errors and the others the project switched on. Says what is incoherent, vague or said twice, proposes an assessment, and writes it only once a person confirms. Use it when a person asks to assess the maturity or the risk of a spec, never as a condition to start or finish a ticket.
---

# Assessing a spec, aspect by aspect

**Nothing here is required.** No aspect holds back a ticket, a step of a feature or an agent, and
none adds a debt. What the specs require is asked elsewhere, by the specs module and its check,
and stays the same whatever is found here. Speak of an aspect nobody looked at as not analysed,
never as an error, a lack or a debt. The person may stop at any point: what is left stays not
analysed.

**Nothing is written before a person confirms.** This holds for every step below, for each brick,
and for an agent working alone: with nobody to confirm, report and stop.

Usage: `/scrumia-maturity:scrumia-maturity-assess feature/pay-at-the-till`

## Step 1 — Read

```bash
scrumia-maturity <brick> --json       # the aspects switched on, what is said of each, the levels
scrumia spec show <brick> --full      # the brick, and what it includes
```

- For a feature, take the bricks it includes too, each on its own: an aspect is answered where its
  rule is written. A brick that comes with a module is read, never changed.
- With no brick named, `scrumia-maturity` lists them all. Propose one, with why: do not start on
  the whole project.
- The command says the module is not set up: offer `scrumia-maturity-setup`, and stop.
- The engine is missing: the command says how to install it. The files are plain Markdown and can
  be read, and the settings come from `scrumia-extends --settings`. Report what you find, and write
  nothing: neither the check nor the confirmation can run.

Look only at the aspects switched on. One that is off is not mentioned.

## Step 2 — Look at each aspect

For each, its question is in the settings or in
[what each aspect asks](../../guides/what-each-aspect-asks.md). Find the rules that answer it, in
this brick or in one it includes, and quote them by name. Then one of four:

| What you find | What you propose |
|---|---|
| Rules answer it | A mark on each, `` answers `security` ``, or on the title of their group |
| Nothing answers it, and it does not matter here | `irrelevant`, with the reason |
| Nothing answers it, and someone chose so | `ignored`, with the reason. Only the person knows that: ask, never guess it |
| Nothing answers it, and you cannot tell | Leave it not analysed, and say what you would need to know |

A rule that only comes near does not answer: say which half of the question is left.

## Step 3 — Say what does not read well

Three lists, each with the names of the rules and the words at fault. An empty one is said in one line.

- **Incoherent**: two rules that cannot both hold, or an aspect set aside that a rule answers. The
  command gives the second under `incoherent`.
- **Vague**: a word that two people would read in two ways, such as “quickly” or “if needed”.
  Suggest one that can be checked.
- **Said twice**: `scrumia spec duplicates <brick>` names candidates, and reading them decides.

These are remarks on the text, for the person to use or not. Correct none of them here on your own.

## Step 4 — Propose

One table for each brick, ready to accept or change:

| Aspect | Status | Reason, or the rules marked | Impact | Probability | Spec risk |
|---|---|---|---|---|---|

- Propose the `impact` and the `usage` of the brick, from 1 to 4, when they are not written.
- An impact on an aspect only when it differs from the brick's. A probability only when something
  supports it: the usage, the number of features it reaches, a bug already seen. Say what. With
  nothing, leave it out: unknown is a true answer, and a guess is not.
- [How each level is computed](../../guides/how-levels-are-computed.md) gives the scale.
- What is already written is shown with what you would change in it. A reason a person wrote is
  theirs.

**When a risk calls for a rule that is really missing**, propose the rule too, apart from the
table: its text, its brick, and a criterion to prove it. It is a separate choice. Accepting the
assessment does not accept the rule, and refusing the rule leaves the assessment as it is. An
accepted rule changes what the product must do, so it is written as any other: with the skill of
the specs module, and a ticket if it is to be built.

## Step 5 — Wait for the person

Ask which lines they accept, and the name to write as the one who confirms. Do not take silence, an
earlier agreement or another agent's word for it. They accept only some: keep those.

## Step 6 — Write, check, confirm

1. Write what was accepted in each brick, in [the written format](../../guides/the-written-format.md):
   the two lines of the head, the marks, then `## Assessment` as the last section, from
   [the template](../../templates/assessment.md). No line for an aspect left not analysed.
2. `scrumia spec check`. Correct the form of your lines if it names one; change nothing else.
3. When every accepted line is in place, included bricks first:

```bash
scrumia-maturity confirm <brick> <who>
```

It writes the day and the fingerprint of each text read. Run it only for a brick the person
confirmed, and last: changing a rule afterwards means reading again. Never write that line by hand.

## Step 7 — Report

What was written and in which bricks, what stays not analysed, the accepted gaps, the highest spec
risk, the remarks of step 3 still open, and any rule proposed with its answer. Say again, in one
line, that none of it holds anything back.
