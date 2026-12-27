import type { ReactNode } from "react";
import { css, cva } from "styled-system/css";
import { cx } from "~/lib/cx";
import { t } from "~/lib/language";
import { useProject } from "~/lib/model";
import { read, useReading } from "~/lib/reading";
import type { Where } from "~/lib/types";
import { Button } from "./controls";
import { Icon } from "./Icon";
import { Row, surface } from "./layout";
import { Unseen } from "./text";

/** Dashed while it can still be lost, full once it is recorded: the shape says it, not the colour alone. */
const mark = cva({
  base: {
    flex: "0 1 auto",
    display: "inline-flex",
    alignItems: "center",
    gap: "1",
    py: "tight",
    px: "2",
    borderRadius: "sm",
    border: "1.5px dashed",
    borderColor: "human",
    fontFamily: "body",
    fontWeight: "strong",
    fontSize: "sm",
    lineHeight: "1.4",
  },
  variants: {
    at: { unsaved: { color: "human", bg: "surface" }, branch: { borderStyle: "solid", bg: "human", color: "surface" } },
    small: { true: { flex: "none", p: "0", width: "1.6em", height: "1.6em", justifyContent: "center" } },
  },
});
const SIGN: Record<Where, string> = { unsaved: "pencil", branch: "git-branch" };
const said = (at: Where, isNew: boolean) =>
  at === "unsaved" ? t("Not recorded") : isNew ? t("New on this branch") : t("Changed on this branch");

/** Nothing when everyone already has it. `small` keeps the picture, and says the rest to who hears the page. */
export function FreshMark({ at, isNew = false, small }: { at: Where | undefined; isNew?: boolean; small?: boolean }) {
  if (!at) return null;
  const text = said(at, isNew);
  return (
    <span className={mark({ at, small })} title={small ? text : undefined} data-fresh={at}>
      <Icon name={SIGN[at]} />
      {small ? <Unseen>{text}</Unseen> : text}
    </span>
  );
}
/** On a line of its own, and no line at all when there is nothing to say. */
export const FreshLine = ({ at }: { at: Where | undefined }) =>
  at && (
    <p>
      <FreshMark at={at} />
    </p>
  );
export function BrickFresh({ id, small }: { id: string; small?: boolean }) {
  const own = useProject().data.fresh.bricks[id];
  return <FreshMark at={own?.at} isNew={own?.new} small={small} />;
}

/** Those of a list that are not everyone's yet, and whether only they are asked for. */
export function useFresh<T>(all: T[], at: (x: T) => Where | undefined) {
  const { fresh } = useReading();
  const some = all.filter(at);
  const only = fresh && some.length > 0;
  return { n: some.length, only, kept: only ? some : all };
}
/** What the marks mean, and the way to keep nothing else on screen. */
export const FreshOnly = ({ n, only }: { n: number; only: boolean }): ReactNode =>
  n > 0 && (
    <div
      className={cx(
        surface,
        css({ display: "flex", flexWrap: "wrap", alignItems: "center", rowGap: "2", columnGap: "5", py: "3", px: "4" }),
      )}
      data-legend=""
    >
      <Button icon={only ? "eye" : "git-branch"} on={only} onClick={() => read({ fresh: !only })}>
        {t("See only what changes")}
        <small>{n}</small>
      </Button>
      <Row>
        <FreshMark at="unsaved" /> {t("written here, and not recorded yet")}
      </Row>
      <Row>
        <FreshMark at="branch" isNew /> {t("recorded on your branch, and not yet everyone's")}
      </Row>
    </div>
  );
