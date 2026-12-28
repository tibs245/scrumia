import { css, cva } from "styled-system/css";
import { cx } from "~/lib/cx";
import { dayOf, t } from "~/lib/language";
import { answerOf, useProject } from "~/lib/model";
import type { Decision } from "~/lib/types";
import { AskedOf, Person } from "~/ui/Avatar";
import { CardLink } from "~/ui/Card";
import { FreshLine } from "~/ui/Fresh";
import { Icon } from "~/ui/Icon";
import { Row } from "~/ui/layout";
import { ANSWERED, DOMAIN, IMPACT } from "~/ui/states";
import { Tag } from "~/ui/Tag";
import { H3, Prose, Soft } from "~/ui/text";
import { useInWords } from "./decisionTexts";

const Bars = ({ n }: { n: number }) => (
  <span className={css({ display: "inline-flex", alignItems: "end", gap: "2px", height: "0.8em" })} aria-hidden="true">
    {[1, 2, 3].map((i) => (
      <span
        key={i}
        style={{ height: `${10 + 30 * i}%`, opacity: i <= n ? 1 : 0.3 }}
        className={css({ width: "3px", borderRadius: "1px", bg: "currentColor" })}
      />
    ))}
  </span>
);
export function About({ d }: { d: Pick<Decision, "domain" | "impact" | "blocks"> }) {
  const [domain, icon, hue] = DOMAIN[d.domain] ?? [d.domain, "tag", "slate"];
  const [impact, level, colour] = IMPACT[d.impact] ?? [d.impact, 0, "slate"];
  return (
    <Row>
      <Tag tone="hued" hue={hue} icon={icon}>
        {t(domain)}
      </Tag>
      <Tag tone={level === 3 ? "full" : "hued"} hue={colour}>
        {level > 0 && <Bars n={level} />}
        {t(impact)}
      </Tag>
      {d.blocks && (
        <Tag tone="waits" icon="octagon-alert">
          {t("Blocks work")}
        </Tag>
      )}
    </Row>
  );
}

/** Blue is what waits for a person, green is what a person settled. */
const outcome = cva({
  base: { "& small": { display: "flex", alignItems: "center", gap: "1" } },
  variants: {
    settled: {
      true: { py: "2", px: "3", borderRadius: "sm", bg: "done", fontWeight: "medium", "& small": { color: "ok", fontWeight: "strong" } },
    },
  },
});
export function DecisionCard({ d }: { d: Decision }) {
  const inWords = useInWords();
  const answer = answerOf(d);
  const settled = d.state === "settled-by-person";
  return (
    <CardLink
      href={`#/decision/${d.id}`}
      data-asks={d.state}
      className={cx(css({ borderLeftWidth: "4px" }), settled ? css({ borderLeftColor: "ok" }) : css({ borderLeftColor: "human" }))}
    >
      <H3 lang="">
        <Prose>{inWords(d.title)}</Prose>
      </H3>
      {!settled && (
        <Soft lang="">
          <Prose>{inWords(d.situation)}</Prose>
        </Soft>
      )}
      {answer && (
        <p className={outcome({ settled })}>
          <small>
            {settled && <Icon name="circle-check" />}
            {t("{state}: ", { state: t(ANSWERED[d.state]) })}
            {settled && d.settled && <span className={css({ fontWeight: "body" })}>{dayOf(d.settled)}</span>}
          </small>
          <span lang="">
            <Prose>{inWords(answer.text)}</Prose>
          </span>
        </p>
      )}
      <About d={d} />
      <FreshLine at={useProject().data.fresh.decisions[d.id]} />
      {!settled && !d.archived && <AskedOf people={d.asked} />}
      {settled && d.by && <Person login={d.by} />}
    </CardLink>
  );
}
