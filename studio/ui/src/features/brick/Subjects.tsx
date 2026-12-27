import { css } from "styled-system/css";
import { LineShown, ListMark } from "~/features/Lines";
import { cx } from "~/lib/cx";
import { plural, t } from "~/lib/language";
import { type Line, type ListName, useProject } from "~/lib/model";
import type { Brick } from "~/lib/types";
import { live } from "~/lib/window";
import { groupAt } from "~/router";
import { turning } from "~/ui/Fold";
import { Icon } from "~/ui/Icon";
import { lot } from "~/ui/layout";
import { kindWord, Mark, OriginTag } from "~/ui/Marks";
import { LIST_NAMES, LISTS } from "~/ui/states";
import { H3, Prose, Soft } from "~/ui/text";
import { reasonsOf } from "./Reasons";
import { type Subject, told } from "./sorting";

const head = css({
  display: "flex",
  alignItems: "center",
  flexWrap: "wrap",
  gap: "3",
  py: "3",
  px: "4",
  _hover: { bg: "surface-sunken" },
});
const part = css({
  display: "flex",
  alignItems: "center",
  gap: "2",
  py: "2",
  px: "4",
  borderTop: "1px solid",
  borderTopColor: "border",
  bg: "surface-sunken",
  fontSize: "sm",
  fontWeight: "strong",
});

/** What a subject holds, once its rules are told apart from what proves them. */
const counted = (lines: Line[], drawn: number) => {
  const checks = told(lines.filter((l) => l.list === "Criteria"));
  const rules = told(lines) - checks + drawn;
  return [rules && plural(rules, "rule"), checks && plural(checks, "criterion", "criteria")].filter(Boolean).join(" · ");
};

/** The lines of a subject, each type of information under its name. */
export function Told({ here, b, lines, open }: { here: Brick; b: Brick; lines: Line[]; open: boolean }) {
  const lists = LIST_NAMES.flatMap((l): [ListName, Line[]][] => {
    const some = lines.filter((x) => x.list === l).sort((x, y) => Number(y.key) - Number(x.key));
    return some.length ? [[l, some]] : [];
  });
  return lists.map(([l, some]) => (
    <div key={l}>
      {(lists.length > 1 || l === "Criteria") && (
        <p className={part}>
          <ListMark list={l} />
          {t(LISTS[l][0])}
        </p>
      )}
      {some.map((x) => (
        <LineShown key={`${x.b.id}.${x.facts[0]!.name} ${open} ${Boolean(x.text)}`} here={here} line={x} open={open} plain={x.b === b} />
      ))}
    </div>
  ));
}

function One({ here, s, alone, open }: { here: Brick; s: Subject; alone: boolean; open: boolean }) {
  const m = useProject();
  const own = s.b.kind === "feature";
  const [name, says] = s.group
    ? m.groupWords(s.b, s.group)
    : own
      ? [alone ? t("Its own rules") : t("In no group"), ""]
      : [m.title(s.b.id), reasonsOf(s.b).map((f) => m.summed(s.b, f)?.text ?? "")[0] ?? ""];
  return (
    <details className={lot} open={open || (own && alone)} data-subject={s.key.trim()}>
      <summary className={head}>
        <Icon name="chevron-right" className={cx(turning, css({ color: "text-soft" }))} />
        {own ? <ListMark list="Rules" /> : <Mark b={s.b} />}
        <span className={css({ flex: { base: "1 1 calc(100% - 6rem)", md: "1 1 13em" }, minWidth: "0" })}>
          <H3 lang={own && !s.group ? undefined : ""}>
            <Prose>{name}</Prose>
          </H3>
          {says && (
            <Soft small lang="">
              <Prose>{says}</Prose>
            </Soft>
          )}
        </span>
        <span className={css({ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "2", ml: { base: "7", md: "auto" } })}>
          {!own && <small className={css({ color: "text-soft" })}>{kindWord(s.b.kind)}</small>}
          {s.b.module && <OriginTag module={s.b.module} />}
          <small className={css({ whiteSpace: "nowrap", fontVariantNumeric: "tabular-nums" })}>{counted(s.lines, s.drawn)}</small>
        </span>
      </summary>
      <Told here={here} b={s.b} lines={s.lines} open={open} />
      {(s.drawn > 0 || !own || s.group) && (
        <p
          className={css({
            display: "flex",
            flexWrap: "wrap",
            columnGap: "5",
            rowGap: "2",
            py: "3",
            px: "4",
            borderTop: "1px solid",
            borderTopColor: "border",
            color: "text-soft",
            fontSize: "sm",
          })}
        >
          {s.drawn > 0 && t("{rules} read beside the drawing.", { rules: plural(s.drawn, "more rule") })}{" "}
          {s.group ? (
            <>
              <a href={groupAt(s.b.id, s.group)} data-open-group={s.group}>
                {t("Open this group")}
              </a>
              {live && !s.b.module && <a href={`#/edit/${s.b.id}.@${s.group}`}>{t("Add, edit or take away rules")}</a>}
            </>
          ) : (
            !own && <a href={m.href(s.b.id)}>{t("Open its page")}</a>
          )}
        </p>
      )}
    </details>
  );
}

/** The same lines, gathered by what they speak of. Several features at once are each read under their name. */
export function Subjects({ here, roots, all, open }: { here: Brick; roots: Brick[]; all: Subject[]; open: boolean }) {
  const m = useProject();
  const shared = all.filter((s) => !roots.includes(s.b));
  const lots: [key: string, title: React.ReactNode, some: Subject[]][] = [
    ...roots.map((r): [string, React.ReactNode, Subject[]] => [
      r.id,
      r === here ? (
        t("Its own rules")
      ) : (
        <a key={r.id} href={m.href(r.id)} lang="">
          <Prose>{m.title(r.id)}</Prose>
        </a>
      ),
      all.filter((s) => s.b === r),
    ]),
    ["shared", roots.length > 1 ? t("What they all rely on") : t("What it relies on"), shared],
  ];
  return lots
    .filter(([, , some]) => some.length)
    .map(([key, title, some]) => (
      <section key={key} className={css({ display: "grid", gap: "3" })} data-subjects={key}>
        <div>
          <H3 className={css({ color: "text-soft" })}>{title}</H3>
          {key === here.id && here.groups.length > 0 && (
            <Soft small>{t("Written here and gathered by subject. A group is not a feature: it only keeps rules together.")}</Soft>
          )}
        </div>
        {some.map((s) => (
          <One key={`${s.key} ${open}`} here={here} s={s} alone={!s.b.groups.length && roots.length === 1} open={open} />
        ))}
      </section>
    ));
}
