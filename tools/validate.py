#!/usr/bin/env python3
"""Validate the ScrumIA marketplace: the plugin manifest, the specs tree, and what neither.

Every module rule `scrumia-module check` applies is delegated to it, never reimplemented
here. What this gate keeps is what no surface applies — specs/bricks/feature/module-anatomy.md's
BR-5, and main() names each residue where it sits.

Run from the repo root: python3 tools/validate.py
Exit code 0 when everything passes, 1 otherwise. No dependencies.
"""

import json
import os
import re
import subprocess
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import build_features_index as bfi  # noqa: E402

ROOT = Path(__file__).resolve().parent.parent
ERRORS: list[str] = []
WARNINGS: list[str] = []


def error(msg: str) -> None:
    """Gate: use where the check runs clean on this repo's real content, not on principle."""
    ERRORS.append(msg)


def warn(msg: str) -> None:
    """Advisory: use where the check only approximates the property (can false-positive)."""
    WARNINGS.append(msg)


def load_json(path: Path):
    try:
        return json.loads(path.read_text(encoding="utf-8"))
    except FileNotFoundError:
        error(f"{path.relative_to(ROOT)}: missing")
    except json.JSONDecodeError as e:
        error(f"{path.relative_to(ROOT)}: invalid JSON — {e}")
    return None


def frontmatter(path: Path) -> dict[str, str] | None:
    """Parse the minimal YAML frontmatter used by skills and agents."""
    text = path.read_text(encoding="utf-8")
    if not text.startswith("---\n"):
        return None
    end = text.find("\n---", 4)
    if end == -1:
        return None
    fields: dict[str, str] = {}
    for line in text[4:end].splitlines():
        if ":" in line and not line.startswith((" ", "\t")):
            key, _, value = line.partition(":")
            fields[key.strip()] = value.strip()
    return fields


def check_marketplace() -> dict[str, dict]:
    """Marketplace entries and plugin directories must match one to one."""
    market = load_json(ROOT / ".claude-plugin" / "marketplace.json")
    if market is None:
        return {}

    entries = {p.get("name"): p for p in market.get("plugins", [])}
    dirs = {d.name for d in (ROOT / "plugins").iterdir() if d.is_dir()}

    for name in sorted(dirs - entries.keys()):
        error(f"plugins/{name}: present on disk but not registered in marketplace.json")
    for name in sorted(entries.keys() - dirs):
        error(f"marketplace.json: entry '{name}' has no plugins/{name} directory")

    for name, entry in entries.items():
        if name not in dirs:
            continue
        manifest = load_json(ROOT / "plugins" / name / ".claude-plugin" / "plugin.json")
        if manifest is None:
            continue
        if manifest.get("name") != name:
            error(f"plugins/{name}/plugin.json: name '{manifest.get('name')}' != directory")
        # Modules version independently, so only plugin.json can say which side is wrong.
        if manifest.get("version") != entry.get("version"):
            error(
                f"marketplace.json: entry '{name}' says {entry.get('version')} — "
                f"plugins/{name}/plugin.json declares {manifest.get('version')}, "
                f"and it is the authority; fix marketplace.json"
            )
        source = entry.get("source")
        if source != f"./plugins/{name}":
            error(f"marketplace.json: entry '{name}' source '{source}' is not ./plugins/{name}")
        for dep in manifest.get("dependencies", []):
            brought = dep if isinstance(dep, str) else dep.get("name", "")
            elsewhere = "@" in brought or (isinstance(dep, dict) and "marketplace" in dep)
            if not elsewhere and brought not in entries:
                error(f"plugins/{name}: brings '{brought}', which marketplace.json does not carry")
    return entries


def check_module_anatomy() -> None:
    """Delegate to `scrumia-module check`, once per module, per specs/bricks/feature/module-anatomy.md.

    Reached by path, not by the name it publishes: CI runs no harness, so no plugin's bin/
    is on PATH. Branching on `state` and never on the finding list is what keeps a run that
    could not conclude from reading as a clean module.
    """
    tool = ROOT / "plugins" / "scrumia-core" / "bin" / "scrumia-module"
    if not tool.exists():
        error(f"{tool.relative_to(ROOT)}: missing — the gate holds no module rules of its own")
        return
    for plugin_dir in sorted(d for d in (ROOT / "plugins").iterdir() if d.is_dir()):
        # A directory is a module when it declares itself one. Disk disagreeing with
        # marketplace.json is check_marketplace's finding, and is not reported twice.
        if not (plugin_dir / ".claude-plugin" / "plugin.json").exists():
            continue
        rel = plugin_dir.relative_to(ROOT)
        try:
            result = subprocess.run(
                [str(tool), "check", "--json", str(plugin_dir)],
                cwd=str(ROOT), capture_output=True, text=True, timeout=60,
            )
        except Exception as exc:  # noqa: BLE001 - reported, not raised
            error(f"{rel}: scrumia-module failed to run — {exc}")
            continue
        reason = result.stderr.strip() or "no reason given"
        try:
            verdict = json.loads(result.stdout)
        except json.JSONDecodeError:
            error(f"{rel}: scrumia-module returned no verdict (exit {result.returncode}) — {reason}")
            continue
        state, findings = verdict.get("state"), verdict.get("findings") or []
        if state == "clean":
            continue
        if state == "findings" and findings:
            for finding in findings:
                error(f"{rel}/{finding['file']}: {finding['rule']} — {finding['message']}")
            continue
        error(
            f"{rel}: scrumia-module could not conclude — state '{state}', "
            f"exit {result.returncode}: {reason}"
        )


