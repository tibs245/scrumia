#!/usr/bin/env python3
"""Build the bilingual static site from one template per page + one string file per language.

    site/templates/<page>.html      the structure, written once
    site/templates/partials/*.html  shared chrome ({{>head}}, {{>header}}, {{>footer}})
    site/i18n/<lang>/common.json    chrome strings (nav, footer, theme)
    site/i18n/<lang>/<page>.json    page strings
    design/tokens.css               the design vocabulary, mirrored into site/assets/

One module page per marketplace plugin is generated on top of that:

    .claude-plugin/marketplace.json     the enumerator and the fact source
    plugins/<name>/skills/*/SKILL.md    the skill list, same
    site/modules.json                   the language-neutral facts the manifest has no field for
    site/templates/module.html          the structure, written once for all of them
    site/i18n/<lang>/modules/<name>.json  the prose, one file per module per language

Output: site/<page>.html (en), site/fr/<page>.html (fr), site/modules/<name>.html,
site/fr/modules/<name>.html, site/assets/tokens.css, plus sitemap.xml.
A key missing in any language, or a page-level key no template reads, fails the build —
that is the anti-divergence guard, both directions.

Run from anywhere: python3 tools/build_site.py
Adding a language = add site/i18n/<lang>/ and one entry to LANGS below.
"""

import html
import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SITE = ROOT / "site"
TPL = SITE / "templates"
I18N = SITE / "i18n"
MARKETPLACE = ROOT / ".claude-plugin" / "marketplace.json"
MODULES_DATA = SITE / "modules.json"
# Real repo's plugins/, bound once — `extends_map_specials` reads it so the
# home page's figure still tracks the live composition under a fixture ROOT (#361).
REAL_PLUGINS_DIR = ROOT / "plugins"
SCRUMIA_CONFIG = ROOT / ".scrumia" / "config.yaml"
TOKENS_SRC = ROOT / "design" / "tokens.css"
TOKENS_OUT = SITE / "assets" / "tokens.css"
REPO_URL = "https://github.com/tibs245/scrumia"
SITE_URL = "https://tibs245.github.io/scrumia/"
PAGES = ["index", "start", "studio", "compose", "workflow", "reference", "about"]
# The two registers #extends draws (#296) — named rather than auto-picked, re-checked
# against the live composition by extends_map_specials on every build.
EXTENDS_FIGURE = {"populated": "implement", "empty": "sprint"}
# The kernel fills no slot either, and the composer does not offer it: it is installed
# unconditionally, and an option that cannot be declined misstates what the shelf is.
KERNEL = "scrumia-core"
LANGS = {
    "en": {"out": SITE, "prefix": "", "root": ""},
    "fr": {"out": SITE / "fr", "prefix": "fr/", "root": "../"},
}

TOKEN = re.compile(r"\{\{([@>]?[A-Za-z0-9_.-]+)\}\}")
ERRORS: list[str] = []


def url_for(lang: str, page: str) -> str:
    base = SITE_URL + LANGS[lang]["prefix"]
    return base if page == "index" else base + page + ".html"


def specials(lang: str, page: str) -> dict[str, str]:
    # `page` is a path relative to the language root, so a nested page has to
    # climb back out of its directory before any relative link resolves.
    up = "../" * page.count("/")
    leaf = page.rsplit("/", 1)[-1]
    sp = {
        "@lang": lang,
        "@root": up + LANGS[lang]["root"],
        "@lroot": up,
        "@canonical": url_for(lang, page),
        "@url_en": url_for("en", page),
        "@url_fr": url_for("fr", page),
        "@to_en": (leaf + ".html") if lang == "en" else up + "../" + page + ".html",
        "@to_fr": (up + "fr/" + page + ".html") if lang == "en" else leaf + ".html",
        "@en_current": ' aria-current="true"' if lang == "en" else "",
        "@fr_current": ' aria-current="true"' if lang == "fr" else "",
        "@releases": f"{REPO_URL}/releases/latest",
    }
    for p in PAGES:
        sp["@cur_" + p] = ' aria-current="page"' if p == page else ""
    return sp


