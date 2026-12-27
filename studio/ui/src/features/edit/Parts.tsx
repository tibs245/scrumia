import { useMemo, useState } from "react";
import { css } from "styled-system/css";
import { cx } from "~/lib/cx";
import { languageName, rich, t } from "~/lib/language";
import { type Model, useProject } from "~/lib/model";
import { hueOf } from "~/lib/preferences";
import type { Kind, View } from "~/lib/types";
import { ICONS } from "~/lib/window";
import { Button, Group, Select } from "~/ui/controls";
import { band, grow, Part, Row, Stack, surface } from "~/ui/layout";
import { KIND, kindWord, Mark } from "~/ui/Marks";
import { Pictures } from "~/ui/Pick";
import { VIEW_ICON } from "~/ui/states";
import { Tag } from "~/ui/Tag";
import { Prose, Soft, Spec } from "~/ui/text";
import { AreaForm } from "./AreaForm";
import { brickChoice, kindSign, Labelled, madeChoices, making, Words } from "./bits";
import { type Choice, Choose } from "./Choose";
import { blank, type Draft, drop, idOf, isCoded, isNew, line, ORDER, put, shareRule } from "./draft";
import { Added, LineEditor } from "./LineEditor";
import { TypePicker } from "./TypePicker";
import { NO_TYPE } from "./types";
import { EFFECTS, PARTS } from "./views";

type Editing = { d: Draft; all: Draft[]; onAll: (all: Draft[]) => void };
const NEW_AREA = "+";

function About({ d, all, onAll }: Editing) {
  const m = useProject();
  const [making, setMaking] = useState(false);
  const set = (more: Partial<Draft>) => onAll(put(all, d, { ...d, ...more }));
  const taken = useMemo(
    () =>
      new Set([
        ...m.data.bricks.filter((x) => !x.module && x.id !== d.id).map((x) => x.icon),
        ...all.filter((x) => x !== d).map((x) => x.icon),
      ]),
    [m, all, d],
  );
  const translated = d.toldTitle != null;
  return (
    <div className={cx(surface, css({ display: "grid", gridTemplateColumns: "minmax(0, 1fr)", gap: "4", p: "5" }))}>
      <Labelled says={translated && m.main ? t("Its name, in {language}", { language: languageName(m.main) }) : t("Its name")}>
        <Words value={d.title} autoFocus={isNew(d) && !d.title} onType={(title) => set({ title })} data-title="" />
      </Labelled>
      {d.toldTitle != null && (
        <Labelled says={t("Its name, in {language}", { language: languageName(m.reader()) })}>
          <Words value={d.toldTitle} onType={(toldTitle) => set({ toldTitle })} data-told-title="" />
        </Labelled>
      )}
      {d.kind === "feature" && !making && (
        <Select
          label={t("Its area")}
          value={d.area ?? ""}
          onChange={(e) => (e.currentTarget.value === NEW_AREA ? setMaking(true) : set({ area: e.currentTarget.value || null }))}
          data-choose-area=""
        >
          <option value="">{t("Without an area")}</option>
          {[...new Set([...m.data.areas.map((a) => a.name), ...(d.area ? [d.area] : [])])].map((a) => (
            <option key={a} value={a}>
              {m.areaWords(m.area(a)!)[0]}
            </option>
          ))}
          <option value={NEW_AREA}>{t("A new area…")}</option>
        </Select>
      )}
      {making && (
        <AreaForm
          onDone={(name) => {
            setMaking(false);
            if (name) set({ area: name });
          }}
        />
      )}
      {d.kind === "contract" && <Sides d={d} set={set} />}
      <Pictures
        title={d.icon ? t("Change its icon") : t("Choose its icon")}
        now={d.icon}
        without={taken}
        note={<Soft>{t("Icons other bricks carry are left out.")}</Soft>}
        onPick={(icon) => set({ icon })}
      />
    </div>
  );
}

/** Who answers a contract, who asks, and whether asking twice changes anything. */
function Sides({ d, set }: { d: Draft; set: (more: Partial<Draft>) => void }) {
  const m = useProject();
  const apps = [...new Set([...m.data.folders.flatMap((f) => f.name ?? []), ...d.provided, ...d.called])];
  const flip = (all: string[], app: string) => (all.includes(app) ? all.filter((x) => x !== app) : [...all, app]);
  const sides: [says: string, key: "provided" | "called"][] = [
    [t("Which part answers it"), "provided"],
    [t("Which parts ask it"), "called"],
  ];
  return (
    <>
      <Group label={t("What asking does")} shown>
        {EFFECTS.map(([effect, name]) => (
          <Button key={effect} look="chip" on={d.effect === effect} onClick={() => set({ effect })} data-effect={effect}>
            {t(name)}
          </Button>
        ))}
      </Group>
      {sides.map(([says, key]) =>
        apps.length ? (
          <Group key={key} label={says} shown>
            {apps.map((app) => (
              <Button key={app} look="chip" on={d[key].includes(app)} onClick={() => set({ [key]: flip(d[key], app) })}>
                {app}
              </Button>
            ))}
          </Group>
        ) : (
          <Labelled key={key} says={says} note={t("Separated by commas.")}>
            <Words
              defaultValue={undefined}
              value={d[key].join(", ")}
              onType={(text) =>
                set({
                  [key]: text
                    .split(",")
                    .map((x) => x.trim())
                    .filter((x, i) => x || !i),
                })
              }
            />
          </Labelled>
        ),
      )}
    </>
  );
}

