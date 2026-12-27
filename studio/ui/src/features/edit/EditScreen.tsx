import { useEffect, useMemo, useState } from "react";
import { css } from "styled-system/css";
import { cameFrom, goBack, instead } from "~/app/steps";
import { cx } from "~/lib/cx";
import { plural, rich, t } from "~/lib/language";
import { type Model, useProject } from "~/lib/model";
import { hueOf, KINDS } from "~/lib/preferences";
import { useDeleteBrick, useWriteBricks } from "~/lib/queries";
import { failed, say } from "~/lib/say";
import { useStore } from "~/lib/store";
import { told } from "~/lib/told";
import type { Brick, Kind } from "~/lib/types";
import { Button, LinkButton } from "~/ui/controls";
import { Fold } from "~/ui/Fold";
import { Icon } from "~/ui/Icon";
import { band, Cards, grow, Panel, Row, Stack, surface, Titled } from "~/ui/layout";
import { BrickLinks } from "~/ui/links";
import { KIND, kindWord, Mark, SAYS } from "~/ui/Marks";
import { Missing } from "~/ui/Missing";
import { H1, H2, None, Prose, Soft } from "~/ui/text";
import { AlreadyThere, Reminder, useAlready } from "./AlreadyThere";
import { kindSign } from "./bits";
import { blank, type Draft, draftOf, idOf, isChanged, isNew, keep, type Lack, lacks, sent, works } from "./draft";
import { Beside, Parts } from "./Parts";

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
const show = (l: Lack) => {
  const at = document.querySelector(`[data-key="${l.at}"]`);
  at?.scrollIntoView({ block: "center", behavior: "smooth" });
  at?.querySelector<HTMLElement>("[data-edit-line][aria-expanded=false]")?.click();
};

/** Written in one go, whatever it touches: a part, and those made on the way to it. */
function Writer({ at, first, line }: { at: string; first: (m: Model) => Draft; line?: string }) {
  const m = useProject();
  const work = useStore(works)[at];
  // As the files say it until somebody changes something: what an agent writes meanwhile shows.
  const start = useMemo(() => [first(m)], [m, first]);
  const all = work?.all ?? start;
  const [d, ...others] = all as [Draft, ...Draft[]];
  const [refused, setRefused] = useState<string[]>([]);
  const b = m.bricks.get(d.id);
  const changed = all.filter((x) => isChanged(m, x));
  const already = useAlready(all, changed);
  const missing = changed.flatMap((x) => lacks(m, x));
  const stale = all.filter((x) => !isNew(x) && m.bricks.get(x.id)?.mark !== x.mark);
  const leave = (id: string) => {
    keep(at, null);
    const page = m.bricks.has(id) || id !== d.id ? `#/brick/${id}` : "#/";
    if (cameFrom() === page) goBack();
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
  const onAll = (next: Draft[]) => {
    setRefused([]);
    keep(at, next);
  };
  const giveUp = () => {
    if (isNew(d)) return leave("");
    setRefused([]);
    keep(at, null);
  };
  const save = () =>
    write.mutateAsync({ drafts: changed.map((x) => sent(m, x)) }).then(
      () => leave(idOf(d)),
      () => {},
    );
  return (
    <>
      {stale.length > 0 && (
        <None>
          {t("These lines changed in the project since you started. What you wrote here cannot be put over them.")}{" "}
          <Button icon="refresh-cw" onClick={() => keep(at, null)}>
            {t("Start again from what they say now")}
          </Button>
        </None>
      )}
      <Parts key={d.mark} top d={d} all={all} onAll={onAll} at={line} />
      {others.length > 0 && (
        <Stack gap={5}>
          <H2>{t("Written at the same time")}</H2>
          {others.map((x, i) => (
            <Beside key={isNew(x) ? `new ${i}` : x.id} d={x} all={all} onAll={onAll} />
          ))}
        </Stack>
      )}
      {b && <Remove b={b} onGone={() => leave("")} />}
      <AlreadyThere {...already} all={all} onAll={onAll} />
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
                    {l.at ? (
                      <Button look="chip" onClick={() => show(l)}>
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
            <Button look="bare" onClick={giveUp}>
              {isNew(d) ? t("Give up") : t("Undo my changes")}
            </Button>
            <Reminder {...already} />
            <Soft small className={css({ flex: "1 1 20ch" })}>
              {t("Not saved yet. You may go and look elsewhere: it waits here.")}
            </Soft>
          </Row>
        </div>
      )}
    </>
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

const Head = ({ kind, icon, title, says }: { kind: Kind; icon: string | null; title: string; says: string }) => (
  <div className={band({ size: "page" })} data-hue={hueOf(kind)} data-band="">
    <Mark b={{ kind, icon }} size="huge" />
    <Stack gap={2} className={grow}>
      <b>{says}</b>
      <H1 lang="">
        <Prose>{title}</Prose>
      </H1>
    </Stack>
  </div>
);

/** `kind/name`, or `kind/name.rule` when one line of it is what someone came for. */
export function EditScreen({ at }: { at: string }) {
  const m = useProject();
  const [id = "", line] = at.split(".");
  const b = m.bricks.get(id);
  useEffect(() => {
    if (line) document.querySelector(`[data-line="${CSS.escape(line)}"]`)?.scrollIntoView({ block: "center" });
  }, [line]);
  const first = useMemo(() => (now: Model) => draftOf(now, now.bricks.get(id)!), [id]);
  if (!b) return <Missing id={id} />;
  if (b.module)
    return (
      <Titled title={m.title(id)}>
        <p>{rich("Comes with the module {name}, and is changed there.", { name: <code>{b.module}</code> })}</p>
      </Titled>
    );
  const reached = m.reached(b);
  return (
    <>
      <Head kind={b.kind} icon={b.icon} title={m.title(id)} says={t("Editing: {kind}", { kind: kindWord(b.kind) })} />
      {b.kind !== "feature" && reached.length > 0 && (
        <Panel className={css({ gap: "1", py: "3" })} data-reaches="">
          <Fold title={t("Shared: what you change here changes in {features}", { features: plural(reached.length, "feature") })}>
            <div className={css({ pt: "2" })}>
              <BrickLinks ids={reached} wide />
            </div>
          </Fold>
        </Panel>
      )}
      <Writer key={at} at={id} first={first} line={line} />
    </>
  );
}

export const isKind = (kind: string): kind is Kind => (KINDS as readonly string[]).includes(kind);
/** `kind/title`: nothing given, one is asked for; the title may come from what was searched for. */
export function NewScreen({ asked }: { asked: string }) {
  const [kind = "", ...rest] = asked.split("/");
  const title = rest.join("/");
  const known = isKind(kind) ? kind : null;
  const first = useMemo(() => () => blank(known ?? "feature", title), [known, title]);
  if (known)
    return (
      <>
        <Head kind={known} icon={null} title={title || t("Without a name yet")} says={t("New: {kind}", { kind: kindWord(known) })} />
        <Writer key={known} at={`new/${known}`} first={first} />
      </>
    );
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
