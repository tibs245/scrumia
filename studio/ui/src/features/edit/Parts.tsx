import { useMemo, useState } from "react";
import { css } from "styled-system/css";
import { AreaSheet } from "~/features/AreaForm";
import { brickChoice, Labelled, madeChoices, making, newly, Title, Words } from "~/features/bits";
import {
  blank,
  type Draft,
  group,
  idOf,
  isCoded,
  isNew,
  kept,
  type Line,
  line,
  ORDER,
  placesToBuild,
  put,
  shareRule,
  slug,
  toldIn,
} from "~/features/draft";
import { ADDS, EFFECTS, PARTS } from "~/features/editedViews";
import { ListMark } from "~/features/Lines";
import { cx } from "~/lib/cx";
import { languageName, plural, t } from "~/lib/language";
import { type ListName, listOf, type Model, useProject } from "~/lib/model";
import { hueOf } from "~/lib/preferences";
import type { Brick, Fact, Kind, View } from "~/lib/types";
import { Button, Group, Select } from "~/ui/controls";
import { SizedDrawing } from "~/ui/Drawing";
import { Fold } from "~/ui/Fold";
import { Icon } from "~/ui/Icon";
import { band, grow, lot, Panel, Part, Row, Stack } from "~/ui/layout";
import { Mark } from "~/ui/Marks";
import { Pictures } from "~/ui/Pick";
import { LIST_NAMES, LISTS, VIEW_ICON } from "~/ui/states";
import { Count, H2, Soft, Spec } from "~/ui/text";
import { type Choice, Choose } from "./Choose";
import { useDesk } from "./desk";
import { LineRow, LinkedRow, linesIn } from "./Rows";
import { TypePicker } from "./TypePicker";
import { NO_TYPE } from "./types";

const NEW_AREA = "+";

