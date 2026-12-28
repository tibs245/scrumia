import { css } from "styled-system/css";
import { cx } from "~/lib/cx";
import { t } from "~/lib/language";
import { Prose } from "./text";

const box = css({ p: "3", borderRadius: "sm", bg: "surface-sunken", "& small": { display: "block", color: "text-soft" } });
/** A sentence as it is, and as it would be; one alone when it appears or leaves. */
export const Sides = ({
  before,
  after,
  was = t("Today"),
  will = t("Proposed"),
}: {
  before: string | null;
  after: string | null;
  was?: string;
  will?: string;
}) => (
  <div
    className={cx(
      css({ display: "grid", gridTemplateColumns: "minmax(0, 1fr)", gap: "4" }),
      before && after && css({ md: { gridTemplateColumns: "minmax(0, 1fr) minmax(0, 1fr)" } }),
    )}
  >
    {before && (
      <p className={box}>
        <small>{was}</small>
        <span lang="">
          <Prose>{before}</Prose>
        </span>
      </p>
    )}
    {after && (
      <p className={cx(box, css({ bg: "accent-surface" }))}>
        <small>{will}</small>
        <span lang="">
          <Prose>{after}</Prose>
        </span>
      </p>
    )}
  </div>
);
