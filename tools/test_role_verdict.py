#!/usr/bin/env python3
"""Tests what `scrumia-review` reads of the verdicts and files before a merge without a person.

The filter is taken out of the skill and run on made-up pull requests, so what is tested is
what an agent runs. Rules: specs/bricks/data/github-role-verdict.md and
specs/bricks/feature/github-pull-requests.md.

    python3 tools/test_role_verdict.py
"""

import json
import os
import re
import subprocess
import sys
import tempfile
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
MODULE = ROOT / "plugins/scrumia-github-project"
HEAD, OLDER = "a" * 40, "b" * 40
FAILURES: list[str] = []


def check(label: str, ok: bool, seen: object = "") -> None:
    if not ok:
        FAILURES.append(f"{label} {seen}")


def the_filter() -> str:
    skill = (MODULE / "skills/scrumia-review/SKILL.md").read_text(encoding="utf-8")
    found = re.findall(r"^gh pr view <pr> --json number,\S+ --jq '\n(.*?)'\n```", skill, re.M | re.S)
    if len(found) != 1:
        sys.exit("scrumia-review no longer holds one command that reads the verdicts")
    return found[0]


FILTER = the_filter()


def said(word: str = "Approved", number: int = 17, role: str = "tech", commit: str = HEAD) -> str:
    return f"Verdict: {word} — #{number} — by scrumia-{role}\nCommit: {commit}\n\nWhat it found."


def comment(body: str, who: str = "reviewer", at: int = 1, edited: bool = False) -> dict:
    return {"body": body, "author": {"login": who}, "createdAt": f"2026-12-30T10:00:0{at}Z",
            "includesCreatedEdit": edited}


def read(*comments: dict) -> list[list[str]]:
    """The verdict lines: when, account, role, what it says."""
    pr = {"number": 17, "author": {"login": "author"}, "isDraft": False, "baseRefName": "main",
          "headRefOid": HEAD, "comments": list(comments)}
    ran = subprocess.run(["jq", "-r", FILTER], input=json.dumps(pr), capture_output=True, text=True)
    if ran.returncode:
        sys.exit(f"the filter does not run: {ran.stderr}")
    facts, lines = ran.stdout.splitlines()[:4], ran.stdout.splitlines()[4:]
    check("what the pull request is", facts == [f"head {HEAD}", "base main", "draft false", "opened by author"], facts)
    return [line.split(" | ") for line in lines]


def says(*comments: dict) -> list[str]:
    return [line[3] for line in read(*comments)]


UNUSABLE = "not in the format of a verdict on this pull request"


def test_a_verdict_in_the_format_is_read() -> None:
    check("in the format", read(comment(said())) ==
          [["2026-12-30T10:00:01Z", "reviewer", "scrumia-tech", "Approved, this commit"]], read(comment(said())))
    for word in ("Reservations", "Blocked"):
        check(word, says(comment(said(word))) == [f"{word}, this commit"])
    check("written on Windows", says(comment(said().replace("\n", "\r\n"))) == ["Approved, this commit"])


def test_the_format_the_roles_are_given_is_the_one_read() -> None:
    for file in ("rules/role-verdict-format.md", "skills/scrumia-ticket/SKILL.md"):
        text = (MODULE / file).read_text(encoding="utf-8")
        given = re.findall(r"^```\n(Verdict: .*?\nCommit: .*?)\n```", text, re.M | re.S)
        check(f"{file} gives the format once", len(given) == 1, given)
        for shape in given:
            filled = shape.replace("Approved | Reservations | Blocked", "Approved").replace("<pr>", "17")
            filled = re.sub("Commit: <.*>", f"Commit: {HEAD}", filled.replace("<role>", "tech"))
            check(f"{file} gives what is read", says(comment(filled)) == ["Approved, this commit"], filled)


def test_a_commit_pushed_after_the_approval_is_seen() -> None:
    check("an older commit", says(comment(said(commit=OLDER))) == ["Approved, another commit"])
    check("a short commit", says(comment(said(commit=HEAD[:8]))) == ["Approved, another commit"])
    check("no commit", says(comment(said().split("\n")[0])) == ["Approved, another commit"])


def test_each_role_has_its_own_line() -> None:
    lines = read(comment(said(role="tech")), comment(said(role="business", commit=OLDER), at=2))
    check("two roles", [line[2:] for line in lines] ==
          [["scrumia-tech", "Approved, this commit"], ["scrumia-business", "Approved, another commit"]], lines)


def test_another_number_is_no_verdict() -> None:
    check("a ticket's number", says(comment(said(number=42))) == [UNUSABLE])
    check("a number that starts the same", says(comment(said(number=170))) == [UNUSABLE])


def test_a_verdict_without_a_role_is_absent() -> None:
    check("unsigned", says(comment(f"Verdict: Approved — #17\nCommit: {HEAD}")) == [])


def test_prose_is_no_verdict() -> None:
    check("prose", says(comment("The `Verdict: Approved — #17 — by scrumia-tech` line is missing."),
                        comment("> " + said().split("\n")[0])) == [])


