import type { Model } from "~/lib/model";
import type { Brick } from "~/lib/types";

/** The values of a data that is a choice, written once and used wherever it is named. */
export const valuesOf = (b: Brick) => b.facts.filter((f) => f.view === "Values");

export const contractsOf = (m: Model) => m.data.bricks.filter((b) => b.kind === "contract");
/** Those that say what they are made of. The others are read as any brick. */
export const dataOf = (m: Model) => m.data.bricks.filter((b) => b.kind === "data" && (b.fields.length || b.shape || valuesOf(b).length));
