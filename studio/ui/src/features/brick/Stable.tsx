import { useQuery } from "@tanstack/react-query";
import type { ReactNode } from "react";
import { css } from "styled-system/css";
import { RiskTag } from "~/features/Risk";
import { plural, t } from "~/lib/language";
import { stabilityOf } from "~/lib/maturity";
import { useProject } from "~/lib/model";
import { ticketQueries } from "~/lib/queries";
import { reason, told } from "~/lib/told";
import { live } from "~/lib/window";
import { Button } from "~/ui/controls";
import { outside } from "~/ui/links";
import { STABILITY } from "~/ui/states";
import { Prose, Soft } from "~/ui/text";
import { Measure } from "./Measures";

const Line = ({ says, children }: { says: ReactNode; children?: ReactNode }) => (
  <Measure icon="anchor" name={t("Stability")} says={says}>
    {children}
  </Measure>
);
const Unknown = ({ why }: { why: string }) => (
  <Line says={t(STABILITY.unknown)}>
    <Soft small>
      <Prose>{why}</Prose>
    </Soft>
  </Line>
);

/** What the last bugs say of a feature. They come with the open bugs: one reading of the tracker answers both. */
export function Stable({ id }: { id: string }) {
  const { tickets } = useProject().data;
  const { data, error, isFetching, refetch } = useQuery({ ...ticketQueries.list(false), enabled: false });
  if (!tickets) return <Unknown why={t("This project has no module for its tickets, so nobody can count its bugs.")} />;
  if (!live) return <Line says={<Soft small>{t("Read in the window")}</Soft>} />;
  if (error && !data && !isFetching) return <Unknown why={reason(error)} />;
  const now = stabilityOf(data?.recent, id);
  if (!now)
    return (
      <Line
        says={
          <Button look="bare" disabled={isFetching} onClick={() => refetch()} data-read-stability="">
            {isFetching ? t("Reading…") : t("Count the bugs")}
          </Button>
        }
      >
        <Soft small>{t("Not read yet")}</Soft>
      </Line>
    );
  return (
    <Line says={t(STABILITY[now.level])}>
      {now.why && (
        <Soft small>
          <Prose>{told(now.why)}</Prose>
        </Soft>
      )}
      <Soft small>{t("{bugs} in the last 5 days, open or closed", { bugs: plural(now.bugs.length, "bug") })}</Soft>
      {now.bugs.length > 0 && (
        <ul className={css({ display: "grid", gap: "2", mt: "1" })}>
          {now.bugs.map((x) => (
            <li key={`${x.number} ${x.title}`} className={css({ display: "flex", flexWrap: "wrap", columnGap: "2", rowGap: "1" })}>
              {x.url ? (
                <a {...outside(x.url)} lang="">
                  {x.number && `#${x.number} `}
                  {x.title}
                </a>
              ) : (
                <span lang="">{x.title}</span>
              )}
              <RiskTag n={(x.impact ?? 0) * (x.probability ?? 0)} named />
            </li>
          ))}
        </ul>
      )}
    </Line>
  );
}
