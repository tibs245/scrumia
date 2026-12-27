import { useForm } from "@tanstack/react-form";
import { Fragment, type ReactNode, useState } from "react";
import { css } from "styled-system/css";
import { ofIdea, Translator, useInWords } from "~/features/decisions/translation";
import { t } from "~/lib/language";
import { useProject } from "~/lib/model";
import { useApprove, useMoveProposal } from "~/lib/queries";
import { failed, say } from "~/lib/say";
import type { Proposal } from "~/lib/types";
import { live, type Opened } from "~/lib/window";
import { Button, decideBox, Textarea } from "~/ui/controls";
import { FreshLine } from "~/ui/Fresh";
import { Icon } from "~/ui/Icon";
import { measure, Panel, Part, Row, Stack } from "~/ui/layout";
import { BrickLink } from "~/ui/links";
import { Missing } from "~/ui/Missing";
import { Pre } from "~/ui/Pre";
import { Sides } from "~/ui/Sides";
import { PROPOSAL_STATES, STATE, STATE_ICON } from "~/ui/states";
import { H1, H2, H3, Id, Prose, Soft } from "~/ui/text";

const OP = { create: "New brick", use: "Includes", add: "Adds", change: "Rewords", remove: "Removes" };
const change = css({
  display: "grid",
  gridTemplateColumns: "minmax(0, 1fr)",
  gap: "2",
  "& + &": { pt: "4", borderTop: "1px solid", borderTopColor: "border" },
});
const Aside = ({ title, items }: { title: string; items: ReactNode[] }) =>
  items.length > 0 && (
    <Stack>
      <H3>{title}</H3>
      <ul className={css({ display: "grid", gap: "2" })}>
        {items.map((x, i) => (
          <li key={i}>{x}</li>
        ))}
      </ul>
    </Stack>
  );

export function ProposalScreen({ id }: { id: string }) {
  const m = useProject();
  const inWords = useInWords();
  // Once approved, the proposal is gone from the project: what it opened is shown in its place.
  const [approved, setApproved] = useState<{ title: string; tickets: Opened } | null>(null);
  const p = m.data.proposals.find((x) => x.id === id);
  if (approved) return <Approved {...approved} />;
  if (!p) return <Missing id={id} />;
  return (
    <>
      <Stack className={measure}>
        <Row className={css({ color: "text-soft" })}>
          <Icon name={STATE_ICON[p.state]} />
          {t(STATE[p.state])}
        </Row>
        <H1 lang="">{inWords(p.title)}</H1>
        <FreshLine at={m.data.fresh.proposals[p.id]} />
        <p lang="">
          <Prose>{inWords(p.reason)}</Prose>
        </p>
        <Translator texts={ofIdea(p)} />
      </Stack>
      <div
        className={css({
          display: "grid",
          gridTemplateColumns: { base: "minmax(0, 1fr)", lg: "minmax(0, 1fr) minmax(260px, 360px)" },
          gap: "8",
          alignItems: "start",
        })}
      >
        <Part sign="pencil" title={t("What it changes")} n={p.changes.length}>
          {p.changes.map((c, i) => {
            const brick = c.target.split(/[. ]/)[0]!;
            return (
              <div key={i} className={change}>
                <Row>
                  <b>{t(OP[c.op])}</b>
                  {m.bricks.has(brick) ? <BrickLink id={brick} /> : <code>{brick}</code>}
                </Row>
                <Id>{c.target}</Id>
                <Sides before={c.before} after={c.after} />
              </div>
            );
          })}
          {p.touches.length > 0 && (
            <p className={change}>
              <span>
                {t("Also concerns")}{" "}
                {p.touches.map((x, i) => (
                  <Fragment key={x}>
                    {i > 0 && ", "}
                    <a lang="" href={m.href(x)}>
                      {m.title(x)}
                    </a>
                  </Fragment>
                ))}
              </span>
            </p>
          )}
        </Part>
        <Panel>
          <Aside
            title={t("To settle first")}
            items={p.blockers.map((b) => (
              <span key={b} lang="">
                <Prose>{inWords(b)}</Prose>
              </span>
            ))}
          />
          <Aside title={t("Features to check again")} items={p.recheck.map((r) => <BrickLink key={r} id={r} />)} />
          <Aside
            title={t("Tickets it would open")}
            items={p.tickets.map((x) => (
              <>
                <span lang="">{x.title}</span>
                {x.after.length > 0 && (
                  <small className={css({ color: "text-soft" })}> {t("after {bricks}", { bricks: x.after.map(m.title).join(", ") })}</small>
                )}
              </>
            ))}
          />
        </Panel>
      </div>
      {live ? (
        <Sorting
          key={p.id}
          p={p}
          onApproved={(tickets) => {
            setApproved({ title: p.title, tickets });
            scrollTo(0, 0);
          }}
        />
      ) : (
        <Soft>{t("This is a read-only copy. Decide from the application, or tell your agent.")}</Soft>
      )}
    </>
  );
}

function Sorting({ p, onApproved }: { p: Proposal; onApproved: (tickets: Opened) => void }) {
  const move = useMoveProposal({
    onSuccess: (_, { to }) => say(t("Now: {state}.", { state: t(STATE[to as Proposal["state"]]) })),
    onError: failed,
  });
  const approve = useApprove({ onSuccess: onApproved, onError: failed });
  const form = useForm({
    defaultValues: { reason: p.reason },
    onSubmitMeta: { to: "" },
    onSubmit: ({ value, meta }) => move.mutate({ id: p.id, mark: p.mark, to: meta.to, reason: value.reason }),
  });
  return (
    <form className={decideBox} onSubmit={(e) => e.preventDefault()}>
      <H2>{t("Your decision")}</H2>
      <label htmlFor="reason">{t("Reason")}</label>
      <form.Field name="reason">
        {(reason) => (
          <Textarea id="reason" rows={2} value={reason.state.value} onChange={(e) => reason.handleChange(e.currentTarget.value)} />
        )}
      </form.Field>
      <Row>
        <Button
          id="approve"
          look="decide"
          icon="check"
          disabled={p.blockers.length > 0 || approve.isPending}
          onClick={() => approve.mutate({ id: p.id, mark: p.mark })}
        >
          {t("Approve and write into the specs")}
        </Button>
        {PROPOSAL_STATES.filter((s) => s !== p.state).map((s) => (
          <Button key={s} icon={STATE_ICON[s]} data-state={s} disabled={move.isPending} onClick={() => void form.handleSubmit({ to: s })}>
            {t("Move to {state}", { state: t(STATE[s]).toLowerCase() })}
          </Button>
        ))}
      </Row>
    </form>
  );
}

const Approved = ({ title, tickets }: { title: string; tickets: Opened }) => (
  <>
    <Stack className={measure}>
      <H1>{t("Written into the specs")}</H1>
      <p>
        {t(
          "“{title}” is now part of the specs on this branch, and the proposal is gone from the folder: git keeps it. Nothing was committed or sent to the tracker.",
          { title },
        )}
      </p>
    </Stack>
    {tickets.map((x) => (
      <Stack key={x.title} lang="">
        <H2>{x.title}</H2>
        <Pre>{x.body}</Pre>
      </Stack>
    ))}
  </>
);
