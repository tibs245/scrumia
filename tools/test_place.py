#!/usr/bin/env python3
"""scrumia-place, the command of plugins/scrumia-solid-principles/, on throwaway projects.

Run from the repo root: python3 tools/test_place.py
Exit code 0 when everything passes, 1 otherwise. No dependencies.
"""

from __future__ import annotations

import json
import os
import subprocess
import sys
import tempfile
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SCRIPT = ROOT / "plugins" / "scrumia-solid-principles" / "bin" / "scrumia-place"

FAILURES: list[str] = []


def check(name: str, ok: bool, detail: object = "") -> None:
    if ok:
        print(f"  ok    {name}")
    else:
        FAILURES.append(name)
        print(f"  FAIL  {name}: {detail}")


def place(files: dict[str, str], *args: str, env: dict | None = None, git: bool = True):
    with tempfile.TemporaryDirectory() as tmp:
        for name, text in files.items():
            path = Path(tmp, name)
            path.parent.mkdir(parents=True, exist_ok=True)
            path.write_text(text, encoding="utf-8")
        if git:
            subprocess.run(["git", "init", "-q"], cwd=tmp, check=True)
        done = subprocess.run([sys.executable, str(SCRIPT), tmp, *args], capture_output=True, text=True,
                              timeout=30, env={**os.environ, **(env or {})})
        return done.returncode, done.stdout, done.stderr


def moves(files: dict[str, str], *args: str) -> dict[str, str]:
    code, out, err = place(files, "--json", *args)
    if code == 2:
        return {"could not run": err}
    return {row["file"]: row["move_to"] for row in json.loads(out)["misplaced"]}


def expect(name: str, files: dict[str, str], wanted: dict[str, str], *args: str) -> None:
    got = moves(files, *args)
    check(name, got == wanted, f"wanted {wanted}, got {got}")


def use(spec: str) -> str:
    return f"import {{ x }} from '{spec}';\n"


expect("beside, a parent's share and a parent using its child are in place",
       {"a/x.ts": "", "a/beside.ts": use("./x"), "a/b/below.ts": use("../x"),
        "c/d/y.ts": "", "c/parent.ts": use("./d/y"), "c/d/own.ts": use("./y")}, {})
expect("used by a neighbour alone, it goes down into it",
       {"a/x.ts": "", "b/u.ts": use("../a/x")}, {"a/x.ts": "b"})
expect("used by two branches, it moves up to their closest common folder",
       {"f/a/x.ts": "", "f/a/own.ts": use("./x"), "f/b/u.ts": use("../a/x")}, {"f/a/x.ts": "f"})
expect("used only inside one child folder, it is too high",
       {"a/x.ts": "", "a/b/u.ts": use("../x"), "a/b/c/v.ts": use("../../x")}, {"a/x.ts": "a/b"})
expect("used inside two child folders, it stays",
       {"x.ts": "", "a/u.ts": use("../x"), "b/u.ts": use("../x")}, {})
expect("an entry and a file nobody uses are never too high",
       {"a/index.ts": "", "a/b/u.ts": use(".."), "a/alone.ts": ""}, {})
expect("a test or a story does not decide where a thing lives",
       {"a/x.ts": "", "a/u.ts": use("./x"), "b/u.test.ts": use("../a/x"), "b/u.spec.tsx": use("../a/x"),
        "tests/u.ts": use("../a/x"), "b/__tests__/u.ts": use("../../a/x"), "b/u.stories.tsx": use("../a/x")}, {})

SHARED = {"ui/button.ts": "", "a/u.ts": use("../ui/button")}
expect("without `generic`, a shared folder is reported", SHARED, {"ui/button.ts": "a"})
SCREENS = {"app/routes.ts": use("../a/Screen") + use("../b/Screen"), "a/Screen.ts": use("../app/router"),
           "b/Screen.ts": use("../app/router"), "app/router.ts": ""}
expect("what puts the parts together does not pull them to it, and what they take from it goes up",
       SCREENS, {"app/router.ts": "."}, "--assembles", "app")
expect("a generic folder is never reported", SHARED, {}, "--generic", "ui/")

for label, line in {
    "import": "import x from '../a/x';",
    "side-effect import": 'import "../a/x";',
    "type import": "import type {\n  T,\n} from '../a/x';",
    "export from": "export * from '../a/x';",
    "dynamic import": "const x = () => import(`../a/x`);",
    "require": "const x = require('../a/x');",
    "a comment inside the call": "const x = () => import(/* a chunk */ '../a/x');",
    ".js naming a .ts": "import x from '../a/x.js';",
}.items():
    expect(f"read: {label}", {"a/x.ts": "", "b/u.ts": line}, {"a/x.ts": "b"})

