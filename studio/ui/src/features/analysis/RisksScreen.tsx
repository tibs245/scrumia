import { type ReactNode, useState } from "react";
import { css } from "styled-system/css";
import { aspectsOf } from "~/features/aspects";
import { RiskTag } from "~/features/Risk";
import { cx } from "~/lib/cx";
import { number, t } from "~/lib/language";
import { broughtIn, type Level, levelOf, measuredIn, ranked } from "~/lib/maturity";
import { type Model, useProject } from "~/lib/model";
import type { Brick, Looked, Maturity, Measured } from "~/lib/types";
import { Button, Group } from "~/ui/controls";
import { Icon } from "~/ui/Icon";
import { Lead, Part, Row, Stack, surface, Titled } from "~/ui/layout";
import { BrickLink } from "~/ui/links";
import { LOOKED, RISK } from "~/ui/states";
import { Tag } from "~/ui/Tag";
import { Big, None, Soft, Spec } from "~/ui/text";
import { AnalysisTabs } from "./AnalysisTabs";

type Line = { b: Brick; x: Maturity };
type Words = Map<string, { title: string }>;

const cell = css({
  display: "inline-flex",
  alignItems: "center",
  justifyContent: "center",
  gap: "tight",
  width: "2.5rem",
  height: "2rem",
  borderRadius: "sm",
  color: "text-soft",
  fontVariantNumeric: "tabular-nums",
  "&[data-hue]": {
    bg: "light-dark(color-mix(in oklab, var(--hue) 18%, var(--surface)), color-mix(in oklab, var(--hue) 26%, var(--surface)))",
    color: "color-mix(in oklab, var(--hue) 75%, var(--text))",
    fontWeight: "strong",
  },
});
const Nobody = () => <span aria-hidden="true" className={css({ width: "1", height: "1", borderRadius: "50%", bg: "text-faint" })} />;
/** One aspect of one brick: its figure when a risk is known, else the sign of what was decided. A dot is nobody yet. */
function Cell({ x, title }: { x: Pick<Looked, "status" | "risk">; title: string }) {
  const level = levelOf(x.risk);
  const [word, icon] = LOOKED[x.status ?? "nobody"];
  const says = level
    ? t("{aspect}: {status}, spec risk {n}, {level}", { aspect: title, status: t(word), n: x.risk, level: t(RISK[level][0]) })
    : t("{aspect}: {status}", { aspect: title, status: t(word) });
  return (
    <span role="img" aria-label={says} title={says} className={cell} data-hue={level ? RISK[level][1] : undefined} data-cell={x.risk}>
      {level && x.risk}
      {icon && (!level || x.status === "ignored") && <Icon name={icon} className={level ? css({ fontSize: "xs" }) : undefined} />}
      {!icon && <Nobody />}
    </span>
  );
}

const Legend = () => (
  <ul className={css({ display: "flex", flexWrap: "wrap", columnGap: "5", rowGap: "2" })} data-legend="">
    {Object.values(RISK).map(([word, hue, from, to]) => (
      <li key={word}>
        <Tag tone="hued" hue={hue}>
          {t("{word}: {from} to {to}", { word: t(word), from, to })}
        </Tag>
      </li>
    ))}
    {Object.values(LOOKED).map(([word, icon]) => (
      <li key={word} className={css({ display: "inline-flex", alignItems: "center", gap: "2", color: "text-soft", fontSize: "sm" })}>
        {icon ? <Icon name={icon} /> : <Nobody />}
        {t(word)}
      </li>
    ))}
  </ul>
);

/** The grid needs room for its columns: the more aspects, the wider the page before it takes the place of the list. */
const FEW = 12;
const MANY = 18;
const grid = {
  few: css({ "@container main (max-width: 940px)": { display: "none" } }),
  many: css({ "@container main (max-width: 1240px)": { display: "none" } }),
};
const list = {
  few: css({ "@container main (min-width: 940.1px)": { display: "none" } }),
  many: css({ "@container main (min-width: 1240.1px)": { display: "none" } }),
};

