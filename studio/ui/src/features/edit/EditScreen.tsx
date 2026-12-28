import { useMemo, useState } from "react";
import { css } from "styled-system/css";
import { kindSign } from "~/features/bits";
import {
  blank,
  type Draft,
  draftOf,
  drop,
  idOf,
  isChanged,
  isNew,
  keep,
  lacks,
  line as newLine,
  sent,
  tidy,
  works,
} from "~/features/draft";
import { cx } from "~/lib/cx";
import { rich, t } from "~/lib/language";
import { type Model, useProject } from "~/lib/model";
import { hueOf, KINDS } from "~/lib/preferences";
import { useDeleteBrick, useWriteBricks } from "~/lib/queries";
import { failed, say } from "~/lib/say";
import { useStore } from "~/lib/store";
import { told } from "~/lib/told";
import type { Brick, Kind } from "~/lib/types";
import { groupAt } from "~/router";
import { cameFrom, goBack, instead } from "~/steps";
import { Button, LinkButton } from "~/ui/controls";
import { Fold } from "~/ui/Fold";
import { Icon } from "~/ui/Icon";
import { band, Cards, grow, lot, Part, Row, row, Stack, surface, Titled } from "~/ui/layout";
import { BrickLinks } from "~/ui/links";
import { AreaTag, KIND, kindWord, Mark, SAYS } from "~/ui/Marks";
import { Missing } from "~/ui/Missing";
import { Tag } from "~/ui/Tag";
import { H1, None, Prose, Soft, Spec } from "~/ui/text";
import { AlreadyThere, Reminder, useAlready } from "./AlreadyThere";
import { type Desk, DeskContext, useDesk } from "./desk";
import { EditSheet, type Opened, Reaches } from "./EditSheet";
import { Parts } from "./Parts";

const bar = cx(
  surface,
  css({
    position: "sticky",
    bottom: "3",
    zIndex: 3,
    display: "grid",
    gridTemplateColumns: "minmax(0, 1fr)",
    gap: "3",
    py: "3",
    px: "4",
    boxShadow: "2",
    borderColor: "accent",
  }),
);

