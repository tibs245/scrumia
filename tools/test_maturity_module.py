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


def run(*args: str, board: str | None = None, engine: bool = True) -> tuple[int, str, str]:
    """The command with only these names on its PATH; the engine repeats what it is given."""
    with tempfile.TemporaryDirectory() as tmp:
        def name(what: str, body: str) -> None:
            file = Path(tmp) / what
            file.write_text(f"#!/bin/bash\n{body}\n", encoding="utf-8")
            file.chmod(0o755)
        name("cat", 'exec /bin/cat "$@"')
        if engine:
            name("scrumia-spec", 'echo "$*"; case "$*" in *"--bugs -") cat ;; esac')
        if board is not None:
            name("scrumia-board", board)
        done = subprocess.run(["/bin/bash", str(COMMAND), *args], capture_output=True, text=True,
                              timeout=30, env={**os.environ, "PATH": tmp})
        return done.returncode, done.stdout, done.stderr


def test_the_command() -> None:
    check("it can be run", os.access(COMMAND, os.X_OK))
    answer = '{"ok": true, "since": "2027-01-01T10:00:00Z", "bugs": []}'
    code, out, _ = run("feature/till", "--json", board=f"[ \"$*\" = 'bugs --recent' ] && echo '{answer}'")
    check("the recent bugs reach the engine", (code, out) == (0, f"maturity feature/till --json --bugs -\n{answer}\n"), out)
    _, out, _ = run(board="echo '{\"ok\":false,\"error\":\"no access\"}'; exit 1")
    check("why the tickets could not be read reaches it too", "no access" in out, out)
    for said, board in (("no tracker", None), ("a tracker that says nothing", "exit 1"),
                        ("a tracker that does not know the question", "echo '{\"ok\":true,\"states\":\"open\",\"bugs\":[]}'")):
        code, out, _ = run(board=board)
        check(f"{said}: never read as no bug", code == 0 and json.loads(out.split("\n", 1)[1]).get("ok") is False, out)
    check("--no-bugs leaves the tracker alone", run("--no-bugs", board="echo called >&2")[1:] == ("maturity\n", ""))
    check("a confirmation is passed on", run("confirm", "feature/till", "A.", "Person")[1] == "confirm feature/till A. Person\n")
    check("one without a name is refused", run("confirm", "feature/till")[0] == 2)
    code, _, err = run(engine=False)
    check("a missing engine is said", code == 127 and "scrumia-specs" in err, err)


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
