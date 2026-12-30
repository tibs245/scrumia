#!/usr/bin/env python3
"""Tests for plugins/scrumia-maturity/: what `feature/maturity.documented` and `.templates` ask
is in its folder, and its command reads the tracker without ever taking silence for stability.

Run from the repo root: python3 tools/test_maturity_module.py
Exit code 0 when everything passes, 1 otherwise. No dependencies.
"""

from __future__ import annotations

import json
import os
import re
import subprocess
import sys
import tempfile
from pathlib import Path

from started import started

ROOT = Path(__file__).resolve().parent.parent
PLUGIN = ROOT / "plugins" / "scrumia-maturity"
COMMAND = started("scrumia-maturity/bin/scrumia-maturity")
STUDIO = json.loads((PLUGIN / "studio.json").read_text(encoding="utf-8"))
ASPECTS = ["contracts", "duplication", "security", "observability", "performance", "reliability",
           "maintainability", "personal-data", "accessibility", "errors"]
ASSESSED = re.compile(r"- `(?P<aspect>[a-z0-9-]+)` \((?P<status>[^)]+)\): (?P<said>.+)")

FAILURES: list[str] = []


def check(name: str, ok: bool, detail: str = "") -> None:
    if ok:
        print(f"  ok    {name}")
    else:
        FAILURES.append(f"{name}: {detail}")
        print(f"  FAIL  {name}: {detail}")


def read(path: str) -> str:
    file = PLUGIN / path
    return file.read_text(encoding="utf-8") if file.is_file() else ""


def fingerprint(text: str) -> str:
    """The engine's own (`brick::fingerprint`), so that the example is one it would have written."""
    mark = 0x811C9DC5
    for byte in text.encode():
        mark = ((mark ^ byte) * 0x01000193) & 0xFFFFFFFF
    return f"{mark:08x}"


def test_the_module_documents_itself() -> None:
    setup, levels, tracker = (read(f"guides/{n}.md") for n in ("setting-it-up", "how-levels-are-computed", "without-a-tracker"))
    check("how to set it up", all(f"{a}: " in setup for a in ASPECTS) and "`areas`" in setup)
    check("how each level is computed",
          all(w in levels for w in ("impact × probability", "0 means unknown", "120 hours", "9 or more", "not analysed")))
    check("what is shown without a tracker", "Unknown, with the reason" in tracker)

    passages = dict(re.findall(r"^## `([a-z-]+)`\n(.*?)(?=^## |\Z)", read("guides/what-each-aspect-asks.md"), re.M | re.S))
    french = STUDIO["words"]["fr"]
    check("the ten aspects, in order", list(STUDIO["maturity"]) == ASPECTS, str(list(STUDIO["maturity"])))
    for name, said in STUDIO["maturity"].items():
        passage = passages.get(name, "")
        check(f"{name}: its question, an example and when it is not relevant",
              all(x in passage for x in (said["asks"], "**A rule that answers it**", "**Not relevant**")))
        check(f"{name}: a switch", STUDIO["settings"].get(f"aspects.{name}", {}).get("kind") == "switch")
        check(f"{name}: French words", all(french.get(said[k]) for k in ("title", "asks")))
    check("the areas are a text", STUDIO["settings"]["areas"]["kind"] == "text")

    written = read("guides/the-written-format.md")
    examples = [e for e in re.findall(r"^```markdown\n(.*?)^```$", written, re.M | re.S) if e.startswith("# ")]
    marks = {}
    for example in examples:
        lines = example.split("\n## Assessment\n\n")[1].splitlines()
        assessed = [ASSESSED.fullmatch(x) for x in lines if not x.startswith("- `confirmed`: ")]
        check("each line of the filled example is in the format",
              all(m and m["status"] in ("treated", "ignored", "irrelevant") for m in assessed), str(lines))
        at = "constraint" if "- `protects`" in example else "feature"
        bare = re.sub(r"^- (impact|usage): [1-4]\n", "", example.split("\n## Assessment\n")[0], flags=re.M)
        file = re.search(rf"specs/bricks/({at}/[a-z-]+)\.md", written)
        marks[file[1]] = fingerprint(bare)
    confirmed = re.search(r"^- `confirmed`: .+, \d{4}-\d\d-\d\d\. (.+)\.$", "\n".join(examples), re.M)
    check("the example is confirmed as it reads",
          bool(confirmed) and dict(x.split("@") for x in confirmed[1].split(", ")) == marks, str(marks))

    assessment, bug = read("templates/assessment.md"), read("templates/bug.md")
    lines = [ASSESSED.fullmatch(x) for x in assessment.split("## Assessment\n\n")[-1].splitlines()]
    check("a template for an assessment: both levels, then a line for each aspect",
          assessment.startswith("- impact: <1 to 4>\n- usage: <1 to 4>\n") and [m and m["aspect"] for m in lines] == ASPECTS)
    check("a template for a bug: its label, its two lines, its feature, what happened",
          re.search(r"labels: bug\n.*^Impact:$\n^Probability:$.*feature/.*## What happened", bug, re.M | re.S) is not None)


def test_nothing_is_required() -> None:
    rows = [r for rows in json.loads(read("extends.json")).values() for r in rows]
    check("every directive is optional", bool(rows) and all(r["when"] == "optional" for r in rows))
    skill = read("skills/scrumia-maturity-assess/SKILL.md")
    said, first = skill.find("**Nothing here is required.**"), skill.find("## Step 1")
    check("the assessing skill says so before its first step", 0 < said < first)
    check("and that nothing is written before a person confirms", 0 < skill.find("**Nothing is written before a person confirms.**") < first)