def check_skills() -> None:
    """Every skills/<dir>/SKILL.md needs a frontmatter whose name matches the dir."""
    seen: dict[str, str] = {}
    for skill_md in sorted((ROOT / "plugins").glob("*/skills/*/SKILL.md")):
        rel = skill_md.relative_to(ROOT)
        fields = frontmatter(skill_md)
        if fields is None:
            error(f"{rel}: missing frontmatter")
            continue
        name = fields.get("name")
        description = fields.get("description")
        if not name:
            error(f"{rel}: frontmatter has no name")
        elif name != skill_md.parent.name:
            error(f"{rel}: frontmatter name '{name}' != directory '{skill_md.parent.name}'")
        if not description:
            error(f"{rel}: frontmatter has no description")
        if name:
            if name in seen:
                error(f"{rel}: skill name '{name}' already used by {seen[name]}")
            seen[name] = str(rel)
    for skill_dir in sorted((ROOT / "plugins").glob("*/skills/*/")):
        if not (skill_dir / "SKILL.md").exists():
            error(f"{skill_dir.relative_to(ROOT)}: skill directory without SKILL.md")


def check_agents() -> None:
    for agent_md in sorted((ROOT / "plugins").glob("*/agents/*.md")):
        rel = agent_md.relative_to(ROOT)
        fields = frontmatter(agent_md)
        if fields is None:
            error(f"{rel}: missing frontmatter")
            continue
        for key in ("name", "description"):
            if not fields.get(key):
                error(f"{rel}: frontmatter has no {key}")


def check_commands() -> None:
    """Every commands/<name>.md needs a description, and the names it cites must resolve."""
    known = {p.name for p in (ROOT / "plugins").iterdir() if p.is_dir()}
    known |= {s.parent.name for s in (ROOT / "plugins").glob("*/skills/*/SKILL.md")}
    # A published bin/ name is a hand-off like any other, and rots the same way.
    known |= {b.name for b in (ROOT / "plugins").glob("*/bin/*")}
    for cmd_md in sorted((ROOT / "plugins").glob("*/commands/*.md")):
        rel = cmd_md.relative_to(ROOT)
        fields = frontmatter(cmd_md)
        if fields is None:
            error(f"{rel}: missing frontmatter")
            continue
        if not fields.get("description"):
            error(f"{rel}: frontmatter has no description")
        # A command's whole job is handing off to a skill it names. A typo there sends
        # the agent to something that doesn't exist, and no other check would see it.
        for match in re.finditer(r"`(scrumia-[\w-]+)`", cmd_md.read_text(encoding="utf-8")):
            if match.group(1) not in known:
                error(f"{rel}: references '{match.group(1)}', which is no plugin or skill")


def check_hooks() -> None:
    for hooks_json in sorted((ROOT / "plugins").glob("*/hooks/hooks.json")):
        data = load_json(hooks_json)
        if data is None:
            continue
        text = json.dumps(data)
        for match in re.finditer(r"\$\{CLAUDE_PLUGIN_ROOT\}/([\w./-]+)", text):
            script = hooks_json.parent.parent / match.group(1)
            rel = script.relative_to(ROOT)
            if not script.exists():
                error(f"{hooks_json.relative_to(ROOT)}: references missing file {rel}")
            elif not os.access(script, os.X_OK):
                error(f"{rel}: not executable (chmod +x)")


CANONICAL_BLOB = "https://github.com/tibs245/scrumia/blob/main/"


def check_mods_are_tested() -> None:
    """A hooks module runs inside every session of a project: none ships without a test."""
    for hooks in sorted(ROOT.glob("plugins/*/hooks/hooks.json")):
        if (load_json(hooks) or {}).get("modules") and not list(hooks.parent.glob("*.test.*")):
            error(f"{hooks.relative_to(ROOT)}: names a hooks module and ships no test of it")


