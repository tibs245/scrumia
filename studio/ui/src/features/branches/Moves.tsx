import { useForm } from "@tanstack/react-form";
import { useQuery } from "@tanstack/react-query";
import type { ReactNode } from "react";
import { css } from "styled-system/css";
import { plural, rich, t } from "~/lib/language";
import { type Model, useProject } from "~/lib/model";
import { pullRequestQueries, useCatchUp, usePropose, useReceive, useRecord, useSend } from "~/lib/queries";
import { failed, say } from "~/lib/say";
import { reason } from "~/lib/told";
import type { Branch, Changed, Workspace } from "~/lib/types";
import { Card } from "~/ui/Card";
import { Button, Input, Textarea } from "~/ui/controls";
import { Fold } from "~/ui/Fold";
import { Icon } from "~/ui/Icon";
import { Part, Row } from "~/ui/layout";
import { outside } from "~/ui/links";
import { CHANGED } from "~/ui/states";
import { Tag } from "~/ui/Tag";
import { H3, Id, Soft, Spec } from "~/ui/text";

/** One move: what it does in plain words, the word git has for it, and whether there is anything to do. */
function Move({
  icon,
  name,
  git,
  says,
  state,
  waits,
  children,
}: {
  icon: string;
  name: string;
  git: string;
  says: string;
  state: string;
  waits?: boolean;
  children?: ReactNode;
}) {
  return (
    <Card data-move={git}>
      <H3 className={css({ display: "flex", alignItems: "center", gap: "2" })}>
        <Icon name={icon} />
        {name}
        <small
          className={css({ ml: "auto", color: "text-faint", fontFamily: "mono", fontSize: "xs", fontWeight: "body" })}
          title={t("The word git has for it")}
        >
          {git}
        </small>
      </H3>
      <Soft small>{says}</Soft>
      <p className={waits ? css({ color: "human", fontWeight: "strong" }) : undefined}>{state}</p>
      {children}
    </Card>
  );
}

const BRICK = /(?:^|\/)specs\/bricks\/(.+)\.md$/;
/** A spec by the name people know it by, any other file by its place. */
function Named({ c, m }: { c: Changed; m: Model }) {
  const id = BRICK.exec(c.path)?.[1];
  const [what, icon] = CHANGED[c.what];
  return (
    <span className={css({ display: "flex", alignItems: "baseline", gap: "2", flexWrap: "wrap", minWidth: "0" })}>
      <Icon name={icon} />
      <span className={css({ color: "text-soft" })}>{t(what)}</span>
      {id && m.bricks.has(id) && <Spec>{m.title(id)}</Spec>}
      <Id>{c.path}</Id>
    </span>
  );
}

function Record({ w }: { w: Workspace }) {
  const m = useProject();
  const record = useRecord({ onSuccess: say, onError: failed });
  // The specs are what one works on here; the rest may be someone else's work under way, so it is left for them to choose.
  const [specs, others] = [w.changed.filter((c) => c.specs), w.changed.filter((c) => !c.specs)];
  const form = useForm({
    defaultValues: { message: "", left: [] as string[], taken: [] as string[] },
    onSubmit: ({ value }) =>
      record.mutate(
        {
          message: value.message,
          paths: [...specs.filter((c) => !value.left.includes(c.path)), ...others.filter((c) => value.taken.includes(c.path))].map(
            (c) => c.path,
          ),
        },
        { onSuccess: () => form.reset() },
      ),
  });
  const list = (all: Changed[], field: "left" | "taken") => (
    <form.Field name={field}>
      {(f) => (
        <ul className={css({ display: "grid", gap: "1" })}>
          {all.map((c) => {
            const named = f.state.value.includes(c.path);
            return (
              <li key={c.path}>
                <label className={css({ display: "flex", gap: "2", alignItems: "baseline", py: "1" })}>
                  <input
                    type="checkbox"
                    checked={field === "left" ? !named : named}
                    onChange={() => f.handleChange(named ? f.state.value.filter((p) => p !== c.path) : [...f.state.value, c.path])}
                  />
                  <Named c={c} m={m} />
                </label>
              </li>
            );
          })}
        </ul>
      )}
    </form.Field>
  );
  return (
    <form
      className={css({ display: "grid", gridTemplateColumns: "minmax(0, 1fr)", gap: "3" })}
      onSubmit={(e) => {
        e.preventDefault();
        void form.handleSubmit();
      }}
    >
      {specs.length > 0 && list(specs, "left")}
      {others.length > 0 && (
        <Fold title={t("{files} outside the specs", { files: plural(others.length, "file") })}>{list(others, "taken")}</Fold>
      )}
      <label htmlFor="message">
        <b>{t("What changed, in a few words")}</b>
      </label>
      <form.Field name="message">
        {(f) => <Input id="message" required value={f.state.value} onChange={(e) => f.handleChange(e.target.value)} />}
      </form.Field>
      <form.Subscribe
        selector={({ values }) =>
          // The files move while one writes: only those still there count.
          specs.filter((c) => !values.left.includes(c.path)).length + others.filter((c) => values.taken.includes(c.path)).length
        }
      >
        {(n) => (
          <div>
            <Button type="submit" look="go" disabled={record.isPending || !n}>
              {n ? t("Record {files}", { files: plural(n, "file") }) : t("Choose a file")}
            </Button>
          </div>
        )}
      </form.Subscribe>
    </form>
  );
}

