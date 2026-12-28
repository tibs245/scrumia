import { css } from "styled-system/css";
import { ContractAside, DataAside } from "~/features/ContractAside";
import { ContractForm, DataForm } from "~/features/ContractForms";
import { Heading } from "~/features/Heading";
import { ListMark, SortedList } from "~/features/Lines";
import { SeeAlso } from "~/features/Near";
import { ToRead } from "~/features/Rule";
import { cx } from "~/lib/cx";
import { t, worded } from "~/lib/language";
import { hasForm, isForm, type ListName, listOf, once, originOf, useProject } from "~/lib/model";
import { flipped, read, useReading } from "~/lib/reading";
import type { Brick, Fact } from "~/lib/types";
import { Button, Group } from "~/ui/controls";
import { turning } from "~/ui/Fold";
import { Icon } from "~/ui/Icon";
import { Panel, Part, Stack } from "~/ui/layout";
import { OriginMark } from "~/ui/Marks";
import { Missing } from "~/ui/Missing";
import { LIST_NAMES, LISTS, VIEW_ICON } from "~/ui/states";
import { H2, H3, None, Prose, Soft, Unseen } from "~/ui/text";
import { FurtherCard } from "./FurtherCard";
import { Glance } from "./Glance";
import { Place } from "./Place";
import { Reasons, reasonsOf } from "./Reasons";
import { Sketch } from "./Sketch";
import { StageCard } from "./StageCard";
import { Subjects } from "./Subjects";
import { linesOf, subjectsOf, told } from "./sorting";

/** What each reader sets aside. */
const READINGS: Record<string, ListName[]> = {
  All: [],
  Product: ["Contract", "Criteria", "Technical"],
  Developer: ["Why"],
  Test: ["Why", "Screen", "Rules", "Constraints", "Contract", "Technical", "Scope"],
};
const LENGTHS = { short: "Summaries", titles: "Titles", full: "In full" } as const;
const roomy = matchMedia("(min-width: 1101px)");

function Why({ b }: { b: Brick }) {
  const m = useProject();
  const { length } = useReading();
  return (
    <Panel className={css({ alignContent: "start" })}>
      <H2 className={css({ display: "flex", alignItems: "center", gap: "3" })}>
        <Icon name={VIEW_ICON.Why} className={css({ fontSize: "xl" })} />
        {t(b.kind === "feature" ? "Why" : "Why it exists")}
      </H2>
      {b.kind !== "feature" ? (
        <Reasons b={b} full={length !== "short"} />
      ) : (
        reasonsOf(b).map((f, i) => {
          const short = length === "short" ? m.summed(b, f) : undefined;
          return (
            <p
              key={f.name}
              lang=""
              className={i ? css({ color: "text-soft", maxWidth: "76ch" }) : css({ maxWidth: "64ch", fontSize: "lg", lineHeight: "1.55" })}
            >
              {i > 0 && !short && <b>{worded(f.name)}. </b>}
              <Prose>{short?.text ?? f.text}</Prose> <ToRead old={short?.old} />
              {i === 0 && <Unseen>{`${b.id}.${f.name}`}</Unseen>}
            </p>
          );
        })
      )}
    </Panel>
  );
}

const bar = css({
  display: "grid",
  px: "4",
  py: "3",
  border: "1px solid",
  borderColor: "border",
  borderRadius: "md",
  bg: "surface",
});
/** One choice: its name, then its answers. Short ones share a line, so the card stays low. */
const Choice = ({ name, wide, children }: { name: string; wide?: boolean; children: React.ReactNode }) => (
  <div className={css({ display: "grid", gap: "1", alignContent: "start", minWidth: "0", flexBasis: wide ? "full" : "auto" })}>
    <H3 className={css({ color: "text-soft", fontSize: "sm" })}>{name}</H3>
    <Group label={name}>{children}</Group>
  </div>
);
const small = css({ minHeight: "36px", py: "1", px: "3" });
/** The picture of a type is a reminder here, no taller than the word beside it. */
const badge = css({
  minHeight: "8",
  py: "0",
  px: "3",
  gap: "2",
  fontSize: "sm",
  "& [data-mark]": { width: "1.25rem", height: "1.25rem", fontSize: "0.7rem" },
});
const Eye = ({ on, name, sign, n, onFlip }: { on: boolean; name: string; sign: React.ReactNode; n: number; onFlip: () => void }) => (
  <Button look="chip" icon={on ? "eye" : "eye-off"} on={on} onClick={onFlip} className={badge}>
    {sign}
    {name}
    <small>{n}</small>
  </Button>
);

