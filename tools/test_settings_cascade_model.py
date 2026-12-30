#!/usr/bin/env python3
"""Acceptance tests for `scrumia-pick-model`, which consumes the settings cascade.

AC-18's consuming half, AC-19, AC-20 and AC-21 of
specs/bricks/feature/modular-composition.md, and AC-22 of
specs/bricks/feature/execution-policy.md: a module resolves its configuration through
every layer rather than out of the raw config, the layer decides which
value answers and the shape never does, a key written bare is an absence at any depth, and
a module that cannot resolve stops instead of answering from its own defaults.

Run from the repo root: python3 tools/test_settings_cascade_model.py
Exit code 0 when everything passes, 1 otherwise.
"""

import shutil
import sys

from settings_cascade import (BASE_PROJECT, EXTENDS, MIGRATED_SHAPE, RETIRED_SHAPE, ROOT, TEAMS_KEY, TMP, TRACKER_KEY, as_json, check, run, run_all, write)
from started import started

PICK = started("scrumia-teams/bin/scrumia-pick-model")

# What the tool passes as `--legacy`, kept here so a test asserting on the resolver directly
# cannot drift from what the tool actually asks for.
TEAMS_NEST = "team.execution=execution"


def test_layer_three_reaches_the_policy() -> None:
    """A value only the per-machine layer carries changes what the policy answers."""
    cfg = write("l3.yaml", RETIRED_SHAPE)
    local = write("l3.local.yaml", """settings:
  team:
    execution:
      matrix:
        L: { low: opus }
""")
    code, out, err = run(PICK, ["--scope", "L", "--risk", "low"], cfg)
    answer = as_json(out) or {}
    check("AC-18 baseline: the versioned layer answers sonnet for L/low",
          code == 0 and answer.get("model") == "sonnet", f"{code} {out} {err}")

    code, out, err = run(PICK, ["--scope", "L", "--risk", "low"], cfg, local=local)
    answer = as_json(out) or {}
    check("AC-18 consuming half: the local layer's cell wins for scrumia-pick-model",
          code == 0 and answer.get("model") == "opus", f"{code} {out} {err}")


def test_layer_two_reaches_the_policy() -> None:
    """The migrated shape — each module's keys under its own `params:` — resolves."""
    cfg = write("l2.yaml", MIGRATED_SHAPE)
    code, out, err = run(PICK, ["--scope", "L", "--risk", "medium"], cfg)
    answer = as_json(out) or {}
    check("AC-18: scrumia-pick-model resolves a policy carried only by its own params:",
          code == 0 and answer.get("model") == "opus", f"{code} {out} {err}")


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
    code, out, err = run(PICK, ["--scope", "L", "--risk", "low"], cfg)
    answer = as_json(out) or {}
    check("BR-14 order: params: beat settings: on the identical matrix cell",
          code == 0 and answer.get("model") == "opus", f"{code} {out} {err}")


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
    code, out, err = run(PICK, ["--scope", "L", "--risk", "high"], cfg)
    answer = as_json(out) or {}
    check("BR-13: the policy resolves under a `local:` key too",
          code == 0 and answer.get("model") == "opus", f"{code} {out} {err}")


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

    code, out, err = run(PICK, ["--scope", "XL", "--risk", "low"], cfg)
    answer = as_json(out) or {}
    check("AC-22: an unmigrated `unlabeled` survives beside a migrated matrix",
          code == 0 and answer.get("model") == "opus", f"{code} {out} {err}")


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
    code, out, err = run(PICK, ["--scope", "L", "--risk", "medium"], cfg, local=local)
    answer = as_json(out) or {}
    check("AC-20: and the policy answers the machine's cell, not the repository's",
          code == 0 and answer.get("model") == "sonnet", f"{code} {out} {err}")


