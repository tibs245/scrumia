import type { ReactNode } from "react";
import { css } from "styled-system/css";
import { isTested } from "~/features/ContractForms";
import { crossing } from "~/features/journeyWays";
import { ListMark } from "~/features/Lines";
import { number, plural, t } from "~/lib/language";
import { type Included, type ListName, once, useProject } from "~/lib/model";
import type { Brick } from "~/lib/types";
import { Panel } from "~/ui/layout";
import { BrickLink, BrickLinks, Go, Links } from "~/ui/links";
import { DecisionLinks, ProposalLinks } from "~/ui/Standing";
import { LISTS } from "~/ui/states";
import { Big, H2, Soft, Spec } from "~/ui/text";
import { Belongs } from "./Belongs";

const Told = ({ title, some, children }: { title: string; some: boolean; children: ReactNode }) =>
  some && (
    <div>
      <Soft>{title}</Soft>
      {children}
    </div>
  );

/** The figures of a page are those of its lists, under the same names. */
const COUNTED: ListName[] = ["Rules", "Constraints", "Contract", "Criteria"];

export function Glance({
  b,
  included,
  wide,
  howMany,
}: {
  b: Brick;
  included: Included[];
  wide: boolean;
  howMany: (l: ListName) => number;
}) {
  const m = useProject();
  const isFeature = b.kind === "feature";
  const shares = [...m.sharing(b)];
  const others = isFeature ? shares.filter(([, by]) => !m.onlyConstraints(by)).map(([f]) => f) : m.reached(b);
  const loose = isFeature ? shares.length - others.length : 0;
  // A feature laid flat brings its parts with what they include: they are features, not shared bricks.
  const parts = once(included).filter((x) => x.b.kind !== "feature").length;
  const tested = new Set([b, ...included.map((x) => x.b)].flatMap((x) => x.facts.filter((f) => f.view === "Criteria" && isTested(f)))).size;
  const screen = m.screens.get(b.id);
  const journeys = crossing(m.journeys, b.id);
  return (
    <Panel>
      <H2>{t("At a glance")}</H2>
      <ul className={css({ display: "grid", gap: "2" })}>
        {COUNTED.filter((l) => howMany(l)).map((l) => (
          <li key={l} className={css({ display: "flex", flexWrap: "wrap", alignItems: "center", columnGap: "3" })} data-counted={l}>
            <span className={css({ width: "1.85rem", display: "grid", placeItems: "center" })}>
              <ListMark list={l} />
            </span>
            <Big>{number(howMany(l))}</Big> {t(LISTS[l][0])}
            {l === "Criteria" && (
              <Soft className={css({ flexBasis: "full", pl: "calc(1.85rem + var(--space-3))" })}>
                {t("{n} name an automated test", { n: tested })}
              </Soft>
            )}
          </li>
        ))}
      </ul>
      {b.parts.length > 0 && <p>{t("Made of {parts}, each on its own page", { parts: plural(b.parts.length, "part") })}</p>}
      {parts > 0 && (
        <p>
          <a href={`#/relations/${b.id}`}>{t("Assembled from {bricks}", { bricks: plural(parts, "shared brick") })}</a>
        </p>
      )}
      <Told title={t("Where it belongs")} some={!isFeature}>
        <Belongs b={b} />
      </Told>
      <Told title={t("From here one goes to")} some={Boolean(screen?.to.length)}>
        <Links wide={wide}>
          {screen?.to.map((x, i) => (
            <li key={i}>
              <BrickLink id={x.id} />
              <span lang="" className={css({ display: "block", ml: "calc(1.85rem + var(--space-2))", color: "text-soft", fontSize: "sm" })}>
                {x.by}
              </span>
            </li>
          ))}
        </Links>
      </Told>
      <Told title={t("Journeys that cross it")} some={journeys.length > 0}>
        <Links wide={wide}>
          {journeys.map((j) => (
            <li key={j.id}>
              <Go href={`#/journey/${j.id}`}>
                <Spec>{j.title}</Spec>
              </Go>
            </li>
          ))}
        </Links>
      </Told>
      <Told title={t("Decisions behind it")} some={b.decisions.length > 0}>
        <DecisionLinks of={b} />
      </Told>
      <Told title={t("Thought of, not approved")} some={b.proposals.length > 0}>
        <ProposalLinks of={b} />
      </Told>
      {others.length ? (
        <Told title={isFeature ? t("Shares bricks with") : t("Features it reaches")} some>
          <BrickLinks ids={others} wide={wide} />
        </Told>
      ) : (
        <Soft>
          {!isFeature
            ? t("Reaches no feature.")
            : loose
              ? t("Shares no data and no mechanism with another feature.")
              : t("Shares no brick with another feature.")}
        </Soft>
      )}
      {loose > 0 && (
        <p>
          <a href={`#/relations/${b.id}`}>
            {t("{features} only follow the same constraint.", { features: plural(loose, "other feature") })}
          </a>
        </p>
      )}
    </Panel>
  );
}
