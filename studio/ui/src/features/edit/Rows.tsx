import type { ReactNode } from "react";
import { css, cva } from "styled-system/css";
import { Labelled, Words } from "~/features/bits";
import { type Draft, idOf, isCoded, isNew, type Line, put } from "~/features/draft";
import { Short } from "~/features/fieldTypes";
import { cx } from "~/lib/cx";
import { plural, t, worded } from "~/lib/language";
import { isForm, useProject } from "~/lib/model";
import type { Fact } from "~/lib/types";
import { Button } from "~/ui/controls";
import { Fold } from "~/ui/Fold";
import { Icon } from "~/ui/Icon";
import { Go } from "~/ui/links";
import { kindWord, Mark, OriginTag } from "~/ui/Marks";
import { CASE } from "~/ui/states";
import { Tag } from "~/ui/Tag";
import { Prose, Soft, Spec, Unseen } from "~/ui/text";
import { useDesk } from "./desk";
import { LineForm, useReworded, without } from "./LineForm";
import { shapeOf } from "./types";

const box = css({
  display: "flex",
  alignItems: "center",
  borderTop: "1px solid",
  borderTopColor: "border",
  pr: "2",
  "[data-band] + &": { borderTop: "0" },
  "&:first-child": { borderTop: "0" },
  _hover: { bg: "surface-sunken" },
});
/** The whole line is what one presses, the sentence with it: nothing small to aim at. */
const opens = cva({
  base: {
    flex: "1",
    minWidth: "0",
    display: "flex",
    alignItems: "center",
    columnGap: "3",
    minHeight: "10",
    py: "2",
    pl: "4",
    pr: "1",
    border: "0",
    bg: "transparent",
    color: "inherit",
    fontFamily: "body",
    fontSize: "md",
    lineHeight: "1.5",
    textAlign: "left",
  },
  variants: { on: { true: { cursor: "pointer", "&:hover [data-pencil]": { color: "accent" } } } },
});
const said = css({ flex: "1", minWidth: "0", display: "flex", flexWrap: "wrap", alignItems: "center", columnGap: "3", rowGap: "1" });
const Pencil = () => (
  <span className={css({ flex: "none", display: "inline-flex", p: "2", color: "text-soft", fontSize: "base" })} data-pencil="">
    <Icon name="pencil" />
    <Unseen>{t("Edit")}</Unseen>
  </span>
);

/** One line of the list, as it is read; several when one sentence speaks for them all. */
export function linesIn(d: Draft, lines: Line[]): Line[][] {
  const seen = new Set<Line>();
  return lines.flatMap((l) => {
    if (seen.has(l)) return [];
    const group = l.gone ? undefined : d.groups.find((g) => g.text && g.keys.includes(l.key));
    const some = group ? lines.filter((x) => !x.gone && x.view === l.view && group.keys.includes(x.key)) : [l];
    for (const x of some) seen.add(x);
    return [some];
  });
}
export const sentenceOf = (d: Draft, l: Line) => d.groups.find((g) => g.keys.includes(l.key))?.text || l.short || l.text;

export function LineRow({ d, some, big, alone }: { d: Draft; some: Line[]; big?: boolean; alone?: boolean }) {
  const { all, go, open } = useDesk();
  const l = some[0]!;
  const reworded = useReworded(d, l);
  const change = (now: Draft) => go(put(all, d, now));
  const says = sentenceOf(d, l);
  const within = alone ? undefined : d.named.find((g) => g.key === l.within);
  const names = some.map((x) => x.name || "new").join(" ");
  if (l.gone)
    return (
      <div className={cx(box, css({ py: "2", pl: "4" }))} data-line={names}>
        <del className={css({ flex: "1", minWidth: "0", color: "text-soft" })} lang="">
          <Prose>{says}</Prose>
        </del>
        <Button
          look="bare"
          icon="undo-2"
          onClick={() => change({ ...d, lines: d.lines.map((x) => (x === l ? { ...l, gone: false } : x)) })}
        >
          {t("Put it back")}
        </Button>
      </div>
    );
  if (l.here)
    return (
      <div className={cx(box, css({ display: "block", p: "4!", _hover: { bg: "transparent" } }))} data-line={names}>
        <LineForm d={d} some={some} onChange={change} brief />
      </div>
    );
  const shape = l.type && shapeOf(l.type);
  return (
    <div className={box} data-line={names}>
      <button type="button" className={opens({ on: true })} onClick={() => open({ who: d.who, key: l.key })} data-edit-line="">
        {!isCoded(l.view) && l.view !== "Why" && <Mark b={d} />}
        <span className={said}>
          {isCoded(l.view) && l.name && (
            <span className={css({ flex: "1 1 12ch" })}>
              <b lang="">{worded(l.name)}</b>
            </span>
          )}
          {l.type && (
            <span className={css({ flex: "1.5 1 18ch" })}>{shape ? <Short of={shape} /> : <Tag tone="waits">{t("No type yet")}</Tag>}</span>
          )}
          <span
            lang=""
            className={cx(css({ flex: "2 1 24ch", minWidth: "0" }), big && css({ fontSize: "lg", lineHeight: "1.55" }))}
            data-said=""
          >
            {says ? <Prose>{says}</Prose> : <Soft>{t("Nothing written yet")}</Soft>}
          </span>
          {some.length > 1 && (
            <small className={css({ color: "text-soft" })}>
              {l.view === "Criteria" ? plural(some.length, "criterion", "criteria") : plural(some.length, "rule")}
            </small>
          )}
          {within && (
            <small className={css({ display: "inline-flex", alignItems: "center", gap: "1", color: "text-soft" })} lang="">
              <Icon name="layers" />
              {within.toldTitle || within.title || t("Without a name yet")}
            </small>
          )}
          {reworded && <Tag tone="waits">{t("Short sentence to check")}</Tag>}
          {l.case === "essential" && <Tag tone="key">{t("Essential")}</Tag>}
          {l.view === "Scope" && l.case && CASE[l.case] && <Tag>{t(CASE[l.case]!)}</Tag>}
        </span>
        <Pencil />
      </button>
      <Button
        look="bare"
        icon="trash-2"
        aria-label={t("Take away: {what}", { what: says || worded(l.name) })}
        title={t("Take it away")}
        onClick={() => change(without(d, some))}
      />
    </div>
  );
}