const head = css({
  position: "sticky",
  top: "0",
  zIndex: 1,
  px: "1",
  py: "2",
  bg: "ground",
  borderBottom: "1px solid",
  borderBottomColor: "border-strong",
  verticalAlign: "bottom",
  textAlign: "left",
  fontWeight: "medium",
  fontSize: "sm",
  lineHeight: "snug",
});
const standing = css({
  writingMode: "vertical-rl",
  lineHeight: "body",
  transform: "rotate(180deg)",
  width: "fit-content",
  maxHeight: "12rem",
  marginLeft: "auto",
  marginRight: "auto",
});
const box = css({ px: "1", py: "1", borderBottom: "1px solid", borderBottomColor: "border", textAlign: "center" });

function Grid({ groups, words, className }: { groups: [string | null, Line[]][]; words: Words; className: string }) {
  return (
    <table className={cx(css({ borderCollapse: "separate", borderSpacing: "0" }), className)} data-risk-grid="">
      <thead>
        <tr>
          <th scope="col" className={cx(head, css({ width: "full" }))}>
            {t("Feature")}
          </th>
          <th scope="col" className={head}>
            {t("Highest spec risk")}
          </th>
          {[...words].map(([name, { title }]) => (
            <th key={name} scope="col" className={head} data-column={name}>
              <div className={standing}>{title}</div>
            </th>
          ))}
          <th scope="col" className={head}>
            {t("Brought by what it includes")}
          </th>
        </tr>
      </thead>
      {groups.map(([says, all]) => (
        <tbody key={says ?? ""}>
          {says && (
            <tr>
              <th
                scope="rowgroup"
                colSpan={words.size + 3}
                className={css({ pt: "5", pb: "1", textAlign: "left", color: "text-soft", fontWeight: "medium" })}
              >
                {says}
              </th>
            </tr>
          )}
          {all.map(({ b, x }) => (
            <tr key={b.id} data-risks-of={b.id} className={css({ _hover: { bg: "surface-sunken" } })}>
              <th scope="row" className={cx(box, css({ textAlign: "left", fontWeight: "body" }))}>
                <BrickLink id={b.id} />
              </th>
              <td className={box}>
                <RiskTag n={x.highest} />
              </td>
              {x.aspects.map((a) => (
                <td key={a.aspect} className={box}>
                  <Cell x={a} title={words.get(a.aspect)?.title ?? a.aspect} />
                </td>
              ))}
              <td className={box}>{broughtIn(x) > 0 && <RiskTag n={broughtIn(x)} />}</td>
            </tr>
          ))}
        </tbody>
      ))}
    </table>
  );
}

/** The same, feature by feature: what was looked at by its name, the rest in one sentence. */
function Listed({ line: { b, x }, words }: { line: Line; words: Words }) {
  const named = (a: Looked) => words.get(a.aspect)?.title ?? a.aspect;
  const rest = x.aspects.filter((a) => !a.status);
  return (
    <li className={cx(surface, css({ p: "4", display: "grid", gridTemplateColumns: "minmax(0, 1fr)", gap: "3" }))} data-risks-of={b.id}>
      <Row className={css({ justifyContent: "space-between" })}>
        <BrickLink id={b.id} />
        <RiskTag n={x.highest} />
      </Row>
      {rest.length < x.aspects.length && (
        <ul className={css({ display: "grid", gap: "1" })}>
          {x.aspects
            .filter((a) => a.status)
            .map((a) => (
              <li key={a.aspect} className={css({ display: "flex", alignItems: "center", gap: "2" })}>
                <Cell x={a} title={named(a)} />
                {/* Said by the cell already: its name is there to be seen. */}
                <span aria-hidden="true" className={css({ minWidth: "0" })}>
                  {named(a)}
                </span>
              </li>
            ))}
        </ul>
      )}
      {rest.length > 0 && <Soft small>{t("Not looked at yet: {aspects}", { aspects: rest.map(named).join(", ") })}</Soft>}
      {broughtIn(x) > 0 && (
        <Row className={css({ fontSize: "sm" })}>
          {t("Brought by what it includes")} <RiskTag n={broughtIn(x)} />
        </Row>
      )}
    </li>
  );
}

