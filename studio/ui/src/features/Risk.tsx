import { css } from "styled-system/css";
import { t } from "~/lib/language";
import { levelOf, measuredIn } from "~/lib/maturity";
import { useProject } from "~/lib/model";
import type { Brick } from "~/lib/types";
import { RISK } from "~/ui/states";
import { Tag } from "~/ui/Tag";
import { Soft } from "~/ui/text";

/** A known risk by its figure, its word and its colour. An unknown one has no colour. */
export function RiskTag({ n, named }: { n: number; named?: boolean }) {
  const level = levelOf(n);
  if (!level)
    return (
      <Soft small data-risk="0">
        {named ? t("Spec risk: not known yet") : t("Not known yet")}
      </Soft>
    );
  const [word, hue] = RISK[level];
  return (
    <Tag tone="hued" hue={hue} data-risk={n} className={css({ whiteSpace: "nowrap" })}>
      {named ? t("Spec risk: {n}", { n }) : n} · {t(word)}
    </Tag>
  );
}

/** Beside a debt and under its own name: the two are never added. */
export function SpecRisk({ b }: { b: Brick }) {
  const x = measuredIn(useProject().data)?.bricks[b.id];
  return x ? <RiskTag n={x.highest} named /> : null;
}