export function BrickScreen({ id }: { id: string }) {
  const m = useProject();
  const { hidden, off, length: asked, bar: barOpen, replaced, by, flat } = useReading();
  const barShown = barOpen ?? roomy.matches;
  const b = m.bricks.get(id);
  if (!b) return <Missing id={id} />;
  // What is exchanged and kept has a form of its own: its lines are read there, not among the rules.
  const formed = hasForm(b) || b.kind === "contract";
  // What a contract or a kind of data names opens from its field, and its relations list them all.
  const roots = flat ? m.flat(b).map((x) => x.b) : [b];
  // Laid flat, what several of its parts include is told once.
  const brought = roots.flatMap((r) => [...(r === b ? [] : [{ b: r, args: {}, via: b.id }]), ...m.included(r)]);
  const included = brought
    .filter(
      (x, i) => roots.length === 1 || brought.findIndex((y) => y.b === x.b && JSON.stringify(y.args) === JSON.stringify(x.args)) === i,
    )
    .filter((x) => !formed || !(hasForm(x.b) || x.b.kind === "contract"));
  const why = reasonsOf(b);
  // A rule the drawing shows is read beside it, not a second time in its list.
  const draws = b.sketch && !hidden.has("Screen") && !off.has(originOf(b)) ? b.sketch : null;
  const inForm = (x: Brick, f: Fact) => isForm(f) || (x === b && b.kind === "contract" && f.view === "Criteria");
  const forms = once(included)
    .map((x) => x.b)
    .filter((x) => hasForm(x) && !off.has(originOf(x)));
  const lines = linesOf(m, b, included, { summed: asked === "short", off, drawn: draws?.rules ?? [], replaced }).filter(
    (x) => !inForm(x.b, x.facts[0]!),
  );
  const gone = m.overwritten(b);
  const all = [b, ...included.map((x) => x.b)];
  const facts = [...new Set(all)].flatMap((x) =>
    x.facts
      .filter((f) => f.view !== "Why" && !inForm(x, f) && (replaced || !gone.has(`${x.id}.${f.name}`)))
      .map((f) => ({ list: listOf(x, f), origin: originOf(x) })),
  );
  const present = LIST_NAMES.filter((l) =>
    l === "Why" ? why.length : (l === "Screen" && b.sketch) || (l === "Contract" && forms.length > 0) || facts.some((x) => x.list === l),
  );
  const howMany = (l: ListName) =>
    l === "Why"
      ? why.length
      : l === "Screen"
        ? facts.filter((x) => x.list === l).length
        : told(lines.filter((x) => x.list === l)) + (l === "Contract" ? forms.length : 0);
  const same = Object.keys(READINGS).find((r) => READINGS[r]!.length === hidden.size && READINGS[r]!.every((v) => hidden.has(v)));
  const origins = [...new Set(all.map(originOf))].sort();
  const summed = all.some((x) => m.summary(x).length);
  const length = asked === "short" && !summed ? "titles" : asked;
  const reason = (why.length > 0 || b.kind === "constraint") && !hidden.has("Why");
  const shown = LIST_NAMES.slice(1).filter((l) => present.includes(l) && !hidden.has(l) && ((l === "Screen" && draws) || howMany(l)));
  const kept = lines.filter((x) => !hidden.has(x.list));
  const subjects = subjectsOf(m, kept, roots, draws?.rules ?? []);
  const bySubject = !formed && (by ? by === "subject" : subjects.length > 1);
  const sorts = !formed && subjects.length > 1;
  const hide = (l: ListName) => () => read({ hidden: flipped(hidden, l) });

  return (
    <>
      <Heading b={b} here="Read" />
      <div
        className={cx(
          css({ display: "grid", gridTemplateColumns: "minmax(0, 1fr)", gap: "5", alignItems: "start" }),
          css({ "@container main (min-width: 861px)": { gridTemplateColumns: "minmax(0, 3fr) minmax(280px, 2fr)" } }),
        )}
      >
        <Stack gap={5}>
          {reason && <Why b={b} />}
          <Place b={b} />
          {b.kind === "contract" ? (
            <ContractAside b={b} />
          ) : formed ? (
            <DataAside b={b} />
          ) : (
            <Glance b={b} included={included} howMany={howMany} />
          )}
        </Stack>
        <Stack gap={5}>
          <StageCard key={b.id} b={b} />
          <FurtherCard b={b} />
        </Stack>
      </div>
      {formed && (b.kind === "contract" ? <ContractForm b={b} /> : <DataForm b={b} />)}
      <div
        hidden={formed && !present.some((l) => l !== "Why") && !b.parts.length}
        className={css({ display: "grid", gridTemplateColumns: "minmax(0, 1fr)", gap: "6", _hidden: { display: "none" } })}
      >
        <details className={bar} open={barShown} onToggle={(e) => read({ bar: e.currentTarget.open })} data-bar="">
          <summary
            className={css({
              display: "flex",
              flexWrap: "wrap",
              alignItems: "center",
              columnGap: "2",
              minHeight: "8",
              _hover: { color: "accent" },
            })}
          >
            <Icon name="chevron-right" className={cx(turning, css({ color: "text-soft" }))} />
            <Icon name="sliders-horizontal" />
            <b>{t("Show and hide")}</b>
            {!barShown && (
              <Soft small className={css({ ml: "2" })}>
                {[same ? t(same) : t("Some types hidden"), sorts && t(bySubject ? "By subject" : "By type"), t(LENGTHS[length])]
                  .filter(Boolean)
                  .join(" · ")}
              </Soft>
            )}
          </summary>
          <div className={css({ display: "flex", flexWrap: "wrap", columnGap: "8", rowGap: "4", pt: "3", pb: "1" })}>
            <Choice name={t("Ready-made reading")}>
              {Object.keys(READINGS).map((r) => (
                <Button key={r} className={small} on={r === same} onClick={() => read({ hidden: new Set(READINGS[r]) })}>
                  {t(r)}
                </Button>
              ))}
            </Choice>
            {sorts && (
              <Choice name={t("Gathered")}>
                <Button className={small} on={bySubject} onClick={() => read({ by: "subject" })} data-by="subject">
                  {t("By subject")}
                </Button>
                <Button className={small} on={!bySubject} onClick={() => read({ by: "type" })} data-by="type">
                  {t("By type")}
                </Button>
              </Choice>
            )}
            <Choice name={t("Reading length")}>
              {(Object.keys(LENGTHS) as (keyof typeof LENGTHS)[])
                .filter((k) => summed || k !== "short")
                .map((k) => (
                  <Button key={k} className={small} on={length === k} onClick={() => read({ length: k })}>
                    {t(LENGTHS[k])}
                  </Button>
                ))}
            </Choice>
            <Choice name={t("Types of information")} wide>
              {present.map((l) => (
                <Eye key={l} on={!hidden.has(l)} name={t(LISTS[l][0])} sign={<ListMark list={l} />} n={howMany(l)} onFlip={hide(l)} />
              ))}
            </Choice>
            {origins.length > 1 && (
              <Choice name={t("Origin")}>
                {origins.map((o) => (
                  <Eye
                    key={o}
                    on={!off.has(o)}
                    name={o || t("This project")}
                    sign={<OriginMark module={o || null} />}
                    n={facts.filter((x) => x.origin === o).length}
                    onFlip={() => read({ off: flipped(off, o) })}
                  />
                ))}
              </Choice>
            )}
            {gone.size > 0 && (
              <Choice name={t("Replaced rules")}>
                <Eye
                  on={replaced}
                  name={t("Show them, crossed out")}
                  sign={<Icon name="replace" />}
                  n={gone.size}
                  onFlip={() => read({ replaced: !replaced })}
                />
              </Choice>
            )}
          </div>
        </details>
        <Stack gap={6}>
          {(bySubject ? shown.filter((l) => l === "Screen" && draws) : shown).map((l) =>
            l === "Screen" && draws ? (
              <Part key={l} sign={LISTS.Screen[1]} title={t(LISTS.Screen[0])} says={t(LISTS.Screen[2])}>
                <Sketch b={b} sketch={draws} included={included} alone={bySubject} />
              </Part>
            ) : (
              <SortedList
                key={l}
                here={b}
                list={l}
                rank={shown.length > 1 ? LIST_NAMES.indexOf(l) - 1 : 0}
                lines={lines.filter((x) => x.list === l)}
                forms={l === "Contract" ? forms : []}
                open={length === "full"}
              />
            ),
          )}
          {bySubject && <Subjects here={b} roots={roots} all={subjects} open={length === "full"} />}
          {bySubject && forms.length > 0 && !hidden.has("Contract") && (
            <SortedList here={b} list="Contract" rank={0} lines={[]} forms={forms} open={length === "full"} />
          )}
          {bySubject && shown.includes("Scope") && (
            <SortedList
              here={b}
              list="Scope"
              rank={0}
              lines={lines.filter((x) => x.list === "Scope")}
              forms={[]}
              open={length === "full"}
            />
          )}
          {!shown.length && !b.parts.length && <None>{t("Nothing here for this reading. Choose a type of information to show.")}</None>}
        </Stack>
      </div>
      <SeeAlso id={b.id} />
    </>
  );
}
