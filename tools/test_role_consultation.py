#!/usr/bin/env python3
"""Tests that the role-consultation rule stated in #121 is wired into the spec and the skills.

    python3 tools/test_role_consultation.py
"""

import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
FAILURES: list[str] = []


def fail(label: str, msg: str) -> None:
    FAILURES.append(f"{label}: {msg}")


def read(rel: str) -> str:
    p = ROOT / rel
    if not p.exists():
        fail(rel, "missing")
        return ""
    return p.read_text(encoding="utf-8")


RULE = read("plugins/scrumia-github-project/rules/when-a-role-must-be-consulted.md")
BRICK_PATH = "specs/bricks/mechanism/consult-a-role.md"
BRICK = read(BRICK_PATH)
REFINE = read("plugins/scrumia-github-project/skills/scrumia-refine/SKILL.md")
TICKET = read("plugins/scrumia-github-project/skills/scrumia-ticket/SKILL.md")
REVIEW = read("plugins/scrumia-github-project/skills/scrumia-review/SKILL.md")


def assert_in(needle: str, haystack: str, label: str) -> None:
    if needle not in haystack:
        fail(label, f"missing — {needle!r}")


def assert_not_in(needle: str, haystack: str, label: str) -> None:
    if needle in haystack:
        fail(label, f"present — {needle!r}")


# The skills cite the rule the module ships, and that rule cites the spec.
RULE_FILE = "when-a-role-must-be-consulted.md"
for label, text in (("scrumia-refine", REFINE), ("scrumia-ticket", TICKET), ("scrumia-review", REVIEW)):
    assert_in(RULE_FILE, text, f"AC-4 / {label} cites the rule")
assert_in(BRICK_PATH, RULE, "AC-4 / the rule cites the spec")


assert_not_in("Call on the roles when it's useful", REFINE, "AC-1 / refine heading")
assert_in("## Step 4 — Call on the roles whose domain owns the blocker", REFINE, "AC-1 / refine step")
assert_in("The report names the roles consulted", REFINE, "AC-2 / refine report obligation")
assert_in("AC-19", TICKET, "AC-3 / ticket references AC-19")
assert_in("The description names the roles consulted", TICKET, "AC-3 / ticket PR description")
assert_in("AC-20", REVIEW, "AC-3 / review references AC-20")
assert_in("Name which role ran", REVIEW, "AC-3 / review names role that ran")


for ac in ("AC-17", "AC-18", "AC-19", "AC-20", "AC-21"):
    criterion = re.search(rf"^- `[\w-]+` \(\w+\) \[{ac}\](?: proves [^:]+)?: (.+)$", BRICK, re.MULTILINE)
    if not criterion:
        fail(f"AC-5 / criterion {ac}", "missing")
        continue
    for keyword in ("Given ", " when ", " then "):
        assert_in(keyword, criterion[1], f"AC-5 / criterion {ac}")


assert_in("convened once across the pass", BRICK, "AC-6 / one consultation per pass")
assert_in("is asked once", BRICK, "AC-6 / asked once")
assert_in("later ones cite the answer", BRICK, "AC-6 / later tickets cite it")
assert_in("A role is consulted when any of these holds", BRICK, "spec / condition")
for trigger in (
    "ambiguous, missing or contradicted",
    "reaches beyond one feature",
    "interface contract",
    "blocks several tickets",
):
    assert_in(trigger, BRICK, "spec / trigger")
for needle in ("which roles were consulted", "or that no role was needed"):
    assert_in(needle, BRICK, "spec / report obligation")


if FAILURES:
    print(f"{len(FAILURES)} failure(s):", file=sys.stderr)
    for f in FAILURES:
        print(f"  - {f}", file=sys.stderr)
    sys.exit(1)

print("All role-consultation checks pass.")
