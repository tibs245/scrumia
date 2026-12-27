import { css } from "styled-system/css";
import { languageName, plural, t, worded } from "~/lib/language";
import { useProject } from "~/lib/model";
import { Button, Group } from "~/ui/controls";
import { Panel, Row, Stack } from "~/ui/layout";
import { Mark } from "~/ui/Marks";
import { Tag } from "~/ui/Tag";
import { H3, Prose, Soft } from "~/ui/text";
import { Labelled, Sentences, Words } from "./bits";
import { type Choice, Choose } from "./Choose";
import { Criterion } from "./Criterion";
import { useDesk } from "./desk";
import { blank, type Draft, idOf, isCoded, type Line, nameFrom, put, slug, toldIn } from "./draft";
import { TypePicker } from "./TypePicker";
import { CASES } from "./views";

/** The rules of the shared bricks it includes that one of its own can take the place of. */
function useReplaceable(d: Draft): Choice[] {
  const m = useProject();
  return d.uses.flatMap((u) => {
    const b = m.bricks.get(u.id);
    if (!b) return [];
    return b.facts
      .filter((f) => f.view === "Rules" && !d.overwrites.some((o) => o.target === `${b.id}.${f.name}`))
      .map((f) => ({
        value: `${b.id}.${f.name}`,
        name: (m.summed(b, f)?.text ?? f.text).replaceAll("`", ""),
        sign: <Mark b={b} />,
        group: m.title(b.id),
        around: `${f.name} ${f.text}`,
      }));
  });
}

function More({ d, l, onChange }: { d: Draft; l: Line; onChange: (d: Draft) => void }) {
  const m = useProject();
  const all = useReplaceable(d);
  const mine = d.overwrites.filter((o) => o.by === l.key);
  const move = (by: -1 | 1) => {
    const same = d.lines.filter((x) => x.view === l.view);
    const other = same[same.indexOf(l) + by];
    if (other) onChange({ ...d, lines: d.lines.map((x) => (x === l ? other : x === other ? l : x)) });
  };
  return (
    <Stack gap={5} className={css({ pt: "5", borderTop: "1px solid", borderTopColor: "border" })} data-more-line="">
      <Group label={t("Its place in the list")} shown>
        <Button look="chip" icon="chevron-up" onClick={() => move(-1)}>
          {t("Move up")}
        </Button>
        <Button look="chip" icon="chevron-down" onClick={() => move(1)}>
          {t("Move down")}
        </Button>
      </Group>
      {!isCoded(l.view) && (
        <Labelled says={t("The name it is cited by")} note={t("Chosen from its words. Where it is already cited, a new name follows.")}>
          <Words
            className={css({ maxWidth: "44ch" })}
            value={l.auto ? "" : l.name}
            placeholder={l.auto ? nameFrom(l.short || l.text, []) : ""}
            spellCheck={false}
            onType={(name) => onChange(renamed(d, l, name))}
          />
        </Labelled>
      )}
      {mine.map((o) => {
        const r = m.rule(o.target);
        return (
          <Row key={o.target}>
            <Tag icon="replace">{t("Replaces a rule")}</Tag>
            <span lang="">{r ? <Prose>{m.summed(r.b, r.f)?.text ?? r.f.text}</Prose> : o.target}</span>
            <Button look="bare" icon="x" onClick={() => onChange({ ...d, overwrites: d.overwrites.filter((x) => x !== o) })}>
              {t("Follow it again")}
            </Button>
          </Row>
        );
      })}
      {l.view === "Rules" && all.length > 0 && (
        <Choose
          says={t("Make it take the place of a shared rule")}
          hint={t("Words of the rule to replace")}
          all={all}
          onPick={(target) => onChange({ ...d, overwrites: [...d.overwrites, { target, by: l.key }] })}
        />
      )}
    </Stack>
  );
}

/** What it was stays known, so that whatever names it follows. */
export function renamed(d: Draft, l: Line, typed: string): Draft {
  const name = slug(typed) + (/[-\s]$/.test(typed) && slug(typed) ? "-" : "");
  const from = l.fresh ? l.from : (l.from ?? `${d.id}.${l.name}`);
  return { ...d, lines: d.lines.map((x) => (x === l ? { ...l, name, auto: !name && !isCoded(l.view), from } : x)) };
}

type Writing = { d: Draft; onChange: (d: Draft) => void };
const fields = css({ display: "grid", gridTemplateColumns: "minmax(0, 1fr)", gap: "5" });

/** Whether its whole sentence moved while the short one stayed as it was. */
export function useReworded(d: Draft, l: Line) {
  const m = useProject();
  const group = d.groups.find((g) => g.keys.includes(l.key));
  const was = d.mark && m.bricks.get(d.id)?.facts.find((f) => f.name === (l.from?.split(".")[1] ?? l.name));
  return Boolean(was && was.text !== l.text.trim() && (group ? group.text && !group.read : l.short && !l.read));
}