def load_strings(lang: str, page: str) -> dict[str, str]:
    strings: dict[str, str] = {}
    for name in ("common", page):
        path = I18N / lang / f"{name}.json"
        try:
            data = json.loads(path.read_text(encoding="utf-8"))
        except FileNotFoundError:
            ERRORS.append(f"{path.relative_to(ROOT)}: missing")
            continue
        except json.JSONDecodeError as e:
            ERRORS.append(f"{path.relative_to(ROOT)}: invalid JSON — {e}")
            continue
        overlap = strings.keys() & data.keys()
        if overlap:
            ERRORS.append(f"{path.relative_to(ROOT)}: keys already in common.json: {sorted(overlap)}")
        strings.update(data)
    return strings


def render(template: str, strings: dict[str, str], sp: dict[str, str], origin: str, used: set[str]) -> str:
    def include(match: re.Match) -> str:
        name = match.group(1)
        path = TPL / "partials" / f"{name}.html"
        if not path.exists():
            ERRORS.append(f"{origin}: unknown partial {{{{>{name}}}}}")
            return ""
        return path.read_text(encoding="utf-8").rstrip("\n")

    # Partials first (one level is all we use), then tokens.
    template = re.sub(r"\{\{>([A-Za-z0-9_-]+)\}\}", include, template)

    def substitute(match: re.Match) -> str:
        key = match.group(1)
        if key.startswith("@"):
            if key not in sp:
                ERRORS.append(f"{origin}: unknown special {{{{{key}}}}}")
                return ""
            return sp[key]
        if key not in strings:
            ERRORS.append(f"{origin}: missing string '{key}'")
            return ""
        used.add(key)
        value = strings[key]
        # Non-string values (e.g. an object injected into a <script>) render as JSON.
        return value if isinstance(value, str) else json.dumps(value, ensure_ascii=False)

    return TOKEN.sub(substitute, template)


def skill_names(plugin: str) -> list[str]:
    return sorted(p.parent.name for p in (ROOT / "plugins" / plugin).glob("skills/*/SKILL.md"))


def load_modules() -> list[dict]:
    """Enumerate the marketplace's plugins and attach the facts a page needs.

    The manifest is the enumerator: a plugin absent from it has no page, and a
    page has no fact the manifest doesn't carry — except the two the schema has
    no field for, which site/modules.json owns alone.
    """
    try:
        market = json.loads(MARKETPLACE.read_text(encoding="utf-8"))
    except (FileNotFoundError, json.JSONDecodeError) as e:
        ERRORS.append(f"{MARKETPLACE.relative_to(ROOT)}: unreadable — {e}")
        return []
    try:
        extra = json.loads(MODULES_DATA.read_text(encoding="utf-8"))
    except (FileNotFoundError, json.JSONDecodeError) as e:
        ERRORS.append(f"{MODULES_DATA.relative_to(ROOT)}: unreadable — {e}")
        return []

    # JSON has no comments: an underscore key is how the file documents itself.
    extra = {k: v for k, v in extra.items() if not k.startswith("_")}
    entries = [p for p in market.get("plugins", []) if p.get("name")]
    named = {p["name"] for p in entries}
    rel = MODULES_DATA.relative_to(ROOT)
    for name in sorted(named - extra.keys()):
        ERRORS.append(f"{rel}: no entry for plugin '{name}'")
    for name in sorted(extra.keys() - named):
        ERRORS.append(f"{rel}: entry '{name}' is not a plugin of the marketplace")

    seen: dict[str, str] = {}
    modules = []
    for entry in entries:
        name = entry["name"]
        data = extra.get(name)
        if not isinstance(data, dict):
            if name in extra:
                ERRORS.append(f"{rel}: '{name}' is not an object")
            continue
        emoji = data.get("emoji")
        if not emoji:
            ERRORS.append(f"{rel}: '{name}' declares no emoji")
        elif emoji in seen:
            ERRORS.append(f"{rel}: '{name}' reuses the emoji of '{seen[emoji]}'")
        else:
            seen[emoji] = name
        skills = skill_names(name)
        # A Claude Code mod is hooks, not skills: it has no SKILL.md to list.
        if not skills and not (ROOT / "plugins" / name / "hooks" / "hooks.json").exists():
            ERRORS.append(f"plugins/{name}: no skills/*/SKILL.md to list")
        # AC-13's editorial names, checked against `named` like the emoji already is.
        pairs_with = data.get("pairs_with") or []
        if not isinstance(pairs_with, list):
            ERRORS.append(f"{rel}: '{name}' pairs_with is not a list")
            pairs_with = []
        for other in pairs_with:
            if other == name:
                ERRORS.append(f"{rel}: '{name}' names itself in pairs_with")
            elif other not in named:
                ERRORS.append(f"{rel}: '{name}' pairs_with '{other}', which is not a plugin of the marketplace")
        modules.append({
            "name": name,
            "emoji": emoji or "",
            "slot": data.get("slot") or "",
            "group": data.get("group") or "",
            "mod": not skills,
            "version": entry.get("version", ""),
            "tags": entry.get("tags", []),
            "skills": skills,
            "pairs_with": [o for o in pairs_with if isinstance(o, str) and o in named and o != name],
        })
    return modules


