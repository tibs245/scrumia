import { useQuery } from "@tanstack/react-query";
import type { ReactNode } from "react";
import { css } from "styled-system/css";
import { isTested } from "~/features/ContractForms";
import { dayOf, number, plural, t } from "~/lib/language";
import { isProvable, useProject } from "~/lib/model";
import { ticketQueries } from "~/lib/queries";
import type { Brick, Standing } from "~/lib/types";
import { live } from "~/lib/window";
import { Button } from "~/ui/controls";
import { Fold } from "~/ui/Fold";
import { BrickFresh } from "~/ui/Fresh";
import { Icon } from "~/ui/Icon";
import { H3, Prose, Soft } from "~/ui/text";
import { Points } from "./Points";

const line = css({ display: "flex", flexWrap: "wrap", alignItems: "center", columnGap: "2", minHeight: "10" });
/** One figure: its picture, its name, what it says. What it is made of is one press away. */
export const Measure = ({ name, icon, says, children }: { name: string; icon: string; says: ReactNode; children?: ReactNode }) => (
  <li data-measure={icon} className={css({ "& + &": { borderTop: "1px solid", borderTopColor: "border" } })}>
    <div className={line}>
      <Icon name={icon} className={css({ width: "1.5rem", color: "text-soft" })} />
      <span>{name}</span>
      <span className={css({ ml: "auto", fontWeight: "strong" })}>{says}</span>
    </div>
    {children && <div className={css({ pl: "calc(1.5rem + var(--space-2))", pb: "2", fontSize: "sm" })}>{children}</div>}
  </li>
);
const Share = ({ n, all }: { n: number; all: number }) => (
  <div className={css({ height: "6px", borderRadius: "pill", bg: "surface-sunken", overflow: "hidden" })} aria-hidden="true">
    <div className={css({ height: "full", bg: "ok" })} style={{ width: `${(100 * n) / all}%` }} />
  </div>
);
const percent = (n: number, all: number) => `${number(Math.floor((100 * n) / all))} %`;

/** The tracker is on the network: it is asked when the person says so, and its answer is kept. */
function Bugs({ of }: { of: Set<string> }) {
  const { data, error, isFetching, refetch } = useQuery({ ...ticketQueries.list(false), enabled: false });
  const all = data?.columns
    .flatMap((c) => c.tickets)
    .filter((x) => x.bricks.some((id) => of.has(id)) && x.labels.some((l) => /(^|[^a-z])bugs?([^a-z]|$)/i.test(l)));
  if (!live) return <Measure icon="bug" name={t("Open bugs")} says={<Soft small>{t("Read in the window")}</Soft>} />;
  if (!all)
    return (
      <Measure
        icon="bug"
        name={t("Open bugs")}
        says={
          <Button look="bare" disabled={isFetching} onClick={() => refetch()} data-count-bugs="">
            {isFetching ? t("Reading…") : t("Count them")}
          </Button>
        }
      >
        {error && <Soft small>{t("The tickets could not be read. The Tickets tab says why.")}</Soft>}
      </Measure>
    );
  return (
    <Measure icon="bug" name={t("Open bugs")} says={number(all.length)}>
      {all.length > 0 && (
        <ul className={css({ display: "grid", gap: "1" })}>
          {all.map((x) => (
            <li key={`${x.number} ${x.title}`} lang="">
              {x.number && `#${x.number} `}
              {x.title}
            </li>
          ))}
        </ul>
      )}
    </Measure>
  );
}

/** What is counted of a feature and of the ones it is made of. The bricks it shares have their own page. */
export function Measures({ b, s }: { b: Brick; s: Standing }) {
  const m = useProject();
  const roots = [...new Set(m.flat(b).map((x) => x.b))];
  const facts = roots.flatMap((x) => x.facts.map((f) => ({ b: x, f })));
  const criteria = facts.filter((r) => r.f.view === "Criteria");
  const tested = criteria.filter((r) => isTested(r.f)).length;
  const rules = facts.filter((r) => isProvable(r.f));
  const proved = rules.filter((r) => m.proofs(r).length).length;
  const missing = s.checks.filter((x) => x.lack && x.before !== "implemented").length;
  const all = new Set([...roots, ...roots.flatMap((x) => m.included(x).map((y) => y.b))].map((x) => x.id));
  const wrong = m.data.findings.filter((x) => all.has(x.about)).map((x) => x.message);
  const ideas = m.data.proposals.filter((x) => x.state === "next" && x.blockers.length > 0 && x.bricks.some((id) => all.has(id)));
  const against = [...wrong, ...ideas.flatMap((x) => x.blockers)];
  const last = Math.max(0, ...roots.map((x) => m.data.fresh.changed[x.id] ?? 0));
  return (
    <section
      className={css({ display: "grid", gridTemplateColumns: "minmax(0, 1fr)", pt: "3", borderTop: "1px solid", borderTopColor: "border" })}
    >
      <H3>{t("In figures")}</H3>
      <ul>
        <Measure icon="coins" name={t("Debt")} says={s.stage === "implemented" ? plural(s.owed, "point") : t("Not built yet")}>
          {s.owed > 0 && (
            <Fold title={t("See what is owed")} data-owed={s.owed}>
              <Points b={b} all={s.debt} icon="coins" />
            </Fold>
          )}
        </Measure>
        <Measure
          icon="flask-conical"
          name={t("Test coverage")}
          says={criteria.length ? percent(tested, criteria.length) : t("No criterion")}
        >
          {criteria.length > 0 && (
            <>
              <Share n={tested} all={criteria.length} />
              <Soft small>{t("{n} of {all} criteria name an automated test", { n: tested, all: criteria.length })}</Soft>
            </>
          )}
        </Measure>
        {rules.length > 0 && (
          <Measure icon="clipboard-check" name={t("Rules proved")} says={percent(proved, rules.length)}>
            <Share n={proved} all={rules.length} />
            <Soft small>{t("{n} of {all} rules have a criterion", { n: proved, all: rules.length })}</Soft>
          </Measure>
        )}
        <Measure icon="circle-dashed" name={t("Missing in the specs")} says={missing ? plural(missing, "point") : t("Nothing")} />
        <Measure icon="swords" name={t("Specs in conflict")} says={against.length ? number(against.length) : t("None")}>
          {against.length > 0 && (
            <ul className={css({ display: "grid", gap: "1" })}>
              {against.map((x) => (
                <li key={x}>
                  <Prose>{x}</Prose>
                </li>
              ))}
            </ul>
          )}
        </Measure>
        {m.data.tickets && <Bugs of={new Set(roots.map((x) => x.id))} />}
        <Measure icon="history" name={t("Last change")} says={last ? dayOf(new Date(last * 1000).toISOString()) : t("Never recorded")}>
          {m.data.fresh.bricks[b.id] && <BrickFresh id={b.id} />}
        </Measure>
      </ul>
    </section>
  );
}
