# The role review verdict — venue and read-back

Where the verdict lives and how the gate reads it. The vocabulary and the format
are kept separately (`role-verdict-format.md`, beside it); this file states the
carrier and the read.

## The venue is a comment on the pull request it judges

The verdict of a role is a comment on the pull request it read, wherever the ticket is kept,
and never on the ticket. It is **unfalsifiable by omission** (no role-signed
comment = no review, whatever the executor's report says), it **survives the executor**,
and the gather can read it.

On the pull request, GitHub says which account posted the comment, what that account may do
on the repository, and which commits came after it. A ticket says none of the last, and may
be kept in another tool.

## Why a comment

A label is queryable and carries no verdict, and the verdict is the substance.
A Projects v2 field is structured but moves the record into board-side state,
against ADR-0009's "documented composition, no dynamic resolution". A structured
field in the agent's return dies with the session and is written by the
executor — exactly the failure mode the role-posted verdict exists to remove.
A comment is only that, a comment (`gh pr comment`): a verdict in the text of a GitHub
review, or in the description, is not found.

## Who posts it

The reviewing role's agent, not the executor. The executor is the *convener* of
the review, and is not the reviewer — the roles are distinct agents with their
own definitions, and "the author reviews their own work" was never the defect.
The executor running a general agent handed the role's `agents/` file is not a
role review, and the verdict it could write is not a role verdict: the
`claude -p --agent` subprocess is `run` when it ran as the role, and `not_run`
when it did not. This is the substance the attribution clause names, and what
the substitution path closes.

## How it is read back

One pull request: `gh pr view <pr> --json comments`. A verdict counts only when its account
may write to the repository, and the last one of a role is the one that counts. Before a
merge without a person, more is asked: `scrumia-review` Step 6 has the commands and the
order. Across the project — which is what a retrospective needs:

```bash
gh search issues --repo <owner>/<repo> --limit 1000 --match comments 'Verdict:' 'by scrumia-*'
gh search prs    --repo <owner>/<repo> --limit 1000 --match comments 'Verdict:' 'by scrumia-*'
```

Both are needed: a verdict is on its pull request, which the first never returns, and those
written before this rule are on tickets. Without `--limit`, each stops at 30 results and says
nothing. At 1000 results, which is as far as GitHub goes, some may be missing: say so, or
ask again by period with `--created`.

The two terms are ANDed, and the `by scrumia-*` token is what discriminates a
role verdict from a comment that happens to match the prefix; without it, a
search over `Verdict:` alone returns everything that quotes the word. The exact
failure mode if the qualifier is folded into the query string is the same as
the deviation record's: GitHub discards what it cannot parse and answers with
the whole repository, exit code 0, no warning.

## A verdict written on a ticket

That was the place before. Such a verdict stays where it is, and the retrospective still
counts it. It opens no merge any more: with none on the pull request, the review is
`not_run`, with the cause "verdict on the ticket, not on its pull request". The role reads
the change again, or a person merges, and the skill says why it waits.

## The description echoes it, and is not the record

The description of the pull request restates the verdict for a human reading the diff, and
that echo is a courtesy: the executor writes it, so it cannot tell a review that ran from
one that was skipped. No comment but the role's has a line that starts with the word
"Verdict" and names a role: the gate would read it as one more.

## Sources

Transcribed here rather than linked, so this module carries what its skills
apply. Open these to argue with the rule, never to apply it — what runs is the
text above.

| What it owns | Where |
|---|---|
| The venue, who posts it, the former place | `specs/bricks/data/github-role-verdict.md` |
| Why a comment, the read-back query | `specs/bricks/mechanism/find-a-record-by-its-tokens.md` |
| Which verdict counts, and what else a merge without a person reads | `specs/bricks/feature/github-pull-requests.md`, `specs/bricks/constraint/unattended-merge.md` |
| Why the record must outlive the executor | `specs/bricks/data/github-deviation-record.md` |
| The vocabulary the carrier carries | `rules/role-verdict-format.md` (beside this file) |

Those paths name files in the ScrumIA repository, which is not installed beside
this module. They are provenance: if one of them cannot be reached, nothing
above stops working. When one of them changes, this file is what has to be
brought back into line.
