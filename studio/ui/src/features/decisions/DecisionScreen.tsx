import { css, cva } from "styled-system/css";
import { About } from "~/features/DecisionCard";
import { Translator, useInWords, wholly } from "~/features/decisionTexts";
import { cx } from "~/lib/cx";
import { dayOf, plural, t } from "~/lib/language";
import { answerOf, useProject } from "~/lib/model";
import type { Decision } from "~/lib/types";
import { live } from "~/lib/window";
import { AskedOf, Person } from "~/ui/Avatar";
import { Card } from "~/ui/Card";
import { Drawing } from "~/ui/Drawing";
import { Fold } from "~/ui/Fold";
import { FreshLine } from "~/ui/Fresh";
import { Icon } from "~/ui/Icon";
import { measure, Part, Row, Stack } from "~/ui/layout";
import { BrickLink, BrickLinks } from "~/ui/links";
import { Missing } from "~/ui/Missing";
import { ANSWERED, SETTLED_ICON } from "~/ui/states";
import { Tag } from "~/ui/Tag";
import { H1, H3, Prose, Soft, Unseen } from "~/ui/text";
import { PutAway } from "./PutAway";
import { Settle } from "./Settle";

const verdict = cva({
  base: { display: "flex", flexWrap: "wrap", alignItems: "center", rowGap: "1", columnGap: "2", color: "human" },
  variants: {
    settled: {
      true: {
        bg: "light-dark(var(--ok), color-mix(in oklab, var(--ok) 42%, var(--surface)))",
        color: "light-dark(var(--surface), var(--text))",
      },
    },
  },
});
const answered = cva({
  base: { display: "grid", gridTemplateColumns: "minmax(0, 1fr)", gap: "3", p: "6", borderRadius: "md", overflow: "hidden" },
  variants: {
    settled: {
      true: { border: "2px solid", borderColor: "ok", bg: "done" },
      false: { borderLeft: "4px solid", borderLeftColor: "human", bg: "human-surface" },
    },
  },
});
const decided = css({ maxWidth: "60ch", fontFamily: "display", fontWeight: "strong", lineHeight: "snug" });
const reasons = css({ display: "grid", gap: "2", maxWidth: "76ch", pl: "5", listStyle: "disc" });

function Option({ d, option }: { d: Decision; option: Decision["options"][number] }) {
  const inWords = useInWords();
  const settled = d.state === "settled-by-person";
  const picked = option.name === d.answer;
  const lines = (all: string[], good: boolean) =>
    all.map((x, i) => (
      <li key={`${good} ${i}`} className={css({ display: "flex", gap: "2" })}>
        <Icon
          name={good ? "plus" : "minus"}
          className={good ? css({ mt: "0.15em", color: "ok" }) : css({ mt: "0.15em", color: "text-soft" })}
        />
        <span>
          <Unseen>{good ? t("For") : t("Against")}: </Unseen>
          <span lang="">
            <Prose>{inWords(x)}</Prose>
          </span>
        </span>
      </li>
    ));
  // Set aside: still read in full, but on the page rather than on a card.
  const look = picked
    ? cx(css({ border: "2px solid", overflow: "hidden" }), settled ? css({ borderColor: "ok", bg: "done" }) : css({ borderColor: "human" }))
    : settled
      ? css({ borderStyle: "dashed", bg: "transparent" })
      : "";
  return (
    <Card className={look} data-picked={picked ? "" : undefined}>
      {picked && (
        <p
          className={cx(
            verdict({ settled }),
            settled && css({ mt: "calc(-1 * var(--space-4))", mx: "calc(-1 * var(--space-4))", mb: "1", py: "2", px: "4" }),
          )}
        >
          <Icon name={SETTLED_ICON[d.state]} className={css({ fontSize: "lg" })} />
          <b>{t(d.state === "open" ? "Suggested" : settled ? "Chosen" : "Chosen by an agent")}</b>
        </p>
      )}
      <H3 lang="" className={settled && !picked ? css({ color: "text-soft", fontWeight: "medium" }) : undefined}>
        <Prose>{inWords(option.text)}</Prose>
      </H3>
      <ul className={css({ display: "grid", gap: "2" })}>
        {lines(option.gains, true)}
        {lines(option.costs, false)}
      </ul>
    </Card>
  );
}

