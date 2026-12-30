#!/usr/bin/env python3
"""Tests the names that start `scrumia`, against mechanism/command-line.

Every file under `bin/` or `scripts/` with a `needs=` line is one, so a tool that is ported is
tested here without being added. A hook is tested apart: without the binary it lets the write
through. The binary itself is tested in studio/cli/tests.

Run from the repo root, once `cargo build --manifest-path studio/Cargo.toml` is done:
python3 tools/test_scrumia_command.py
"""

import json
import os
import re
import subprocess
import sys
import tempfile
from pathlib import Path

from started import WORDS, binary, stand_in

ROOT = Path(__file__).resolve().parent.parent
SPEC = "scrumia-specs/bin/scrumia-spec"
OWN = re.compile(r"\n# This name had a program of its own.*?\nif .*?\n", re.S)
LAUNCHERS = sorted(p for p in ROOT.glob("plugins/*/*/*")
                   if p.is_file() and p.parent.name in ("bin", "scripts")
                   and re.search(r"^needs=", p.read_text(encoding="utf-8"), re.M))
# What each hook is asked about, then files that are none of its business.
HOOKS = {"scrumia-core/hooks/place-memory-write.sh": (".claude/agent-memory/tech/a.md", "src/a.md", ".claude/agent-memory/tech/MEMORY.md"),
         "scrumia-github-project/hooks/no-state-files.sh": ("backlog.md", "src/a.ts", "src/md")}
FAILURES: list[str] = []


def check(name: str, ok: bool, detail: object = "") -> None:
    print(f"  {'ok  ' if ok else 'FAIL'} {name}{'' if ok else f': {detail}'}")
    if not ok:
        FAILURES.append(name)


def run(file: Path, *args: str, path: tuple = (), home: Path = Path("/nowhere"), said: str = "", **env: str) -> tuple[int, str, str]:
    """With nothing from this machine but the folders of the system."""
    folders = os.pathsep.join([*map(str, path), "/usr/bin", "/bin"])
    done = subprocess.run([str(file), *args], cwd=ROOT, input=said, capture_output=True, text=True, timeout=60,
                          env={"PATH": folders, "HOME": str(home), **env})
    return done.returncode, done.stdout, done.stderr


def binary_absent(launcher: Path, tmp: Path) -> None:
    called = tmp / "called"
    stubs = tmp / "stubs"
    stubs.mkdir(exist_ok=True)
    for tool in ("curl", "wget", "cargo", "git", "gh"):
        (stubs / tool).write_text(f"#!/bin/sh\necho {tool} >> '{called}'\n", encoding="utf-8")
        (stubs / tool).chmod(0o755)
    code, out, err = run(launcher, "check", path=(stubs,), home=tmp)
    check("without the binary it exits 127", (code, out) == (127, ""), (code, out))
    check("and says how to install it", "releases/latest" in err and "cargo install" in err, err)
    check("and starts nothing that downloads", not called.exists())
    code, _, err = run(launcher, "check", path=(stubs,), home=tmp, SCRUMIA_BIN="/not/there")
    check("a SCRUMIA_BIN that leads nowhere is named", code == 127 and "/not/there" in err, err)
    name = re.search(r"^name=(.*)$", launcher.read_text(encoding="utf-8"), re.M)
    check("it says its own name", name is not None and name[1] == launcher.name, name)


def found(launcher: Path, tmp: Path) -> None:
    """Asked for a version no binary has, the answer shows who called and what was asked for."""
    module = tmp / launcher.parent.parent.name
    copy = module / launcher.parent.name / launcher.name
    copy.parent.mkdir(parents=True, exist_ok=True)
    copy.write_text(re.sub(r"^needs=\S+", "needs=9999.0.0", launcher.read_text(encoding="utf-8"), flags=re.M), encoding="utf-8")
    copy.chmod(0o755)
    script, there, cargo = tmp / "script", tmp / "there", tmp / "cargo"
    for folder in (script, there, cargo / "bin"):
        folder.mkdir(parents=True, exist_ok=True)
    (script / "scrumia").write_text("#!/bin/sh\necho a script answered\n", encoding="utf-8")
    (script / "scrumia").chmod(0o755)
    for folder in (there, cargo / "bin"):
        if not (folder / "scrumia").exists():
            (folder / "scrumia").symlink_to(binary())
    for where, how in (("in SCRUMIA_BIN", {"SCRUMIA_BIN": str(binary())}),
                       ("on PATH, behind a script of the same name", {"path": (script, there)}),
                       ("in Cargo's folder", {"path": (script,), "CARGO_HOME": str(cargo)})):
        code, out, err = run(copy, "check", **how)
        check(f"the binary is found {where}, and refuses for the module that called it",
              (code, out) == (1, "") and module.name in err and "9999.0.0" in err, (code, out, err))
    code, _, err = run(launcher, "--help", SCRUMIA_BIN=str(binary()))
    check("the binary built here is not too old for it", "or newer" not in err, err)


def same_way(launcher: Path) -> None:
    """The way to the binary is written once in each module, since none may reach into another."""
    way = lambda p: OWN.sub("", p.read_text(encoding="utf-8")).split("here=", 1)[1].split("\nor point", 1)[0]
    check("it looks for the binary as the others do", way(launcher) == way(ROOT / "plugins/scrumia-core/bin/scrumia"))