def check_doc_links() -> None:
    """Relative markdown links outside plugins/ resolve, and a canonical URL names a file.

    Inside plugins/, resolution and containment are `scrumia-module check`'s. The
    canonical blob URL stays here for every file: it names a file in *this* repository,
    which no module's tree can see, and it is the escape hatch ADR-0018 opens — so it is
    where links rot next if nothing watches it.
    """
    link_re = re.compile(r"\[[^\]]*\]\(([^)#\s]+)(?:#[^)]*)?\)")
    for md in sorted([
        *ROOT.glob("docs/**/*.md"),
        *ROOT.glob("plugins/**/*.md"),
        *ROOT.glob("features/**/*.md"),
        *ROOT.glob("specs/**/*.md"),
        ROOT / "README.md",
    ]):
        rel = md.relative_to(ROOT)
        in_plugin = rel.parts[0] == "plugins"
        for match in link_re.finditer(md.read_text(encoding="utf-8")):
            target = match.group(1)
            if target.startswith(CANONICAL_BLOB):
                cited = ROOT / target[len(CANONICAL_BLOB):]
                if not cited.exists():
                    error(f"{rel}: canonical URL names no file in this repo → {target}")
                continue
            if in_plugin or target.startswith(("http://", "https://", "mailto:")):
                continue
            if target.startswith("${CLAUDE_PLUGIN_ROOT}"):
                error(f"{rel}: ${{CLAUDE_PLUGIN_ROOT}} is not substituted in doc content — use ${{CLAUDE_SKILL_DIR}} → {target}")
                continue
            if target.startswith("${CLAUDE_SKILL_DIR}"):
                error(f"{rel}: uses ${{CLAUDE_SKILL_DIR}} outside a skill directory → {target}")
                continue
            if not (md.parent / target).resolve().exists():
                error(f"{rel}: broken link → {target}")


def check_french_leftovers() -> None:
    """The repo is English-only (site/fr/ excepted): flag leftover French prose."""
    accents = re.compile(r"[àâäçèéêëîïôöùûü]", re.IGNORECASE)
    for md in sorted([*ROOT.glob("docs/**/*.md"), *ROOT.glob("plugins/**/*.md"), ROOT / "README.md"]):
        text = md.read_text(encoding="utf-8")
        hits = accents.findall(text)
        if len(hits) > 3:  # tolerate proper nouns and borrowed words
            warn(f"{md.relative_to(ROOT)}: {len(hits)} accented characters — leftover French?")


def check_composition_drift() -> None:
    """The composition output shown on the site must match the real output from the script.

    The fixture is at tests/fixtures/composition-output.txt and serves as the gate.
    Drifts in .scrumia/config.yaml that aren't reflected here fail CI.
    """
    fixture_path = ROOT / "tests" / "fixtures" / "composition-output.txt"
    if not fixture_path.exists():
        error(f"{fixture_path.relative_to(ROOT)}: fixture missing — run compose-status.sh and commit the output")
        return

    script_path = ROOT / "plugins" / "scrumia-core" / "scripts" / "compose-status.sh"
    if not script_path.exists():
        error(f"{script_path.relative_to(ROOT)}: script missing")
        return

    try:
        result = subprocess.run(
            ["bash", str(script_path)],
            cwd=str(ROOT),
            capture_output=True,
            text=True,
            timeout=5
        )
        real_output = result.stdout
    except subprocess.TimeoutExpired:
        error(f"{script_path.relative_to(ROOT)}: script timed out")
        return
    except Exception as e:
        error(f"{script_path.relative_to(ROOT)}: failed to run — {e}")
        return

    fixture_content = fixture_path.read_text(encoding="utf-8")

    if real_output.strip() != fixture_content.strip():
        error(
            f"{fixture_path.relative_to(ROOT)}: output drifted from the real composition. "
            f"Run 'bash plugins/scrumia-core/scripts/compose-status.sh > tests/fixtures/composition-output.txt' "
            f"to update the fixture."
        )
        return

    # Nobody reads the fixture; the page renders the string below. Gating only
    # the fixture lets the site show a stale composition with the check green.
    for lang in ("en", "fr"):
        page_strings = ROOT / "site" / "i18n" / lang / "index.json"
        try:
            shown = json.loads(page_strings.read_text(encoding="utf-8")).get("install_composition_output")
        except (FileNotFoundError, json.JSONDecodeError) as e:
            error(f"{page_strings.relative_to(ROOT)}: unreadable — {e}")
            continue
        if shown is None:
            error(f"{page_strings.relative_to(ROOT)}: no 'install_composition_output' to check")
        elif shown.strip() != fixture_content.strip():
            error(
                f"{page_strings.relative_to(ROOT)}: 'install_composition_output' does not match "
                f"{fixture_path.relative_to(ROOT)} — the page would show a composition this repo does not have"
            )