def test_a_bare_key_below_the_top_level_does_not_erase_the_layer_beneath() -> None:
    """A null one level down is the same absence as a null at the top.

    A project migrating `execution` one key at a time writes `labels.scope_prefix` bare.
    The configured prefix must survive it, or no ticket matches a scope label and every
    one of them routes to `unlabeled`.
    """
    cfg = write("deepnull.yaml", BASE_PROJECT + f'''modules:
  "{TEAMS_KEY}":
    params:
      execution:
        labels:
          scope_prefix:
        matrix:
          L: {{ medium: opus }}
settings:
  team:
    execution:
      unlabeled: sonnet
      unrated_risk: medium
      labels:
        scope_prefix: "size/"
        risk_prefix: "risk/"
''')
    # Asserted on the value, at the resolver, because that is where the rule now lives —
    # a consumer's warning vocabulary is a side effect of it, not the criterion.
    code, out, err = run(EXTENDS, ["--settings", TEAMS_KEY, "--legacy", TEAMS_NEST], cfg)
    answer = as_json(out) or {}
    check("AC-21: a bare key nested inside a block defers to the layer beneath",
          code == 0
          and (answer.get("execution") or {}).get("labels", {}).get("scope_prefix") == "size/",
          f"{code} {out} {err}")

    code, out, err = run(PICK, ["--scope", "L"], cfg)
    check("AC-21: so the consumer never stands in for it",
          code == 0 and "labels.scope_prefix" not in err, f"{code} {out} {err}")
    check("AC-21: and nothing else is quietly stood in for either",
          code == 0 and "no layer carries" not in err, f"{code} {out} {err}")


def test_nothing_of_a_session_is_needed() -> None:
    """The command reads the layers itself: no resolver can be missing any more."""
    cfg = write("noresolver.yaml", RETIRED_SHAPE)
    code, out, err = run(PICK, ["--scope", "L", "--risk", "medium"], cfg, resolver=False)
    check("the grid answers with no scrumia-extends on PATH",
          code == 0 and (as_json(out) or {}).get("model") == "opus", f"{code} {out} {err}")


def test_settings_that_cannot_be_read_stop_the_tool() -> None:
    cfg = write("unreadable.yaml", BASE_PROJECT + "modules: [scrumia-teams]\n")
    code, out, err = run(PICK, ["--scope", "L", "--risk", "low"], cfg)
    answer = as_json(out) or {}
    check("AC-22: a configuration in no known shape answers no model, and is named",
          code != 0 and answer.get("ok") is False and "model" not in answer
          and "unreadable.yaml" in (answer.get("error") or ""), f"{code} {out} {err}")


def test_a_ticket_that_cannot_be_read_gets_no_model() -> None:
    """The `gh` of these tests always fails: that is not a ticket without labels."""
    code, out, err = run(PICK, ["42"], write("unreadticket.yaml", RETIRED_SHAPE))
    answer = as_json(out) or {}
    check("an unread ticket answers no model, and says what the tracker said",
          code == 1 and answer.get("ok") is False and "model" not in answer
          and "#42" in answer.get("error", "") and "refusing to reach the network" in answer.get("error", ""), f"{code} {out} {err}")


def test_a_ticket_is_read_with_its_labels() -> None:
    tools = TMP / "answers"
    tools.mkdir()
    (tools / "gh").write_text("""#!/bin/sh
case "$*" in "api graphql "*" -f owner=acme -f repo=widgets -F number=42") ;; *) exit 1 ;; esac
echo '{"data": {"repository": {"issue": {"number": 42, "title": "Refund", "projectItems": {"nodes": []},
  "labels": {"nodes": [{"name": "bug"}, {"name": "risk/critical"}, {"name": "scope/S"}]}}}}}'
""", encoding="utf-8")
    (tools / "gh").chmod(0o755)
    code, out, err = run(PICK, ["42"], write("readticket.yaml", RETIRED_SHAPE),
                         extra_env={"PATH": f"{tools}:{EXTENDS.parent}:/usr/bin:/bin"})
    answer = as_json(out) or {}
    check("a ticket is answered from the cell its labels give",
          code == 0 and [answer.get(k) for k in ("issue", "title", "scope", "risk", "model")] == [42, "Refund", "S", "critical", "opus"],
          f"{code} {out} {err}")


def test_the_policy_is_the_one_of_the_module_that_asks() -> None:
    """Another team module publishes the name, and its manifest says nothing of where it is from."""
    team = TMP / "my-team"
    (team / ".claude-plugin").mkdir(parents=True)
    (team / ".claude-plugin" / "plugin.json").write_text('{"name": "my-team"}', encoding="utf-8")
    (team / "bin").mkdir()
    shutil.copy(ROOT / "plugins/scrumia-teams/bin/scrumia-pick-model", team / "bin")
    cfg = write("myteam.yaml", BASE_PROJECT + """modules:
  "local:my-team": { params: { execution: { matrix: { L: { low: opus } } } } }
  "tibs245/scrumia:scrumia-teams": { params: { execution: { matrix: { L: { low: haiku } } } } }
""")
    code, out, err = run(team / "bin" / "scrumia-pick-model", ["--scope", "L", "--risk", "low"], cfg)
    check("the grid of that module answers, not the one of scrumia-teams",
          code == 0 and (as_json(out) or {}).get("model") == "opus", f"{code} {out} {err}")