def hook_without_the_binary(hook: Path, concerned: str, others: list[str], tmp: Path) -> None:
    project = tmp / "project"
    (project / ".scrumia").mkdir(parents=True)
    (project / ".scrumia" / "config.yaml").touch()
    (project / "src").mkdir()

    def asked(file: str, within: Path, launcher: Path = hook, **env: str) -> tuple[int, str, str]:
        written = json.dumps({"transcript_path": "/home/me/.claude/projects/-shop/a.jsonl", "cwd": str(within), "tool_input": {
            "file_path": str(within / file), "content": 'A memory/note.md": {"file_path": "/p/.claude/agent-memory/b.md"}'}})
        return run(launcher, said=written, home=tmp, CLAUDE_PROJECT_DIR=str(within), **env)

    for within in (project, project / "src"):
        code, out, _ = asked(concerned, within)
        why = json.loads(out).get("systemMessage", "") if out else ""
        check("without the binary the write goes through, and the person is told why",
              code == 0 and "is not installed" in why and "#installing-it" in why, (code, out))
    for other in others:
        check(f"it says nothing of {other}", asked(other, project) == (0, "", ""), asked(other, project))
    code, out, _ = run(hook, said=json.dumps({"tool_input": {"file_path": "C:\\shop\\" + concerned.replace("/", "\\")}}), home=tmp, CLAUDE_PROJECT_DIR=str(project))
    check("a path of Windows is read too", code == 0 and "is not installed" in out, out)
    check("nor outside a composition", asked(concerned, tmp) == (0, "", ""))
    # Exit code 2 alone would hold the write back.
    late = tmp / hook.parent.parent.name / "hooks" / hook.name
    late.parent.mkdir(parents=True)
    late.write_text(re.sub(r"^needs=\S+", "needs=9999.0.0", hook.read_text(encoding="utf-8"), flags=re.M), encoding="utf-8")
    late.chmod(0o755)
    code, out, err = asked(concerned, project, late, SCRUMIA_BIN=str(binary()))
    check("a binary too old lets it through too, and says so", (code, out) == (1, "") and "9999.0.0" in err, (code, out, err))
    search = lambda p: p.read_text(encoding="utf-8").split("here=", 1)[1].split("\ndone\n", 1)[0]
    check("it looks for the binary as the others do", search(hook) == search(ROOT / "plugins/scrumia-core/bin/scrumia"))


def two_names() -> None:
    print("scrumia spec answers as scrumia-spec")
    engine = binary().with_name("scrumia-spec")
    for asked in (["help"], [], ["check"], ["check", "--json"], ["list"], ["show", "mechanism/command-line"], ["refund"], ["list", "--no"]):
        check(" ".join(asked) or "no word", run(binary(), "spec", *asked) == run(engine, *asked))
    code, out, err = run(ROOT / "plugins" / SPEC, "list", SCRUMIA_SPEC_BIN=str(engine))
    check("SCRUMIA_SPEC_BIN still answers", code == 0 and "mechanism/command-line" in out, err)
    launcher = ROOT / "plugins" / SPEC
    code, _, _ = run(launcher, "list", SCRUMIA_SPEC_BIN=str(launcher))
    check("SCRUMIA_SPEC_BIN at the launcher itself does not loop", code == 127, code)


def as_the_binary() -> None:
    print("a test may start a tool as the binary")
    with tempfile.TemporaryDirectory() as made:
        for at, (tool, words) in enumerate(WORDS.items()):
            shipped = ROOT / "plugins" / tool
            _, _, err = run(stand_in(shipped, words, Path(made, str(at))), "--help")
            check(f"{shipped.name}: `scrumia {' '.join(words)}` is a command", "unknown command" not in err, err)
        file = stand_in(ROOT / "plugins" / SPEC, ["spec"], Path(made, "asked"))
        check("the binary answers in its place", run(file, "list") == run(binary(), "spec", "list"))


def published() -> None:
    print("each system has its archive, and the documentation one command that installs it")
    systems = {"scrumia-linux-x64.tar.gz", "scrumia-linux-arm64.tar.gz", "scrumia-macos-universal.tar.gz", "scrumia-windows-x64.zip"}
    release = (ROOT / ".github/workflows/release.yml").read_text(encoding="utf-8")
    gathered = re.search(r"for f in (scrumia-.*); do", release)
    check("the release is refused without one of them", gathered is not None and set(gathered[1].split()) == systems, gathered)
    # The window is made by the job `pack` alone.
    arm = re.search(r"\n  command-linux-arm64:\n(.*?)\n  \w", release, re.S)
    check("ARM has a job of its own, without the window", arm is not None and "tauri" not in arm[1] and "arm64" not in release.split("\n  command-linux-arm64:")[0], arm)
    guide = (ROOT / "docs/studio.md").read_text(encoding="utf-8")
    commands = re.findall(r"^.*releases/latest/download/([\w.-]+).*$", guide, re.M)
    check("one command for each system", sorted(commands) == sorted(systems), commands)


def main() -> int:
    if not binary().is_file():
        sys.exit(f"{binary()} is not there: cargo build --manifest-path studio/Cargo.toml")
    check("there are names that start the binary", len(LAUNCHERS) >= 2, LAUNCHERS)
    for launcher in LAUNCHERS:
        print(launcher.relative_to(ROOT / "plugins"))
        with tempfile.TemporaryDirectory() as made:
            tmp = Path(made).resolve()
            binary_absent(launcher, tmp)
            found(launcher, tmp)
        same_way(launcher)
    shipped = {str(p.relative_to(ROOT / "plugins")) for p in ROOT.glob("plugins/*/hooks/*.sh")}
    check("every hook that is a script is tested", shipped == set(HOOKS), shipped)
    for hook, (concerned, *others) in HOOKS.items():
        print(hook)
        with tempfile.TemporaryDirectory() as made:
            hook_without_the_binary(ROOT / "plugins" / hook, concerned, others, Path(made).resolve())
    two_names()
    as_the_binary()
    published()
    print(f"\n{len(FAILURES)} failure(s)" if FAILURES else "\nAll checks passed.")
    return 1 if FAILURES else 0


if __name__ == "__main__":
    sys.exit(main())