/** What everybody reads first. One such sentence may speak for several rules. */
function Told({ d, l, onChange }: Writing & { l: Line }) {
  const m = useProject();
  const language = toldIn(m);
  const reworded = useReworded(d, l);
  if (!language) return null;
  const group = d.groups.find((g) => g.keys.includes(l.key));
  const set = (text: string, read = false) =>
    group
      ? onChange({ ...d, groups: d.groups.map((g) => (g === group ? { ...g, text, read } : g)) })
      : onChange({ ...d, lines: d.lines.map((x) => (x === l ? { ...l, short: text, read } : x)) });
  const text = group ? group.text : (l.short ?? "");
  return (
    <Stack gap={2}>
      <Labelled
        says={t("In short, in {language}", { language: languageName(language) })}
        note={
          group && group.keys.length > 1
            ? t("Read first by everyone. This sentence speaks for {rules} at once.", { rules: plural(group.keys.length, "rule") })
            : t("Read first by everyone. Plain words, one idea.")
        }
      >
        <Sentences value={text} onType={(now) => set(now)} data-short="" />
      </Labelled>
      {reworded && (
        <Row>
          <Soft small>{t("The whole sentence changed. Does the short one still say it right?")}</Soft>
          <Button look="chip" icon="check" onClick={() => set(text, true)}>
            {t("Yes, it is still right")}
          </Button>
        </Row>
      )}
    </Stack>
  );
}

function Whole({ d, l, onChange }: Writing & { l: Line }) {
  const { all, go } = useDesk();
  const set = (more: Partial<Line>) => onChange({ ...d, lines: d.lines.map((x) => (x === l ? { ...l, ...more } : x)) });
  const cases = CASES[l.view];
  const makeData = (title: string) => {
    const made = blank("data", title);
    // The line and the new data in one go: each alone would undo the other.
    const now = { ...d, lines: d.lines.map((x) => (x === l && l.type ? { ...l, type: { ...l.type, of: idOf(made) } } : x)) };
    const known = all.find((x) => idOf(x) === idOf(made));
    go([...put(all, d, now), ...(known ? [] : [made])], { who: (known ?? made).who });
  };
  return (
    <>
      {isCoded(l.view) && (
        <Labelled says={t("Its short name")} note={t("In small letters, as those who build it will write it.")}>
          <Words
            className={css({ maxWidth: "44ch", fontFamily: "mono" })}
            value={l.name}
            spellCheck={false}
            onType={(name) => onChange(renamed(d, l, name))}
            data-name=""
          />
        </Labelled>
      )}
      {l.type && <TypePicker field value={l.type} all={all} onChange={(type) => set({ type })} onMakeData={makeData} />}
      {l.view === "Criteria" ? (
        <Criterion text={l.text} onType={(text) => set({ text })} />
      ) : (
        <Labelled says={isCoded(l.view) ? t("What it means") : t("The whole sentence")}>
          <Sentences value={l.text} onType={(text) => set({ text })} data-text="" />
        </Labelled>
      )}
      {cases && (
        <Group label={t("This line is about")} shown>
          {cases.map(([value, name]) => (
            <Button key={value} look="chip" on={l.case === value} onClick={() => set({ case: l.case === value ? null : value })}>
              {t(name)}
            </Button>
          ))}
        </Group>
      )}
    </>
  );
}

/** All there is to one line, or to the few that one sentence sums up. `brief` leaves out what is seldom needed. */
export function LineForm({ d, some, onChange, brief }: Writing & { some: Line[]; brief?: boolean }) {
  const [l] = some;
  if (!l) return null;
  const [whole, told] = [<Whole key="whole" d={d} l={l} onChange={onChange} />, <Told key="told" d={d} l={l} onChange={onChange} />];
  // The sentence one pressed comes first: it is the one that was read.
  const one = l.fresh || !l.short ? [whole, told] : [told, whole];
  if (brief) return <div className={fields}>{one}</div>;
  if (some.length === 1)
    return (
      <Panel className={css({ gap: "5" })}>
        {one}
        <More d={d} l={l} onChange={onChange} />
      </Panel>
    );
  return (
    <div className={fields}>
      <Panel>
        <Told d={d} l={l} onChange={onChange} />
      </Panel>
      {some.map((x) => (
        <Panel key={x.key} className={css({ gap: "5" })} data-of-group={x.name}>
          <Row className={css({ justifyContent: "space-between" })}>
            <H3 lang="">{worded(x.name)}</H3>
            <Button look="bare" icon="trash-2" onClick={() => onChange(without(d, [x]))}>
              {t("Take it away")}
            </Button>
          </Row>
          <Whole d={d} l={x} onChange={onChange} />
          <More d={d} l={x} onChange={onChange} />
        </Panel>
      ))}
    </div>
  );
}
/** One never saved goes at once; what the file says stays in sight, to be put back. */
export const without = (d: Draft, some: Line[]): Draft => ({
  ...d,
  lines: d.lines.flatMap((x) => (!some.includes(x) ? x : x.fresh ? [] : { ...x, gone: true })),
});