def label(labels: dict, key: str) -> str:
    if key not in labels:
        ERRORS.append(f"common.json: missing '{key}'")
    return labels.get(key, "")


def module_specials(module: dict, labels: dict[str, str]) -> dict[str, str]:
    """Manifest facts, injected as specials so no page can restate them by hand.

    Every fact here comes from marketplace.json or the skills tree — authored in
    this repo and gated by tools/validate.py today, but escaped anyway (#71):
    a fact heading into markup or an href attribute stays escaped the day the
    marketplace takes an outside contribution, instead of becoming a hole then.

    An empty slot is a stated fact, not a blank — and the only one of these that
    needs a word rather than a slug, hence the chrome string.
    """
    name = html.escape(module["name"])
    if module["slot"]:
        slot = f"<code>{html.escape(module['slot'])}</code>"
    else:
        slot = labels.get("mod_no_slot", "")
        if "mod_no_slot" not in labels:
            ERRORS.append(f"common.json: 'mod_no_slot' is needed by '{module['name']}', which fills none")
    if module["skills"]:
        skills_html = "".join(f"<li><code>{html.escape(s)}</code></li>" for s in module["skills"])
    else:
        skills_html = f"<li>{labels.get('mod_no_skills', '')}</li>"
        if "mod_no_skills" not in labels:
            ERRORS.append(f"common.json: 'mod_no_skills' is needed by '{module['name']}', which ships no skill")
    return {
        "@mod_name": name,
        "@mod_emoji": html.escape(module["emoji"]),
        "@mod_slot": slot,
        "@mod_version": html.escape(module["version"]),
        "@mod_tags": " ".join(f"<li>{html.escape(t)}</li>" for t in module["tags"]),
        "@mod_skills": skills_html,
        "@mod_install": f"/plugin install {name}@scrumia",
        "@mod_source": f"{REPO_URL}/tree/main/plugins/{name}",
    }


def module_link_specials(modules: list[dict]) -> dict[str, str]:
    """One `@modlink_<name>` per module — the URL a card links to, computed once
    per module name rather than hand-typed per card in the template (#70)."""
    return {f"@modlink_{m['name']}": f"modules/{m['name']}.html" for m in modules}


# A module page is always one level below its language root — the same `@lroot`.
MODULE_PAGE_UP = "../"


def _conn_link(name: str, link_specials: dict[str, str]) -> str:
    return f'{MODULE_PAGE_UP}{link_specials[f"@modlink_{name}"]}'