def check_extends_tool_runs() -> None:
    """scrumia-extends answers on this repository's own composition.

    Run against $SCRUMIA_MODULE_DIR, never PATH: CI has no harness, so no plugin's
    bin/ is on it. That asymmetry is ADR-0020's, recorded there as accepted.

    This is the only place a `dependencies.jsonl` entry is checked against who actually
    publishes the name and from which source — a question one module's tree cannot
    answer, and which `scrumia-module` declines for exactly that reason. It is narrower
    than the check it replaced: a bare name found on the runner's own PATH satisfies the
    dependency unchecked, and a publisher declaring no repository only notes it.

    `--claims` then holds this repository's own CLAUDE.md to AC-7 of
    specs/bricks/feature/local-extension.md. Green by construction while every module here
    comes from this same repository — gated rather than reasoned about, because the day
    one is declared `shared:` nothing else would notice the file still claiming it.
    """
    tool = ROOT / "plugins" / "scrumia-core" / "bin" / "scrumia-extends"
    if not tool.exists():
        error(f"{tool.relative_to(ROOT)}: missing")
        return
    env = {**os.environ, "SCRUMIA_MODULE_DIR": "plugins", "NO_COLOR": "1"}
    try:
        result = subprocess.run([str(tool), "--check"], cwd=str(ROOT), env=env,
                                capture_output=True, text=True, timeout=60)
    except Exception as exc:  # noqa: BLE001 - reported, not raised
        error(f"{tool.relative_to(ROOT)}: failed to run — {exc}")
        return
    if result.returncode != 0:
        for line in result.stderr.strip().splitlines():
            error(f"scrumia-extends --check: {line}")

    try:
        result = subprocess.run([str(tool), "--claims"], cwd=str(ROOT), env=env,
                                capture_output=True, text=True, timeout=60)
    except Exception as exc:  # noqa: BLE001 - reported, not raised
        error(f"{tool.relative_to(ROOT)} --claims: failed to run — {exc}")
        return
    if result.returncode != 0:
        for line in result.stderr.strip().splitlines():
            error(f"scrumia-extends --claims: {line}")


def check_functional_programming_vocabulary() -> None:
    """scrumia-functional-programming's bin/ vocabulary gate runs against this repo.

    AC-6 of #450: a paradigm module's rule that can only be stated in one language's
    terms is misplaced, and the CI gate is the textual enforcement. The script
    greps the plugin's own rule fragments, skips README.md and the `Verified in:`
    footer lines, and exits non-zero with a one-line message naming each
    occurrence. The plugin ships the script under its own bin/; tools/validate.py
    discovers it the same way scrumia-extends is discovered — by path, not by PATH.
    """
    tool = ROOT / "plugins" / "scrumia-functional-programming" / "bin" / "scrumia-functional-programming-check-vocabulary"
    if not tool.exists():
        # The plugin is optional. A project that does not adopt the paradigm does not
        # need the gate; its absence here is not an error.
        return
    if not os.access(tool, os.X_OK):
        error(f"{tool.relative_to(ROOT)}: not executable (chmod +x)")
        return
    try:
        result = subprocess.run(
            [str(tool)], cwd=str(ROOT), capture_output=True, text=True, timeout=60
        )
    except Exception as exc:  # noqa: BLE001 - reported, not raised
        error(f"{tool.relative_to(ROOT)}: failed to run — {exc}")
        return
    if result.returncode != 0:
        for line in (result.stdout + result.stderr).strip().splitlines():
            error(f"scrumia-functional-programming-check-vocabulary: {line}")


ANGLES_ROOT = (
    ROOT / "plugins" / "scrumia-specs" / "skills" / "scrumia-feature"
    / "references" / "angles"
)
ANGLE_FILES = ["context.md", "template.md", "checklist.md"]


def check_angle_directories() -> None:
    """Every angle ships context.md, template.md and checklist.md, and is in the table.

    An angle with no checklist is one nobody can review; one missing from the
    catalog's table is one no writer will find.
    """
    catalog = ANGLES_ROOT.parent / "catalog.md"
    if not catalog.exists():
        error(f"{catalog.relative_to(ROOT)}: missing — the angle catalog is the entry point")
        return
    listed = set(re.findall(r"\[`([a-z-]+)`\]\(angles/[a-z-]+/context\.md\)", catalog.read_text(encoding="utf-8")))
    on_disk = {d.name for d in ANGLES_ROOT.iterdir() if d.is_dir()}
    for name in sorted(listed - on_disk):
        error(f"references/catalog.md: lists angle '{name}', which has no angles/{name}/ directory")
    for name in sorted(on_disk - listed):
        error(f"references/angles/{name}: on disk but absent from catalog.md's angle table")
    for name in sorted(on_disk):
        for filename in ANGLE_FILES:
            if not (ANGLES_ROOT / name / filename).exists():
                error(f"references/angles/{name}: missing {filename}")


# Referential keys point at an authority that owes nothing back; these do not.
LINK_RECIPROCALS = {
    "Business parent": "Implemented by",
    "Implemented by": "Business parent",
    "Parent": "Children",
    "Children": "Parent",
}
LINK_REFERENTIAL = {"Consumes", "Consumed by", "Defers to", "Authority", "Boundary", "Cited by"}
LINK_KEYS = set(LINK_RECIPROCALS) | LINK_REFERENTIAL