/** What it can be tied to: whole bricks, or one rule, found by its own words. */
function linkable(m: Model, d: Draft, all: Draft[]): Choice[] {
  const [there, rules, elsewhere] = [
    t("Bricks already there"),
    t("Rules and criteria already shared"),
    t("Rules of another feature, to share"),
  ];
  const mine = new Set(d.uses.map((u) => u.id));
  const above = new Set(m.bricks.get(d.id)?.reaches ?? []);
  const shared = m.data.bricks.filter((b) => b.kind !== "feature" && b.id !== d.id && !above.has(b.id));
  const already = (id: string) => (mine.has(id) ? { off: true, note: t("Already linked") } : {});
  const said = (b: (typeof shared)[number]) =>
    b.facts
      .filter((f) => f.view !== "Why" && f.view !== "Scope" && !isCoded(f.view))
      .map((f) => ({
        f,
        name: (m.summed(b, f)?.text ?? f.text.replace(/ Test: .*$/s, "")).replaceAll("`", ""),
        around: `${f.name} ${f.text} ${m.title(b.id)}`,
      }));
  return [
    ...shared.map((b) => brickChoice(m, b, there, already(b.id))),
    ...madeChoices(all, ["constraint", "contract", "data", "mechanism"], there).map((x) => ({ ...x, ...already(x.value) })),
    ...shared.flatMap((b) =>
      said(b).map(({ f, name, around }) => ({
        value: `rule ${b.id}.${f.name}`,
        name,
        around,
        note: t("Comes with “{name}”", { name: m.title(b.id) }),
        sign: <Mark b={b} />,
        group: rules,
        ...already(b.id),
      })),
    ),
    ...m.features
      .filter((b) => !b.module && b.id !== d.id)
      .flatMap((b) =>
        said(b)
          // A rule already being moved is no longer there to take.
          .filter(({ f }) => !all.some((x) => x.id !== b.id && x.lines.some((l) => l.from === `${b.id}.${f.name}`)))
          .map(({ f, name, around }) => ({
            value: `share ${b.id}.${f.name}`,
            name,
            around,
            note: t("In “{name}”", { name: m.title(b.id) }),
            sign: <Mark b={b} />,
            group: elsewhere,
            // A feature without a criterion of its own would no longer hold.
            ...(f.view === "Criteria" && b.facts.filter((x) => x.view === "Criteria").length === 1
              ? { off: true, note: t("The only criterion of “{name}”: it stays there", { name: m.title(b.id) }) }
              : {}),
          })),
      ),
  ];
}

