import { css } from "styled-system/css";
import { t } from "~/lib/language";
import { useProject } from "~/lib/model";
import type { Brick, Decision } from "~/lib/types";
import { Icon } from "./Icon";
import { Go, Links, Split } from "./links";
import { SETTLED, STATE } from "./states";
import { Prose } from "./text";

/** What a person settled carries the green sign wherever it is named. */
export const Standing = ({ d }: { d: Pick<Decision, "state"> }) =>
  d.state === "settled-by-person" ? (
    <span
      className={css({ display: "inline-flex", alignItems: "center", gap: "1", whiteSpace: "nowrap", color: "ok", fontWeight: "medium" })}
    >
      <Icon name="circle-check" />
      {t("Decided")}
    </span>
  ) : (
    <span className={css({ color: "human" })}>{t(SETTLED[d.state])}</span>
  );
export function DecisionLinks({ of }: { of: Brick | Decision[] }) {
  const m = useProject();
  return (
    <Links>
      {(Array.isArray(of) ? of : m.decisions(of)).map((d) => (
        <Split key={d.id} end={<Standing d={d} />}>
          <Go lang="" href={`#/decision/${d.id}`}>
            <Prose>{m.worded(d.title)}</Prose>
          </Go>
        </Split>
      ))}
    </Links>
  );
}
export function ProposalLinks({ of }: { of: Brick }) {
  const m = useProject();
  return (
    <Links>
      {m.proposals(of).map((p) => (
        <Split key={p.id} end={t(STATE[p.state])}>
          <Go lang="" href={`#/proposal/${p.id}`}>
            {m.worded(p.title)}
          </Go>
        </Split>
      ))}
    </Links>
  );
}