LINKS_SECTION_RE = re.compile(r"^## Links\s*\n(.*?)(?=\n## |\Z)", re.MULTILINE | re.DOTALL)
LINK_BULLET_RE = re.compile(r"^- ([A-Z][A-Za-z ]*?):\s*(.*)$")
BACKTICKED_RE = re.compile(r"`([^`]+)`")


def _feature_links(feature_dir: Path) -> list[tuple[str, list[Path]]]:
    """Parse a feature index's ## Links bullets into (key, resolved feature targets).

    A bullet's continuation lines are folded in, so a path wrapped onto the next
    line still counts. Only targets inside features/ are resolved — an Authority
    line pointing at design/ or docs/ resolves to nothing here by design.
    """
    index_md = feature_dir / "index.md"
    if not index_md.exists():
        return []
    section = LINKS_SECTION_RE.search(index_md.read_text(encoding="utf-8"))
    if not section:
        return []
    bullets: list[tuple[str, str]] = []
    for line in section.group(1).splitlines():
        match = LINK_BULLET_RE.match(line.strip())
        if match:
            bullets.append((match.group(1), match.group(2)))
        elif bullets and line.strip() and not line.strip().startswith("<"):
            bullets[-1] = (bullets[-1][0], bullets[-1][1] + " " + line.strip())
    out: list[tuple[str, list[Path]]] = []
    for key, body in bullets:
        targets = []
        for raw in BACKTICKED_RE.findall(body):
            candidate = ROOT / raw if raw.startswith("features/") else feature_dir / raw
            if (candidate / "index.md").exists():
                targets.append(candidate.resolve())
        out.append((key, targets))
    return out


def check_feature_links() -> None:
    """index.md's links use the fixed keys, and every structural link is declared both ways."""
    declared: dict[Path, list[tuple[str, list[Path]]]] = {}
    for feature_dir in bfi.find_leaf_features(ROOT):
        declared[feature_dir.resolve()] = _feature_links(feature_dir)

    for feature_dir, links in declared.items():
        rel = feature_dir.relative_to(ROOT)
        for key, targets in links:
            if key not in LINK_KEYS:
                error(f"{rel}/index.md: link key '{key}' is outside the fixed set {sorted(LINK_KEYS)}")
                continue
            if key not in LINK_RECIPROCALS:
                continue
            wanted = LINK_RECIPROCALS[key]
            for target in targets:
                back = declared.get(target)
                if back is None:
                    error(f"{rel}/index.md: '{key}' points at {target.relative_to(ROOT)}, which is not a feature")
                    continue
                if not any(k == wanted and feature_dir in t for k, t in back):
                    error(
                        f"{rel}/index.md: '{key}: {target.relative_to(ROOT)}' has no matching "
                        f"'{wanted}' back to {rel} — a structural link is declared on both sides"
                    )


def check_feature_nesting() -> None:
    """A nested feature declares Parent, its parent declares Children.

    Depth is bounded by structure, not by a number: a feature may sit more than
    one level below another when each node carries its own content and the
    relationship is declared on both sides. The structural tests still apply at
    every level — every parent is a feature in its own right, and the Parent:
    link travels with the child. The symmetric declaration of structural links
    is enforced separately in check_feature_links. Grouping directories —
    intermediate folders with children but no content of their own — are
    enforced separately in check_grouping_directories.
    """
    features_root = ROOT / "features"
    for feature_dir in bfi.find_leaf_features(ROOT):
        parent = feature_dir.parent
        if not (parent / "index.md").exists():
            continue  # not nested
        rel = feature_dir.relative_to(ROOT)
        keys = {key for key, _ in _feature_links(feature_dir)}
        if "Parent" not in keys:
            error(f"{rel}/index.md: sits inside {parent.relative_to(features_root)} but declares no 'Parent:' link")


def check_grouping_directories() -> None:
    """No directory under features/ holds children without carrying content of its own.

    A directory with at least one subdirectory but no `index.md` is a grouping
    directory — the format refuses them at any depth. The recognized exceptions
    are structural: the two strata (`features/business/`, `features/app/`) and
    the app level (`features/app/<app>/`). The check complements
    `check_feature_nesting`, which only sees directories that already carry an
    `index.md`.
    """
    features_root = ROOT / "features"
    for dirpath, dirnames, filenames in os.walk(features_root):
        if not dirnames:
            continue
        if "index.md" in filenames:
            continue
        rel = Path(dirpath).relative_to(ROOT)
        parts = rel.parts
        # features/business/ and features/app/ are the two strata — exempt.
        if len(parts) == 2 and parts[0] == "features" and parts[1] in {"business", "app"}:
            continue
        # features/app/<app>/ is the app level inside the app stratum — exempt.
        if len(parts) == 3 and parts[0] == "features" and parts[1] == "app":
            continue
        error(
            f"{rel}: grouping directory — holds children but carries no "
            f"'index.md'; flatten it or make it a full feature"
        )


