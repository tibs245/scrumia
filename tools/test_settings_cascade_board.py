#!/usr/bin/env python3
"""Acceptance tests for `scrumia-board`, which consumes the settings cascade.

AC-18's consuming half, AC-19, AC-20 and AC-21 of
specs/bricks/feature/modular-composition.md: a module resolves its configuration through
`scrumia-extends --settings` rather than out of the raw config, the layer decides which
value answers and the shape never does, a key written bare is an absence at any depth, and
a module that cannot resolve stops instead of answering from its own defaults.

Run from the repo root: python3 tools/test_settings_cascade_board.py
Exit code 0 when everything passes, 1 otherwise.
"""

import sys

from settings_cascade import (BASE_PROJECT, EXTENDS, MIGRATED_SHAPE, RETIRED_SHAPE, TEAMS_KEY, TRACKER_KEY, as_json, check, run, run_all, write)
from started import started

BOARD = started("scrumia-github-project/bin/scrumia-board")

# What the tool passes as `--legacy`, kept here so a test asserting on the resolver directly
# cannot drift from what the tool actually asks for.
TRACKER_NEST = "tracker"


def test_layer_three_reaches_the_board() -> None:
    cfg = write("b3.yaml", RETIRED_SHAPE)
    local = write("b3.local.yaml", """settings:
  tracker:
    project_number: 99
""")
    code, out, err = run(BOARD, ["doctor"], cfg, local=local)
    answer = as_json(out) or {}
    check("AC-18 consuming half: the local layer's project number wins for scrumia-board",
          answer.get("project_number") == 99, f"{code} {out} {err}")


def test_layer_two_reaches_the_board() -> None:
    """The migrated shape — each module's keys under its own `params:` — resolves."""
    cfg = write("l2.yaml", MIGRATED_SHAPE)
    code, out, err = run(BOARD, ["doctor"], cfg)
    answer = as_json(out) or {}
    check("AC-18: scrumia-board resolves a board carried only by its own params:",
          answer.get("project_number") == 22 and answer.get("field_id") == "FIELD_PARAMS",
          f"{code} {out} {err}")


def test_params_outrank_settings_on_the_same_key() -> None:
    """BR-14's order, tested where it can actually be observed.

    Both values sit in the *same* shape, so only the layer order decides which wins —
    a fixture whose two values sit in different shapes would be decided by the consumer's
    shape rule instead, and would pass with the cascade's merge order inverted.
    """
    both = RETIRED_SHAPE.replace("extends:\n  - scrumia-teams\n  - scrumia-github-project\n",
                                 f'modules:\n  "{TEAMS_KEY}":\n    params:\n'
                                 '      team:\n        execution:\n          matrix:\n'
                                 '            L: { low: opus }\n'
                                 f'  "{TRACKER_KEY}":\n    params:\n'
                                 '      tracker:\n        project_number: 77\n')
    cfg = write("half.yaml", both)
    code, out, err = run(BOARD, ["doctor"], cfg)
    answer = as_json(out) or {}
    check("BR-14 order: params: beat settings: on the identical key",
          answer.get("project_number") == 77, f"{code} {out} {err}")


def test_a_local_source_resolves() -> None:
    """BR-13 admits `local:` and `shared:`; a key derived from a manifest cannot guess them."""
    cfg = write("local.yaml", BASE_PROJECT + """modules:
  "local:scrumia-teams":
    params:
      execution:
        unlabeled: sonnet
        matrix:
          L: { high: opus }
  "local:scrumia-github-project":
    params:
      project_number: 42
      board: { field_id: "FIELD_LOCAL_SOURCE" }
settings: {}
""")
    code, out, err = run(BOARD, ["doctor"], cfg)
    answer = as_json(out) or {}
    check("BR-13: a module declared from `local:` still resolves its own params:",
          answer.get("project_number") == 42, f"{code} {out} {err}")


def test_a_partial_migration_keeps_both_halves() -> None:
    """One key migrated, the rest not: nothing may fall through to a built-in literal."""
    partial = RETIRED_SHAPE.replace(
        "extends:\n  - scrumia-teams\n  - scrumia-github-project\n",
        f'modules:\n  "{TEAMS_KEY}":\n    params:\n'
        '      execution:\n        matrix:\n          L: { low: opus }\n'
        f'  "{TRACKER_KEY}":\n    params:\n'
        '      board:\n        field_id: "FIELD_MIGRATED"\n'
    ).replace("      unlabeled: sonnet\n", "      unlabeled: opus\n")
    cfg = write("partial.yaml", partial)

    code, out, err = run(BOARD, ["move", "1", "in_progress"], cfg)
    answer = as_json(out) or {}
    check("AC-18: an unmigrated flow and options survive beside a migrated field id",
          code != 0 and "graphql lookup failed" in (answer.get("error") or ""),
          f"{code} {out} {err}")
    code, out, err = run(BOARD, ["doctor"], cfg)
    check("AC-18: and the migrated field id is the one that wins",
          (as_json(out) or {}).get("field_id") == "FIELD_MIGRATED", f"{code} {out} {err}")