def test_no_policy_at_all_stops_the_tool() -> None:
    """No layer carries an execution block: an unresolvable grid, not a hole in one."""
    cfg = write("nopolicy.yaml", BASE_PROJECT + "extends:\n  - scrumia-teams\nsettings: {}\n")
    code, out, err = run(PICK, ["--scope", "L", "--risk", "low"], cfg)
    answer = as_json(out) or {}
    check("AC-22: an unresolvable policy answers no model at all",
          code != 0 and answer.get("ok") is False and "model" not in answer,
          f"{code} {out} {err}")
    check("AC-22: and the refusal names the block it looked for",
          "execution" in (answer.get("error") or ""), answer.get("error"))


def test_an_empty_policy_block_is_not_a_policy() -> None:
    """`execution: {}` resolves — and carries no grid, which is AC-22's Given word for word."""
    cfg = write("emptyexec.yaml", BASE_PROJECT + """extends:
  - scrumia-teams
settings:
  team:
    execution: {}
""")
    code, out, err = run(PICK, ["--scope", "L", "--risk", "high"], cfg)
    answer = as_json(out) or {}
    check("AC-22: a resolved but empty execution block answers no model",
          code != 0 and answer.get("ok") is False and "model" not in answer,
          f"{code} {out} {err}")


def test_a_policy_without_its_defaults_says_so() -> None:
    """A grid alone still answers, but the literals standing in for the rest are named."""
    cfg = write("gridonly.yaml", BASE_PROJECT + """extends:
  - scrumia-teams
settings:
  team:
    execution:
      matrix:
        L: { high: opus }
""")
    code, out, err = run(PICK, ["--scope", "L", "--risk", "high"], cfg)
    answer = as_json(out) or {}
    check("AC-22: a grid with no configured defaults answers, and names what stood in",
          code == 0 and answer.get("model") == "opus"
          and "unlabeled" in err and "unrated_risk" in err, f"{code} {out} {err}")


def test_one_configured_prefix_does_not_cover_the_other() -> None:
    """AC-11's project keeps its own labels — and forgets one of the two prefixes."""
    cfg = write("halflabels.yaml", BASE_PROJECT + """extends:
  - scrumia-teams
settings:
  team:
    execution:
      unlabeled: sonnet
      unrated_risk: medium
      labels:
        scope_prefix: "size/"
      matrix:
        L: { medium: opus }
""")
    code, out, err = run(PICK, ["--scope", "L"], cfg)
    check("AC-22: the prefix no layer carries is named, though its sibling was configured",
          code == 0 and "labels.risk_prefix=risk/" in err
          and "labels.scope_prefix" not in err, f"{code} {out} {err}")

    # A key written bare is what migrating one key at a time actually produces: it exists,
    # it holds nothing, and the tool is about to stand in for it.
    bare = write("barelabels.yaml", BASE_PROJECT + """extends:
  - scrumia-teams
settings:
  team:
    execution:
      unlabeled:
      labels:
        scope_prefix:
        risk_prefix: "sev/"
      matrix:
        L: { medium: opus }
""")
    code, out, err = run(PICK, ["--scope", "L"], bare)
    check("AC-22: a key written bare is named too — it exists, and it carries no value",
          code == 0 and "unlabeled=sonnet" in err and "labels.scope_prefix=scope/" in err
          and "labels.risk_prefix" not in err, f"{code} {out} {err}")


def test_a_bare_key_mid_migration_is_absence_not_a_value() -> None:
    """jq's recursive merge propagates an explicit null; a config error must not silently win."""
    cfg = write("nullkey.yaml", BASE_PROJECT + f"""modules:
  "{TEAMS_KEY}":
    params:
      execution:
        unrated_risk:
        matrix:
          L: {{ critical: opus, medium: sonnet }}
settings:
  team:
    execution:
      unrated_risk: critical
""")
    code, out, err = run(PICK, ["--scope", "L"], cfg)
    answer = as_json(out) or {}
    check("AC-22: a key written bare in the migrated shape does not overwrite the base layer",
          code == 0 and answer.get("risk") == "critical" and answer.get("model") == "opus",
          f"{code} {out} {err}")