def module_connections_html(name: str, regs: dict, dirs: dict, link_specials: dict, labels: dict) -> str:
    """AC-12: what `name` mechanically connects to — every row derived from the
    marketplace-wide `registers.json`/`extends.json` walk, never hand-typed. A
    register opened with no contributor still gets a row (BR-1: an empty register
    is an answer, not a gap); a module opening and extending nothing gets no
    section at all, rather than a heading standing over an empty table."""
    opens = sorted(reg for reg, info in regs.items() if info["module"] == name)
    contributes = sorted({reg for reg, ds in dirs.items() if any(d["module"] == name for d in ds)})
    if not opens and not contributes:
        return ""

    rows = []
    dir_opens = label(labels, "conn_dir_opens")
    dir_contributes = label(labels, "conn_dir_contributes")
    no_contrib = label(labels, "conn_no_contribution")
    for reg in opens:
        contributors = sorted({d["module"] for d in dirs.get(reg, [])})
        if not contributors:
            rows.append((reg, dir_opens, f'<span class="conn-none">{html.escape(no_contrib)}</span>'))
            continue
        for c in contributors:
            rows.append((reg, dir_opens, f'<a href="{_conn_link(c, link_specials)}"><code>{html.escape(c)}</code></a>'))
    for reg in contributes:
        opener = regs.get(reg, {}).get("module")
        if opener is None:
            ERRORS.append(f"plugins/{name}/extends.json: '{reg}' is opened by no module of the marketplace")
            continue
        rows.append((reg, dir_contributes,
                     f'<a href="{_conn_link(opener, link_specials)}"><code>{html.escape(opener)}</code></a>'))

    body = "".join(f"<tr><td><code>{html.escape(reg)}</code></td><td>{html.escape(direction)}</td>"
                    f"<td>{cell}</td></tr>" for reg, direction, cell in rows)
    return (
        '<section id="plugs-into">\n'
        f'  <h2>{html.escape(label(labels, "mod_h_plugs_into"))}</h2>\n'
        '  <div class="table-wrap">\n'
        '    <table>\n'
        f'      <thead><tr><th>{html.escape(label(labels, "th_conn_register"))}</th>'
        f'<th>{html.escape(label(labels, "th_conn_direction"))}</th>'
        f'<th>{html.escape(label(labels, "th_conn_module"))}</th></tr></thead>\n'
        f'      <tbody>{body}</tbody>\n'
        '    </table>\n'
        '  </div>\n'
        '</section>'
    )


def module_pairs_html(lang: str, module: dict, page_strings: dict, labels: dict,
                       link_specials: dict) -> tuple[str, set[str]]:
    """AC-13: the editorial "goes well with" — `pairs_with` in `site/modules.json`
    says who (validated in `load_modules`), this module's own `pairs_with` prose
    says why. Read directly rather than through a bare `{{token}}`: the section
    has to vanish entirely for a module with nothing to say, which a template with
    no conditionals can't do — so the anti-divergence check that guards every
    other page string is replicated here by hand, for this one key."""
    pairs_with = module["pairs_with"]
    if not pairs_with:
        return "", set()
    situation = page_strings.get("pairs_with")
    if not situation:
        ERRORS.append(f"site/i18n/{lang}/modules/{module['name']}.json: missing 'pairs_with' — "
                       f"site/modules.json names a complement for this module")
        return "", set()
    links = ", ".join(f'<a href="{_conn_link(o, link_specials)}"><code>{html.escape(o)}</code></a>'
                       for o in pairs_with)
    return (
        '<section id="pairs-with">\n'
        f'  <h2>{html.escape(label(labels, "mod_h_pairs"))}</h2>\n'
        f'  <p>{situation} {links}.</p>\n'
        '</section>'
    ), {"pairs_with"}


# The shelves of the catalogue, in reading order; a module names its own in site/modules.json.
GROUPS = ("project", "language", "library", "craft", "session")


def module_cards(lang: str, modules: list[dict], link_specials: dict[str, str]) -> dict[str, str]:
    """The catalogue: one card per module of the marketplace, with the sentence its own page opens on."""
    labels = load_common(lang)
    for m in modules:
        if m["group"] not in GROUPS:
            ERRORS.append(f"site/modules.json: '{m['name']}' stands on no known shelf ('{m['group']}')")
    out = []
    for group in GROUPS:
        cards = []
        for m in (m for m in modules if m["group"] == group):
            name = html.escape(m["name"])
            note = (label(labels, "mod_slot_base") if m["name"] == KERNEL
                    else label(labels, "mod_experimental") if m["mod"] else html.escape(m["slot"]))
            cards.append(
                '    <article class="mod">\n'
                f'      <span class="mod-ico" aria-hidden="true">{html.escape(m["emoji"])}</span>\n'
                f'      <a class="mod-name" href="{link_specials[f"@modlink_{m['name']}"]}">{name}</a>\n'
                f'      <p class="mod-desc">{html.escape(load_module_json(lang, m["name"]).get("tagline", ""), quote=False)}</p>\n'
                + (f'      <span class="mod-slot">{note}</span>\n' if note else "")
                + '    </article>')
        if cards:
            out.append(f'  <h3>{label(labels, f"mods_g_{group}")}</h3>\n  <div class="modules summon">\n'
                       + "\n".join(cards) + "\n  </div>")
    return {"@mod_cards": "\n\n".join(out)}


