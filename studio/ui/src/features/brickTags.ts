import { hasForm, type Model } from "~/lib/model";
import type { Brick, Kind } from "~/lib/types";

type Mark = { name: string; icon: string; waits?: boolean; has: (m: Model, b: Brick) => boolean };
/** Relies on a contract, or on a kind of data, that says what it is made of. */
const holds = (m: Model, b: Brick, kind: Kind) => m.included(b).some((x) => x.b.kind === kind && hasForm(x.b));
/** Read from the specs, never written in them: a tag cannot be out of date. */
export const TAGS: Record<string, Mark> = {
  screen: { name: "Screen", icon: "monitor", has: (_, b) => b.facts.some((f) => f.view === "Screen") },
  access: { name: "Accessibility", icon: "accessibility", has: (_, b) => b.facts.some((f) => f.case === "a11y") },
  contract: { name: "Contract", icon: "braces", has: (m, b) => b.facts.some((f) => f.view === "Contract") || holds(m, b, "contract") },
  data: { name: "Data", icon: "database", has: (m, b) => b.facts.some((f) => f.view === "Data") || holds(m, b, "data") },
  untested: { name: "No automated test", icon: "flask-conical", has: (_, b) => !b.weight.tested },
  debt: { name: "Debt", icon: "coins", has: (_, b) => (b.standing?.owed ?? 0) > 0 },
  idea: { name: "Ideas waiting", icon: "lightbulb", waits: true, has: (m, b) => m.ideas(b).length > 0 },
  ask: { name: "Decisions waiting", icon: "circle-question-mark", waits: true, has: (m, b) => m.pending(b).length > 0 },
};
export const tagsOf = (m: Model, b: Brick) => Object.entries(TAGS).filter(([, x]) => x.has(m, b));