def test_a_hole_in_the_grid_still_answers() -> None:
    """AC-10 is untouched: a missing *cell* is data, and stays answerable."""
    cfg = write("hole.yaml", RETIRED_SHAPE)
    code, out, err = run(PICK, ["--scope", "XL", "--risk", "low"], cfg)
    answer = as_json(out) or {}
    check("AC-10 unchanged: a grid with no cell for the pair still answers the default",
          code == 0 and answer.get("model") == "sonnet", f"{code} {out} {err}")
    check("AC-22 vs AC-10: the two cases are distinguishable by ok:",
          answer.get("ok") is True, f"{code} {out} {err}")


def test_a_grid_that_descends_the_order_is_said() -> None:
    body = """project:
  repo: "acme/widgets"
settings:
  team:
    execution:
      order: [sonnet, opus, fable]
      matrix:
        S: { low: opus, medium: sonnet }
        M: { low: split_or_opus, medium: split_or_sonnet }
"""
    code, out, err = run(PICK, ["--scope", "S", "--risk", "low"], write("order.yaml", body))
    check("a grid descending the order is warned about, bare cells and fallbacks, and still answers",
          code == 0 and "S/medium (sonnet) is below S/low (opus)" in err
          and "M/medium (sonnet) is below M/low (opus)" in err, f"{code} {out} {err}")
    check("a fallback is never compared with a bare cell", "M/medium (sonnet) is below S/" not in err, err)
    code, out, err = run(PICK, ["--scope", "S", "--risk", "medium"], write("order.yaml", body))
    check("a cell below one it should top is not executed", code != 0 and "not executed" in out + err, f"{code} {out} {err}")
    capped = body.replace("low: opus, medium: sonnet", "low: sonnet, medium: fable").replace("split_or_sonnet", "split_or_fable").replace("      matrix:", "      ceiling: opus\n      matrix:")
    for scope in ("S", "M"):
        code, out, err = run(PICK, ["--scope", scope, "--risk", "medium"], write("capped.yaml", capped))
        check(f"a cell above the ceiling is not executed ({scope})", code != 0 and "above the ceiling" in out + err, f"{code} {out} {err}")
    sound = body.replace("low: opus, medium: sonnet", "low: sonnet, medium: opus").replace("split_or_sonnet", "split_or_opus")
    _, _, err = run(PICK, ["--scope", "S", "--risk", "low"], write("sound.yaml", sound))
    check("a grid climbing the order raises nothing about it", "order" not in err, err)
    _, _, err = run(PICK, ["--scope", "S", "--risk", "low"],
                    write("none.yaml", body.replace("      order: [sonnet, opus, fable]\n", "")))
    check("a grid with no declared order is reported as unchecked", "no capability order" in err, err)


if __name__ == "__main__":
    sys.exit(run_all("Settings cascade — the model choice", [
        test_layer_three_reaches_the_policy,
        test_layer_two_reaches_the_policy,
        test_params_outrank_settings_on_the_same_key,
        test_a_local_source_resolves,
        test_a_partial_migration_keeps_both_halves,
        test_a_stale_local_layer_outranks_a_migrated_repository,
        test_a_bare_key_below_the_top_level_does_not_erase_the_layer_beneath,
        test_nothing_of_a_session_is_needed,
        test_settings_that_cannot_be_read_stop_the_tool,
        test_a_ticket_that_cannot_be_read_gets_no_model,
        test_a_ticket_is_read_with_its_labels,
        test_the_policy_is_the_one_of_the_module_that_asks,
        test_no_policy_at_all_stops_the_tool,
        test_an_empty_policy_block_is_not_a_policy,
        test_a_policy_without_its_defaults_says_so,
        test_one_configured_prefix_does_not_cover_the_other,
        test_a_bare_key_mid_migration_is_absence_not_a_value,
        test_a_hole_in_the_grid_still_answers,
        test_a_grid_that_descends_the_order_is_said,
    ]))