def composer_additions(lang: str, modules: list[dict]) -> dict[str, str]:
    """The `#composer` additions shelf (#298): one option per module that fills no slot.

    Derived from `site/modules.json`'s `slot`, never listed in the template. The
    condition is the shape — *fills no slot* — so the thirteenth module appears here
    the day it is added, and a hand-written list that would have to be remembered
    does not exist to go stale. Each option's value is the module's own name, which
    is what lets `composer.js` hold no table of these either.

    The description is the module page's own `tagline`, so a module offered here has
    prose by construction: `module.html` already fails the build without it.
    """
    offered = [m for m in modules if not m["slot"] and m["name"] != KERNEL]
    opts = []
    for module in offered:
        name = module["name"]
        tagline = load_module_json(lang, name).get("tagline", "")
        if not tagline:
            ERRORS.append(f"site/i18n/{lang}/modules/{name}.json: missing 'tagline' — "
                          f"the composer's additions shelf offers '{name}', which fills no slot")
        opts.append(
            '        <label class="opt opt-add">\n'
            f'          <input type="checkbox" name="c-add" value="{html.escape(name)}">\n'
            f'          <b>{html.escape(name)}</b><span>{html.escape(tagline)}</span>\n'
            '        </label>'
        )
    return {"@comp_add_options": "\n".join(opts)}


def declared_modules(cfg: dict) -> list[str]:
    """The module names a composition declares, in the shape precedence
    `specs/bricks/feature/modular-composition.md` fixes: `modules:` is read when
    present, the retired `extends:` otherwise.

    Testing only for `extends:` is the failure that precedence exists to prevent —
    a config on `modules:` would resolve to zero modules here, the build would
    still exit 0, and every register the figure draws would go empty. An empty
    register is an answer under BR-1, so nothing would look wrong.

    The table's older `composition:`/`practices:` row is deliberately not read:
    this repository's own config has never carried it, and `scrumia-extends` is
    where a file that does gets read and warned about.
    """
    if "modules" in cfg:
        # A key is `<source>:<module>`, split at the last colon (ADR-0021).
        return [key.rsplit(":", 1)[-1] for key in (cfg.get("modules") or {})]
    return list(cfg.get("extends") or [])


def load_composition() -> dict:
    """What this project declares, read from `.scrumia/config.yaml` — the same
    source `scrumia-extends` reads, so the figure never names a module this
    composition does not actually run."""
    try:
        import yaml
    except ImportError:
        ERRORS.append("PyYAML not installed — cannot read .scrumia/config.yaml for the extends map")
        return {}
    try:
        cfg = yaml.safe_load(SCRUMIA_CONFIG.read_text(encoding="utf-8")) or {}
    except FileNotFoundError:
        ERRORS.append(f"{SCRUMIA_CONFIG.relative_to(ROOT)}: missing")
        return {}
    except yaml.YAMLError as e:
        ERRORS.append(f"{SCRUMIA_CONFIG.relative_to(ROOT)}: invalid YAML — {e}")
        return {}
    return cfg


def load_project_modules() -> list[str]:
    return declared_modules(load_composition())


def read_json_object(path: Path) -> dict:
    """A module's own `registers.json` or `extends.json`. Malformed is reported, not
    read as empty — a typo in an extension must not ship as a silent "contributes
    nothing" (mirrors `scrumia-extends`' own `read_json`)."""
    if not path.exists():
        return {}
    try:
        data = json.loads(path.read_text(encoding="utf-8"))
    except json.JSONDecodeError as e:
        ERRORS.append(f"{path.relative_to(ROOT)}: invalid JSON — {e}")
        return {}
    if not isinstance(data, dict):
        ERRORS.append(f"{path.relative_to(ROOT)}: not a JSON object")
        return {}
    return data


