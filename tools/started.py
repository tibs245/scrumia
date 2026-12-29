"""How a test starts a published tool: as what its module ships, or as the binary.

A port runs the tests of its tool both ways, and nothing in them changes but this:

    python3 tools/test_module_check.py                                # what the module ships
    SCRUMIA_AS_BINARY=scrumia-module python3 tools/test_module_check.py   # the binary

SCRUMIA_AS_BINARY takes several names, separated by commas. SCRUMIA_BIN says which binary, the
one Cargo builds in this repository by default. A shell test asks for the path:

    BOARD_SH=$(python3 tools/started.py scrumia-github-project/bin/scrumia-board)
"""

import atexit
import os
import shlex
import shutil
import sys
import tempfile
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
BUILT = ROOT / "studio" / "target" / "debug" / ("scrumia.exe" if os.name == "nt" else "scrumia")

# What `scrumia` is asked in the place of each tool, by where its module keeps it.
WORDS = {
    "scrumia-core/bin/scrumia-extends": ["rules"],
    "scrumia-core/bin/scrumia-accept-module": ["modules", "accept"],
    "scrumia-core/bin/scrumia-module": ["module"],
    "scrumia-core/scripts/compose-status.sh": ["status"],
    "scrumia-core/hooks/place-memory-write.sh": ["hook", "memory-write"],
    "scrumia-specs/bin/scrumia-spec": ["spec"],
    "scrumia-maturity/bin/scrumia-maturity": ["spec", "maturity"],
    "scrumia-github-project/bin/scrumia-board": ["ticket"],
    "scrumia-github-project/hooks/no-state-files.sh": ["hook", "state-files"],
    "scrumia-teams/bin/scrumia-pick-model": ["ticket", "model"],
    "scrumia-solid-principles/bin/scrumia-place": ["code", "place"],
    "scrumia-functional-programming/bin/scrumia-functional-programming-check-vocabulary": ["code", "vocabulary"],
    "scrumia-html-css/bin/detect-vitest.sh": ["detect", "vitest"],
    "scrumia-zod/scripts/detect-boundaries.sh": ["detect", "zod"],
    "scrumia-web-audience/scripts/detect-direct-tracker-calls.sh": ["detect", "web-audience"],
}

# A launcher then finds the binary of this repository, not one installed on the machine.
if BUILT.is_file():
    os.environ.setdefault("SCRUMIA_BIN", str(BUILT))


def binary() -> Path:
    return Path(os.environ.get("SCRUMIA_BIN") or BUILT).resolve()


def started(tool: str, keep: bool = False) -> Path:
    """The file to run for this tool, given as `<module>/<folder>/<name>`.

    `keep` leaves a stand-in behind, for a shell test that runs it once this process is over.
    """
    shipped = ROOT / "plugins" / tool
    # A script retired by its port is not there any more: its tests then start the binary.
    if shipped.is_file() and shipped.name not in os.environ.get("SCRUMIA_AS_BINARY", "").split(","):
        return shipped
    if not binary().is_file():
        sys.exit(f"{binary()} is not there: cargo build --manifest-path studio/Cargo.toml")
    made = Path(tempfile.mkdtemp(prefix="scrumia-started-"))
    if not keep:
        atexit.register(shutil.rmtree, made, ignore_errors=True)
    return stand_in(shipped, WORDS[tool], made)


def stand_in(shipped: Path, words: list[str], made: Path) -> Path:
    """The module again, with this one file replaced: tools look around the place they are run from."""
    folder, module = shipped.parent, shipped.parent.parent
    copy = made / module.name / folder.name
    copy.mkdir(parents=True)
    for beside in (p for p in module.iterdir() if p != folder):
        (copy.parent / beside.name).symlink_to(beside)
    for beside in (p for p in (folder.iterdir() if folder.is_dir() else ()) if p != shipped):
        (copy / beside.name).symlink_to(beside)
    file = copy / shipped.name
    file.write_text(f'#!/bin/sh\nmodule=$(cd -- "${{0%/*}}/.." && pwd)\n'
                    f'exec {shlex.quote(str(binary()))} --called-from "$module" --called-as {shlex.quote(shipped.name)} {shlex.join(words)} "$@"\n', encoding="utf-8")
    file.chmod(0o755)
    return file


if __name__ == "__main__":
    print(started(sys.argv[1], keep=True))