def check_feature_mandatory_files() -> None:
    """Every leaf feature carries index.md, qa.md, CHANGELOG.md and business.md.

    Per the catalog's existence categories (plugins/scrumia-specs/.../catalog.md):
    all four are unconditional — every feature states its value in business.md.
    """
    for feature_dir in bfi.find_leaf_features(ROOT):
        rel = feature_dir.relative_to(ROOT)
        for name in ["index.md", "qa.md", "CHANGELOG.md", "business.md"]:
            if not (feature_dir / name).exists():
                error(f"{rel}: missing mandatory file {name}")


# #NN with 1-4 digits: repo ticket numbers. 5+ digit runs (#000000) are colour
# literals, not tickets. URLs and "issue NN" spellings are tickets too.
TICKET_REF_RES = [
    re.compile(r"#\d{1,4}\b(?![0-9a-fA-F])"),
    re.compile(r"github\.com/[\w./-]+/(?:issues|pull)/\d+"),
    re.compile(r"\bissues?\s+#?\d+\b", re.IGNORECASE),
]


def check_no_tracker_refs() -> None:
    """A spec cites no ticket: issue/PR numbers live in the tracker and the changelog only."""
    features_root = ROOT / "features"
    for path in sorted(features_root.rglob("*.md")):
        if path.name == "CHANGELOG.md":
            continue
        rel = path.relative_to(ROOT)
        for i, line in enumerate(path.read_text(encoding="utf-8").splitlines(), 1):
            for pattern in TICKET_REF_RES:
                for m in pattern.finditer(line):
                    error(f"{rel}:{i}: ticket reference {m.group(0)} — only CHANGELOG.md cites issues or PRs")


def check_business_value_heading() -> None:
    """Every business.md opens its value: a '## Value' heading with non-empty content."""
    for feature_dir in bfi.find_leaf_features(ROOT):
        path = feature_dir / "business.md"
        if not path.exists():
            continue  # check_feature_mandatory_files already reports this
        rel = path.relative_to(ROOT)
        text = path.read_text(encoding="utf-8")
        m = re.search(r"^## Value\s*\n(.*?)(?=\n## |\Z)", text, re.MULTILINE | re.DOTALL)
        if not m or not m.group(1).strip():
            error(f"{rel}: no '## Value' section with content — every feature states who it is for, "
                  f"what it brings, why it matters, and whether that is measured")


def check_qa_shape() -> None:
    """qa.md carries identified criteria: '### AC-<n>' headings, each with a fenced scenario."""
    for feature_dir in bfi.find_leaf_features(ROOT):
        path = feature_dir / "qa.md"
        if not path.exists():
            continue  # check_feature_mandatory_files already reports this
        rel = path.relative_to(ROOT)
        text = path.read_text(encoding="utf-8")
        headings = re.findall(r"^### (AC-\d+)\b.*$", text, re.MULTILINE)
        if not headings:
            error(f"{rel}: no '### AC-<n>' criterion heading — acceptance criteria carry stable identifiers")
            continue
        sections = re.split(r"^### AC-\d+\b.*$", text, flags=re.MULTILINE)[1:]
        for ac, body in zip(headings, sections):
            if "```" not in body:
                error(f"{rel}: {ac} has no fenced scenario — a criterion is a Given/When/Then that can fail")


GUARDRAIL_BUSINESS_LINES = 200
GUARDRAIL_QA_CRITERIA = 12


def check_splitting_guardrails() -> None:
    """ADR-0004's guardrails, surfaced as warnings so the fourth breach is not silent."""
    for feature_dir in bfi.find_leaf_features(ROOT):
        rel = feature_dir.relative_to(ROOT)
        business = feature_dir / "business.md"
        if business.exists():
            lines = len(business.read_text(encoding="utf-8").splitlines())
            if lines > GUARDRAIL_BUSINESS_LINES:
                warn(f"{rel}/business.md: {lines} lines against the ~{GUARDRAIL_BUSINESS_LINES} splitting guardrail")
        qa = feature_dir / "qa.md"
        if qa.exists():
            count = len(re.findall(r"^### AC-\d+\b", qa.read_text(encoding="utf-8"), re.MULTILINE))
            if count > GUARDRAIL_QA_CRITERIA:
                warn(f"{rel}/qa.md: {count} criteria against the ~{GUARDRAIL_QA_CRITERIA} splitting guardrail")