def test_a_verdict_badly_written_is_still_the_last_word_of_its_role() -> None:
    for body in ("**Verdict: Blocked — #17 — by scrumia-tech**", "Verdict: Blocked - #17 - by scrumia-tech",
                 "**Verdict**: Blocked — #17 — by scrumia-tech", "__Verdict__: Blocked — #17 — by scrumia-tech", "Verdict : Blocked — #17 — by scrumia-tech",
                 "Verdict: Blocked — #17 — by `scrumia-tech`", "Verdict: Blocked — #17 — by **scrumia-tech**",
                 "## Verdict — Blocked, scrumia-tech", "Verdict: Approved — #17 — by scrumia-tech, except one",
                 "Second reading.\n\n" + said("Blocked"), "verdict: blocked — #17 — by Scrumia-Tech"):
        lines = read(comment(said()), comment(body, at=2))
        check(f"badly written: {body!r}", [line[2:] for line in lines] ==
              [["scrumia-tech", "Approved, this commit"], ["scrumia-tech", UNUSABLE]], lines)


def test_the_last_one_comes_last() -> None:
    check("in order", says(comment(said(), at=2), comment(said("Blocked", commit=OLDER), at=1)) ==
          ["Blocked, another commit", "Approved, this commit"])


def test_an_edited_verdict_approves_nothing() -> None:
    check("edited", says(comment(said(), edited=True)) == ["edited since it was posted"])


def test_the_account_is_the_one_of_the_comment() -> None:
    check("the account", read(comment(said(), who="stranger"))[0][1] == "stranger")


def the_listing() -> str:
    skill = (MODULE / "skills/scrumia-review/SKILL.md").read_text(encoding="utf-8")
    found = re.findall(r"^\{ git [^\n]*log -c .*?\| sort -u$", skill, re.M | re.S)
    if len(found) != 1:
        sys.exit("scrumia-review no longer holds one command that lists the files")
    return found[0]


def test_the_files_listed_hold_what_a_merge_undid_and_what_was_reverted() -> None:
    with tempfile.TemporaryDirectory() as at:
        def git(*args: str) -> None:
            subprocess.run(["git", "-c", "user.name=t", "-c", "user.email=t@t", "-c", "commit.gpgsign=false",
                            "-c", "core.hooksPath=/dev/null", *args], cwd=at, check=True, capture_output=True)

        def commit(name: str, text: str) -> None:
            (Path(at) / name).write_text(text)
            git("add", name)
            git("commit", "-m", name)

        git("init", "-b", "main")
        commit("protected", "before")
        git("switch", "-c", "change")
        commit("reverted", "there")
        git("rm", "reverted")
        git("commit", "-m", "revert")
        git("switch", "main")
        commit("protected", "fixed on the base")
        git("switch", "change")
        git("merge", "-s", "ours", "main", "-m", "keep ours")
        git("update-ref", "refs/remotes/origin/main", "main")
        command = the_listing().replace("<base>", "main").replace("<head>", "change")
        listed = subprocess.run(["sh", "-c", command], cwd=at, check=True, capture_output=True, text=True).stdout.split()
        check("the files listed", listed == ["protected", "reverted"], listed)


def test_a_change_undone_is_listed_with_two_merge_bases() -> None:
    with tempfile.TemporaryDirectory() as at:
        def git(*args: str, day: int = 1) -> str:
            when = f"2026-01-0{day}T00:00:00Z"
            return subprocess.run(["git", "-c", "user.name=t", "-c", "user.email=t@t", "-c", "commit.gpgsign=false",
                                   "-c", "core.hooksPath=/dev/null", *args], cwd=at, check=True, capture_output=True,
                                  text=True, env={**os.environ, "GIT_AUTHOR_DATE": when, "GIT_COMMITTER_DATE": when}
                                  ).stdout.strip()

        def commit(name: str, text: str, day: int) -> str:
            (Path(at) / name).write_text(text)
            git("add", name, day=day)
            git("commit", "-m", name, day=day)
            return git("rev-parse", "HEAD")

        git("init", "-b", "main")
        commit("protected", "before", 1)
        git("switch", "-c", "change")
        git("switch", "main")
        fixed = commit("protected", "fixed on the base", 2)
        git("switch", "change")
        first = commit("a", "a", 3)
        git("switch", "main")
        git("merge", "--no-ff", first, "-m", "take a", day=4)
        git("switch", "change")
        git("merge", "-s", "ours", fixed, "-m", "keep ours", day=5)
        commit("b", "b", 6)
        git("update-ref", "refs/remotes/origin/main", "main")
        command = the_listing().replace("<base>", "main").replace("<head>", "change")
        listed = subprocess.run(["sh", "-c", command], cwd=at, check=True, capture_output=True, text=True).stdout.split()
        check("the files listed with two merge bases", listed == ["b", "protected"], listed)


def test_every_merge_names_the_commit_that_was_read() -> None:
    merges = [line.strip() for file in (ROOT / "plugins").rglob("*.md") if file.name != "CHANGELOG.md"
              for line in file.read_text(encoding="utf-8").splitlines() if line.strip().startswith("gh pr merge")]
    check("a merge is written somewhere", bool(merges))
    for line in merges:
        check("a merge without its commit:", "--match-head-commit" in line, line)


for name, test in list(globals().items()):
    if name.startswith("test_"):
        test()

if FAILURES:
    print(f"{len(FAILURES)} failure(s):", *(f"  - {f}" for f in FAILURES), sep="\n", file=sys.stderr)
    sys.exit(1)
print("All role-verdict checks pass.")
