import { css } from "styled-system/css";
import { cx } from "~/lib/cx";
import { languageName, plural, t, worded } from "~/lib/language";
import { useProject } from "~/lib/model";
import { Button, Group } from "~/ui/controls";
import { Fold } from "~/ui/Fold";
import { Icon } from "~/ui/Icon";
import { Row, Stack } from "~/ui/layout";
import { Mark } from "~/ui/Marks";
import { Tag } from "~/ui/Tag";
import { Prose, Soft } from "~/ui/text";
import { Labelled, Sentences, Words } from "./bits";
import { type Choice, Choose } from "./Choose";
import { Criterion } from "./Criterion";
import { type Draft, isCoded, type Line, nameFrom, slug, toldIn } from "./draft";
import { TypePicker } from "./TypePicker";
import { CASES } from "./views";

const box = css({ borderTop: "1px solid", borderTopColor: "border", "&:first-child": { borderTop: "0" } });
const head = css({
  display: "flex",
  flexWrap: "wrap",
  alignItems: "center",
  columnGap: "3",
  rowGap: "1",
  minHeight: "10",
  py: "2",
  px: "4",
});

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

function More({ d, l, onChange, onMove }: { d: Draft; l: Line; onChange: (d: Draft) => void; onMove: (by: -1 | 1) => void }) {
  const m = useProject();
  const all = useReplaceable(d);
  const mine = d.overwrites.filter((o) => o.by === l.key);
  return (
    <Fold title={t("More about this line")}>
      <Stack gap={5} className={css({ pt: "2" })}>
        <Row>
          <Button icon="chevron-up" onClick={() => onMove(-1)}>
            {t("Move up")}
          </Button>
          <Button icon="chevron-down" onClick={() => onMove(1)}>
            {t("Move down")}
          </Button>
        </Row>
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
    </Fold>
  );
}

/** What it was stays known, so that whatever names it follows. */
export function renamed(d: Draft, l: Line, typed: string): Draft {
  const name = slug(typed) + (/[-\s]$/.test(typed) && slug(typed) ? "-" : "");
  const from = l.fresh ? l.from : (l.from ?? `${d.id}.${l.name}`);
  return { ...d, lines: d.lines.map((x) => (x === l ? { ...l, name, auto: !name && !isCoded(l.view), from } : x)) };
}