def check_feature_index_sections() -> None:
    """A leaf index.md's ## headings must be within the set the template declares.

    The allowed set is parsed from the template, never a second hardcoded list —
    so the two cannot drift from each other.
    """
    template_path = ANGLES_ROOT / "index" / "template.md"
    if not template_path.exists():
        error(f"{template_path.relative_to(ROOT)}: missing — cannot determine the index section set")
        return
    heading_re = re.compile(r"^## (.+)$", re.MULTILINE)
    allowed = set(heading_re.findall(template_path.read_text(encoding="utf-8")))
    for feature_dir in bfi.find_leaf_features(ROOT):
        index_md = feature_dir / "index.md"
        if not index_md.exists():
            continue  # check_feature_mandatory_files already reports this
        rel = index_md.relative_to(ROOT)
        for heading in heading_re.findall(index_md.read_text(encoding="utf-8")):
            if heading not in allowed:
                error(f"{rel}: section '{heading}' is not in the template's set {sorted(allowed)}")


def check_feature_files_present() -> None:
    """The 'Files present' table's entries must match the feature's real files, both directions.

    Only markdown table rows count — a line starting with '|' whose first cell is
    backticked. A prose mention of a filename (including the "No `legal.md`: ..."
    absence idiom) is not a row and must not be read as one.
    """
    section_re = re.compile(r"^## Files present\s*\n(.*?)(?=\n## |\Z)", re.MULTILINE | re.DOTALL)
    row_re = re.compile(r"^\|\s*`([^`]+)`\s*\|")
    for feature_dir in bfi.find_leaf_features(ROOT):
        index_md = feature_dir / "index.md"
        if not index_md.exists():
            continue  # check_feature_mandatory_files already reports this
        rel = feature_dir.relative_to(ROOT)
        section = section_re.search(index_md.read_text(encoding="utf-8"))
        listed: set[str] = set()
        if section:
            for line in section.group(1).splitlines():
                match = row_re.match(line.strip())
                if match:
                    listed.add(match.group(1))
        actual = {p.name for p in feature_dir.iterdir() if p.is_file() and p.name != "index.md"}
        for name in sorted(listed - actual):
            error(f"{rel}/index.md: 'Files present' lists '{name}', which is not on disk")
        for name in sorted(actual - listed):
            error(f"{rel}/index.md: '{name}' is on disk but missing from 'Files present'")


def check_global_index_drift() -> None:
    """features/index.md must match tools/build_features_index.py's output, recomputed in memory.

    Same pattern as check_composition_drift: nobody reads the generator's source to
    know if the committed file is current, so the gate recomputes rather than trusts it.
    """
    if not (ROOT / "features").is_dir():
        return  # every feature is composed: `scrumia-spec check` is their gate
    index_path = ROOT / "features" / "index.md"
    if not index_path.exists():
        error(f"{index_path.relative_to(ROOT)}: missing — run python3 tools/build_features_index.py")
        return
    real = bfi.generate_index(ROOT)
    committed = index_path.read_text(encoding="utf-8")
    if real.strip() == committed.strip():
        return
    real_lines = real.splitlines()
    committed_lines = committed.splitlines()
    divergent = next(
        (b for a, b in zip(real_lines, committed_lines) if a != b),
        (committed_lines[len(real_lines):] or real_lines[len(committed_lines):] or [""])[0],
    )
    error(
        f"{index_path.relative_to(ROOT)}: drifted from the generator's output at "
        f"'{divergent}' — run python3 tools/build_features_index.py"
    )


SPEC_CATEGORIES = {"Added", "Changed", "Deprecated", "Removed"}
PLUGIN_CATEGORIES = SPEC_CATEGORIES | {"Fixed", "Security"}
SPEC_ENTRY_FIELDS = {"Issue", "Category", "Breaking"}

ENTRY_HEADING_RE = re.compile(r"^\d{4}-\d{2}-\d{2} — \S")
VERSION_HEADING_RE = re.compile(r"^(?:\[Unreleased\]|\[\d+\.\d+\.\d+\] - \d{4}-\d{2}-\d{2})$")
BULLET_KEY_RE = re.compile(r"^- ([A-Za-z]+):")
PLACEHOLDER_RE = re.compile(r"#NN\b")


def _report_banned_fields(text: str, rel: str) -> None:
    for i, line in enumerate(text.splitlines(), 1):
        if line.startswith("- PR:"):
            error(f"{rel}:{i}: a PR: line — an entry names only what exists when it is written")
        if PLACEHOLDER_RE.search(line):
            error(f"{rel}:{i}: an unfilled #NN placeholder")


def _entries(text: str) -> list[tuple[str, list[str]]]:
    """Split a changelog into (heading, body lines) per '## ' block."""
    blocks: list[tuple[str, list[str]]] = []
    for line in text.splitlines():
        if line.startswith("## "):
            blocks.append((line[3:].strip(), []))
        elif blocks:
            blocks[-1][1].append(line)
    return blocks


