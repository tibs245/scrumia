import { SETTLED, STATE } from "~/ui/states";
import { t } from "./language";
import type { Model } from "./model";
import type { Subject } from "./prompt";

type Named = { id: string; title: string };
type Told<T extends Named> = {
  title: string;
  icon: string;
  all: (m: Model) => T[];
  note: (x: T) => string;
  around?: (x: T) => string;
  about: (x: T) => Subject;
};
/** What is written beside the bricks, one page each: looked for by name, and something a prompt can be about. */
const told = <T extends Named>({ title, icon, all, note, around, about }: Told<T>) => {
  const one = (m: Model, id: string) => all(m).find((x) => x.id === id);
  return {
    title,
    icon,
    all: (m: Model) =>
      all(m).map((x) => ({
        id: x.id,
        name: m.worded(x.title).replaceAll("`", ""),
        note: note(x),
        around: `${x.title} ${around?.(x) ?? ""}`,
      })),
    name: (m: Model, id: string) => {
      const x = one(m, id);
      return x && m.worded(x.title).replaceAll("`", "");
    },
    about: (m: Model, id: string) => {
      const x = one(m, id);
      return x && about(x);
    },
  };
};

/** In the order the search gives them. The key is also their address. */
export const RECORDS = {
  journey: told({ title: "Journeys", icon: "route", all: (m) => m.journeys, note: (j) => j.who, about: (j) => ({ of: "journey", j }) }),
  decision: told({
    title: "Decisions",
    icon: "scale",
    all: (m) => m.data.decisions,
    note: (d) => t(SETTLED[d.state]),
    around: (d) => d.other_words.join(" "),
    about: (d) => ({ of: "decision", d }),
  }),
  proposal: told({
    title: "Roadmap",
    icon: "lightbulb",
    all: (m) => m.data.proposals,
    note: (p) => t(STATE[p.state]),
    about: (p) => ({ of: "proposal", p }),
  }),
};
export type RecordKind = keyof typeof RECORDS;
