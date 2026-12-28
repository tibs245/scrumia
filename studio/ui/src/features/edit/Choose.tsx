import { Combobox, createListCollection } from "@ark-ui/react/combobox";
import { Portal } from "@ark-ui/react/portal";
import { useQuery } from "@tanstack/react-query";
import { type ReactNode, useMemo, useState } from "react";
import { css } from "styled-system/css";
import { asked, closest } from "~/lib/closeness";
import { t } from "~/lib/language";
import { nearQueries } from "~/lib/queries";
import { Input } from "~/ui/controls";
import { Icon } from "~/ui/Icon";
import { Unseen } from "~/ui/text";

export type Choice = {
  value: string;
  name: string;
  note?: string;
  sign: ReactNode;
  group: string;
  /** Other words it answers to. */
  around?: string;
  off?: boolean;
};
const MOST = 8;
const option = css({
  display: "flex",
  alignItems: "center",
  gap: "3",
  minHeight: "10",
  py: "1",
  px: "3",
  borderRadius: "sm",
  lineHeight: "snug",
  cursor: "pointer",
  _highlighted: { bg: "accent-surface", color: "accent" },
  _disabled: { opacity: "0.55", cursor: "default" },
});
/** However long the answers are, making a new one stays in sight. */
const last = css({
  position: "sticky",
  bottom: "calc(-1 * var(--space-2))",
  bg: "surface-raised",
  borderTop: "1px solid",
  borderTopColor: "border",
});
const label = css({ py: "2", px: "3", fontSize: "sm", color: "text-soft" });

/** Type a few words, take what is already there, or make it at once under the words typed. */
export function Choose({
  says,
  hint,
  all,
  makes,
  meant,
  within,
  onPick,
  onMake,
}: {
  says: string;
  hint: string;
  all: Choice[];
  /** What can be made: offered first while nothing is typed, then after what is already there. */
  makes?: { kind: string; name: (words: string) => string; note: string; sign: ReactNode }[];
  /** The choices that say something near, by the name of what was found: not every search is one of meaning. */
  meant?: (id: string) => Choice | undefined;
  /** In a list, where the list itself says what is chosen: its label is only heard. */
  within?: boolean;
  onPick: (value: string) => void;
  onMake?: (kind: string, words: string) => void;
}) {
  const [text, setText] = useState("");
  const words = text.trim();
  const near = useQuery(nearQueries.search(meant ? words : ""));
  const items = useMemo(() => {
    const found = [...Map.groupBy(all, (x) => x.group).values()].flatMap((some) => closest(asked(words), some, MOST));
    const taken = new Set(found.map((x) => x.value));
    const same = (near.data?.how.by_meaning && meant ? near.data.near : [])
      .flatMap((x) => meant?.(x.id) ?? [])
      .filter((x) => !taken.has(x.value))
      .slice(0, 4)
      .map((x) => ({ ...x, group: t("Close in meaning") }));
    const made = (makes ?? []).map(
      (x): Choice => ({ value: `+${x.kind}`, name: x.name(words), note: x.note, sign: x.sign, group: t("Make a new one") }),
    );
    return words ? [...found, ...same, ...made] : [...made, ...found];
  }, [all, makes, meant, near.data, words]);
  const collection = useMemo(
    () => createListCollection({ items, itemToValue: (x) => x.value, itemToString: (x) => x.name, isItemDisabled: (x) => Boolean(x.off) }),
    [items],
  );
  return (
    <Combobox.Root
      collection={collection}
      inputBehavior={words ? "autohighlight" : "none"}
      selectionBehavior="clear"
      openOnClick
      value={[]}
      inputValue={text}
      onInputValueChange={(e) => setText(e.inputValue)}
      onValueChange={(e) => {
        const [value] = e.value;
        if (!value) return;
        const said = words;
        setText("");
        if (value.startsWith("+")) onMake?.(value.slice(1), said);
        else onPick(value);
      }}
      positioning={{ sameWidth: true, gutter: 4 }}
      className={css({ display: "grid", gap: "1" })}
    >
      <Combobox.Label className={within ? undefined : css({ fontWeight: "strong" })}>
        {within ? <Unseen>{says}</Unseen> : says}
      </Combobox.Label>
      <Combobox.Control className={css({ position: "relative" })}>
        <Icon
          name={within ? "plus" : "search"}
          className={css({
            position: "absolute",
            left: "3",
            top: "50%",
            transform: "translateY(-50%)",
            color: within ? "accent" : "text-soft",
            pointerEvents: "none",
          })}
        />
        <Combobox.Input asChild placeholder={hint} spellCheck={false}>
          <Input className={css({ minHeight: "10", pl: "10", bg: "surface" })} />
        </Combobox.Input>
      </Combobox.Control>
      <Portal>
        <Combobox.Positioner className={css({ zIndex: "9!" })}>
          <Combobox.Content
            className={css({
              maxHeight: "min(420px, 60vh)",
              overflowY: "auto",
              p: "2",
              bg: "surface-raised",
              border: "1px solid",
              borderColor: "border-strong",
              borderRadius: "md",
              boxShadow: "2",
              outline: "none",
            })}
            data-choices=""
          >
            {[...Map.groupBy(items, (x) => x.group)].map(([group, some]) => (
              <Combobox.ItemGroup key={group} className={words && some[0]!.value.startsWith("+") ? last : undefined}>
                <Combobox.ItemGroupLabel className={label}>{group}</Combobox.ItemGroupLabel>
                {some.map((x) => (
                  <Combobox.Item key={x.value} item={x} className={option} data-choice={x.value}>
                    {x.sign}
                    <span className={css({ flex: "1", minWidth: "0", display: "grid" })}>
                      <span>{x.name}</span>
                      {x.note && <small className={css({ color: "text-soft" })}>{x.note}</small>}
                    </span>
                  </Combobox.Item>
                ))}
              </Combobox.ItemGroup>
            ))}
            {!items.length && <p className={label}>{words ? t("Nothing for “{words}”.", { words }) : t("Nothing to choose yet.")}</p>}
          </Combobox.Content>
        </Combobox.Positioner>
      </Portal>
    </Combobox.Root>
  );
}