/** Written in one go, whatever it touches: a part, and those made on the way to it. */
function Writer({ at, first, line }: { at: string; first: (m: Model) => Draft; line?: string }) {
  const m = useProject();
  const work = useStore(works)[at];
  // As the files say it until somebody changes something: what an agent writes meanwhile shows.
  const start = useMemo(() => [first(m)], [m, first]);
  const all = work?.all ?? start;
  const [d, ...others] = all as [Draft, ...Draft[]];
  const [refused, setRefused] = useState<string[]>([]);
  const [opened, setOpened] = useState<Opened[]>(() => {
    const [name, more] = line?.split("/") ?? [];
    const about = more && d.lines.find((l) => l.name === name);
    // Started from a rule: the criterion that proves it is there to be written, and gone if nobody does.
    if (about && !work) {
      const one = newLine("Criteria", { proves: [about.key] });
      keep(m, at, [{ ...d, lines: [...d.lines, one] }]);
      return [{ who: d.who, key: one.key, before: all }];
    }
    if (name?.startsWith("@")) {
      const g = d.named.find((x) => x.name === name.slice(1));
      return g ? [{ who: d.who, group: g.key, before: all }] : [];
    }
    const key = name && d.lines.find((l) => l.name === name)?.key;
    return key ? [{ who: d.who, key, before: all }] : [];
  });
  const changed = all.filter((x) => isChanged(m, x));
  const already = useAlready(all, changed);
  const missing = changed.flatMap((x) => lacks(m, x));
  const stale = changed.filter((x) => !isNew(x) && m.bricks.get(x.id)?.mark !== x.mark);
  const leave = (id: string) => {
    keep(m, at, null);
    const page = m.bricks.has(id) || id !== d.id ? `#/brick/${id}` : "#/";
    // Back to the group one came from, as long as it is still there.
    const from = line?.startsWith("@") && d.named.some((g) => g.name === line.slice(1)) ? groupAt(id, line.slice(1)) : page;
    if (cameFrom() === page || cameFrom() === from) goBack();
    else instead(page);
  };
  const write = useWriteBricks({
    onSuccess: () => {
      say(t("Saved in the project. Record and send it so that the others see it."));
    },
    onError: (e) =>
      setRefused(
        String(e instanceof Error ? e.message : e)
          .split("\n")
          .map(told),
      ),
  });
  const go: Desk["go"] = (next, open) => {
    setRefused([]);
    if (open) setOpened([...opened, { ...open, before: all }]);
    keep(m, at, next);
  };
  const desk: Desk = {
    all,
    go,
    // Opened to be read as much as to be changed: it joins what is being written, and leaves it if nothing moved.
    open: (to) => {
      const b = m.bricks.get(to.who);
      go(b && !all.some((x) => x.who === to.who) ? [...all, draftOf(m, b)] : all, to);
    },
  };
  const close = (left: Opened[], back = all) => {
    const next = tidy(
      m,
      back,
      left.map((x) => x.who),
    );
    setOpened(left);
    keep(m, at, next.length > 1 || isNew(d) || isChanged(m, next[0]!) ? next : null);
  };
  const giveUp = () => {
    if (isNew(d)) return leave("");
    setRefused([]);
    keep(m, at, null);
  };
  const save = () =>
    write.mutateAsync({ drafts: changed.map((x) => sent(m, x)) }).then(
      () => leave(idOf(d)),
      () => {},
    );
  const beside = others.filter((x) => changed.includes(x));
  return (
    <DeskContext.Provider value={desk}>
      <Head
        kind={d.kind}
        icon={d.icon}
        title={d.toldTitle || d.title || t("Without a name yet")}
        says={t(isNew(d) ? "New: {kind}" : "Editing: {kind}", { kind: kindWord(d.kind) })}
        area={d.area}
        id={d.id}
      />
      {!isNew(d) && <Reaches id={d.id} />}
      {stale.length > 0 && (
        <None>
          {t("These lines changed in the project since you started. What you wrote here cannot be put over them.")}{" "}
          <Button icon="refresh-cw" onClick={() => keep(m, at, null)}>
            {t("Start again from what they say now")}
          </Button>
        </None>
      )}
      <Parts key={d.mark} d={d} />
      {beside.length > 0 && (
        <Part sign="layers" title={t("Written at the same time")} n={beside.length} says={t("Saved together with this page.")}>
          <div className={lot} data-besides="">
            {beside.map((x) => (
              <Beside key={x.who} d={x} />
            ))}
          </div>
        </Part>
      )}
      {m.bricks.has(d.id) && <Remove b={m.bricks.get(d.id)!} onGone={() => leave("")} />}
      <AlreadyThere {...already} all={all} onAll={go} />
      <EditSheet opened={opened} already={already} onClose={close} />
      {work && changed.length > 0 && (
        <div className={bar} data-save="">
          {refused.length > 0 && (
            <div role="alert">
              <b>{t("Nothing was written:")}</b>
              <ul className={css({ display: "grid", gap: "1", mt: "1" })}>
                {refused.map((why) => (
                  <li key={why}>
                    <Prose>{why}</Prose>
                  </li>
                ))}
              </ul>
            </div>
          )}
          {missing.length > 0 && (
            <div>
              <b>{t("Still to do before saving:")}</b>
              <ul className={css({ display: "flex", flexWrap: "wrap", gap: "2", mt: "1" })}>
                {missing.map((l, i) => (
                  <li key={i}>
                    {l.at || l.d !== d ? (
                      <Button look="chip" onClick={() => desk.open({ who: l.d.who, key: l.at ?? undefined })} data-lack="">
                        {l.says}
                      </Button>
                    ) : (
                      <span className={css({ display: "inline-flex", alignItems: "center", minHeight: "36px", px: "1" })}>{l.says}</span>
                    )}
                    {l.d !== d && l.d.title && <small className={css({ color: "text-soft" })}> {l.d.title}</small>}
                  </li>
                ))}
              </ul>
            </div>
          )}
          <Row>
            <Button look="go" icon="save" disabled={write.isPending || missing.length > 0 || stale.length > 0} onClick={save} data-write="">
              {t("Save")}
            </Button>
            <Button look="bare" onClick={giveUp} data-give-up="">
              {isNew(d) ? t("Give up") : t("Undo my changes")}
            </Button>
            <Reminder {...already} />
            <Soft small className={css({ flex: "1 1 20ch" })}>
              {t("Not saved yet. You may go and look elsewhere: it waits here.")}
            </Soft>
          </Row>
        </div>
      )}
    </DeskContext.Provider>
  );
}

/** What changes with the page without being on it, or is made on the way: one line each, opened like the others. */
function Beside({ d }: { d: Draft }) {
  const { all, go, open } = useDesk();
  const m = useProject();
  const fresh = isNew(d);
  const given = !fresh && all.some((x) => x !== d && x.lines.some((l) => l.from?.startsWith(`${d.id}.`)));
  return (
    <div
      className={cx(row, css({ py: "2", px: "4", "& + &": { borderTop: "1px solid", borderTopColor: "border" } }))}
      data-beside={fresh ? "new" : d.id}
    >
      <Mark b={d} />
      <span className={cx(grow, css({ minWidth: "12rem" }))}>
        <Spec>
          <Prose>{d.toldTitle || d.title || t("Without a name yet")}</Prose>
        </Spec>{" "}
        <small className={css({ color: "text-soft" })}>{kindWord(d.kind)}</small>
        {given && (
          <Soft small>
            {rich("“{name}” changes too: the rule leaves it, and it links to the shared brick instead.", {
              name: <Spec key={d.id}>{m.title(d.id)}</Spec>,
            })}
          </Soft>
        )}
      </span>
      <Tag tone="waits">{fresh ? t("New, not saved yet") : t("Changed, not saved yet")}</Tag>
      <Button look="soft" icon="pencil" onClick={() => open({ who: d.who })}>
        {t("Edit")}
      </Button>
      {fresh && (
        <Button look="bare" icon="trash-2" onClick={() => go(drop(all, d))}>
          {t("Do without it")}
        </Button>
      )}
    </div>
  );
}