ASPECTS_ON = """project:
  name: shop
  repo: acme/shop
modules:
  "tibs245/scrumia:scrumia-maturity":
    params:
      aspects:
        security: true
"""
TRACKER = '  "tibs245/scrumia:scrumia-github-project": {}\n'
TILL = """# Pay at the till

- icon: shopping-cart

## Why

- `value`: The customer pays.

## Assessment

- `security` (treated): The till holds no card number. Impact 2, probability 1.
"""
BUG = {"number": 7, "title": "Paid twice", "html_url": "", "state": "open", "created_at": "2999-01-01T00:00:00Z",
       "labels": [{"name": "bug"}], "body": "feature/till\nImpact: 4\nProbability: 4"}


def run(*args: str, gh: str | None = None, other: str | None = None) -> tuple[int, str, str, str]:
    """The command in a project whose tracker is asked through this `gh`; none, no tracker is composed.
    `other` is the `scrumia-board` of another author. What is in the brick afterwards comes last."""
    with tempfile.TemporaryDirectory() as tmp:
        brick = Path(tmp) / "specs" / "bricks" / "feature" / "till.md"
        brick.parent.mkdir(parents=True)
        brick.write_text(TILL, encoding="utf-8")
        config = Path(tmp) / ".scrumia" / "config.yaml"
        config.parent.mkdir()
        config.write_text(ASPECTS_ON + (TRACKER if gh is not None else ""), encoding="utf-8")
        names = Path(tmp) / "names"
        names.mkdir()
        (names / "gh").write_text(f"#!/bin/bash\n{gh or 'exit 1'}\n", encoding="utf-8")
        (names / "gh").chmod(0o755)
        if other is not None:
            (names / "scrumia-board").write_text(f"#!/bin/bash\n{other}\n", encoding="utf-8")
            (names / "scrumia-board").chmod(0o755)
        published = [ROOT / "plugins" / m / "bin" for m in ("scrumia-core", "scrumia-specs", *(["scrumia-github-project"] if gh is not None else []))]
        done = subprocess.run(["/bin/bash", str(COMMAND), *args], capture_output=True, text=True, timeout=30, cwd=tmp,
                              env={**os.environ, "SCRUMIA_MODULE_DIR": str(ROOT / "plugins"),
                                   "PATH": os.pathsep.join(map(str, [names, *published, "/usr/bin", "/bin"]))})
        return done.returncode, done.stdout, done.stderr, brick.read_text(encoding="utf-8")


def test_the_command() -> None:
    check("it can be run", os.access(COMMAND, os.X_OK))
    code, out, err, _ = run("feature/till", "--json", gh=f"echo '{json.dumps([BUG])}'")
    check("the recent bugs reach the engine", code == 0 and json.loads(out)["stability"] == "unstable", out + err)
    code, out, err, _ = run("feature/till", "--json", gh="echo '[]'")
    check("none is stable", code == 0 and json.loads(out)["stability"] == "stable", out + err)
    _, out, _, _ = run("--json", gh="echo 'no access' >&2; exit 1")
    check("why the tickets could not be read reaches it too", "no access" in json.loads(out)["recent"]["unread"], out)
    recent = json.dumps({"ok": True, "since": "2027-01-01T10:00:00Z", "bugs": [{**BUG, "features": ["feature/till"], "impact": 4, "probability": 4}]})
    code, out, err, _ = run("feature/till", "--json", other=f"[ \"$*\" = 'bugs --recent' ] && echo '{recent}'")
    check("a tracker of another author answers in its place", code == 0 and json.loads(out)["stability"] == "unstable", out + err)
    for said, how in (("no tracker", {}), ("a tracker that says nothing", {"gh": "exit 1"}), ("a tracker that is no list", {"gh": "echo '{}'"}),
                      ("another that says nothing", {"other": "exit 1"}),
                      ("another that does not know the question", {"other": "echo '{\"ok\":true,\"states\":\"open\",\"bugs\":[]}'"})):
        code, out, _, _ = run("feature/till", "--json", **how)
        answer = json.loads(out)
        check(f"{said}: never read as no bug", code == 0 and answer["stability"] == "unknown" and bool(answer["unread"]), out)
    code, out, _, _ = run("--no-bugs", gh="echo called >&2; echo '[]'")
    check("--no-bugs leaves the tracker alone", code == 0 and "Stability: The tickets were not read." in out, out)
    code, out, err, brick = run("confirm", "feature/till", "A.", "Person")
    check("a confirmation is passed on", code == 0 and "- `confirmed`: A. Person, " in brick, out + err)
    code, out, err, _ = run("confirm", "feature/till")
    check("one without a name is refused", (code, out) == (2, "") and err.startswith("scrumia-maturity: confirm needs"), err)
    code, out, err, _ = run("feature/till", "feature/other")
    check("so are two bricks", (code, out) == (2, "") and "one brick at a time" in err, err)
    code, out, _, _ = run("--help")
    check("it has its own help", code == 0 and out.startswith("scrumia-maturity [<brick>]"), out)


for name, test in list(globals().items()):
    if name.startswith("test_"):
        print(f"\n{name}")
        test()

if FAILURES:
    print(f"\n{len(FAILURES)} failure(s):")
    for f in FAILURES:
        print(f"  {f}")
    sys.exit(1)

print("\nall green")
