import { type ReactNode, useState } from "react";
import { css } from "styled-system/css";
import { DecisionCard } from "~/features/DecisionCard";
import { briefly, ofIdea, Translator, useInWords } from "~/features/decisionTexts";
import { isAbsence, MissingModules } from "~/features/MissingModules";
import { ReadModule } from "~/features/ReadModule";
import { cx } from "~/lib/cx";
import { number, t } from "~/lib/language";
import { useProject, waiting, waitingCount } from "~/lib/model";
import { chose } from "~/lib/preferences";
import { told } from "~/lib/told";
import type { Decision, Finding, Proposal } from "~/lib/types";
import { live } from "~/lib/window";
import { CardLink } from "~/ui/Card";
import { Button, Group } from "~/ui/controls";
import { Cards, measure, Part, Row } from "~/ui/layout";
import { H1, H3, Prose, Soft } from "~/ui/text";

const Some = ({ sign, title, hint, n, children }: { sign: string; title: string; hint?: string; n: number; children: ReactNode }) =>
  n > 0 && (
    <Part sign={sign} title={title} n={n}>
      {hint && <Soft measure>{hint}</Soft>}
      {children}
    </Part>
  );
const Choices = ({ all }: { all: Decision[] }) => (
  <Cards>
    {all.map((d) => (
      <DecisionCard key={d.id} d={d} />
    ))}
  </Cards>
);
const Ideas = ({ all, inside }: { all: Proposal[]; inside: (p: Proposal) => ReactNode }) => {
  const inWords = useInWords();
  return (
    <Cards>
      {all.map((p) => (
        <CardLink key={p.id} lang="" href={`#/proposal/${p.id}`}>
          <H3>{inWords(p.title)}</H3>
          {inside(p)}
        </CardLink>
      ))}
    </Cards>
  );
};
export function Problems({ all }: { all: Finding[] }) {
  const m = useProject();
  return (
    <ul className={cx(measure, css({ display: "grid", gap: "2" }))}>
      {all.map((f, i) => (
        <li key={i}>
          <span lang="">
            <Prose>{told(f.message)}</Prose>
          </span>
          {live && m.data.unread.includes(f.about) && (
            <Row className={css({ mt: "2" })}>
              <ReadModule module={f.about} />
            </Row>
          )}
          {m.bricks.has(f.about) && (
            <>
              {" "}
              <a href={m.href(f.about)}>{t("Open")}</a>
            </>
          )}
        </li>
      ))}
    </ul>
  );
}

export function TodoScreen() {
  const m = useProject();
  const { decisions: open, alone: chosen, questions, ready, unsorted } = waiting(m);
  const [mine, setMine] = useState(false);
  const me = chose("github");
  const forMe = me ? [...open, ...chosen].filter((d) => d.asked.includes(me)) : [];
  const shown = (all: Decision[]) => (mine ? all.filter((d) => forMe.includes(d)) : all);
  const [decisions, alone] = [shown(open), shown(chosen)];
  const [errors, looks] = [m.data.findings.filter((f) => f.error), m.data.findings.filter((f) => !f.error)];
  const others = looks.filter((f) => !isAbsence(f));
  const inWords = useInWords();
  const reason = (p: Proposal) => (
    <Soft>
      <Prose>{inWords(p.reason)}</Prose>
    </Soft>
  );
  return (
    <>
      <H1>{waitingCount(m) ? t("What waits for you") : t("Nothing waits for you")}</H1>
      {forMe.length > 0 && (
        <Group label={t("Decisions")} shown>
          <Button look="chip" on={!mine} onClick={() => setMine(false)}>
            {t("All")}
          </Button>
          <Button look="chip" icon="user" on={mine} onClick={() => setMine(true)} data-mine="">
            {t("For me")} <small>{number(forMe.length)}</small>
          </Button>
        </Group>
      )}
      <Translator texts={[...[...decisions, ...alone].flatMap(briefly), ...[...questions, ...ready, ...unsorted].flatMap(ofIdea)]} />
      <Some sign="triangle-alert" title={t("To repair")} n={errors.length}>
        <Problems all={errors} />
      </Some>
      <Some sign="scale" title={t("To decide")} hint={t("The most pressing first. Each has a suggested answer.")} n={decisions.length}>
        <Choices all={decisions} />
      </Some>
      <Some
        sign="bot"
        title={t("Chosen without you")}
        hint={t("An agent settled them while working. Confirm them, or choose otherwise.")}
        n={alone.length}
      >
        <Choices all={alone} />
      </Some>
      <Some sign="eye" title={t("To look at")} n={looks.length}>
        <MissingModules />
        {others.length > 0 && <Problems all={others} />}
      </Some>
      <Some
        sign="circle-question-mark"
        title={t("Questions on an idea")}
        hint={t("The idea stays closed until someone answers.")}
        n={questions.length}
      >
        <Ideas
          all={questions}
          inside={(p) => (
            <ul className={css({ display: "grid", gap: "2" })}>
              {p.questions.map((q) => (
                <li key={q} className={css({ pl: "3", borderLeft: "2px solid", borderLeftColor: "human" })}>
                  <Prose>{inWords(q)}</Prose>
                </li>
              ))}
            </ul>
          )}
        />
      </Some>
      <Some
        sign="check"
        title={t("Ready to be approved")}
        hint={t("Nothing blocks them: approving writes them into the specs.")}
        n={ready.length}
      >
        <Ideas all={ready} inside={reason} />
      </Some>
      <Some sign="lightbulb" title={t("Ideas to sort")} hint={t("Next version, later, or declined.")} n={unsorted.length}>
        <Ideas all={unsorted} inside={reason} />
      </Some>
    </>
  );
}
