import { useQuery } from "@tanstack/react-query";
import { type ReactNode, useState } from "react";
import { css } from "styled-system/css";
import { cx } from "~/lib/cx";
import { number, t } from "~/lib/language";
import { useProject } from "~/lib/model";
import { isReading, nearQueries } from "~/lib/queries";
import { reason, told } from "~/lib/told";
import type { How } from "~/lib/types";
import { live } from "~/lib/window";
import { Button } from "~/ui/controls";
import { Part, surface } from "~/ui/layout";
import { Go } from "~/ui/links";
import { None, Prose, Soft } from "~/ui/text";
import { type Nearly, nearly } from "./nearly";

export const nearCard = cx(surface, css({ display: "grid", gridTemplateColumns: "minmax(0, 1fr)", gap: "3", p: "4" }));

/** How it was compared, when that changes what one can expect of it, or when the text left the machine. */
export function HowFound({ how }: { how: How }) {
  const says = how.sent_to
    ? t("Compared by the model of {host}, which received this text.", { host: how.sent_to })
    : isReading(how)
      ? t("Compared by words for now: the model has read {n} of {all} sentences.", { n: number(how.read), all: number(how.all) })
      : how.lack
        ? `${t("Compared by words only: the same idea said otherwise is missed.")} ${told(how.lack)}`
        : null;
  return (
    says && (
      <Soft small data-how="">
        <Prose>{says}</Prose>
      </Soft>
    )
  );
}

/** One thing found: what it says, and where it is said. */
export const Said = ({ x, children }: { x: Nearly; children?: ReactNode }) => (
  <div className={css({ display: "flex", gap: "3", alignItems: "start", minWidth: "0" })} data-near={x.id}>
    {x.sign}
    <span className={css({ display: "grid", gap: "1", minWidth: "0", flex: "1" })}>
      <span lang="" className={css({ lineHeight: "1.5" })}>
        <Prose>{x.text}</Prose>
      </span>
      {children ?? (
        <Go href={x.href} className={css({ fontSize: "sm", color: "text-soft" })}>
          <Prose>{x.where}</Prose>
        </Go>
      )}
    </span>
  </div>
);

/** What says something close to this brick while nothing ties them. Silent when there is nothing. */
export function SeeAlso({ id }: { id: string }) {
  const m = useProject();
  const { data } = useQuery(nearQueries.beside(id));
  const pairs = (data?.near ?? []).flatMap(([a, b]) => {
    const [mine, other] = [nearly(m, a), nearly(m, b)];
    return mine && other ? [{ mine, other }] : [];
  });
  if (!pairs.length) return null;
  return (
    <Part
      sign="copy-check"
      title={t("See also")}
      n={pairs.length}
      says={t("Says something close to what is written here, and nothing links them.")}
    >
      <ul
        className={css({ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(min(360px, 100%), 1fr))", gap: "3" })}
        data-see-also=""
      >
        {pairs.map(({ mine, other }) => (
          <li key={other.id} className={nearCard}>
            <Said x={other} />
            <Soft small>
              {t("Close to:")} <Prose>{mine.text}</Prose>
            </Soft>
          </li>
        ))}
      </ul>
    </Part>
  );
}

/** Looked for on request: it reads the whole project against itself. */
export function SaidTwice() {
  const m = useProject();
  const [wanted, setWanted] = useState(false);
  const { data, error, isFetching } = useQuery(nearQueries.duplicates(wanted));
  if (!live) return null;
  const pairs = (data?.near ?? []).flatMap((pair) => {
    const [a, b] = pair.map((x) => nearly(m, x));
    return a && b ? [[a, b] as const] : [];
  });
  return (
    <Part
      sign="copy-check"
      title={t("Is anything said twice?")}
      n={data && pairs.length}
      says={t("Two sentences that say one thing end up contradicting each other. The better one goes in a shared brick.")}
    >
      {!data && (
        <Button
          icon="search"
          className={css({ justifySelf: "start" })}
          disabled={isFetching}
          onClick={() => setWanted(true)}
          data-look-twice=""
        >
          {isFetching ? t("Comparing…") : t("Look for what is said twice")}
        </Button>
      )}
      {error && <None>{reason(error)}</None>}
      {data && (
        <>
          <HowFound how={data.how} />
          {pairs.length ? (
            <Soft measure>{t("The closest first. Many are two different things: only reading them tells.")}</Soft>
          ) : (
            <None>{t("Nothing seems to be said twice.")}</None>
          )}
          <ul className={css({ display: "grid", gridTemplateColumns: "minmax(0, 1fr)", gap: "3" })} data-twice="">
            {pairs.map(([a, b]) => (
              <li
                key={`${a.id} ${b.id}`}
                className={cx(
                  nearCard,
                  css({ gridTemplateColumns: { base: "minmax(0, 1fr)", md: "repeat(2, minmax(0, 1fr))" }, columnGap: "6" }),
                )}
              >
                <Said x={a} />
                <Said x={b} />
              </li>
            ))}
          </ul>
        </>
      )}
    </Part>
  );
}