def check_spec_changelogs() -> None:
    """A feature's changelog entry names only what exists when it is written."""
    # Every CHANGELOG.md under features/, not only the leaves: an EPIC directory
    # carrying one has the same reader and the same way to rot.
    for path in sorted((ROOT / "features").rglob("CHANGELOG.md")):
        rel = path.relative_to(ROOT)
        text = path.read_text(encoding="utf-8")
        # File-scoped, not entry-scoped: a banned field in the preamble is still on disk.
        _report_banned_fields(text, str(rel))
        entries = _entries(text)
        if not entries:
            error(f"{rel}: no entry — a mandatory file with no content is an unwritten one")
        for heading, body in entries:
            where = f"{rel}: '{heading}'"
            if not ENTRY_HEADING_RE.match(heading):
                error(f"{where}: heading is not 'YYYY-MM-DD — <one-line title>'")
            keys = [m.group(1) for m in map(BULLET_KEY_RE.match, body) if m]
            for required in ("Issue", "Category", "Breaking"):
                if keys.count(required) != 1:
                    error(f"{where}: needs exactly one {required}: line, found {keys.count(required)}")
            for extra in sorted(set(keys) - SPEC_ENTRY_FIELDS):
                error(f"{where}: unknown field '{extra}:' — the entry carries three, and only three")
            for line in body:
                m = BULLET_KEY_RE.match(line)
                if m and m.group(1) == "Category":
                    value = line.split(":", 1)[1].strip()
                    if value not in SPEC_CATEGORIES:
                        error(
                            f"{where}: category '{value}' is not one of "
                            f"{', '.join(sorted(SPEC_CATEGORIES))}"
                        )


def check_plugin_changelogs() -> None:
    """Every shipped module carries a Keep a Changelog file a consumer can read."""
    for plugin_dir in sorted(d for d in (ROOT / "plugins").iterdir() if d.is_dir()):
        # A directory is a module when it declares itself one; plugins/ also holds caches.
        manifest_path = plugin_dir / ".claude-plugin" / "plugin.json"
        if not manifest_path.exists():
            continue
        path = plugin_dir / "CHANGELOG.md"
        if not path.exists():
            error(f"plugins/{plugin_dir.name}: missing CHANGELOG.md")
            continue
        rel = path.relative_to(ROOT)
        text = path.read_text(encoding="utf-8")
        _report_banned_fields(text, str(rel))
        entries = _entries(text)
        if not entries:
            error(f"{rel}: no version section")
        for heading, body in entries:
            where = f"{rel}: '{heading}'"
            if not VERSION_HEADING_RE.match(heading):
                error(f"{where}: heading is not '[<version>] - YYYY-MM-DD' or '[Unreleased]'")
            categories = [line[4:].strip() for line in body if line.startswith("### ")]
            for category in categories:
                if category not in PLUGIN_CATEGORIES:
                    error(
                        f"{where}: category '{category}' is not one of "
                        f"{', '.join(sorted(PLUGIN_CATEGORIES))}"
                    )
            # [Unreleased] is empty until something lands in it; a released version is not.
            if not categories and heading != "[Unreleased]":
                error(f"{where}: no category section — a release states what kind of change it is")
        released = [h for h, _ in entries if h != "[Unreleased]"]
        declared = (load_json(manifest_path) or {}).get("version")
        # The shape being gated buys nothing if the newest section describes an older release.
        if released and declared and not released[0].startswith(f"[{declared}]"):
            error(
                f"{rel}: newest section is '{released[0]}' but plugin.json declares "
                f"{declared} — the changelog cites plugin.json, so add the missing section"
            )
        # A second changelog under the same plugin shadows the one a consumer reads.
        for stray in plugin_dir.rglob("CHANGELOG.md"):
            if stray != path:
                error(
                    f"{stray.relative_to(ROOT)}: a module carries one changelog, at its root — "
                    f"this one shadows {rel}"
                )


def main() -> int:
    check_marketplace()
    check_module_anatomy()

    # Kept under module-anatomy's BR-5: scrumia-module reads no frontmatter, no
    # hooks.json and no changelog.
    check_skills()
    check_agents()
    check_commands()
    check_hooks()
    check_plugin_changelogs()

    check_mods_are_tested()
    check_doc_links()
    check_french_leftovers()
    check_composition_drift()
    check_extends_tool_runs()
    check_functional_programming_vocabulary()
    check_angle_directories()
    check_feature_mandatory_files()
    check_feature_links()
    check_feature_nesting()
    check_grouping_directories()
    check_no_tracker_refs()
    check_business_value_heading()
    check_qa_shape()
    check_splitting_guardrails()
    check_feature_index_sections()
    check_feature_files_present()
    check_global_index_drift()
    check_spec_changelogs()

    for msg in WARNINGS:
        print(f"warning: {msg}")
    for msg in ERRORS:
        print(f"error: {msg}")
    print(f"\n{len(ERRORS)} error(s), {len(WARNINGS)} warning(s)")
    return 1 if ERRORS else 0


if __name__ == "__main__":
    sys.exit(main())
