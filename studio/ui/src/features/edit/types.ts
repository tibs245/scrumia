import type { Field, Shape } from "~/lib/types";

/** A type as somebody fills it in: every limit is still what they typed. */
export type Typed = {
  is: Shape["is"] | "";
  min: string;
  max: string;
  decimals: string;
  among: string;
  /** The data it is, or of which it is a list; or one of the types with no limit. */
  of: string;
  optional: boolean;
  unique: boolean;
};
export const NO_TYPE: Typed = { is: "", min: "", max: "", decimals: "2", among: "", of: "", optional: false, unique: false };

/** The types that need no limit, by the word the specs write. */
export const ALONE: Partial<Record<Shape["is"], string>> = {
  boolean: "yes or no",
  date: "date",
  time: "time",
  datetime: "datetime",
  identifier: "identifier",
};
const alone = (s: Shape) => (s.is === "data" ? s.id : (ALONE[s.is] ?? ""));

export function typedOf(s: Shape | null, flags: Partial<Pick<Field, "optional" | "unique">> = {}): Typed {
  const out = { ...NO_TYPE, optional: Boolean(flags.optional), unique: Boolean(flags.unique) };
  if (!s) return out;
  if ("min" in s) Object.assign(out, { min: String(s.min), max: String(s.max) });
  if (s.is === "decimal") out.decimals = String(s.decimals);
  if (s.is === "choice") out.among = s.among.join(", ");
  if (s.is === "data") out.of = s.id;
  if (s.is === "list") out.of = alone(s.of);
  return { ...out, is: s.is };
}

const range = (x: Typed) => `${x.min.trim()} to ${x.max.trim()}`;
function shapeText(x: Typed): string {
  switch (x.is) {
    case "":
      return "";
    case "text":
    case "integer":
      return `${x.is}, ${range(x)}`;
    case "decimal":
      return `decimal, ${range(x)}, ${x.decimals.trim()} ${x.decimals.trim() === "1" ? "decimal" : "decimals"}`;
    case "choice":
      return `one of ${valuesIn(x.among).join(" | ")}`;
    case "data":
      return x.of;
    case "list":
      return `list of ${x.of}, ${range(x)}`;
    default:
      return ALONE[x.is]!;
  }
}
export const valuesIn = (among: string) =>
  among
    .split(/[,|\n]/)
    .map((v) => v.trim())
    .filter(Boolean);
/** As the specs write it, `studio/engine/src/shape.rs` being the one that reads it. */
export const typeText = (x: Typed) => [shapeText(x), x.unique && "unique", x.optional && "optional"].filter(Boolean).join(", ");

const limited = (x: Typed) => x.is === "text" || x.is === "integer" || x.is === "decimal" || x.is === "list";
/** Whether a limit, a value or a data is still to be given. */
export const isWhole = (x: Typed) =>
  x.is !== "" &&
  (!limited(x) || (x.min.trim() !== "" && x.max.trim() !== "")) &&
  (x.is !== "choice" || valuesIn(x.among).length > 1) &&
  ((x.is !== "data" && x.is !== "list") || x.of !== "");
export const hasLimits = limited;

/** Said as the reading says it. Null while a limit is still to be given. */
export function shapeOf(x: Typed): Shape | null {
  if (!isWhole(x)) return null;
  const limits = { min: Number(x.min), max: Number(x.max) };
  switch (x.is) {
    case "text":
      return { is: "text", ...limits };
    case "integer":
      return { is: "integer", ...limits, room: "normal" };
    case "decimal":
      return { is: "decimal", min: x.min, max: x.max, decimals: Number(x.decimals) || 0 };
    case "choice":
      return { is: "choice", among: valuesIn(x.among) };
    case "data":
      return { is: "data", id: x.of };
    case "list": {
      const alone = Object.entries(ALONE).find(([, word]) => word === x.of)?.[0];
      return { is: "list", of: alone ? ({ is: alone } as Shape) : { is: "data", id: x.of }, ...limits };
    }
    case "":
      return null;
    default:
      return { is: x.is };
  }
}