def load_extends_map(module_names, plugins_root: Path | None = None) -> dict:
    """The registers `module_names` open and extend, walked directly from
    `plugins/*/registers.json` and `extends.json` rather than shelled out to
    `scrumia-extends`: a build has no guarantee of a PATH carrying every module's
    `bin/`, which is a harness feature (ADR-0018), not a build-time one.

    The default tracks `ROOT` at call time — the same pattern `skill_names`
    uses — so a test that reassigns `ROOT` to a fixture tree reads the fixture,
    not the value the module saw at import (#361, AC-14). Callers that need the
    real repo regardless of fixture context pass `REAL_PLUGINS_DIR` explicitly.

    `module_names` decides the scope: the project's own composition for the home
    page's #extends figure, every marketplace plugin for a module page's AC-12 —
    reading the former for the latter would leave the seven modules this project
    doesn't run showing no connection while their own files declare one (#297)."""
    if plugins_root is None:
        plugins_root = ROOT / "plugins"
    registers: dict[str, dict] = {}
    directives: dict[str, list[dict]] = {}
    for name in module_names:
        root = plugins_root / name
        for reg, info in read_json_object(root / "registers.json").items():
            registers[reg] = {"module": name, "skill": info.get("skill", "")}
        for reg, rows in read_json_object(root / "extends.json").items():
            if not isinstance(rows, list):
                ERRORS.append(f"plugins/{name}/extends.json: '{reg}' is not a list of directives")
                continue
            for row in rows:
                if not isinstance(row, dict):
                    ERRORS.append(f"plugins/{name}/extends.json: a '{reg}' entry is not an object")
                    continue
                directives.setdefault(reg, []).append({
                    "module": name,
                    "name": row.get("name", "(unnamed)"),
                    "summary": row.get("summary", ""),
                })
    return {"registers": registers, "directives": directives}


def extends_map_specials() -> dict[str, str]:
    """The `#extends` section's figure and table (#296): one populated register, one
    empty one. Both are re-verified against the live composition on every build —
    AC-2 (nothing invented) and AC-3 (the empty case is genuine) are guarded by the
    same check that produces the copy, so a composition drift fails the build
    instead of shipping a figure that is quietly no longer true.

    The map is read from `REAL_PLUGINS_DIR` rather than the default root: the
    figure tracks the live composition even when a build is driven against a
    fixture that reassigns `ROOT` (#361, AC-14)."""
    data = load_extends_map(load_project_modules(), plugins_root=REAL_PLUGINS_DIR)
    regs, dirs = data["registers"], data["directives"]

    def pick(reg: str, want_empty: bool):
        if reg not in regs:
            ERRORS.append(f"extends-map: register '{reg}' is opened by no module this project runs")
            return None
        contributors = dirs.get(reg, [])
        mods = sorted({d["module"] for d in contributors})
        if want_empty and mods:
            ERRORS.append(
                f"extends-map: '{reg}' was picked as the empty-register example but is now "
                f"extended by {mods} — pick a register that still carries no contribution")
            return None
        if not want_empty and len(mods) < 2:
            ERRORS.append(
                f"extends-map: '{reg}' was picked as the populated example but only {mods} "
                "extend it — pick a register more than one module contributes to")
            return None
        return {"module": regs[reg]["module"], "skill": regs[reg]["skill"],
                "contributors": contributors, "mods": mods}

    populated = pick(EXTENDS_FIGURE["populated"], want_empty=False)
    empty = pick(EXTENDS_FIGURE["empty"], want_empty=True)
    if populated is None or empty is None:
        return {}

    rows = sorted(populated["contributors"], key=lambda d: (d["module"], d["name"]))
    # A comma list, not "and"-joined: the prose that reads it runs in English and
    # French from the same special, and only one of them spells the conjunction "and".
    inline_mods = ", ".join(f"<code>{html.escape(m)}</code>" for m in populated["mods"])
    return {
        "@ext_full_register": EXTENDS_FIGURE["populated"],
        "@ext_full_module": populated["module"],
        "@ext_full_skill": populated["skill"],
        "@ext_full_contributors": "".join(f"<li><code>{html.escape(m)}</code></li>" for m in populated["mods"]),
        "@ext_full_contributors_inline": inline_mods,
        "@ext_empty_register": EXTENDS_FIGURE["empty"],
        "@ext_empty_module": empty["module"],
        "@ext_empty_skill": empty["skill"],
        "@ext_directive_rows": "".join(
            f"<tr><td><code>{html.escape(r['name'])}</code></td><td>{html.escape(r['summary'])}</td>"
            f"<td><code>{html.escape(r['module'])}</code></td></tr>" for r in rows),
    }