function Remove({ b, onGone }: { b: Brick; onGone: () => void }) {
  const m = useProject();
  const [sure, setSure] = useState(false);
  const remove = useDeleteBrick({
    onSuccess: () => {
      say(t("It is gone. Git keeps what it said."));
      onGone();
    },
    onError: failed,
  });
  return (
    <Fold title={t("Delete it")}>
      <Stack className={css({ pt: "2" })}>
        {b.used_by.length ? (
          <>
            <p>{t("Others rely on it. Unlink it from them first:")}</p>
            <BrickLinks ids={b.used_by} />
          </>
        ) : sure ? (
          <Row>
            <b>{t("Delete it for the whole project?")}</b>
            <Button icon="trash-2" disabled={remove.isPending} onClick={() => remove.mutate({ id: b.id, mark: b.mark })} data-delete="">
              {t("Yes, delete it")}
            </Button>
            <Button look="bare" onClick={() => setSure(false)}>
              {t("Keep it")}
            </Button>
          </Row>
        ) : (
          <Row>
            <Button icon="trash-2" onClick={() => setSure(true)}>
              {t("Delete “{name}”", { name: m.title(b.id).replaceAll("`", "") })}
            </Button>
          </Row>
        )}
      </Stack>
    </Fold>
  );
}

/** The head of the page where it is read, saying that here it is written. */
function Head({
  kind,
  icon,
  title,
  says,
  area,
  id,
}: {
  kind: Kind;
  icon: string | null;
  title: string;
  says: string;
  area: string | null;
  id: string;
}) {
  const m = useProject();
  return (
    <div className={band({ size: "page" })} data-hue={hueOf(kind)} data-band="">
      <Mark b={{ kind, icon }} size="huge" />
      <Stack gap={2} className={grow}>
        <Row>
          <b>{says}</b>
          <AreaTag area={m.area(area)} />
          {id && <code>{id}</code>}
        </Row>
        <H1 lang="">
          <Prose>{title}</Prose>
        </H1>
      </Stack>
    </div>
  );
}

/** `kind/name`, or `kind/name.rule` when one line of it is what someone came for. */
export function EditScreen({ at }: { at: string }) {
  const m = useProject();
  const [id = "", line] = at.split(".");
  const b = m.bricks.get(id);
  const first = useMemo(() => (now: Model) => draftOf(now, now.bricks.get(id)!), [id]);
  if (!b) return <Missing id={id} />;
  if (b.module)
    return (
      <Titled title={m.title(id)}>
        <p>{rich("Comes with the module {name}, and is changed there.", { name: <code>{b.module}</code> })}</p>
      </Titled>
    );
  return <Writer key={at} at={id} first={first} line={line} />;
}

export const isKind = (kind: string): kind is Kind => (KINDS as readonly string[]).includes(kind);
/** `kind/title`: nothing given, one is asked for; the title may come from what was searched for. */
export function NewScreen({ asked }: { asked: string }) {
  const [kind = "", ...rest] = asked.split("/");
  const title = rest.join("/");
  const known = isKind(kind) ? kind : null;
  const first = useMemo(() => () => blank(known ?? "feature", title), [known, title]);
  if (known) return <Writer key={known} at={`new/${known}`} first={first} />;
  return (
    <Titled title={title ? t("Create “{name}”", { name: title }) : t("Create something new")}>
      <Soft>{t("What is it?")}</Soft>
      <Cards>
        {KINDS.map((k) => (
          <LinkButton
            key={k}
            href={`#/new/${k}${title ? `/${encodeURIComponent(title)}` : ""}`}
            className={css({ justifyContent: "flex-start", p: "4", textAlign: "left", whiteSpace: "normal" })}
            data-new={k}
          >
            {kindSign(k)}
            <span className={css({ display: "grid" })}>
              <b>{t(KIND[k][0])}</b>
              <span className={css({ color: "text-soft", fontWeight: "body" })}>{t(SAYS[k])}</span>
            </span>
            <Icon name="chevron-right" className={css({ ml: "auto" })} />
          </LinkButton>
        ))}
      </Cards>
    </Titled>
  );
}
