import { useForm } from "@tanstack/react-form";
import { useQuery } from "@tanstack/react-query";
import { type ReactNode, useState } from "react";
import { css } from "styled-system/css";
import { openStart } from "~/features/StartBranch";
import { plural, rich, t } from "~/lib/language";
import { type Model, useProject } from "~/lib/model";
import { branchQueries, pullRequestQueries, useCatchUp, usePropose, useReceive, useRecord, useSend } from "~/lib/queries";
import { failed, say } from "~/lib/say";
import { reason } from "~/lib/told";
import type { Branch, BranchView, Changed, Workspace } from "~/lib/types";
import { Card } from "~/ui/Card";
import { Button, Input, Select, Textarea } from "~/ui/controls";
import { Fold } from "~/ui/Fold";
import { Icon } from "~/ui/Icon";
import { Part, Row } from "~/ui/layout";
import { outside } from "~/ui/links";
import { CHANGED } from "~/ui/states";
import { H3, Id, Prose, Soft } from "~/ui/text";
import { FileNamed } from "./FileNamed";
import { bodyFor, messageFor, titleFor, whole } from "./writing";

const head = css({ display: "flex", alignItems: "center", gap: "2" });
const Git = ({ children }: { children: string }) => (
  <small
    className={css({ color: "text-faint", fontFamily: "mono", fontSize: "xs", fontWeight: "body" })}
    title={t("The word git has for it")}
  >
    {children}
  </small>
);
/** One move: whether there is anything to do, then what it does in plain words, with the word git has for it. */
function Move({
  icon,
  name,
  git,
  says,
  state,
  waits,
  action,
  children,
}: {
  icon: string;
  name: string;
  git: string;
  says: string;
  state: ReactNode;
  waits?: boolean;
  action?: ReactNode;
  children?: ReactNode;
}) {
  return (
    <section className={css({ display: "grid", gap: "2", pt: "3", borderTop: "1px solid", borderTopColor: "border" })} data-move={git}>
      <div className={css({ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "3" })}>
        <div className={css({ flex: "1 1 240px" })}>
          <H3 className={head}>
            <Icon name={icon} />
            {name}
            <Git>{git}</Git>
          </H3>
          <p className={waits ? css({ color: "human", fontWeight: "strong" }) : css({ color: "text-soft" })}>{state}</p>
        </div>
        {action}
      </div>
      <Soft small>{says}</Soft>
      {children}
    </section>
  );
}