/** Answer first, then why, then the choices side by side, then where the question comes from. */
export function DecisionScreen({ id }: { id: string }) {
  const m = useProject();
  const inWords = useInWords();
  const d = m.data.decisions.find((x) => x.id === id);
  if (!d) return <Missing id={id} />;
  const answer = answerOf(d);
  const settled = d.state === "settled-by-person";
  return (
    <>
      <Stack className={measure}>
        <H1 lang="">
          <Prose>{inWords(d.title)}</Prose>
        </H1>
        <FreshLine at={m.data.fresh.decisions[d.id]} />
        <p lang="" className={css({ fontSize: "md" })}>
          <Prose>{inWords(d.situation)}</Prose>
        </p>
        <About d={d} />
        {d.archived && (
          <p>
            <Tag icon="archive">{t("Archived on {day}: it asks nothing any more", { day: dayOf(d.archived) })}</Tag>
          </p>
        )}
        {!settled && !d.archived && <AskedOf people={d.asked} />}
        <Translator texts={wholly(d)} />
      </Stack>
      <section className={answered({ settled })} data-answer={d.state}>
        <p
          className={cx(
            verdict({ settled }),
            settled && css({ mt: "calc(-1 * var(--space-6))", mx: "calc(-1 * var(--space-6))", mb: "2", py: "3", px: "6", fontSize: "md" }),
          )}
        >
          <Icon name={SETTLED_ICON[d.state]} className={css({ fontSize: "lg" })} />
          <b>{t(ANSWERED[d.state])}</b>
          {d.settled && <span>{dayOf(d.settled)}</span>}
          {d.by && <Person login={d.by} />}
        </p>
        {answer ? (
          <p lang="" className={cx(decided, settled ? css({ fontSize: "xl" }) : css({ fontSize: "lg" }))}>
            <Prose>{inWords(answer.text)}</Prose>
          </p>
        ) : (
          <p className={cx(decided, css({ fontSize: "lg" }))}>{t("No answer suggested yet.")}</p>
        )}
        {d.why.length > 0 && (
          <ul lang="" className={reasons}>
            {d.why.map((w, i) => (
              <li key={i}>
                <Prose>{inWords(w)}</Prose>
              </li>
            ))}
          </ul>
        )}
        {d.said && !d.why.some((w) => w.includes(d.said!)) && <Soft lang="">“{d.said}”</Soft>}
      </section>
      {d.drawn && <Drawing html={d.drawn} title={t("Drawing for: {name}", { name: d.title })} />}
      <Part sign="scale" title={t("The choices")}>
        <div
          className={css({
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(min(280px, 100%), 1fr))",
            gap: "4",
            alignItems: "start",
          })}
        >
          {d.options.map((o) => (
            <Option key={o.name} d={d} option={o} />
          ))}
        </div>
      </Part>
      <Part sign="book-open" title={t("Where it comes from")}>
        <ul lang="" className={reasons}>
          {d.context.map((c, i) => (
            <li key={i}>
              <Prose>{inWords(c)}</Prose>
            </li>
          ))}
        </ul>
        <Row>
          <b>{t("It concerns")}</b>
          {[...new Set(d.about.map((a) => a.split(".")[0]!))].map((x) => (
            <BrickLink key={x} id={x} />
          ))}
        </Row>
        {d.reach.length > 0 && (
          <Fold title={t("Another answer would reach {features}", { features: plural(d.reach.length, "feature") })}>
            <BrickLinks ids={d.reach} wide />
          </Fold>
        )}
      </Part>
      {live ? (
        <>
          <Settle key={`${d.id} ${d.state} ${d.answer}`} d={d} />
          <PutAway key={d.id} d={d} />
        </>
      ) : (
        <Soft>{t("This is a read-only copy. Decide from the application, or tell your agent.")}</Soft>
      )}
    </>
  );
}