expect("an import written in a comment or a string is not one",
       {"a/x.ts": "", "b/u.ts": "// import '../a/x'\n/* require('../a/x') */\n"
                                "const s = \"import x from '../a/x'\";\n"}, {})
expect("`//` inside a string opens no comment",
       {"a/x.ts": "", "b/u.ts": "const url = 'http://host'; import '../a/x';"}, {"a/x.ts": "b"})

TSCONFIG = """{
  // the aliases
  "compilerOptions": { /* one */ "paths": { "~/*": ["./src/*"], }, },
}
"""
expect("an alias of the nearest tsconfig is followed, comments and all",
       {"app/tsconfig.json": TSCONFIG, "app/src/a/x.ts": "", "app/src/b/u.ts": use("~/a/x"),
        "tsconfig.json": '{"compilerOptions": {"paths": {"~/*": ["./nowhere/*"]}}}'},
       {"app/src/a/x.ts": "app/src/b"})
expect("aliases come through `extends`",
       {"base.json": '{"compilerOptions": {"paths": {"@/*": ["./*"]}}}', "tsconfig.json": '{"extends": "./base"}',
        "a/x.ts": "", "b/u.ts": use("@/a/x")}, {"a/x.ts": "b"})

expect("circular imports end, and are judged like the others",
       {"a/x.ts": use("../b/y"), "b/y.ts": use("../a/x")}, {"a/x.ts": "b", "b/y.ts": "a"})
expect("ignored, generated and node_modules files use nothing",
       {".gitignore": "out/\n", "a/x.ts": "", "a/u.ts": use("./x"), "out/u.ts": use("../a/x"),
        "node_modules/p/u.js": use("../../a/x"), "b/routes.gen.ts": use("../a/x"),
        "b/made.ts": "// @generated\n" + use("../a/x")}, {})

code, out, _ = place({"a/x.ts": "", "b/u.ts": use("../a/x"), "c/v.ts": use("../a/x")})
check("one line per misplaced file, then the summary, exit 1",
      code == 1 and out.splitlines() == ["a/x.ts: used by 2 files in b, c. Move it to the top folder.",
                                         "3 files read: 1 misplaced."], (code, out))
code, out, _ = place({"a/x.ts": "", "a/main.py": "", "a/style.css": ""})
check("all in place exits 0 and says what was not read",
      code == 0 and "all in place. 2 not read, their language is not known (.css, .py)." in out, (code, out))
code, _, err = place({"x.ts": ""}, git=False, env={"GIT_CEILING_DIRECTORIES": tempfile.gettempdir()})
check("outside git it could not run, exit 2", code == 2 and "git rev-parse" in err, (code, err))
code, _, err = place({"tsconfig.json": "{ nope", "x.ts": ""})
check("an unreadable tsconfig exits 2", code == 2 and "tsconfig.json" in err, (code, err))

# The setting is read through scrumia-extends: a stand-in answers as the real one does.
with tempfile.TemporaryDirectory() as tools:
    fake = Path(tools, "scrumia-extends")
    fake.write_text('#!/bin/sh\ncase "$1" in\n'
                    '  --modules) echo \'[{"key": "o/r:scrumia-solid-principles", "module": "scrumia-solid-principles"}]\' ;;\n'
                    '  --settings) [ "$2" = o/r:scrumia-solid-principles ] && echo "$GENERIC" ;;\n'
                    'esac\n')
    fake.chmod(0o755)
    project = {".scrumia/config.yaml": "", **SHARED}
    path = f"{tools}{os.pathsep}{os.environ['PATH']}"
    code, out, err = place(project, env={"PATH": path, "GENERIC": '{"generic": ["ui"]}'})
    check("`generic` comes from the module's settings", code == 0, (code, out, err))
    code, out, _ = place({".scrumia/config.yaml": "", "app/r.ts": use("../a/S"), "a/S.ts": ""},
                         env={"PATH": path, "GENERIC": '{"assembles": ["app"]}'})
    check("`assembles` comes from the module's settings", code == 0, (code, out))
    for wrong in ('"ui"', "[1]"):
        code, _, err = place(project, env={"PATH": path, "GENERIC": f'{{"generic": {wrong}}}'})
        check(f"`generic: {wrong}` is not a list of folders, exit 2",
              code == 2 and "must be a list of folders" in err, (code, err))

print(f"\n{len(FAILURES)} failed" if FAILURES else "\nall passed")
sys.exit(1 if FAILURES else 0)