/** What the changelogs gain, for who will read them after. */
export function Changelogs({ all }: { all: BranchView["changelogs"] }) {
  return all.map((c) => (
    <div key={c.path} className={css({ display: "grid", gap: "1" })} data-changelog={c.path}>
      <Id>{c.path}</Id>
      <div className={css({ borderLeft: "3px solid", borderLeftColor: "accent", pl: "3", maxWidth: "76ch" })} lang="">
        {whole(c.added).map((l, i) => (
          <p key={i} className={/^#/.test(l) ? css({ fontWeight: "strong" }) : undefined}>
            <Prose>{l.replace(/^#+ /, "").replace(/^(\s*)[-*] /, "$1• ")}</Prose>
          </p>
        ))}
      </div>
    </div>
  ));
}

function Named({ c, m }: { c: Changed; m: Model }) {
  const [what, icon] = CHANGED[c.what];
  return (
    <span className={css({ display: "flex", alignItems: "baseline", gap: "2", flexWrap: "wrap", minWidth: "0" })}>
      <Icon name={icon} />
      <span className={css({ color: "text-soft" })}>{t(what)}</span>
      <FileNamed path={c.path} m={m} />
    </span>
  );
}

function Record({ w }: { w: Workspace }) {
  const m = useProject();
  const record = useRecord({ onSuccess: say, onError: failed });
  // The specs are what one works on here; the rest may be someone else's work under way, so it is left for them to choose.
  const [specs, others] = [w.changed.filter((c) => c.specs), w.changed.filter((c) => !c.specs)];
  const form = useForm({
    // Nothing written yet: the sentence proposed follows what is chosen.
    defaultValues: { message: null as string | null, left: [] as string[], taken: [] as string[] },
    onSubmit: ({ value }) => {
      const files = chosen(value);
      record.mutate({ message: value.message ?? messageFor(m, files), paths: files.map((c) => c.path) }, { onSuccess: () => form.reset() });
    },
  });
  // The files move while one writes: only those still there count.
  const chosen = ({ left, taken }: { left: string[]; taken: string[] }) => [
    ...specs.filter((c) => !left.includes(c.path)),
    ...others.filter((c) => taken.includes(c.path)),
  ];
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
      <form.Subscribe selector={({ values }) => values}>
        {(values) => {
          const files = chosen(values);
          return (
            <>
              <label htmlFor="message">
                <b>{t("What changed, in a few words")}</b>
              </label>
              <Textarea
                id="message"
                rows={2}
                required
                value={values.message ?? messageFor(m, files)}
                onChange={(e) => form.setFieldValue("message", e.target.value)}
              />
              {values.message === null && files.length > 0 && (
                <Soft small>{t("Written from the files chosen. Change it as you like.")}</Soft>
              )}
              <div>
                <Button type="submit" look="go" disabled={record.isPending || !files.length}>
                  {files.length ? t("Record {files}", { files: plural(files.length, "file") }) : t("Choose a file")}
                </Button>
              </div>
            </>
          );
        }}
      </form.Subscribe>
    </form>
  );
}

const written = css({ display: "grid", gap: "1" });
/** Filled with what the branch says of itself, for the person to correct. Drawn once that is read. */
function Draft({ v, into }: { v: BranchView; into: string }) {
  const m = useProject();
  const propose = usePropose({ onSuccess: () => say(t("The draft is proposed.")), onError: failed });
  const form = useForm({
    defaultValues: { title: titleFor(v), body: bodyFor(m, v) },
    onSubmit: ({ value }) => propose.mutate({ ...value, into }),
  });
  return (
    <form
      className={css({ display: "grid", gridTemplateColumns: "minmax(0, 1fr)", gap: "3" })}
      onSubmit={(e) => {
        e.preventDefault();
        void form.handleSubmit();
      }}
    >
      <Soft small>{t("Written from what the branch changes. Correct it as you like.")}</Soft>
      <form.Field name="title">
        {(f) => (
          <label className={written}>
            <b>{t("Its title")}</b>
            <Input required value={f.state.value} onChange={(e) => f.handleChange(e.target.value)} />
          </label>
        )}
      </form.Field>
      <form.Field name="body">
        {(f) => (
          <label className={written}>
            <b>{t("What the reader has to know")}</b>
            <Textarea rows={10} value={f.state.value} onChange={(e) => f.handleChange(e.target.value)} />
          </label>
        )}
      </form.Field>
      <div>
        <Button type="submit" look="go" disabled={propose.isPending}>
          {t("Send and propose to {branch}", { branch: into })}
        </Button>
      </div>
    </form>
  );
}

function Propose({ v, into }: { v?: BranchView; into: string }) {
  const open = useQuery(pullRequestQueries.all());
  const pr = open.data;
  const asked = {
    icon: "git-pull-request-draft",
    name: t("Propose"),
    git: "pull request",
    says: t("Shows your work to the others for reading. As a draft, nothing is merged."),
  };
  if (pr)
    return (
      <Move
        {...asked}
        state={
          <>
            {pr.draft ? t("Proposed as a draft.") : t("Proposed, ready to be read.")}{" "}
            {pr.into && rich("It is for {branch}.", { branch: <b lang="">{pr.into}</b> })}
          </>
        }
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
      {...asked}
      state={
        open.isLoading ? t("Asking GitHub…") : v?.ahead ? t("Not proposed yet.") : t("Nothing to propose yet: record something first.")
      }
    >
      {open.error && <Soft small>{reason(open.error)}</Soft>}
      {!open.isLoading && v && v.ahead > 0 && (
        <Fold title={t("Propose a draft")}>
          <Draft key={`${v.name} ${into} ${v.records.length}`} v={v} into={into} />
        </Fold>
      )}
    </Move>
  );
}

/** Everything that goes between here and the others, with the branch it is for chosen once. */
function Share({ w, all }: { w: Workspace; all: Branch[] }) {
  const on = { onSuccess: say, onError: failed };
  const [receive, send, catchUp] = [useReceive(on), useSend(on), useCatchUp(on)];
  const [chosen, setChosen] = useState<string>();
  const everyones = w.branch === w.main;
  const targets = all.filter((b) => !b.current && b.published);
  const into = targets.find((b) => b.name === chosen)?.name ?? w.main ?? "";
  const apart = Boolean(w.branch && !everyones && into);
  const { data: v, error } = useQuery({ ...branchQueries.detail(w.branch ?? "", into), enabled: apart });
  if (!w.remote)
    return (
      <Card data-share-card="">
        <H3>{t("With the others")}</H3>
        <p>{t("This project is on this machine only.")}</p>
      </Card>
    );
  return (
    <Card data-share-card="">
      <div className={css({ display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: "3" })}>
        <H3 className={head}>
          <Icon name="users" />
          {t("With the others")}
        </H3>
        {apart && (
          <Select label={t("My work is for")} value={into} onChange={(e) => setChosen(e.target.value)} data-into="">
            {targets.map((b) => (
              <option key={b.name} value={b.name}>
                {b.main ? t("{main}, everyone's branch", { main: b.name }) : b.name}
              </option>
            ))}
          </Select>
        )}
      </div>
      {error && <Soft small>{reason(error)}</Soft>}
      <Move
        icon="cloud-download"
        name={t("Receive")}
        git="pull"
        says={t("Brings here what the others sent on this branch.")}
        state={w.behind ? plural(w.behind, "record to receive", "records to receive") : t("Nothing new as last heard.")}
        waits={w.behind > 0}
        action={
          <Button disabled={receive.isPending || !w.published} onClick={() => receive.mutate()}>
            {t("Receive")}
          </Button>
        }
      >
        {v && v.behind > 0 && (
          <Row>
            <span>{t("{branch} has moved on by {changes}.", { branch: into, changes: plural(v.behind, "record") })}</span>
            <Button
              look="soft"
              disabled={catchUp.isPending}
              title={t("Brings here what changed there since this one began.")}
              onClick={() => catchUp.mutate({ with: into })}
              data-catch-up=""
            >
              {t("Catch up with {main}", { main: into })}
            </Button>
          </Row>
        )}
      </Move>
      {!everyones && w.branch && (
        <>
          <Move
            icon="cloud-upload"
            name={t("Send")}
            git="push"
            says={t("Puts what you recorded where the others can see it.")}
            state={w.ahead ? plural(w.ahead, "record to send", "records to send") : t("Everything recorded is sent.")}
            waits={w.ahead > 0}
            action={
              <Button disabled={send.isPending || !w.ahead} onClick={() => send.mutate()}>
                {t("Send")}
              </Button>
            }
          />
          <Propose v={v} into={into} />
          {v && v.changelogs.length > 0 && (
            <Fold title={t("What the changelogs gain")} data-changelogs="">
              <div className={css({ display: "grid", gap: "4", maxHeight: "420px", overflowY: "auto" })}>
                <Changelogs all={v.changelogs} />
              </div>
            </Fold>
          )}
        </>
      )}
    </Card>
  );
}

/** Keeping one's work, then sharing it, on the branch the person is on. */
export function Moves({ w, all }: { w: Workspace; all: Branch[] }) {
  const everyones = w.branch === w.main;
  const n = w.changed.length;
  return (
    <Part
      sign="map-pin"
      title={w.branch ? rich("You are on {branch}", { branch: <span lang="">{w.branch}</span> }) : t("You are on no branch")}
      says={everyones ? t("It is everyone's branch: start one of your own to change something.") : undefined}
    >
      <div
        className={css({
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(min(420px, 100%), 1fr))",
          gap: "4",
          alignItems: "start",
        })}
      >
        <Card data-move="commit">
          <H3 className={head}>
            <Icon name="save" />
            {t("Record")}
            <Git>commit</Git>
          </H3>
          <p className={n ? css({ color: "human", fontWeight: "strong" }) : css({ color: "text-soft" })}>
            {n ? t("{files} changed and not recorded.", { files: plural(n, "file") }) : t("Everything is recorded.")}
          </p>
          <Soft small>{t("Keeps a step of your work, with a sentence to find it again. On this machine only.")}</Soft>
          {n > 0 &&
            (everyones || !w.branch ? (
              <Row>
                <span>{t("Start a branch first: what you changed comes along.")}</span>
                <Button look="soft" icon="git-branch-plus" onClick={openStart}>
                  {t("Start a branch")}
                </Button>
              </Row>
            ) : (
              <Record w={w} />
            ))}
        </Card>
        <Share w={w} all={all} />
      </div>
    </Part>
  );
}