/** One sentence: read on one line, written in full once opened. */
export function LineEditor({
  d,
  l,
  all,
  open,
  onOpen,
  onChange,
  onMakeData,
}: {
  d: Draft;
  l: Line;
  all: Draft[];
  open: boolean;
  onOpen: (open: boolean) => void;
  onChange: (d: Draft) => void;
  onMakeData: (title: string) => void;
}) {
  const m = useProject();
  const language = toldIn(m);
  const set = (more: Partial<Line>) => onChange({ ...d, lines: d.lines.map((x) => (x === l ? { ...l, ...more } : x)) });
  const setGroup = (text: string, read = false) =>
    onChange({ ...d, groups: d.groups.map((g) => (g.keys.includes(l.key) ? { ...g, text, read } : g)) });
  const group = d.groups.find((g) => g.keys.includes(l.key));
  const short = group ? group.text : (l.short ?? "");
  const was = d.mark && m.bricks.get(d.id)?.facts.find((f) => f.name === (l.from?.split(".")[1] ?? l.name));
  const reworded = Boolean(was && was.text !== l.text.trim() && short && !(group ? group.read : l.read));
  const cases = CASES[l.view];
  const says = short || l.text;
  const move = (by: -1 | 1) => {
    const same = d.lines.filter((x) => x.view === l.view);
    const other = same[same.indexOf(l) + by];
    if (!other) return;
    const lines = d.lines.map((x) => (x === l ? other : x === other ? l : x));
    onChange({ ...d, lines });
  };
  if (l.gone)
    return (
      <div className={cx(box, head)} data-line={l.name} data-key={l.key}>
        <del className={css({ flex: "1", minWidth: "0", color: "text-soft" })} lang="">
          <Prose>{says}</Prose>
        </del>
        <Button look="bare" icon="undo-2" onClick={() => set({ gone: false })}>
          {t("Put it back")}
        </Button>
      </div>
    );
  return (
    <div className={box} data-line={l.name || "new"} data-key={l.key}>
      <div className={head}>
        {isCoded(l.view) && l.name && <code>{l.name}</code>}
        <span lang="" className={css({ flex: "1 1 24ch", minWidth: "0", lineHeight: "1.5" })}>
          {open ? (
            !isCoded(l.view) && !l.auto && <b>{worded(l.name)}</b>
          ) : says ? (
            <Prose>{says}</Prose>
          ) : (
            <span className={css({ color: "text-soft" })}>{t("Nothing written yet")}</span>
          )}
        </span>
        {reworded && <Tag tone="waits">{t("Short sentence to check")}</Tag>}
        <Button look="bare" icon={open ? "chevron-up" : "pencil"} aria-expanded={open} onClick={() => onOpen(!open)} data-edit-line="">
          {open ? t("Fold") : t("Edit")}
        </Button>
        <Button
          look="bare"
          icon="trash-2"
          aria-label={t("Take away: {what}", { what: says || worded(l.name) })}
          onClick={() => (l.fresh ? onChange({ ...d, lines: d.lines.filter((x) => x !== l) }) : set({ gone: true }))}
        />
      </div>
      {open && (
        <div
          className={css({ display: "grid", gridTemplateColumns: "minmax(0, 1fr)", gap: "5", pt: "1", pb: "5", px: "4", maxWidth: "80ch" })}
        >
          {isCoded(l.view) && (
            <Labelled says={t("Its short name")} note={t("In small letters, as those who build it will write it.")}>
              <Words
                className={css({ maxWidth: "44ch", fontFamily: "mono" })}
                value={l.name}
                spellCheck={false}
                autoFocus={l.fresh}
                onType={(name) => onChange(renamed(d, l, name))}
                data-name=""
              />
            </Labelled>
          )}
          {l.type && <TypePicker field value={l.type} all={all} onChange={(type) => set({ type })} onMakeData={onMakeData} />}
          {l.view === "Criteria" ? (
            <Criterion text={l.text} onType={(text) => set({ text })} />
          ) : (
            <Labelled says={isCoded(l.view) ? t("What it means") : t("The whole sentence")}>
              <Sentences value={l.text} autoFocus={l.fresh && !isCoded(l.view)} onType={(text) => set({ text })} data-text="" />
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
          {language && (
            <Stack gap={2}>
              <Labelled
                says={t("In short, in {language}", { language: languageName(language) })}
                note={
                  group && group.keys.length > 1
                    ? t("Read first by everyone. This sentence speaks for {rules} at once.", { rules: plural(group.keys.length, "rule") })
                    : t("Read first by everyone. Plain words, one idea.")
                }
              >
                <Sentences value={short} onType={(text) => (group ? setGroup(text) : set({ short: text, read: false }))} data-short="" />
              </Labelled>
              {reworded && (
                <Row>
                  <Soft small>{t("The whole sentence changed. Does the short one still say it right?")}</Soft>
                  <Button look="chip" icon="check" onClick={() => (group ? setGroup(group.text, true) : set({ read: true }))}>
                    {t("Yes, it is still right")}
                  </Button>
                </Row>
              )}
            </Stack>
          )}
          <More d={d} l={l} onChange={onChange} onMove={move} />
        </div>
      )}
    </div>
  );
}
export const Added = ({ children, onClick }: { children: string; onClick: () => void }) => (
  <Button className={css({ justifySelf: "start" })} onClick={onClick}>
    <Icon name="plus" />
    {children}
  </Button>
);
