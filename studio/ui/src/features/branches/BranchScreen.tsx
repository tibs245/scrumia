import { useQuery } from "@tanstack/react-query";
import { css } from "styled-system/css";
import { SwitchTo } from "~/features/SwitchTo";
import { dayOf, plural, rich, t, worded } from "~/lib/language";
import { useProject } from "~/lib/model";
import { branchQueries, workspaceQueries } from "~/lib/queries";
import { reason, told } from "~/lib/told";
import type { BranchDecision, BranchView, Kind, What } from "~/lib/types";
import { Card } from "~/ui/Card";
import { Fold } from "~/ui/Fold";
import { Icon } from "~/ui/Icon";
import { Cards, lot, Part, Row, Stack, Titled } from "~/ui/layout";
import { Go } from "~/ui/links";
import { Framed, PLAIN } from "~/ui/Marks";
import { Sides } from "~/ui/Sides";
import { Standing } from "~/ui/Standing";
import { CHANGED, STATE, STATE_ICON, VIEW_ICON } from "~/ui/states";
import { Tag } from "~/ui/Tag";
import { H3, None, Prose, Soft, Spec } from "~/ui/text";
import { Changelogs } from "./Moves";

const WhatTag = ({ what }: { what: What }) => <Tag icon={CHANGED[what][1]}>{t(CHANGED[what][0])}</Tag>;

function Decided({ d }: { d: BranchDecision }) {
  const m = useProject();
  const here = m.data.decisions.some((x) => x.id === d.id && x.state === d.state);
  const title = (
    <Spec>
      <Prose>{m.worded(d.title)}</Prose>
    </Spec>
  );
  return (
    <Card data-decision={d.id}>
      <H3>{here ? <Go href={`#/decision/${d.id}`}>{title}</Go> : title}</H3>
      <Row>
        <Standing d={d} />
        <WhatTag what={d.what} />
      </Row>
      <p lang="">
        <Prose>{d.situation}</Prose>
      </p>
      {d.answer && (
        <Soft>
          {d.state === "open" ? t("Suggested answer") : t("Answer")}:{" "}
          <Spec>
            <Prose>{worded(d.answer)}</Prose>
          </Spec>
        </Soft>
      )}
    </Card>
  );
}

function Changes({ b }: { b: BranchView["bricks"][number] }) {
  const m = useProject();
  const kind = b.id.split("/")[0] as Kind;
  const name = (id: string) => (
    <Spec>
      <Prose>{m.title(id)}</Prose>
    </Spec>
  );
  const same = b.uses.added.filter((x) => b.uses.removed.includes(x));
  const uses: [string, string[]][] = [
    ["Now includes", b.uses.added.filter((x) => !same.includes(x))],
    ["No longer includes", b.uses.removed.filter((x) => !same.includes(x))],
    ["Includes with other values", same],
  ];
  const swaps: [string, string[]][] = [
    ["Now replaces", b.overwrites.added],
    ["No longer replaces", b.overwrites.removed.filter((x) => !b.overwrites.added.includes(x))],
  ];
  return (
    <section className={lot} data-changed={b.id}>
      <Fold
        className={css({ px: "4", py: "2" })}
        title={
          <Row>
            <Framed kind={kind} icon={m.bricks.get(b.id)?.icon ?? PLAIN[kind]} />
            <Spec>
              <Prose>{b.title}</Prose>
            </Spec>
            <WhatTag what={b.what} />
            <span className={css({ color: "text-soft", fontSize: "sm", fontWeight: "body" })}>
              {b.facts.length ? plural(b.facts.length, "rule") : t("Its heading")}
            </span>
          </Row>
        }
      >
        <Stack gap={5} className={css({ py: "4" })}>
          {uses.map(
            ([says, ids]) =>
              ids.length > 0 && (
                <p key={says}>
                  {t(says)}:{" "}
                  {ids.map((id, i) => (
                    <span key={id}>
                      {i > 0 && ", "}
                      {name(id)}
                    </span>
                  ))}
                </p>
              ),
          )}
          {swaps.map(
            ([says, all]) =>
              all.length > 0 && (
                <p key={says}>
                  {t(says)}:{" "}
                  {all.map((x) => (
                    <Spec key={x}>
                      <code>{x}</code>{" "}
                    </Spec>
                  ))}
                </p>
              ),
          )}
          {b.facts.map((f) => (
            <Stack key={f.name} gap={2}>
              <b className={css({ display: "flex", alignItems: "center", gap: "2" })}>
                <Icon name={VIEW_ICON[f.view]} />
                {worded(f.name)}
              </b>
              <Sides before={f.before} after={f.after} was={t("Before")} will={t("On this branch")} />
            </Stack>
          ))}
          {m.bricks.has(b.id) && (
            <p>
              <Go href={m.href(b.id)}>{t("Open this brick as it is here")}</Go>
            </p>
          )}
        </Stack>
      </Fold>
    </section>
  );
}