function Propose({ mine }: { mine?: Branch }) {
  const open = useQuery(pullRequestQueries.all());
  const propose = usePropose({ onSuccess: () => say(t("The draft is proposed.")), onError: failed });
  const form = useForm({ defaultValues: { title: "", body: "" }, onSubmit: ({ value }) => propose.mutate(value) });
  const pr = open.data;
  const says = t("Shows your work to the others for reading. As a draft, nothing is merged.");
  if (pr)
    return (
      <Move
        icon="git-pull-request-draft"
        name={t("Propose")}
        git="pull request"
        says={says}
        state={pr.draft ? t("Proposed as a draft.") : t("Proposed, ready to be read.")}
      >
        <p>
          <a {...outside(pr.url)} lang="">
            {pr.title}
          </a>
        </p>
      </Move>
    );
  return (
    <Move
      icon="git-pull-request-draft"
      name={t("Propose")}
      git="pull request"
      says={says}
      state={
        open.isLoading ? t("Asking GitHub…") : mine?.ahead ? t("Not proposed yet.") : t("Nothing to propose yet: record something first.")
      }
    >
      {open.error && <Soft small>{reason(open.error)}</Soft>}
      {!open.isLoading && Boolean(mine?.ahead) && (
        <Fold title={t("Propose a draft")}>
          <form
            className={css({ display: "grid", gridTemplateColumns: "minmax(0, 1fr)", gap: "3" })}
            onSubmit={(e) => {
              e.preventDefault();
              void form.handleSubmit();
            }}
          >
            <form.Field name="title">
              {(f) => (
                <label className={css({ display: "grid", gap: "1" })}>
                  <b>{t("Its title")}</b>
                  <Input required value={f.state.value} onChange={(e) => f.handleChange(e.target.value)} />
                </label>
              )}
            </form.Field>
            <form.Field name="body">
              {(f) => (
                <label className={css({ display: "grid", gap: "1" })}>
                  <b>{t("What the reader has to know")}</b>
                  <Textarea rows={4} value={f.state.value} onChange={(e) => f.handleChange(e.target.value)} />
                </label>
              )}
            </form.Field>
            <div>
              <Button type="submit" look="go" disabled={propose.isPending}>
                {t("Send and propose")}
              </Button>
            </div>
          </form>
        </Fold>
      )}
    </Move>
  );
}

/** The four moves in the order one makes them, on the branch the person is on. */
export function Moves({ w, mine }: { w: Workspace; mine?: Branch }) {
  const on = { onSuccess: say, onError: failed };
  const [receive, send, catchUp] = [useReceive(on), useSend(on), useCatchUp(on)];
  const everyones = w.branch === w.main;
  const n = w.changed.length;
  const alone = !w.remote && t("This project is on this machine only.");
  return (
    <Part
      sign="map-pin"
      title={w.branch ? rich("You are on {branch}", { branch: <span lang="">{w.branch}</span> }) : t("You are on no branch")}
      says={everyones ? t("It is everyone's branch: start one of your own to change something.") : undefined}
    >
      <div
        className={css({
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(min(290px, 100%), 1fr))",
          gap: "4",
          alignItems: "start",
        })}
      >
        <Move
          icon="cloud-download"
          name={t("Receive")}
          git="pull"
          says={t("Brings here what the others sent on this branch.")}
          state={alone || (w.behind ? plural(w.behind, "record to receive", "records to receive") : t("Nothing new as last heard."))}
          waits={w.behind > 0}
        >
          {w.remote && (
            <Row>
              <Button disabled={receive.isPending || !w.published} onClick={() => receive.mutate()}>
                {t("Receive")}
              </Button>
              {!everyones && Boolean(mine?.behind) && (
                <Button
                  look="bare"
                  disabled={catchUp.isPending}
                  title={t("Brings here what changed on everyone's branch since this one began.")}
                  onClick={() => catchUp.mutate()}
                >
                  {t("Catch up with {main}", { main: w.main ?? "main" })}
                </Button>
              )}
            </Row>
          )}
        </Move>
        <Move
          icon="save"
          name={t("Record")}
          git="commit"
          says={t("Keeps a step of your work, with a sentence to find it again. On this machine only.")}
          state={n ? t("{files} changed and not recorded.", { files: plural(n, "file") }) : t("Everything is recorded.")}
          waits={n > 0}
        >
          {n > 0 &&
            (everyones || !w.branch ? (
              <Tag tone="waits" icon="git-branch-plus" className={css({ justifySelf: "start" })}>
                {t("Start a branch first, below")}
              </Tag>
            ) : (
              <Record w={w} />
            ))}
        </Move>
        {!everyones && w.branch && (
          <>
            <Move
              icon="cloud-upload"
              name={t("Send")}
              git="push"
              says={t("Puts what you recorded where the others can see it.")}
              state={alone || (w.ahead ? plural(w.ahead, "record to send", "records to send") : t("Everything recorded is sent."))}
              waits={w.ahead > 0}
            >
              {w.remote && (
                <div>
                  <Button disabled={send.isPending || !w.ahead} onClick={() => send.mutate()}>
                    {t("Send")}
                  </Button>
                </div>
              )}
            </Move>
            {w.remote && <Propose mine={mine} />}
          </>
        )}
      </div>
    </Part>
  );
}
