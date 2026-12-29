"""What the two tests of the settings cascade share: the configurations, and a machine to run on.

`test_settings_cascade_board.py` and `test_settings_cascade_model.py` hold the assertions, one
file for each tool that reads its settings through the cascade. Neither tool reaches the network:
`gh` is a stub that always fails, which is enough, because every assertion is about what happens
*before* the first API call.
"""

import json
import os
import shutil
import subprocess
import tempfile
from pathlib import Path

from started import binary, started

ROOT = Path(__file__).resolve().parent.parent
EXTENDS = started("scrumia-core/bin/scrumia-extends")
EXTENDS_BIN = EXTENDS.parent

FAILURES: list[str] = []
TMP = Path(tempfile.mkdtemp(prefix="scrumia-cascade-"))


def check(name: str, ok: bool, detail: str = "") -> None:
    if ok:
        print(f"  ok    {name}")
    else:
        FAILURES.append(f"{name}{' — ' + str(detail) if detail else ''}")
        print(f"  FAIL  {name}{' — ' + str(detail) if detail else ''}")


def make_bin() -> Path:
    """A PATH holding only what the tools legitimately need — and a `gh` that refuses.

    Built rather than inherited so that "scrumia-extends is not reachable" is a state a
    test can actually create: on a developer's machine the harness has already put it on
    PATH, and a test that trusted the ambient PATH would silently never exercise it.
    """
    binned = TMP / "bin"
    binned.mkdir(exist_ok=True)
    # The system directories join PATH below, so only what may live outside them is
    # linked here — plus `gh`, which is shadowed rather than found.
    for tool in ("jq", "yq", "python3"):
        found = shutil.which(tool)
        if found and not (binned / tool).exists():
            (binned / tool).symlink_to(found)
    stub = binned / "gh"
    stub.write_text("#!/bin/sh\necho 'gh stub: refusing to reach the network' >&2\nexit 1\n")
    stub.chmod(0o755)
    return binned


BIN = make_bin()


def write(name: str, body: str) -> Path:
    path = TMP / name
    path.write_text(body, encoding="utf-8")
    return path


def run(tool: Path, args: list[str], config: Path, local: Path | None = None,
        resolver: bool = True, extra_env: dict[str, str] | None = None):
    # scrumia-extends lives only in a plugin's bin/, so omitting it here is what makes
    # the resolver genuinely unreachable while awk, tr and the rest stay available.
    system = f"{BIN}:/usr/bin:/bin"
    path = f"{EXTENDS_BIN}:{system}" if resolver else system
    env = {
        "PATH": path,
        "HOME": str(TMP),
        "NO_COLOR": "1",
        "SCRUMIA_BIN": str(binary()),
        "SCRUMIA_CONFIG": str(config),
        "SCRUMIA_CONFIG_LOCAL": str(local) if local else str(TMP / "absent.local.yaml"),
    }
    env.update(extra_env or {})
    proc = subprocess.run([str(tool), *args], cwd=ROOT, env=env,
                          capture_output=True, text=True, timeout=60)
    return proc.returncode, proc.stdout, proc.stderr


def as_json(out: str):
    try:
        return json.loads(out)
    except json.JSONDecodeError:
        return None


# --------------------------------------------------------------- the configurations

BASE_PROJECT = """project:
  name: "T"
  repo: "acme/widgets"
"""

MATRIX = """      matrix:
        S:  { low: sonnet, medium: sonnet, high: sonnet, critical: opus }
        L:  { low: sonnet, medium: opus,   high: opus,   critical: opus }
"""

# Layer 1 only, in the shape this repository still ships: `settings.team.execution`.
RETIRED_SHAPE = BASE_PROJECT + """extends:
  - scrumia-teams
  - scrumia-github-project
settings:
  team:
    execution:
      unlabeled: sonnet
      unrated_risk: medium
""" + MATRIX + """  tracker:
    project_number: 11
    board:
      field_id: "FIELD_BASE"
      flow:
        in_progress: "In progress"
      options:
        "In progress": "opt-base"
"""

# The shape ADR-0021 migrates to: each module's own keys under its `params:`.
MIGRATED_SHAPE = BASE_PROJECT + """modules:
  "acme/scrumia:scrumia-teams":
    params:
      execution:
        unlabeled: sonnet
        unrated_risk: medium
""" + MATRIX.replace("      ", "        ") + """  "acme/scrumia:scrumia-github-project":
    params:
      project_number: 22
      board:
        field_id: "FIELD_PARAMS"
        flow:
          in_progress: "In progress"
        options:
          "In progress": "opt-params"
settings: {}
"""


def module_key(module: str) -> str:
    """The key a config must use for this checkout — derived the way the tools derive it."""
    manifest = json.loads((ROOT / "plugins" / module / ".claude-plugin" / "plugin.json").read_text())
    src = manifest.get("repository") or manifest.get("homepage") or ""
    src = src.split("://", 1)[-1].split("/", 1)[-1] if "://" in src else src
    return f"{src.removesuffix('.git').rstrip('/')}:{manifest['name']}"


TEAMS_KEY = module_key("scrumia-teams")
TRACKER_KEY = module_key("scrumia-github-project")
MIGRATED_SHAPE = MIGRATED_SHAPE.replace("acme/scrumia:scrumia-teams", TEAMS_KEY)
MIGRATED_SHAPE = MIGRATED_SHAPE.replace("acme/scrumia:scrumia-github-project", TRACKER_KEY)


def run_all(title: str, tests: list) -> int:
    print(f"{title}\n")
    for test in tests:
        print(f"\n{test.__name__}")
        test()

    shutil.rmtree(TMP, ignore_errors=True)
    if FAILURES:
        print(f"\n{len(FAILURES)} failure(s):")
        for line in FAILURES:
            print(f"  - {line}")
        return 1
    print("\nAll checks passed.")
    return 0