def load_common(lang: str) -> dict[str, str]:
    """Chrome strings, read outside the render path; load_strings reports a broken file."""
    try:
        return json.loads((I18N / lang / "common.json").read_text(encoding="utf-8"))
    except (FileNotFoundError, json.JSONDecodeError):
        return {}


def load_module_json(lang: str, name: str) -> dict:
    """A module's own prose, peeked at outside the render path so `module_pairs_html`
    can read `pairs_with` before `render_page` loads the same file again."""
    try:
        return json.loads((I18N / lang / "modules" / f"{name}.json").read_text(encoding="utf-8"))
    except (FileNotFoundError, json.JSONDecodeError):
        return {}


def check_orphan_prose(names: set[str]) -> None:
    """An i18n module file naming no plugin is a page nobody can reach."""
    for lang in LANGS:
        for path in sorted((I18N / lang / "modules").glob("*.json")):
            if path.stem not in names:
                ERRORS.append(f"{path.relative_to(ROOT)}: names no plugin of the marketplace")


def render_page(lang: str, cfg: dict, page: str, tpl_path: Path, extra: dict[str, str] | None = None,
                 preused: set[str] | None = None) -> None:
    if not tpl_path.exists():
        ERRORS.append(f"{tpl_path.relative_to(ROOT)}: missing template")
        return
    strings = load_strings(lang, page)
    # Seeds a key a caller already read outside the token path (module_pairs_html).
    used: set[str] = set(preused or ())
    origin = f"{page}.html [{lang}]"
    sp = specials(lang, page)
    sp.update(extra or {})
    html = render(tpl_path.read_text(encoding="utf-8"), strings, sp, origin, used)
    if "{{" in html:
        ERRORS.append(f"{origin}: unresolved '{{{{' left in output")
    page_json = I18N / lang / f"{page}.json"
    # Chrome keys are shared: only check unused-ness on page-level keys. A malformed
    # file is already reported by load_strings above — this reparse must not raise.
    try:
        page_keys = set(json.loads(page_json.read_text(encoding="utf-8")).keys()) if page_json.exists() else set()
    except json.JSONDecodeError:
        page_keys = set()
    for key in sorted({k for k in strings if k not in used} & page_keys):
        ERRORS.append(f"{origin}: unused string '{key}'")
    out = cfg["out"] / f"{page}.html"
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text(html, encoding="utf-8")


def hero_counts(modules: list[dict]) -> dict[str, str]:
    """The three figures of the hero, counted from what the page itself goes on to show."""
    page = (TPL / "index.html").read_text(encoding="utf-8")
    counts = {
        "@count_slots": len(re.findall(r'<details[^>]* name="slot"', page)),
        "@count_modules": len(modules),
        "@count_touchpoints": page.count('<div class="moment">'),
    }
    for name, count in counts.items():
        if not count:
            ERRORS.append(f"index: {{{{{name}}}}} counts nothing — the markup it reads has moved")
    return {name: str(count) for name, count in counts.items()}


