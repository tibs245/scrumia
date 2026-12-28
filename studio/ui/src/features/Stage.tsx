import { t } from "~/lib/language";
import type { Stage, Standing } from "~/lib/types";
import { STAGES } from "~/ui/states";
import { Tag, type Tone } from "~/ui/Tag";

const TONES: Record<Stage, Tone> = { draft: "waits", complete: "plain", ready: "plain", implemented: "done", obsolete: "plain" };

/** How far one is, in a word. One that gathers others says how many of them are built. */
export function StageTag({ s }: { s: Standing }) {
  const some = s.parts && s.stage !== "implemented" && s.stage !== "obsolete" && s.parts[0] > 0;
  return (
    <Tag tone={TONES[s.stage]} icon={STAGES[s.stage][1]} data-stage-tag={s.stage}>
      {some ? t("{n} of {all} implemented", { n: s.parts![0], all: s.parts![1] }) : t(STAGES[s.stage][0])}
    </Tag>
  );
}
export const DebtTag = ({ n }: { n: number }) => (
  <Tag icon="coins" data-debt={n}>
    {t("Debt: {n}", { n })}
  </Tag>
);