/** Its name, its place and its picture, beside why it exists: the two first things read of it. */
function Identity({ d }: { d: Draft }) {
  const m = useProject();
  const { all, go } = useDesk();
  const [making, setMaking] = useState(false);
  const set = (more: Partial<Draft>) => go(put(all, d, { ...d, ...more }));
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
    <Panel className={css({ gap: "4" })} data-identity="">
      <H2>{t("Its identity")}</H2>
      <Labelled says={translated && m.main ? t("Its name, in {language}", { language: languageName(m.main) }) : t("Its name")}>
        <Title value={d.title} autoFocus={isNew(d) && !d.title} onType={(title) => set({ title })} data-title="" />
      </Labelled>
      {d.toldTitle != null && (
        <Labelled says={t("Its name, in {language}", { language: languageName(m.reader()) })}>
          <Title value={d.toldTitle} onType={(toldTitle) => set({ toldTitle })} data-told-title="" />
        </Labelled>
      )}
      {d.kind === "feature" && (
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
      <AreaSheet
        open={making}
        onDone={(name) => {
          setMaking(false);
          if (name) set({ area: name });
        }}
      />
      {d.kind !== "feature" && (
        <Labelled
          says={t("For the whole product, on purpose")}
          note={t("Left empty, it belongs to the closest feature above all that use it. Otherwise say why it is for everyone.")}
        >
          <Words value={d.generic ?? ""} onType={(text) => set({ generic: text || null })} data-generic="" />
        </Labelled>
      )}
      {d.kind === "contract" && <Sides d={d} set={set} />}
      <Pictures
        title={d.icon ? t("Change its icon") : t("Choose its icon")}
        now={d.icon}
        without={taken}
        note={<Soft>{t("Icons other bricks carry are left out.")}</Soft>}
        onPick={(icon) => set({ icon })}
      />
    </Panel>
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

/** In which list a shared brick is read, whole. */
const HOME: Record<Kind, ListName> = {
  feature: "Rules",
  constraint: "Constraints",
  contract: "Contract",
  data: "Contract",
  mechanism: "Rules",
};
type Linkable = Choice & { lists: ListName[] };
/** What it can be tied to: whole bricks, or one rule, found by its own words. */
function linkable(m: Model, d: Draft, all: Draft[]): Linkable[] {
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
    ...shared.map((b) => ({ ...brickChoice(m, b, there, already(b.id)), lists: [HOME[b.kind]] })),
    ...madeChoices(all, ["constraint", "contract", "data", "mechanism"], there)
      .filter((x) => x.value !== idOf(d))
      .map((x) => ({ ...x, ...already(x.value), lists: [HOME[x.value.split("/")[0] as Kind]] })),
    ...shared.flatMap((b) =>
      said(b).map(({ f, name, around }) => ({
        value: `rule ${b.id}.${f.name}`,
        name,
        around,
        note: t("Comes with “{name}”", { name: m.title(b.id) }),
        sign: <Mark b={b} />,
        group: rules,
        lists: [listOf(b, f), HOME[b.kind], ...(f.view === "Rules" ? (["Rules"] as const) : [])],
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
            lists: [listOf(b, f)],
            // A feature without a criterion of its own would no longer hold.
            ...(f.view === "Criteria" && b.facts.filter((x) => x.view === "Criteria").length === 1
              ? { off: true, note: t("The only criterion of “{name}”: it stays there", { name: m.title(b.id) }) }
              : {}),
          })),
      ),
  ];
}

const chip = css({
  display: "grid",
  gridTemplateColumns: "minmax(0, 1fr)",
  gap: "3",
  py: "2",
  px: "4",
  borderBottom: "1px solid",
  borderBottomColor: "border",
});
function Ways({ d }: { d: Draft }) {
  const m = useProject();
  const { all, go } = useDesk();
  const set = (more: Partial<Draft>) => go(put(all, d, { ...d, ...more }));
  const options = m.features.filter((b) => b.id !== d.id && !b.module).map((b) => brickChoice(m, b, t("Features")));
  return (
    <Part sign="route" title={t("Where it leads")} n={d.leads.length} says={t("The screens one goes to from here.")}>
      <div className={lot}>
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
        <div className={adding}>
          <Choose
            within
            says={t("Add a screen one goes to")}
            hint={t("Add a screen one goes to")}
            all={options}
            onPick={(id) => set({ leads: [...d.leads, { id, by: "" }] })}
          />
        </div>
      </div>
      <Select label={t("People arrive here")} value={d.reached ?? ""} onChange={(e) => set({ reached: e.currentTarget.value || null })}>
        <option value="">{t("from another screen")}</option>
        <option value="start">{t("first, when they open the product")}</option>
        <option value="anywhere">{t("from everywhere, by the menu")}</option>
      </Select>
    </Part>
  );
}

/** A feature made of others: each is read on its own page, and this one says how they hold together. */
function Whole({ d }: { d: Draft }) {
  const m = useProject();
  const { all, go } = useDesk();
  const set = (parts: string[]) => go(put(all, d, { ...d, parts }));
  // One has one place, and none is a part of itself.
  const above = new Set<string>([d.id]);
  for (let x = m.bricks.get(d.id)?.part_of; x && !above.has(x); x = m.bricks.get(x)?.part_of) above.add(x);
  const options = m.features
    .filter((b) => !b.module && !b.part_of && !above.has(b.id) && !d.parts.includes(b.id))
    .map((b) => brickChoice(m, b, t("Features")));
  return (
    <Part
      sign="list-tree"
      title={t("What it is made of")}
      n={d.parts.length}
      says={t("The features one finds under it, in the order they are read.")}
    >
      <div className={lot} data-parts="">
        {d.parts.map((id) => (
          <div key={id} className={cx(chip, css({ display: "flex", alignItems: "center" }))}>
            {m.bricks.has(id) && <Mark b={m.bricks.get(id)!} />}
            <Spec className={css({ flex: "1", minWidth: "0" })}>{m.title(id)}</Spec>
            <Button look="bare" icon="unlink" onClick={() => set(d.parts.filter((x) => x !== id))}>
              {t("Unlink")}
            </Button>
          </div>
        ))}
        <div className={adding}>
          <Choose
            within
            says={t("Add a feature it is made of")}
            hint={t("Add a feature it is made of")}
            all={options}
            onPick={(id) => set([...d.parts, id])}
          />
        </div>
      </div>
    </Part>
  );
}

/** The names under which its rules are gathered: each opens on what it holds. */
function Gathered({ d }: { d: Draft }) {
  const { all, go, open } = useDesk();
  const held = (key: number) => kept(d).filter((l) => l.within === key).length;
  return (
    <Part
      sign="layers"
      title={t("Its groups")}
      n={d.named.length}
      says={t("Rules that go together, under one name. Open one to add, edit, move or take away what it holds.")}
    >
      <div className={lot} data-groups="">
        {d.named.map((g) => (
          <button
            key={g.key}
            type="button"
            className={cx(
              chip,
              css({
                display: "flex",
                alignItems: "center",
                gap: "3",
                width: "full",
                border: "0",
                color: "inherit",
                bg: "transparent",
                textAlign: "left",
                cursor: "pointer",
                "& + &": { borderTop: "1px solid", borderTopColor: "border" },
                _hover: { bg: "surface-sunken" },
              }),
            )}
            onClick={() => open({ who: d.who, group: g.key })}
            data-edit-group={g.name}
          >
            <Icon name="layers" className={css({ color: "text-soft" })} />
            <span className={css({ flex: "1", minWidth: "0" })} lang="">
              <b>{g.toldTitle || g.title || t("Without a name yet")}</b>
              {g.says && <Soft small>{g.says}</Soft>}
            </span>
            <small>{held(g.key) ? plural(held(g.key), "line") : t("Empty, it will not be kept")}</small>
            <Icon name="pencil" className={css({ color: "text-soft" })} />
          </button>
        ))}
        <div className={adding}>
          <Button
            look="soft"
            icon="plus"
            onClick={() => {
              const made = group();
              go(put(all, d, { ...d, named: [...d.named, made] }), { who: d.who, group: made.key });
            }}
            data-new-group=""
          >
            {t("A new group")}
          </Button>
        </div>
      </div>
    </Part>
  );
}

/** What nobody can work out from the specs: where it is built, what is owed, and whether it is to go. */
function Stands({ d }: { d: Draft }) {
  const m = useProject();
  const { all, go } = useDesk();
  const set = (more: Partial<Draft>) => go(put(all, d, { ...d, ...more }));
  const apps = placesToBuild(m, [...(m.bricks.get(d.id)?.implemented ?? []), ...d.implemented]);
  return (
    <Part
      sign="milestone"
      title={t("How far it is")}
      says={t("The rest is worked out from what is written. Only this has to be said by someone.")}
    >
      <Panel className={css({ gap: "5" })} data-stands="">
        {d.kind === "feature" && !d.parts.length && apps.length > 0 && (
          <Group label={t("Built in")} shown>
            {apps.map((app) => {
              const on = d.implemented.includes(app);
              return (
                <Button
                  key={app}
                  look="chip"
                  icon={on ? "check" : undefined}
                  on={on}
                  onClick={() => set({ implemented: on ? d.implemented.filter((x) => x !== app) : [...d.implemented, app] })}
                  data-built={app}
                >
                  {app}
                </Button>
              );
            })}
          </Group>
        )}
        {d.kind === "feature" && (
          <div className={css({ display: "grid", gap: "2" })}>
            <b>{t("What is owed")}</b>
            <Soft small>{t("What does not hold yet in what is built, one sentence each. The rest of the debt is counted alone.")}</Soft>
            {d.debts.map((x, i) => (
              <div key={i} className={css({ display: "flex", gap: "2" })}>
                <Words
                  value={x}
                  aria-label={t("What is owed")}
                  onType={(text) => set({ debts: d.debts.map((y, n) => (n === i ? text : y)) })}
                  data-owing=""
                />
                <Button
                  look="bare"
                  icon="trash-2"
                  aria-label={t("Take it away")}
                  onClick={() => set({ debts: d.debts.filter((_, n) => n !== i) })}
                />
              </div>
            ))}
            <Button
              look="soft"
              icon="plus"
              className={css({ justifySelf: "start" })}
              onClick={() => set({ debts: [...d.debts, ""] })}
              data-add-debt=""
            >
              {t("Add a debt")}
            </Button>
          </div>
        )}
        {d.kind === "feature" && (
          <Labelled
            says={t("It is kept as a draft")}
            note={t("Left empty, what is written decides. Otherwise say what is still to settle.")}
          >
            <Words value={d.draft ?? ""} onType={(text) => set({ draft: text || null })} data-draft="" />
          </Labelled>
        )}
        <Labelled
          says={t("It is meant to go")}
          note={t("Left empty, it stays. Otherwise say why, and what takes its place: it is then marked obsolete.")}
        >
          <Words value={d.obsolete ?? ""} onType={(text) => set({ obsolete: text || null })} data-obsolete="" />
        </Labelled>
      </Panel>
    </Part>
  );
}

/** At the foot of its list, always there: what exists already, or a new one under the words typed. */
const adding = css({
  p: "3",
  borderTop: "1px solid",
  borderTopColor: "border",
  bg: "surface-sunken",
  "[data-band] + &": { borderTop: "0" },
  "&:first-child": { borderTop: "0" },
});

function Add({ d, list, views }: { d: Draft; list?: ListName; views: View[] }) {
  const m = useProject();
  const { all, go } = useDesk();
  const kinds: Kind[] = !list || d.kind === "data" ? [] : LINKED.filter((k) => HOME[k] === list);
  const typed = views.some((v) => v === "Fields" || v === "Sends" || v === "Receives");
  const options = useMemo((): Choice[] => {
    const [there, a] = [t("Data already there"), t("Another data")];
    if (typed)
      return [
        ...m.data.bricks.filter((b) => b.kind === "data" && b.id !== d.id).map((b) => brickChoice(m, b, there, { note: a })),
        ...madeChoices(all, ["data"], there).filter((x) => x.value !== idOf(d)),
      ];
    if (!list || d.kind === "data") return [];
    // The rules of a constraint are read as constraints: a rule taken elsewhere belongs there too.
    const rules = views.includes("Rules");
    return linkable(m, d, all).filter((x) => x.lists.includes(list) || (rules && x.lists.includes("Rules")));
  }, [m, d, all, list, typed, views]);
  const byRule = useMemo(() => new Map(options.map((x) => [x.value.split(" ")[1], x])), [options]);
  const write = (view: View, more: Partial<Line> = {}) => {
    const good = view === "Criteria" && d.kind === "contract" && !d.lines.some((l) => l.view === view);
    const one = line(view, { ...(good ? { case: "nominal" } : {}), ...more });
    go(put(all, d, { ...d, lines: [...d.lines, one] }), { who: d.who, key: one.key });
  };
  const pick = (value: string) => {
    if (typed) {
      const title = m.bricks.get(value)?.title ?? all.find((x) => idOf(x) === value)?.title ?? "";
      return write(views[0]!, { name: slug(title), type: { ...NO_TYPE, is: "data", of: value } });
    }
    const [how, at = ""] = value.includes(" ") ? value.split(" ") : ["", value];
    const r = how ? m.rule(at) : undefined;
    if (how === "share" && r) {
      const next = shareRule(m, all, r.b, r.f, (m.summed(r.b, r.f)?.text ?? r.f.text).replace(/[`.]/g, ""), d.who);
      // It has a name and a reason of its own to be given.
      return go(next, { who: next.at(-1)!.who });
    }
    const id = r?.b.id ?? at;
    if (d.uses.some((u) => u.id === id)) return;
    const args = Object.fromEntries((m.bricks.get(id)?.params ?? []).map((p) => [p, ""]));
    go(put(all, d, { ...d, uses: [...d.uses, { id, args }] }));
  };
  const make = (what: string, words: string) => {
    const view = views.find((v) => v === what);
    if (view)
      return write(view, isCoded(view) ? { name: slug(words) } : view === "Criteria" ? { short: toldIn(m) ? words : "" } : { text: words });
    const made = blank(what as Kind, words);
    // The same name twice would be the same brick: it is then the one already being written.
    const known = all.find((x) => words && idOf(x) === idOf(made));
    go([...put(all, d, { ...d, uses: [...d.uses, { id: idOf(known ?? made), args: {} }] }), ...(known ? [] : [made])], {
      who: (known ?? made).who,
    });
  };
  const says = t(list && list !== "Why" ? ADDS[views.includes("Rules") ? "Rules" : list] : PARTS[views[0]!][2]);
  // Nothing to choose from: a list of one thing would only be in the way.
  if (!options.length && !kinds.length && views.length === 1)
    return (
      <div className={adding} data-adds={list ?? views[0]}>
        <Button look="soft" icon="plus" onClick={() => write(views[0]!)}>
          {says}
        </Button>
      </div>
    );
  return (
    <div className={adding} data-adds={list ?? views[0]}>
      <Choose
        within
        says={says}
        hint={t("{what}: look for it, or make a new one", { what: says })}
        all={options}
        makes={[
          ...views.map((v) => ({
            kind: v,
            name: (words: string) => newly(t(PARTS[v][3]), words),
            note: t(PARTS[v][1]),
            sign: list ? <ListMark list={list} /> : <Icon name={VIEW_ICON[v]} />,
          })),
          ...making(kinds),
        ]}
        meant={typed ? undefined : (id) => byRule.get(id)}
        onPick={pick}
        onMake={make}
      />
    </div>
  );
}
const LINKED: Kind[] = ["constraint", "contract", "data", "mechanism"];

/** One list as it is read, in the colour of what it holds, with what adds to it at its foot. */
function Listed({ d, list, views, rank }: { d: Draft; list: ListName; views: View[]; rank: number }) {
  const m = useProject();
  const [name, , says, kind] = LISTS[list];
  const sketch = list === "Screen" ? m.bricks.get(d.id)?.sketch : null;
  const [lines, uses] = [d.lines.filter((l) => views.includes(l.view)), d.uses.filter((u) => homeOf(u.id) === list)];
  return (
    <section className={lot} data-part={list}>
      <header className={cx(band({ size: "list" }), css({ flexWrap: "wrap" }))} data-hue={hueOf(kind)} data-band="">
        <ListMark list={list} size="big" />
        <div className={cx(grow, css({ _dyslexic: { minWidth: "min(13rem, 100%)" } }))}>
          <H2>{rank ? `${rank}. ${t(name)}` : t(name)}</H2>
          <p className={css({ fontSize: "sm", lineHeight: "snug" })}>{t(says)}</p>
        </div>
        <Count>{kept(d).filter((l) => lines.includes(l)).length + uses.length}</Count>
      </header>
      {sketch && (
        <div className={css({ px: "4", borderBottom: "1px solid", borderBottomColor: "border" })}>
          <Fold title={t("The drawing of this screen")}>
            <Stack className={css({ pb: "4" })}>
              <SizedDrawing html={sketch.html} sizes={sketch.sizes} title={t("Sketch of {name}", { name: m.title(d.id) })} />
            </Stack>
          </Fold>
        </div>
      )}
      {linesIn(d, lines).map((some) => (
        <LineRow key={some[0]!.key} d={d} some={some} />
      ))}
      {uses.map((u, i) => (
        <LinkedRow key={`${u.id} ${i}`} d={d} use={u} />
      ))}
      <Add d={d} list={list} views={views} />
    </section>
  );
}
const homeOf = (id: string) => HOME[id.split("/")[0] as Kind] ?? "Rules";

const FORMS: View[] = ["Sends", "Receives", "Refusals", "Fields", "Values"];
/** What has a form of its own: the fields of a contract or of a kind of data, its values, its refusals, its examples. */
function Formed({ d, view }: { d: Draft; view: View }) {
  const [name, says] = PARTS[view];
  const some = d.lines.filter((l) => l.view === view);
  return (
    <Part sign={VIEW_ICON[view]} title={t(name)} n={kept(d).filter((l) => some.includes(l)).length} says={t(says)}>
      <div className={lot} data-part={view}>
        {linesIn(d, some).map((x) => (
          <LineRow key={x[0]!.key} d={d} some={x} />
        ))}
        <Add d={d} views={[view]} />
      </div>
    </Part>
  );
}

/** Every part of one brick, laid out as the page where it is read. */
export function Parts({ d }: { d: Draft }) {
  const m = useProject();
  const { all, go } = useDesk();
  const [asked, setAsked] = useState<Set<string>>(new Set());
  const change = (now: Draft) => go(put(all, d, now));
  const alone = d.kind === "data" && d.shape != null;
  const formed = (v: View) => FORMS.includes(v) || (d.kind === "contract" && v === "Criteria");
  const own = ORDER[d.kind].filter((v) => v !== "Why");
  const forms = own.filter((v) => formed(v) && !(alone && (v === "Fields" || v === "Values")));
  const lists = LIST_NAMES.slice(1).map((list, i) => ({
    list,
    rank: i,
    views: own.filter((v) => !formed(v) && listOf(d as unknown as Brick, { view: v } as Fact) === list),
  }));
  const holds = (views: View[], list?: ListName) =>
    d.lines.some((l) => views.includes(l.view)) || d.uses.some((u) => homeOf(u.id) === list);
  const possible = lists.filter(
    (x) => x.views.length || holds([], x.list) || (d.kind !== "data" && LINKED.some((k) => HOME[k] === x.list)),
  );
  const [more, moreForms] = [
    possible.filter((x) => !asked.has(x.list) && !holds(x.views, x.list)),
    forms.filter((v) => !asked.has(v) && !holds([v])),
  ];
  const ask = (what: string) => () => {
    setAsked((now) => new Set(now).add(what));
    requestAnimationFrame(() => document.querySelector(`[data-adds="${what}"]`)?.scrollIntoView({ block: "center" }));
  };
  const why = d.lines.filter((l) => l.view === "Why");
  const reasons = (
    <Panel className={css({ gap: "0", p: "0", overflow: "hidden" })} data-part="Why">
      <H2 className={css({ display: "flex", alignItems: "center", gap: "3", pt: "5", pb: "3", px: "5" })}>
        <Icon name={VIEW_ICON.Why} className={css({ fontSize: "xl" })} />
        {t(d.kind === "feature" ? "Why" : "Why it exists")}
      </H2>
      {linesIn(d, why).map((some, i) => (
        <LineRow key={some[0]!.key} d={d} some={some} big={!i} />
      ))}
      <Add d={d} views={["Why"]} />
    </Panel>
  );
  return (
    <Stack gap={6}>
      <div
        className={css({
          display: "grid",
          gridTemplateColumns: "minmax(0, 1fr)",
          gap: "5",
          alignItems: "start",
          "@container main (min-width: 861px)": { gridTemplateColumns: isNew(d) ? undefined : "minmax(0, 3fr) minmax(280px, 2fr)" },
        })}
      >
        {isNew(d) && <Identity d={d} />}
        {reasons}
        {!isNew(d) && <Identity d={d} />}
      </div>
      {forms
        .filter((v) => !moreForms.includes(v))
        .map((v) => (
          <Formed key={v} d={d} view={v} />
        ))}
      {alone && (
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
          <TypePicker field={false} value={d.shape!} all={all} onChange={(shape) => change({ ...d, shape })} onMakeData={() => {}} />
        </Part>
      )}
      {possible
        .filter((x) => !more.includes(x))
        .map((x) => (
          <Listed key={x.list} d={d} {...x} />
        ))}
      {more.length + moreForms.length > 0 && (
        <Row data-more="">
          <b>{t("Also write")}</b>
          {moreForms.map((v) => (
            <Button key={v} look="chip" icon={VIEW_ICON[v]} onClick={ask(v)} data-add={v}>
              {t(PARTS[v][0])}
            </Button>
          ))}
          {more.map(({ list }) => (
            <Button key={list} look="chip" onClick={ask(list)} data-add={list}>
              <ListMark list={list} />
              {t(LISTS[list][0])}
            </Button>
          ))}
          {d.kind === "data" && !d.shape && !kept(d).some((l) => l.view === "Fields" || l.view === "Values") && (
            <Button
              look="chip"
              icon="ruler"
              onClick={() => change({ ...d, shape: NO_TYPE, lines: d.lines.filter((l) => l.view !== "Fields" && l.view !== "Values") })}
            >
              {t("One single value")}
            </Button>
          )}
        </Row>
      )}
      {d.kind !== "contract" && <Gathered d={d} />}
      {d.kind === "feature" && <Whole d={d} />}
      {d.kind === "feature" && (d.leads.length > 0 || d.reached || m.screens.size > 0) && <Ways d={d} />}
      {!isNew(d) && <Stands d={d} />}
    </Stack>
  );
}