def test_a_stale_local_layer_outranks_a_migrated_repository() -> None:
    """The window this ticket closes: layer 3 retired, layer 2 migrated.

    `.scrumia/config.local.yaml` is never committed, so it is never migrated with the
    repository. The consumer must still answer the machine's value — and it would
    answer the repository's if the two shapes were reconciled after the layers merged.
    """
    cfg = write("stale.yaml", MIGRATED_SHAPE)
    local = write("stale.local.yaml", """settings:
  tracker:
    project_number: 42
  team:
    execution:
      matrix:
        L: { medium: sonnet }
""")
    code, out, err = run(BOARD, ["doctor"], cfg, local=local)
    answer = as_json(out) or {}
    check("AC-20: the local layer's retired nest beats the repository's migrated params:",
          answer.get("project_number") == 42, f"{code} {out} {err}")


def test_the_rule_is_layer_order_not_a_shape_preference() -> None:
    """The mirror image: retired in layer 2, current in layer 3. The later layer wins.

    A regression guard, not a defect this pins: here the shape rule and the layer order
    happen to agree, so this case resolved correctly before the normalisation too. It is
    what says the rule is layer order and not "the retired shape always wins" — the
    plausible over-correction, which this case would catch and the stale-local one would
    not.
    """
    cfg = write("mirror.yaml", BASE_PROJECT + f'''modules:
  "{TRACKER_KEY}":
    params:
      tracker:
        project_number: 7
        board: {{ field_id: "FIELD_RETIRED_IN_L2" }}
settings: {{}}
''')
    local = write("mirror.local.yaml", f'''modules:
  "{TRACKER_KEY}":
    params:
      project_number: 42
''')
    code, out, err = run(BOARD, ["doctor"], cfg, local=local)
    answer = as_json(out) or {}
    check("AC-20: layer 3 in the current shape beats layer 2 in the retired one",
          answer.get("project_number") == 42, f"{code} {out} {err}")
    check("AC-20: and what only the retired nest carries still resolves",
          answer.get("field_id") == "FIELD_RETIRED_IN_L2", f"{code} {out} {err}")


def test_within_one_layer_the_current_shape_wins() -> None:
    """Inside a single layer there is no order to read, so the shape decides — and only
    there. This is the rule the consumers applied before, kept and moved."""
    cfg = write("intra.yaml", BASE_PROJECT + f'''modules:
  "{TRACKER_KEY}":
    params:
      project_number: 7
      tracker:
        project_number: 99
        board: {{ field_id: "FIELD_FROM_NEST" }}
settings: {{}}
''')
    code, out, err = run(BOARD, ["doctor"], cfg)
    answer = as_json(out) or {}
    check("AC-20: one layer carrying both shapes answers the current one, key by key",
          answer.get("project_number") == 7, f"{code} {out} {err}")
    check("AC-20: and the retired nest still fills what the current shape does not carry",
          answer.get("field_id") == "FIELD_FROM_NEST", f"{code} {out} {err}")


def test_a_retired_nest_no_layer_carries_resolves_clean() -> None:
    """A finished migration must not be the state that stops every consumer."""
    cfg = write("nonest.yaml", MIGRATED_SHAPE)
    code, out, err = run(EXTENDS, ["--settings", TRACKER_KEY, "--legacy", TRACKER_NEST], cfg)
    answer = as_json(out) or {}
    check("AC-20: naming a nest nothing carries resolves, and exits 0",
          code == 0 and answer.get("project_number") == 22, f"{code} {out} {err}")
    check("AC-20: and it invents no key on that nest's account",
          code == 0 and "tracker" not in answer, f"{code} {out} {err}")

    code, out, err = run(BOARD, ["doctor"], cfg)
    check("AC-19 still holds: doctor reports on a fully migrated project too",
          (as_json(out) or {}).get("checks", {}).get("settings_resolved") is True,
          f"{code} {out} {err}")


def test_a_layer_of_bare_keys_is_not_named_among_those_that_answered() -> None:
    """The provenance names what resolved, never what merely exists."""
    cfg = write("prov.yaml", MIGRATED_SHAPE)
    local = write("prov.local.yaml", """settings:
  tracker:
    project_number:
""")
    code, out, err = run(EXTENDS, ["--settings", TRACKER_KEY, "--legacy", TRACKER_NEST],
                         cfg, local=local)
    answer = as_json(out) or {}
    check("AC-21: a layer carrying only bare keys is not claimed as having answered",
          code == 0 and str(local) not in err, f"{code} {err.strip()}")
    check("AC-21: and the layer beneath is the one that answers",
          answer.get("project_number") == 22, f"{code} {out} {err}")


