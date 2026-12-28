import type { ReactNode } from "react";
import type { Model } from "~/lib/model";
import { RECORDS } from "~/lib/records";
import type { Brick, Fact, Near } from "~/lib/types";
import { Icon } from "~/ui/Icon";
import { Mark } from "~/ui/Marks";

export type Nearly = { id: string; href: string; text: string; where: string; sign: ReactNode; b?: Brick; f?: Fact };
/** Something found, in the words the person reads. What the studio has no page for is left to the agents. */
export function nearly(m: Model, x: Near): Nearly | null {
  if (x.kind === "rule") {
    const r = m.rule(x.id);
    if (!r) return null;
    const text = m.summed(r.b, r.f)?.text ?? r.f.text.replace(/ Test: .*$/s, "");
    return { id: x.id, href: m.href(r.b.id), text, where: m.title(r.b.id), sign: <Mark b={r.b} />, ...r };
  }
  if (x.kind !== "decision" && x.kind !== "proposal") return null;
  const record = RECORDS[x.kind].all(m).find((r) => r.id === x.id);
  return record
    ? { id: x.id, href: `#/${x.kind}/${x.id}`, text: record.name, where: record.note, sign: <Icon name={RECORDS[x.kind].icon} /> }
    : null;
}