const chip = cx(surface, css({ display: "grid", gridTemplateColumns: "minmax(0, 1fr)", gap: "3", py: "2", px: "4" }));
function Links({ d, all, onAll }: Editing) {
  const m = useProject();
  const set = (more: Partial<Draft>) => onAll(put(all, d, { ...d, ...more }));
  const options = useMemo(() => linkable(m, d, all), [m, d, all]);
  const byRule = useMemo(() => new Map(options.map((x) => [x.value.split(" ")[1], x])), [options]);
  const link = (value: string) => {
    const [how, at = ""] = value.includes(" ") ? value.split(" ") : ["", value];
    const r = how ? m.rule(at) : undefined;
    if (how === "share" && r) return onAll(shareRule(m, all, r.b, r.f, (m.summed(r.b, r.f)?.text ?? r.f.text).replace(/[`.]/g, "")));
    const id = r?.b.id ?? at;
    if (d.uses.some((u) => u.id === id)) return;
    set({ uses: [...d.uses, { id, args: Object.fromEntries((m.bricks.get(id)?.params ?? []).map((p) => [p, ""])) }] });
  };
  const make = (kind: string, title: string) => {
    const made = blank(kind as Kind, title);
    // The same name twice would be the same brick: it is then the one already being written.
    const known = all.some((x) => idOf(x) === idOf(made));
    onAll([...put(all, d, { ...d, uses: [...d.uses, { id: idOf(made), args: {} }] }), ...(known ? [] : [made])]);
  };
  return (
    <Part sign="puzzle" title={t("What it relies on")} n={d.uses.length} says={t("Written once, and shared by all that link to it.")}>
      {d.uses.map((u, i) => {
        const b = m.bricks.get(u.id);
        const made = all.find((x) => isNew(x) && idOf(x) === u.id);
        const shown = b ?? made;
        return (
          <div key={`${u.id} ${i}`} className={chip} data-linked={u.id}>
            <div className={css({ display: "flex", alignItems: "center", gap: "3" })}>
              {shown && <Mark b={shown} />}
              <span className={css({ flex: "1", minWidth: "0", display: "grid" })}>
                <Spec>
                  <Prose>{b ? m.title(b.id) : (made?.title ?? u.id)}</Prose>
                </Spec>
                {shown && (
                  <small className={css({ color: "text-soft" })}>{made ? t("Being written, further down") : kindWord(shown.kind)}</small>
                )}
              </span>
              <Button look="bare" icon="unlink" onClick={() => set({ uses: d.uses.filter((x) => x !== u) })}>
                {t("Unlink")}
              </Button>
            </div>
            {b?.params.map((p) => (
              <Labelled key={p} says={t("What it calls “{name}”", { name: p })}>
                <Words
                  value={u.args[p] ?? ""}
                  onType={(text) =>
                    set({ uses: d.uses.map((x) => (x === u ? { ...u, args: { ...u.args, [p]: text.replaceAll('"', "") } } : x)) })
                  }
                />
              </Labelled>
            ))}
          </div>
        );
      })}
      <Choose
        says={t("Link a rule, a constraint, a contract, a criterion…")}
        hint={t("Type a few words of it")}
        all={options}
        makes={making(["constraint", "mechanism", "contract", "data"])}
        meant={(id) => byRule.get(id)}
        onPick={link}
        onMake={make}
      />
    </Part>
  );
}

function Ways({ d, all, onAll }: Editing) {
  const m = useProject();
  const set = (more: Partial<Draft>) => onAll(put(all, d, { ...d, ...more }));
  const options = m.features.filter((b) => b.id !== d.id && !b.module).map((b) => brickChoice(m, b, t("Features")));
  return (
    <Part sign="route" title={t("Where it leads")} n={d.leads.length} says={t("The screens one goes to from here.")}>
      {d.leads.map((to, i) => (
        <div key={`${to.id} ${i}`} className={chip}>
          <div className={css({ display: "flex", alignItems: "center", gap: "3" })}>
            {m.bricks.has(to.id) && <Mark b={m.bricks.get(to.id)!} />}
            <Spec className={css({ flex: "1", minWidth: "0" })}>{m.title(to.id)}</Spec>
            <Button look="bare" icon="unlink" onClick={() => set({ leads: d.leads.filter((x) => x !== to) })}>
              {t("Unlink")}
            </Button>
          </div>
          <Labelled says={t("What one does to go there")}>
            <Words value={to.by} onType={(by) => set({ leads: d.leads.map((x) => (x === to ? { ...to, by } : x)) })} />
          </Labelled>
        </div>
      ))}
      <Choose
        says={t("Add a screen one goes to")}
        hint={t("The name of a feature")}
        all={options}
        onPick={(id) => set({ leads: [...d.leads, { id, by: "" }] })}
      />
      <Select label={t("People arrive here")} value={d.reached ?? ""} onChange={(e) => set({ reached: e.currentTarget.value || null })}>
        <option value="">{t("from another screen")}</option>
        <option value="start">{t("first, when they open the product")}</option>
        <option value="anywhere">{t("from everywhere, by the menu")}</option>
      </Select>
    </Part>
  );
}

/** Every part of one brick, each edited in its place. */
export function Parts({ d, all, onAll, at, top }: Editing & { at?: string; top?: boolean }) {
  const m = useProject();
  const [opened, setOpened] = useState<Set<number>>(() => new Set(d.lines.filter((l) => l.fresh || l.name === at).map((l) => l.key)));
  const [asked, setAsked] = useState<Set<View>>(new Set());
  const views = ORDER[d.kind].filter((v) => !(d.kind === "data" && d.shape && (v === "Fields" || v === "Values")));
  const shown = views.filter((v) => asked.has(v) || d.lines.some((l) => l.view === v));
  const change = (now: Draft) => onAll(put(all, d, now));
  const add = (view: View) => {
    const more = line(
      view,
      view === "Criteria" && d.kind === "contract" && !d.lines.some((l) => l.view === view) ? { case: "nominal" } : {},
    );
    setAsked((now) => new Set(now).add(view));
    setOpened((now) => new Set(now).add(more.key));
    change({ ...d, lines: [...d.lines, more] });
  };
  const makeData = (l: number | null) => (title: string) => {
    const made = blank("data", title);
    // The line and the new data in one go: each alone would undo the other.
    const type = (x: typeof NO_TYPE | null) => (x ? { ...x, of: idOf(made) } : x);
    const now = { ...d, lines: d.lines.map((x) => (x.key === l ? { ...x, type: type(x.type) } : x)) };
    onAll([...put(all, d, now), ...(all.some((x) => idOf(x) === idOf(made)) ? [] : [made])]);
  };
  return (
    <Stack gap={6}>
      <About d={d} all={all} onAll={onAll} />
      {top && d.kind !== "data" && <Links d={d} all={all} onAll={onAll} />}
      {shown.map((v) => {
        const [name, says, more] = PARTS[v];
        const some = d.lines.filter((l) => l.view === v);
        return (
          <Part key={v} sign={VIEW_ICON[v]} title={t(name)} n={some.filter((l) => !l.gone).length} says={t(says)}>
            {some.length > 0 && (
              <div className={surface} data-part={v}>
                {some.map((l) => (
                  <LineEditor
                    key={l.key}
                    d={d}
                    l={l}
                    all={all}
                    open={opened.has(l.key)}
                    onOpen={(open) =>
                      setOpened((now) => {
                        const next = new Set(now);
                        if (open) next.add(l.key);
                        else next.delete(l.key);
                        return next;
                      })
                    }
                    onChange={change}
                    onMakeData={makeData(l.key)}
                  />
                ))}
              </div>
            )}
            <Added onClick={() => add(v)}>{t(more)}</Added>
          </Part>
        );
      })}
      {d.kind === "data" && d.shape && (
        <Part
          sign="ruler"
          title={t("What it is")}
          says={t("One single value, and its limits.")}
          action={
            <Button look="bare" icon="x" onClick={() => change({ ...d, shape: null })}>
              {t("Not one single value")}
            </Button>
          }
        >
          <TypePicker field={false} value={d.shape} all={all} onChange={(shape) => change({ ...d, shape })} onMakeData={() => {}} />
        </Part>
      )}
      <Row data-more="">
        <b>{t("Also write")}</b>
        {views
          .filter((v) => !shown.includes(v))
          .map((v) => (
            <Button key={v} look="chip" icon={VIEW_ICON[v]} onClick={() => add(v)} data-add={v}>
              {t(PARTS[v][0])}
            </Button>
          ))}
        {d.kind === "data" &&
          !d.shape &&
          !d.lines.some((l) => !l.gone && (l.view === "Fields" || l.view === "Values") && (l.name || l.text)) && (
            <Button
              look="chip"
              icon="ruler"
              onClick={() => change({ ...d, shape: NO_TYPE, lines: d.lines.filter((l) => l.view !== "Fields" && l.view !== "Values") })}
            >
              {t("One single value")}
            </Button>
          )}
      </Row>
      {top && d.kind === "feature" && (d.leads.length > 0 || d.reached || m.screens.size > 0) && <Ways d={d} all={all} onAll={onAll} />}
    </Stack>
  );
}

/** What is made on the way, written in the same breath as what needs it. */
export function Beside({ d, all, onAll }: Editing) {
  const m = useProject();
  const icon = d.icon && ICONS[d.icon] ? d.icon : null;
  if (!isNew(d))
    return (
      <div className={chip} data-beside={d.id}>
        <Row>
          <Mark b={d} />
          <span className={grow}>
            {rich("“{name}” changes too: the rule leaves it, and it links to the shared brick instead.", {
              name: <Spec key={d.id}>{m.title(d.id)}</Spec>,
            })}
          </span>
        </Row>
      </div>
    );
  return (
    <section
      className={cx(surface, css({ overflow: "hidden", borderColor: "accent", borderWidth: "2px" }))}
      data-beside="new"
      aria-label={d.title || kindWord(d.kind)}
    >
      <header className={band({ size: "list" })} data-hue={hueOf(d.kind)}>
        {icon ? <Mark b={{ kind: d.kind, icon }} size="big" /> : kindSign(d.kind)}
        <span className={grow}>
          <b>{t(KIND[d.kind][0])}</b> <Tag className={css({ color: "inherit", borderColor: "currentColor" })}>{t("New")}</Tag>
        </span>
        <Button look="bare" icon="trash-2" onClick={() => onAll(drop(all, d))}>
          {t("Do without it")}
        </Button>
      </header>
      <div className={css({ p: { base: "3", md: "5" } })}>
        <Parts d={d} all={all} onAll={onAll} />
      </div>
    </section>
  );
}
