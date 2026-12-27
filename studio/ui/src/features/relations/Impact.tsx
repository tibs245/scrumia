import type { ReactNode } from "react";
import { css } from "styled-system/css";
import { Apps, Circles } from "~/features/contracts/Aside";
import { isTested } from "~/features/contracts/Forms";
import { cx } from "~/lib/cx";
import { plural, t } from "~/lib/language";
import { type Model, once, useProject } from "~/lib/model";
import type { Brick } from "~/lib/types";
import { Card } from "~/ui/Card";
import { Cards, Part, surface } from "~/ui/layout";
import { BrickLinks } from "~/ui/links";
import { H3, Soft } from "~/ui/text";

/** What a change to this brick meets, read from the specs: nothing here looks at the code. */
export function impactOf(m: Model, b: Brick, reached: Brick[]) {
  const contracts = m.contracts(b);
  const own = b.kind === "feature" ? [b, ...reached] : reached;
  return {
    contracts,
    apps: [...new Set(contracts.flatMap((c) => [...c.provided, ...c.called]))].sort(),
    untested: own.filter((f) => f.weight.criteria > 0 && !f.weight.tested),
    unproved: contracts.filter((c) => c.facts.some((f) => f.view === "Criteria" && !isTested(f))),
    circles: m.circles(b),
  };
}
type Advice = { title: string; says: string; ids?: string[] };
export function adviceOf(m: Model, b: Brick, reached: Brick[]): Advice[] {
  const { untested, unproved, apps } = impactOf(m, b, reached);
  const direct = b.kind === "feature" ? 0 : reached.length;
  const shared = once(m.included(b)).filter((x) => m.reached(x.b).length > 1).length;
  return [
    ...(untested.length
      ? [
          {
            title: t("Write a test first"),
            says: t("Nothing would say that these are broken: none of their criteria has an automated test."),
            ids: untested.map((f) => f.id),
          },
        ]
      : []),
    ...(unproved.length
      ? [
          {
            title: t("Finish the examples of these contracts"),
            says: t("At least one of their examples has no test: both sides could stop agreeing without anybody seeing it."),
            ids: unproved.map((c) => c.id),
          },
        ]
      : []),
    ...(direct > 1
      ? [
          {
            title: t("Change it on its own"),
            says: t("{features} rely on it. A ticket for it alone comes first, and theirs follow.", {
              features: plural(direct, "feature"),
            }),
          },
        ]
      : []),
    ...(b.kind === "contract" && apps.length > 1
      ? [
          {
            title: t("Keep the former answer for a while"),
            says: t(
              "The applications are not all updated at the same time: what is added is optional first, and what is removed goes last.",
            ),
          },
        ]
      : []),
    ...(b.kind === "feature" && shared > 0
      ? [
          {
            title: t("Leave what is shared as it is"),
            says: t("{parts} of it also serve other features: changing only its own text touches nobody else.", {
              parts: plural(shared, "part"),
            }),
          },
        ]
      : []),
  ];
}

const Figure = ({ what, children }: { what: string; children?: ReactNode }) => (
  <div className={cx(surface, css({ display: "grid", alignContent: "start", gap: "2", p: "4" }))} data-impact="">
    <b className={css({ fontFamily: "display", fontSize: "xl", lineHeight: "snug" })}>{what}</b>
    {children}
  </div>
);

export function Impact({ b, reached }: { b: Brick; reached: Brick[] }) {
  const m = useProject();
  const { apps, contracts, untested, circles } = impactOf(m, b, reached);
  const others = reached.length;
  return (
    <div className={css({ display: "grid", gridTemplateColumns: "minmax(0, 1fr)", gap: "4" })}>
      <div className={css({ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(230px, 100%), 1fr))", gap: "4" })}>
        <Figure what={plural(others, b.kind === "feature" ? "other feature" : "feature")}>
          {(others > 0 || untested.length > 0) && (
            <Soft>
              {untested.length ? t("{n} without any automated test", { n: untested.length }) : t("Each one has an automated test")}
            </Soft>
          )}
        </Figure>
        {apps.length > 0 && (
          <Figure what={plural(apps.length, "application")}>
            <Apps all={apps} />
          </Figure>
        )}
        {contracts.length > 0 && b.kind !== "contract" && (
          <Figure what={plural(contracts.length, "contract")}>
            <Soft>{t("what they send each other")}</Soft>
          </Figure>
        )}
      </div>
      <Circles all={circles} />
    </div>
  );
}

export function Advised({ b, reached }: { b: Brick; reached: Brick[] }) {
  const all = adviceOf(useProject(), b, reached);
  return (
    all.length > 0 && (
      <Part sign="lightbulb" title={t("Advice")} n={all.length} says={t("Worked out from the specs, not from the code.")}>
        <Cards>
          {all.map((a) => (
            <Card key={a.title} data-advice="">
              <H3>{a.title}</H3>
              <p>{a.says}</p>
              {a.ids && <BrickLinks ids={a.ids} />}
            </Card>
          ))}
        </Cards>
      </Part>
    )
  );
}
