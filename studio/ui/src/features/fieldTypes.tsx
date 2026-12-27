import { css } from "styled-system/css";
import { valuesOf } from "~/features/contracts/known";
import { language, plural, t } from "~/lib/language";
import { type Model, useProject } from "~/lib/model";
import type { Field, Shape } from "~/lib/types";
import { Icon } from "~/ui/Icon";
import { BrickLink } from "~/ui/links";
import { Tag } from "~/ui/Tag";
import { Spec } from "~/ui/text";

const ICON: Record<Shape["is"], string> = {
  text: "case-sensitive",
  integer: "hash",
  decimal: "coins",
  boolean: "toggle-left",
  date: "calendar",
  time: "clock",
  datetime: "calendar-clock",
  identifier: "key",
  choice: "list",
  data: "database",
  list: "layers",
};
/** What it is, in a word anybody has. */
export function nameOf(s: Shape): string {
  switch (s.is) {
    case "text":
      return t("Text");
    case "integer":
      return s.room === "small" ? t("Small whole number") : s.room === "normal" ? t("Whole number") : t("Large whole number");
    case "decimal":
      return t("Decimal number");
    case "boolean":
      return t("Yes or no");
    case "date":
      return t("Date");
    case "time":
      return t("Time of day");
    case "datetime":
      return t("Date and time");
    case "identifier":
      return t("Identifier");
    case "choice":
      return t("One of these values");
    case "data":
      return t("Another data");
    case "list":
      return t("List");
  }
}
/** Read as it is written: a number with many decimals must not be rounded on the way. */
const figure = (n: number | string, decimals = 0) =>
  new Intl.NumberFormat(language(), { minimumFractionDigits: decimals, maximumFractionDigits: 12 }).format(n as number);

export function limitsOf(s: Shape): string {
  switch (s.is) {
    case "text":
      return s.min === s.max
        ? t("exactly {n} characters", { n: figure(s.max) })
        : t("{min} to {max} characters", { min: figure(s.min), max: figure(s.max) });
    case "integer":
      return t("{min} to {max}", { min: figure(s.min), max: figure(s.max) });
    case "decimal":
      return t("{min} to {max}, with {decimals}", {
        min: figure(s.min, s.decimals),
        max: figure(s.max, s.decimals),
        decimals: plural(s.decimals, "decimal"),
      });
    case "datetime":
      return t("with its time zone");
    case "list":
      return s.min === s.max
        ? t("{n} of them", { n: figure(s.max) })
        : t("{min} to {max} of them", { min: figure(s.min), max: figure(s.max) });
    default:
      return "";
  }
}
export const inOneLine = (s: Shape) => [nameOf(s), limitsOf(s)].filter(Boolean).join(", ");

const Values = ({ all }: { all: string[] }) => (
  <span className={css({ display: "flex", flexWrap: "wrap", gap: "1" })}>
    {all.map((v) => (
      <code
        key={v}
        className={css({ py: "tight", px: "2", borderRadius: "sm", bg: "surface-sunken", border: "1px solid", borderColor: "border" })}
      >
        {v}
      </code>
    ))}
  </span>
);

/** A type and its limits. Another data is a link, with what it comes down to when it is one value. */
export function ShapeShown({ of: s }: { of: Shape }) {
  const m = useProject();
  if (s.is === "data") {
    const b = m.bricks.get(s.id);
    return (
      <span className={css({ display: "grid", gap: "1" })} data-shape="data">
        <BrickLink id={s.id} />
        {b?.shape && <Soft s={b.shape} />}
        {b && valuesOf(b).length > 0 && <Values all={valuesOf(b).map((v) => v.name)} />}
      </span>
    );
  }
  return (
    <span className={css({ display: "grid", gap: "1" })} data-shape={s.is}>
      <span className={css({ display: "flex", alignItems: "center", gap: "2" })}>
        <Icon name={ICON[s.is]} className={css({ color: "text-soft" })} />
        <span>
          <b className={css({ fontWeight: "medium" })}>{nameOf(s)}</b>
          {limitsOf(s) && <span data-limits="">, {limitsOf(s)}</span>}
        </span>
      </span>
      {s.is === "choice" && <Values all={s.among} />}
      {s.is === "list" && <ShapeShown of={s.of} />}
    </span>
  );
}
const Soft = ({ s }: { s: Shape }) => (
  <span className={css({ color: "text-soft", fontSize: "sm" })} data-limits="">
    {inOneLine(s)}
  </span>
);

/** What it says beside its limits. Everything has to be there unless this says otherwise. */
export const Flags = ({ f }: { f: Field }) => (
  <>
    {f.optional && <Tag>{t("Optional")}</Tag>}
    {f.unique && <Tag icon="key">{t("Never twice the same")}</Tag>}
  </>
);

/** In the box of a drawing there is room for a line: the data named, or the type and its limits. */
export function Short({ of: s }: { of: Shape }) {
  const m = useProject();
  const at = s.is === "list" ? s.of : s;
  if (at.is !== "data") return <>{s.is === "list" ? `${inOneLine(s)}: ${inOneLine(at)}` : inOneLine(s)}</>;
  return (
    <>
      <Spec>{m.title(at.id)}</Spec>
      {s.is === "list" && `, ${limitsOf(s)}`}
      {limited(m, at.id)}
    </>
  );
}
const limited = (m: Model, id: string) => {
  const b = m.bricks.get(id);
  return b?.shape ? `. ${inOneLine(b.shape)}` : b && valuesOf(b).length > 0 ? `. ${plural(valuesOf(b).length, "value")}` : "";
};