export function BranchScreen({ name }: { name: string }) {
  const m = useProject();
  const read = useQuery(branchQueries.detail(name));
  const work = useQuery(workspaceQueries.all());
  const v = read.data;
  const title = (
    <Titled title={<span lang="">{name}</span>}>
      {v && (
        <Soft measure>
          {rich("What it changes compared to {main}, whether already accepted or not.", { main: <b lang="">{v.against}</b> })}
        </Soft>
      )}
      {work.data && work.data.branch !== name && (
        <Row>
          <SwitchTo name={name} blocked={work.data.changed.length > 0} />
        </Row>
      )}
    </Titled>
  );
  if (read.error)
    return (
      <>
        {title}
        <None>{reason(read.error)}</None>
      </>
    );
  if (!v)
    return (
      <>
        {title}
        <Soft>{t("Reading what it changes…")}</Soft>
      </>
    );
  const taken = v.decisions.filter((d) => !v.waiting.some((w) => w.id === d.id));
  const nothing = !v.bricks.length && !v.decisions.length && !v.waiting.length && !v.proposals.length;
  return (
    <>
      {title}
      {v.contradictions.length > 0 && (
        <Part
          sign="triangle"
          title={t("Changed on both sides")}
          n={v.contradictions.length}
          says={t("The same rules moved here and on the other side: someone has to choose.")}
        >
          <ul className={css({ display: "grid", gap: "2" })}>
            {v.contradictions.map((c) => (
              <li key={c} lang="">
                <Prose>{c}</Prose>
              </li>
            ))}
          </ul>
        </Part>
      )}
      {v.waiting.length > 0 && (
        <Part
          sign="circle-question-mark"
          title={t("Decisions that wait for a person")}
          n={v.waiting.length}
          says={t("Work on this branch to answer them.")}
        >
          <Cards>
            {v.waiting.map((d) => (
              <Decided key={d.id} d={d} />
            ))}
          </Cards>
        </Part>
      )}
      {taken.length > 0 && (
        <Part sign="scale" title={t("Decisions taken")} n={taken.length}>
          <Cards>
            {taken.map((d) => (
              <Decided key={d.id} d={d} />
            ))}
          </Cards>
        </Part>
      )}
      {v.bricks.length > 0 && (
        <Part sign="pencil" title={t("Specs changed")} n={v.bricks.length}>
          <Stack>
            {v.bricks.map((b) => (
              <Changes key={b.id} b={b} />
            ))}
          </Stack>
        </Part>
      )}
      {v.changelogs.length > 0 && (
        <Part sign="scroll-text" title={t("What the changelogs gain")} n={v.changelogs.length}>
          <Changelogs all={v.changelogs} />
        </Part>
      )}
      {v.records.length > 0 && (
        <Part sign="git-commit-horizontal" title={t("Its records")} n={v.records.length} says={t("Step by step, the latest first.")}>
          <ul className={lot}>
            {v.records.map((r, i) => (
              <li key={i} className={css({ py: "2", px: "4", "& + &": { borderTop: "1px solid", borderTopColor: "border" } })}>
                <span lang="">{r.title}</span>{" "}
                <small className={css({ color: "text-soft" })}>
                  <span lang="">{r.who}</span>, {dayOf(r.when)}
                </small>
              </li>
            ))}
          </ul>
        </Part>
      )}
      {v.proposals.length > 0 && (
        <Part sign="lightbulb" title={t("Ideas")} n={v.proposals.length} says={t("Not to be built as they are.")}>
          <Cards>
            {v.proposals.map((p) => (
              <Card key={p.id}>
                <H3 lang="">
                  <Prose>{m.worded(p.title)}</Prose>
                </H3>
                <Row>
                  <Tag icon={STATE_ICON[p.state]}>{t(STATE[p.state])}</Tag>
                  <WhatTag what={p.what} />
                </Row>
              </Card>
            ))}
          </Cards>
        </Part>
      )}
      {v.problems.length > 0 && (
        <Part sign="triangle" title={t("To correct on this branch")} n={v.problems.length}>
          <ul className={css({ display: "grid", gap: "2" })}>
            {v.problems.map((f, i) => (
              <li key={i} lang="">
                <Prose>{told(f.message)}</Prose>
              </li>
            ))}
          </ul>
        </Part>
      )}
      {nothing && <None>{t("It changes nothing in the specs.")}</None>}
    </>
  );
}