def check_slot_index(modules: list[dict]) -> None:
    """`#slots` says what this repository runs: compared with the configuration, row by row."""
    page = (TPL / "index.html").read_text(encoding="utf-8")
    section = page.partition('<section id="slots">')[2].partition("</section>")[0]
    slots = {m["name"]: m["slot"] for m in modules}
    composition = load_composition()
    running = {name for part in (composition, *(composition.get("apps") or [])) for name in declared_modules(part)}
    rows = re.findall(r'slot-name"[^>]*>([^<]+)</span>.*?class="slot-fill">([^<]*)</span>', section, re.S)
    if not rows:
        ERRORS.append("index: #slots shows no row — the markup it reads has moved")
    for slot, fill in rows:
        shown = {x.strip() for x in fill.split("·")} & set(slots)
        real = {name for name in running if slots.get(name) == slot}
        if shown != real:
            names = lambda some: ", ".join(sorted(some)) or "nothing"  # noqa: E731
            ERRORS.append(f"index: the slot '{slot}' shows {names(shown)}, and .scrumia/config.yaml runs {names(real)}")


def copy_tokens() -> None:
    """Mirror the design tokens into the published tree.

    Pages serves site/ alone, so a stylesheet there cannot @import design/. The
    copy is committed and the header says where it came from — one vocabulary,
    two locations, and the generated one is never the file you edit.
    """
    try:
        source = TOKENS_SRC.read_text(encoding="utf-8")
    except FileNotFoundError:
        ERRORS.append(f"{TOKENS_SRC.relative_to(ROOT)}: missing — the design contract names it")
        return
    header = f"/* GENERATED by tools/build_site.py from {TOKENS_SRC.relative_to(ROOT)} — do not edit. */\n"
    TOKENS_OUT.write_text(header + source, encoding="utf-8")


def build() -> int:
    copy_tokens()
    modules = load_modules()
    check_orphan_prose({m["name"] for m in modules})
    if "index" in PAGES:
        check_slot_index(modules)
    emoji_specials = {f"@emoji_{m['name']}": m["emoji"] for m in modules}
    link_specials = module_link_specials(modules)
    extends_specials = extends_map_specials()
    # AC-12's own source: every marketplace plugin, not this project's five (#297).
    market_map = load_extends_map([m["name"] for m in modules], plugins_root=ROOT / "plugins")
    regs, dirs = market_map["registers"], market_map["directives"]
    module_pages = [f"modules/{m['name']}" for m in modules]

    for lang, cfg in LANGS.items():
        cfg["out"].mkdir(parents=True, exist_ok=True)
        labels = load_common(lang)
        # Rebuilt per language: the additions shelf carries each module's own tagline.
        home_specials = {**extends_specials, **composer_additions(lang, modules),
                         **(module_cards(lang, modules, link_specials) if "compose" in PAGES else {}),
                         **(hero_counts(modules) if "index" in PAGES else {})}
        for page in PAGES:
            extra = {**emoji_specials, **link_specials, **home_specials}
            render_page(lang, cfg, page, TPL / f"{page}.html", extra)
        for module in modules:
            page_strings = load_module_json(lang, module["name"])
            pairs_html, preused = module_pairs_html(lang, module, page_strings, labels, link_specials)
            extra = {
                **module_specials(module, labels),
                "@mod_connects": module_connections_html(module["name"], regs, dirs, link_specials, labels),
                "@mod_pairs": pairs_html,
            }
            render_page(lang, cfg, f"modules/{module['name']}", TPL / "module.html", extra, preused=preused)

    urls = [url_for(lang, page) for page in PAGES + module_pages for lang in LANGS]
    sitemap = ['<?xml version="1.0" encoding="UTF-8"?>',
               '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">']
    for u in urls:
        sitemap.append(f"  <url><loc>{u}</loc></url>")
    sitemap.append("</urlset>")
    (SITE / "sitemap.xml").write_text("\n".join(sitemap) + "\n", encoding="utf-8")

    if ERRORS:
        for e in ERRORS:
            print(f"error: {e}")
        print(f"\nbuild failed: {len(ERRORS)} error(s)")
        return 1
    pages = (len(PAGES) + len(modules)) * len(LANGS)
    print(f"built {pages} pages ({len(modules) * len(LANGS)} module pages) "
          f"+ sitemap.xml + assets/tokens.css")
    return 0


if __name__ == "__main__":
    sys.exit(build())
