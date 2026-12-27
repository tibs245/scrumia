import type { ReactNode } from "react";
import { css } from "styled-system/css";
import { aspectsOf } from "~/features/aspects";
import { RuleLink } from "~/features/Proof";
import { RiskTag } from "~/features/Risk";
import { dayOf, number, plural, t } from "~/lib/language";
import { lookedAt, measuredIn } from "~/lib/maturity";
import { useProject } from "~/lib/model";
import { told } from "~/lib/told";
import type { Brick, Looked, Maturity } from "~/lib/types";
import { Fold } from "~/ui/Fold";
import { Icon } from "~/ui/Icon";
import { Panel, Row, Stack } from "~/ui/layout";
import { BrickLink, Links } from "~/ui/links";
import { LOOKED } from "~/ui/states";
import { Tag } from "~/ui/Tag";
import { H2, H3, Prose, Soft } from "~/ui/text";
import { Measure } from "./Measures";
import { Stable } from "./Stable";

const under = css({ display: "grid", gridTemplateColumns: "minmax(0, 1fr)", gap: "1", fontSize: "sm" });
const apart = css({ pt: "3", borderTop: "1px solid", borderTopColor: "border" });

/** How the figure of a risk was made, or why there is none. */
function Reckoned({ x }: { x: Looked }) {
  if (x.risk && x.impact && x.probability)
    return (
      <Soft small>
        {t("Impact {impact} × probability {probability} = {risk}", { impact: x.impact, probability: x.probability, risk: x.risk })}
      </Soft>
    );
  if (!x.status || x.status === "irrelevant" || (x.by.length > 0 && !x.rules.length && !x.reason)) return null;
  return <Soft small>{t("Nobody assessed its risk yet.")}</Soft>;
}

function Aspect({ b, x, title, asks }: { b: Brick; x: Looked; title: string; asks: string }) {
  const m = useProject();
  const [word, icon] = LOOKED[x.status ?? "nobody"];
  const rules = x.rules.flatMap((name) => m.rule(`${b.id}.${name}`) ?? []);
  return (
    <li className={apart} data-aspect={x.aspect} data-looked={x.status ?? "nobody"}>
      <Row className={css({ justifyContent: "space-between", rowGap: "1" })}>
        <b>{title}</b>
        {x.risk > 0 && <RiskTag n={x.risk} />}
      </Row>
      <div className={under}>
        <p className={css({ display: "flex", alignItems: "center", gap: "1", color: "text-soft" })}>
          {icon && <Icon name={icon} />}
          {t(word)}
        </p>
        {!x.status && <p>{asks}</p>}
        {x.reason && (
          <p lang="">
            <Prose>{x.reason}</Prose>
          </p>
        )}
        {rules.map((r) => (
          <RuleLink key={r.f.name} r={r} />
        ))}
        {x.by.length > 0 && (
          <>
            <Soft small>{t("Answered by what it includes:")}</Soft>
            <Links>
              {x.by.map((id) => (
                <li key={id}>
                  <BrickLink id={id} />
                </li>
              ))}
            </Links>
          </>
        )}
        <Reckoned x={x} />
      </div>
    </li>
  );
}

const Beside = ({ title, children }: { title: string; children: ReactNode }) => (
  <Stack gap={2} className={apart}>
    <H3>{title}</H3>
    <div className={under}>{children}</div>
  </Stack>
);

function Confirmed({ x }: { x: Maturity }) {
  const m = useProject();
  const name = t("Confirmed by a person");
  if (!x.confirmed) return <Measure icon="user-check" name={name} says={t("Never confirmed")} />;
  const [who, day] = x.confirmed;
  return (
    <Measure icon="user-check" name={name} says={x.changed.length ? t("To read again") : t("Yes")}>
      <Soft small>{t("{who}, on {day}", { who, day: dayOf(day) })}</Soft>
      {x.changed.length > 0 && (
        <div className={under} data-changed="">
          <Soft small>{t("Changed since then:")}</Soft>
          <Links>
            {x.changed.map((id) => (
              <li key={id}>{m.bricks.has(id) ? <BrickLink id={id} /> : <code>{id}</code>}</li>
            ))}
          </Links>
        </div>
      )}
    </Measure>
  );
}

/** What nobody has to do. It stands apart from how far a feature is, and wears none of its signs. */
export function FurtherCard({ b }: { b: Brick }) {
  const m = useProject();
  const of = measuredIn(m.data);
  const x = of?.bricks[b.id];
  if (!of || !x) return null;
  const words = aspectsOf(m, of);
  return (
    <Panel className={css({ bg: "transparent", borderStyle: "dashed", borderColor: "border-strong" })} data-further={b.id}>
      <Row>
        <Icon name="sprout" className={css({ fontSize: "xl", color: "text-soft" })} />
        <H2>{t("To go further")}</H2>
        <Tag className={css({ color: "text-soft" })}>{t("Optional")}</Tag>
      </Row>
      <Soft small>
        {b.kind === "feature"
          ? t("Nothing here is required, or holds this feature back. It is only there to make its spec better.")
          : t("Nothing here is required. It is only there to make this spec better.")}
      </Soft>
      <ul>
        <Measure icon="gauge" name={t("Highest spec risk")} says={<RiskTag n={x.highest} />}>
          <Soft small>
            {t("{risks}, {aspects} whose risk is not known", {
              risks: plural(x.risks, "known risk"),
              aspects: plural(x.unknown, "aspect"),
            })}
          </Soft>
        </Measure>
        <Measure icon="eye" name={t("Aspects looked at")} says={t("{n} of {all}", { n: lookedAt(x), all: x.aspects.length })} />
        <Measure icon="circle-pause" name={t("Accepted gaps")} says={number(x.accepted)} />
        <Confirmed x={x} />
        {b.kind === "feature" && <Stable id={b.id} />}
      </ul>
      <Fold title={t("See each aspect")} data-aspects="">
        <Stack gap={3} className={css({ pt: "2" })}>
          <ul className={css({ display: "grid", gridTemplateColumns: "minmax(0, 1fr)", gap: "3" })}>
            {x.aspects.map((a) => (
              <Aspect key={a.aspect} b={b} x={a} title={words.get(a.aspect)?.title ?? a.aspect} asks={words.get(a.aspect)?.asks ?? ""} />
            ))}
          </ul>
          {x.included.length > 0 && (
            <Beside title={t("Risks of what it includes")}>
              <ul className={css({ display: "grid", gap: "2" })}>
                {x.included.map(([id, risk]) => (
                  <li key={id} data-included={id} className={css({ display: "flex", justifyContent: "space-between", gap: "3" })}>
                    <BrickLink id={id} />
                    <RiskTag n={risk} />
                  </li>
                ))}
              </ul>
            </Beside>
          )}
          {x.incoherent.length > 0 && (
            <Beside title={t("What does not agree")}>
              {x.incoherent.map((says) => (
                <p key={says} data-incoherent="">
                  <Prose>{told(says)}</Prose>
                </p>
              ))}
            </Beside>
          )}
          <Beside title={t("To judge a probability")}>
            <p>{x.usage ? t("Usage: {n} out of 4", { n: x.usage }) : t("Nobody said how much it is used.")}</p>
            <p>
              {b.kind === "feature"
                ? t("Other features that rely on it: {n}", { n: x.reaches })
                : t("Features it reaches: {n}", { n: x.reaches })}
            </p>
          </Beside>
        </Stack>
      </Fold>
    </Panel>
  );
}
