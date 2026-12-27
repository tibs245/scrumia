import { type ComponentProps, type ReactNode, useLayoutEffect, useRef } from "react";
import { css } from "styled-system/css";
import { type Draft, idOf, isNew } from "~/features/draft";
import { t } from "~/lib/language";
import type { Model } from "~/lib/model";
import type { Brick, Kind } from "~/lib/types";
import { Input, Textarea } from "~/ui/controls";
import { Framed, KIND, Mark, PLAIN, SAYS } from "~/ui/Marks";
import type { Choice } from "./edit/Choose";

export const Labelled = ({
  says,
  note,
  children,
  className,
}: {
  says: ReactNode;
  note?: ReactNode;
  children: ReactNode;
  className?: string;
}) => (
  // biome-ignore lint/a11y/noLabelWithoutControl: the field is what is given to it
  <label className={className ?? css({ display: "grid", gap: "1", alignContent: "start" })}>
    <span className={css({ fontWeight: "strong" })}>{says}</span>
    {note && <span className={css({ color: "text-soft", fontSize: "sm", lineHeight: "snug" })}>{note}</span>}
    {children}
  </label>
);
type Written<T> = Omit<T, "value" | "onChange"> & { value: string; onType: (text: string) => void };
export const Words = ({ value, onType, ...p }: Written<ComponentProps<"input">>) => (
  <Input autoComplete="off" value={value} onChange={(e) => onType(e.currentTarget.value)} {...p} />
);
/** A name on as many lines as it needs, and still one line in its file. */
export const Title = ({ onType, ...p }: Parameters<typeof Sentences>[0]) => (
  <Sentences rows={1} onType={(text) => onType(text.replace(/\s*\n\s*/g, " "))} {...p} />
);
/** As tall as what is written in it: a sentence cut by its own field cannot be read again. */
export function Sentences({ value, onType, ...p }: Written<ComponentProps<"textarea">>) {
  const at = useRef<HTMLTextAreaElement>(null);
  // biome-ignore lint/correctness/useExhaustiveDependencies: the words decide of the height
  useLayoutEffect(() => {
    const e = at.current;
    if (!e) return;
    e.style.height = "auto";
    e.style.height = `${e.scrollHeight + 2}px`;
  }, [value]);
  return (
    <Textarea
      ref={at}
      rows={2}
      className={css({ resize: "vertical", lineHeight: "1.5" })}
      value={value}
      onChange={(e) => onType(e.currentTarget.value)}
      {...p}
    />
  );
}

export const kindSign = (kind: Kind) => <Framed kind={kind} icon={PLAIN[kind]} />;
export const newly = (kind: string, words: string) => (words ? t("{kind}: {words}", { kind, words }) : t("New: {kind}", { kind }));
/** What can be made on the way, each said in plain words. */
export const making = (kinds: Kind[]) =>
  kinds.map((kind) => ({
    kind,
    name: (words: string) => newly(t(KIND[kind][0]), words),
    note: t(SAYS[kind]),
    sign: kindSign(kind),
  }));
export const brickChoice = (m: Model, b: Brick, group: string, more: Partial<Choice> = {}): Choice => ({
  value: b.id,
  name: m.title(b.id).replaceAll("`", ""),
  note: t(KIND[b.kind][0]),
  sign: <Mark b={b} />,
  group,
  around: `${b.id} ${b.title}`,
  ...more,
});
/** Those being made count as if they were already there. */
export const madeChoices = (all: Draft[], kinds: Kind[], group: string): Choice[] =>
  all
    .filter((d) => isNew(d) && d.title.trim() && kinds.includes(d.kind))
    .map((d) => ({ value: idOf(d), name: d.title, note: t("Being written"), sign: <Mark b={d} />, group }));
