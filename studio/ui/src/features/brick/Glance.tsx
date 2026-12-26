import type { ReactNode } from "react";
import { css } from "styled-system/css";
import { crossing } from "~/features/journeys/ways";
import { number, plural, t } from "~/lib/language";
import { type Included, once, useProject } from "~/lib/model";
import { KINDS } from "~/lib/preferences";
import type { Brick, View } from "~/lib/types";
import { Panel, Row } from "~/ui/layout";
import { BrickLink, BrickLinks, Go, Links } from "~/ui/links";
import { KindSymbol, kindWord } from "~/ui/Marks";
import { DecisionLinks, ProposalLinks } from "~/ui/Standing";
import { Big, H2, Soft, Spec } from "~/ui/text";

const Told = ({ title, some, children }: { title: string; some: boolean; children: ReactNode }) =>
  some && (
    <div>
      <Soft>{title}</Soft>
      {children}
    </div>
  );

export function Glance({ b, included, wide }: { b: Brick; included: Included[]; wide: boolean }) {
  const m = useProject();
  const gone = m.overwritten(b);
  const held = (x: Brick, v: View) => x.facts.filter((f) => f.view === v && !gone.has(`${x.id}.${f.name}`)).length;
  const own = (v: View) => held(b, v);
  const all = (v: View) => own(v) + included.reduce((n, x) => n + held(x.b, v), 0);
  const isFeature = b.kind === "feature";
  const shares = [...m.sharing(b)];
  const others = isFeature ? shares.filter(([, by]) => !m.onlyConstraints(by)).map(([f]) => f) : m.reached(b);
  const loose = isFeature ? shares.length - others.length : 0;
  const kinds = KINDS.map((k) => [k, once(included).filter((x) => x.b.kind === k).length] as const).filter(([, n]) => n);
  const screen = m.screens.get(b.id);
  const journeys = crossing(m.journeys, b.id);
  return (
    <Panel>
      <H2>{t("At a glance")}</H2>
      <p>
        <Big>{number(all("Rules"))}</Big> {t("rules")}
        {included.length > 0 && (
          <span className={css({ color: "text-soft" })}>
            , {t("{own} its own, {brought} brought by shared bricks", { own: own("Rules"), brought: all("Rules") - own("Rules") })}
          </span>
        )}
      </p>
      <p>
        <Big>{number(b.weight.criteria)}</Big> <KindSymbol kind="criterion" /> {t("criteria")}
        <span className={css({ color: "text-soft" })}>, {t("{n} name an automated test", { n: b.weight.tested })}</span>
      </p>
      {kinds.length > 0 && (
        <Row>
          {kinds.map(([k, n]) => (
            <span key={k} className={css({ display: "inline-flex", alignItems: "center", gap: "2", fontSize: "sm" })}>
              <KindSymbol kind={k} />
              <b>{n}</b>
              {kindWord(k, n).toLowerCase()}
            </span>
          ))}
        </Row>
      )}
      <Told title={t("From here one goes to")} some={Boolean(screen?.to.length)}>
        <Links wide={wide}>
          {screen?.to.map((x, i) => (
            <li key={i}>
              <BrickLink id={x.id} />{" "}
              <span lang="" className={css({ color: "text-soft", fontSize: "sm" })}>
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
