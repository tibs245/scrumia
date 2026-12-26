import type { Model } from "~/lib/model";
import type { Brick } from "~/lib/types";

type Mark = { name: string; icon: string; waits?: boolean; has: (m: Model, b: Brick) => boolean };
/** Read from the specs, never written in them: a tag cannot be out of date. */
export const TAGS: Record<string, Mark> = {
  screen: { name: "Screen", icon: "monitor", has: (_, b) => b.facts.some((f) => f.view === "Screen") },
  access: { name: "Accessibility", icon: "accessibility", has: (_, b) => b.facts.some((f) => f.case === "a11y") },
  contract: { name: "Contract", icon: "braces", has: (_, b) => b.facts.some((f) => f.view === "Contract") },
  data: { name: "Data", icon: "database", has: (_, b) => b.facts.some((f) => f.view === "Data") },
  untested: { name: "No automated test", icon: "flask-conical", has: (_, b) => !b.weight.tested },
  idea: { name: "Ideas waiting", icon: "lightbulb", waits: true, has: (m, b) => m.ideas(b).length > 0 },
  ask: { name: "Decisions waiting", icon: "circle-question-mark", waits: true, has: (m, b) => m.pending(b).length > 0 },
};
export const tagsOf = (m: Model, b: Brick) => Object.entries(TAGS).filter(([, x]) => x.has(m, b));