# A project whose settings cannot be read. The resolver is part of the command, so it cannot be
# missing any more: this is how it fails.
UNRESOLVED = BASE_PROJECT + "extends:\n  - scrumia-github-project\nsettings: nothing that can be read\n"


def test_unresolved_settings_stop_the_tool() -> None:
    """Settings that cannot be read must never mean "use my defaults"."""
    cfg = write("unresolved.yaml", UNRESOLVED)

    # `doctor` is the deliberate exception, covered by its own test below.
    code, out, err = run(BOARD, ["read"], cfg)
    answer = as_json(out) or {}
    check("AC-19: scrumia-board refuses to run when its settings are unresolved, and names the module",
          code != 0 and answer.get("ok") is False
          and f"settings for {TRACKER_KEY} are unresolved" in (answer.get("error") or ""),
          f"{code} {out} {err}")


def test_doctor_diagnoses_rather_than_dies() -> None:
    """The one command whose contract is "tell me what is broken" must survive it."""
    cfg = write("doctor.yaml", UNRESOLVED)
    code, out, err = run(BOARD, ["doctor"], cfg)
    answer = as_json(out) or {}
    check("AC-19: doctor reports the unresolved composition as a failed check",
          answer.get("checks", {}).get("settings_resolved") is False
          and answer.get("ok") is False, f"{code} {out} {err}")
    check("AC-19: and names it as the cause, ahead of the symptoms it produces",
          "are unresolved" in (answer.get("detail") or ""), answer.get("detail"))


def test_doctor_does_not_certify_an_empty_board() -> None:
    """The resolver ran, and no layer carried the board — AC-19's third case."""
    cfg = write("emptyboard.yaml", BASE_PROJECT + "extends:\n  - scrumia-github-project\nsettings: {}\n")
    code, out, err = run(BOARD, ["doctor"], cfg)
    answer = as_json(out) or {}
    check("AC-19: doctor reports settings_resolved false when no layer carries the board",
          answer.get("checks", {}).get("settings_resolved") is False, f"{code} {out} {err}")
    check("AC-19: and says so, rather than reporting a symptom with no cause",
          "no layer of the cascade" in (answer.get("detail") or ""), answer.get("detail"))


def test_the_soft_gate_is_not_environment_settable() -> None:
    """Only the doctor dispatch may lift the gate; the environment may not."""
    cfg = write("softgate.yaml", UNRESOLVED)
    env_extra = {"SOFT_SETTINGS": "yes"}
    code, out, err = run(BOARD, ["find", "1"], cfg, extra_env=env_extra)
    answer = as_json(out) or {}
    check("AC-19: SOFT_SETTINGS from the environment does not let a command past the gate",
          code != 0 and "are unresolved" in (answer.get("error") or ""), f"{code} {out} {err}")


def test_board_settings_gate_before_the_api() -> None:
    """Every board setting resolves through the cascade — including the column mapping."""
    cfg = write("cols.yaml", BASE_PROJECT + "extends:\n  - scrumia-github-project\nsettings: {}\n")
    local = write("cols.local.yaml", """settings:
  tracker:
    project_number: 5
    board:
      field_id: "FIELD_LOCAL"
      flow:
        in_progress: "Doing"
      options:
        Doing: "opt-local"
""")
    code, out, err = run(BOARD, ["move", "1", "in_progress"], cfg, local=local)
    answer = as_json(out) or {}
    error = answer.get("error") or ""
    check("AC-18: project number, field id, flow step and option id all resolve from layer 3",
          code != 0 and "graphql lookup failed" in error, f"{code} {out} {err}")

    code, out, err = run(BOARD, ["move", "1", "in_progress"], cfg)
    answer = as_json(out) or {}
    check("AC-19: without that layer the board names the missing setting, and stops",
          code != 0 and "project_number" in (answer.get("error") or ""), f"{code} {out} {err}")


if __name__ == "__main__":
    sys.exit(run_all("Settings cascade — the board", [
        test_layer_three_reaches_the_board,
        test_layer_two_reaches_the_board,
        test_params_outrank_settings_on_the_same_key,
        test_a_local_source_resolves,
        test_a_partial_migration_keeps_both_halves,
        test_a_stale_local_layer_outranks_a_migrated_repository,
        test_the_rule_is_layer_order_not_a_shape_preference,
        test_within_one_layer_the_current_shape_wins,
        test_a_retired_nest_no_layer_carries_resolves_clean,
        test_a_layer_of_bare_keys_is_not_named_among_those_that_answered,
        test_unresolved_settings_stop_the_tool,
        test_doctor_diagnoses_rather_than_dies,
        test_doctor_does_not_certify_an_empty_board,
        test_the_soft_gate_is_not_environment_settable,
        test_board_settings_gate_before_the_api,
    ]))