const Figure = ({ n, children }: { n: number; children: ReactNode }) => (
  <li className={css({ display: "flex", alignItems: "center", gap: "2" })}>
    <Big>{number(n)}</Big> {children}
  </li>
);

export function RisksScreen() {
  const m = useProject();
  const of = measuredIn(m.data);
  return of && <Risks m={m} of={of} />;
}
function Risks({ m, of }: { m: Model; of: Measured }) {
  const [area, setArea] = useState<string | null>(null);
  const measured = m.features.filter((b) => of.bricks[b.id]);
  const areas = m.data.areas.filter((a) => measured.some((b) => b.area === a.name));
  const { known, unknown } = ranked(
    measured.filter((b) => !area || b.area === area),
    of.bricks,
    (b) => m.title(b.id),
  );
  const all = [...known, ...unknown];
  const words = aspectsOf(m, of);
  const groups: [string | null, Line[]][] = [
    [null, known],
    [known.length ? t("No spec risk known yet") : null, unknown],
  ];
  const drawn = groups.filter(([, lines]) => lines.length);
  const room = words.size > MANY ? null : words.size > FEW ? "many" : "few";
  return (
    <>
      <Titled
        title={
          <span className={css({ display: "inline-flex", flexWrap: "wrap", alignItems: "center", gap: "3" })}>
            {t("Risk analysis")}
            <Tag className={css({ color: "text-soft", letterSpacing: "0" })}>{t("Optional")}</Tag>
          </span>
        }
      >
        <Lead>
          {t(
            "What was looked at beyond what the specs ask for, and the risk it leaves. Nothing here is required: it holds no feature back and adds no debt.",
          )}
        </Lead>
        <AnalysisTabs here="risks" />
        {areas.length > 1 && (
          <Group label={t("Area")} shown>
            <Button look="chip" on={!area} onClick={() => setArea(null)}>
              {t("All")}
            </Button>
            {areas.map((a) => (
              <Button key={a.name} look="chip" on={area === a.name} onClick={() => setArea(a.name)}>
                <Spec>{m.areaWords(a)[0]}</Spec>
              </Button>
            ))}
          </Group>
        )}
      </Titled>
      <Part sign="gauge" title={t("The highest risk first")} n={all.length}>
        <ul className={css({ display: "flex", flexWrap: "wrap", columnGap: "8", rowGap: "3" })} data-risk-figures="">
          {(Object.keys(RISK) as Level[]).reverse().map((level) => (
            <Figure key={level} n={known.filter((r) => levelOf(r.x.highest) === level).length}>
              {t(RISK[level][0])}
            </Figure>
          ))}
          <Figure n={unknown.length}>{t("Not known yet")}</Figure>
          <Figure n={all.reduce((n, r) => n + r.x.accepted, 0)}>{t("Accepted gaps")}</Figure>
        </ul>
        <Legend />
        {!all.length && <None>{t("No feature is measured here.")}</None>}
        {all.length > 0 && room && <Grid groups={drawn} words={words} className={grid[room]} />}
        <Stack gap={5} className={cx(room && list[room])} data-risk-list="">
          {drawn.map(([says, lines]) => (
            <Stack key={says ?? ""}>
              {says && <Soft>{says}</Soft>}
              <ul
                className={css({
                  display: "grid",
                  gridTemplateColumns: "repeat(auto-fill, minmax(min(300px, 100%), 1fr))",
                  gap: "3",
                  alignItems: "start",
                })}
              >
                {lines.map((line) => (
                  <Listed key={line.b.id} line={line} words={words} />
                ))}
              </ul>
            </Stack>
          ))}
        </Stack>
      </Part>
    </>
  );
}