const ASIDE = ["Why", "Scope", "Criteria"];
/** What a shared brick brings, in the sentences one reads of it. */
function useBrought(id: string) {
  const m = useProject();
  const { all } = useDesk();
  const d = all.find((x) => idOf(x) === id);
  const b = m.bricks.get(id);
  const of = d
    ? d.lines.filter((l) => !l.gone && !ASIDE.includes(l.view) && !isForm(l as unknown as Fact)).map((l) => sentenceOf(d, l))
    : (b?.facts ?? []).filter((f) => !ASIDE.includes(f.view) && !isForm(f)).map((f) => m.summed(b!, f)?.text ?? f.text);
  return { b, d, says: [...new Set(of.filter(Boolean))] };
}
const FEW = 3;

/** Something written once and shared: read here, changed in its own page, which opens over this one. */
export function LinkedRow({ d, use }: { d: Draft; use: Draft["uses"][number] }) {
  const m = useProject();
  const { all, go, open } = useDesk();
  const { b, d: writing, says } = useBrought(use.id);
  const shown = writing ?? b;
  const title = writing ? writing.toldTitle || writing.title : m.title(use.id);
  const reach = b ? m.reached(b).length : 0;
  const change = (uses: Draft["uses"]) => go(put(all, d, { ...d, uses }));
  const inside: ReactNode = (
    <>
      {shown && <Mark b={shown} />}
      <span className={said}>
        <Spec className={css({ flex: "2 1 24ch", minWidth: "0", fontWeight: "medium" })}>
          <Prose>{title || t("Without a name yet")}</Prose>
        </Spec>
        {writing && isNew(writing) && <Tag tone="waits">{t("New, not saved yet")}</Tag>}
        {shown && (
          <small className={css({ color: "text-soft" })}>
            {kindWord(shown.kind)}
            {reach > 1 && `, ${t("shared by {features}", { features: plural(reach, "feature") })}`}
          </small>
        )}
        {b?.module && <OriginTag module={b.module} />}
      </span>
    </>
  );
  const list = (
    <ul lang="" className={css({ display: "grid", gap: "1", py: "1" })}>
      {says.map((x) => (
        <li key={x}>
          <Prose>{x}</Prose>
        </li>
      ))}
    </ul>
  );
  return (
    <div className={css({ borderTop: "1px solid", borderTopColor: "border", "[data-band] + &": { borderTop: "0" } })} data-linked={use.id}>
      <div className={cx(box, css({ borderTop: "0" }))}>
        {b?.module || !shown ? (
          <Go href={m.href(use.id)} className={cx(opens(), css({ textDecoration: "none" }))}>
            {inside}
          </Go>
        ) : (
          <button type="button" className={opens({ on: true })} onClick={() => open({ who: writing?.who ?? use.id })} data-edit-linked="">
            {inside}
            <Pencil />
          </button>
        )}
        <Button
          look="bare"
          icon="unlink"
          aria-label={t("Unlink “{name}”", { name: title })}
          title={t("Unlink")}
          onClick={() => change(d.uses.filter((x) => x !== use))}
        />
      </div>
      {(says.length > 0 || (b?.params.length ?? 0) > 0) && (
        <div
          className={css({ display: "grid", gap: "3", pb: "3", pr: "4", pl: { base: "4", md: "calc(var(--space-10) + var(--space-5))" } })}
        >
          {says.length > FEW ? <Fold title={t("What it asks for")}>{list}</Fold> : says.length > 0 && list}
          {b?.params.map((p) => (
            <Labelled key={p} says={t("What it calls “{name}”", { name: p })}>
              <Words
                value={use.args[p] ?? ""}
                onType={(text) =>
                  change(d.uses.map((x) => (x === use ? { ...use, args: { ...use.args, [p]: text.replaceAll('"', "") } } : x)))
                }
              />
            </Labelled>
          ))}
        </div>
      )}
    </div>
  );
}
