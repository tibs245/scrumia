import { Combobox, createListCollection } from "@ark-ui/react/combobox";
import { Dialog } from "@ark-ui/react/dialog";
import { Portal } from "@ark-ui/react/portal";
import { type ReactNode, useDeferredValue, useMemo, useRef, useState } from "react";
import { css } from "styled-system/css";
import { short, t } from "~/lib/language";
import { type Model, useProject } from "~/lib/model";
import { browse } from "~/lib/queries";
import { failed } from "~/lib/say";
import { opens, signOf, useAnswers } from "~/lib/search";
import { createStore, useStore } from "~/lib/store";
import type { Brick, Hit } from "~/lib/types";
import { live } from "~/lib/window";
import { Icon } from "~/ui/Icon";
import { kindWord, Mark } from "~/ui/Marks";
import { SETTLED, STATE } from "~/ui/states";
import { GENERAL, isThere, MENU, PLACES } from "./places";
import { go, sharedAt } from "./router";

/** `leads` is where a brick found opens: its page, or the centre of the relations when that is what was asked. */
const search = createStore<{ open: boolean; leads: string | null }>({ open: false, leads: null });
/** Where the keyboard was, to come back to; the page itself once an answer was followed. */
let from: HTMLElement | null = null;
const remember = () => {
  from = document.activeElement as HTMLElement | null;
};
export const openSearch = (leads: string | null = null) => {
  remember();
  search.set({ open: true, leads });
};
export const toggleSearch = () => {
  if (!search.get().open) remember();
  search.set((s) => ({ open: !s.open, leads: null }));
};
const close = () => search.set((s) => ({ ...s, open: false }));

const isLink = (text: string) => live && text.startsWith("scrumia://");

type Option = { name: string; href: string; note?: string; sign: ReactNode; around?: string; outside?: boolean };
type Found = [title: string, options: Option[]];

/** Lower is closer: the start of the name, then of one of its words, then anywhere in it, then around it. */
function closeness(asked: string[], name: string, around = "") {
  const [n, a, first] = [name.toLowerCase(), around.toLowerCase(), asked[0]!];
  if (!asked.every((w) => n.includes(w) || a.includes(w))) return null;
  if (n.startsWith(first)) return 0;
  if (n.split(/[^\p{L}\p{N}]+/u).some((x) => x.startsWith(first))) return 1;
  return n.includes(first) ? 2 : 3;
}
const closest = (asked: string[], all: Option[], max: number) =>
  all
    .map((x) => [closeness(asked, x.name, x.around), x] as const)
    .filter(([c]) => c != null)
    .sort(([a], [b]) => a! - b!)
    .slice(0, max)
    .map(([, x]) => x);

function named(m: Model, text: string, leads: string | null): Found[] {
  if (!leads && isLink(text))
    return [
      [
        "Shared with you",
        [{ name: t("Open this shared page"), href: sharedAt(text), note: text.slice(10).split("?")[0], sign: <Icon name="share" /> }],
      ],
    ];
  const asked = text.toLowerCase().split(/\s+/).filter(Boolean);
  const places = [...MENU.flatMap(([, all]) => all), ...GENERAL]
    .filter((p) => isThere(p, m))
    .map((p): Option => ({ name: t(PLACES[p].name), href: PLACES[p].href, note: t(PLACES[p].note), sign: <Icon name={PLACES[p].icon} /> }));
  if (!asked.length) return leads ? [] : [["Go to", places]];
  const brick = (b: Brick): Option => ({
    name: m.title(b.id),
    href: leads ? leads + b.id : m.href(b.id),
    note: b.area ? m.areaWords(m.area(b.area)!)[0] : kindWord(b.kind),
    sign: <Mark b={b} />,
    around: `${b.id} ${b.title} ${b.area ?? ""}`,
  });
  const old = leads
    ? []
    : m.data.legacy.map(
        (l): Option => ({ name: l.title, href: m.href(l.id), note: t("Not converted yet"), sign: <Icon name="archive" />, around: l.id }),
      );
  const found: Found[] = [
    ["Features", closest(asked, [...m.features.map(brick), ...old], 6)],
    ["Shared bricks", closest(asked, m.data.bricks.filter((b) => b.kind !== "feature").map(brick), leads ? 8 : 4)],
  ];
  if (leads) return found;
  return [
    ["Go to", closest(asked, places, 3)],
    [
      "Links",
      closest(
        asked,
        m.data.links.map((l) => ({
          href: l.address,
          outside: true,
          name: l.name,
          note: l.address,
          sign: <Icon name="link" />,
          around: `${l.address} ${l.module ?? ""}`,
        })),
        4,
      ),
    ],
    ...found,
    [
      "Journeys",
      closest(
        asked,
        m.journeys.map((j) => ({ name: j.title, href: `#/journey/${j.id}`, note: j.who, sign: <Icon name="route" /> })),
        3,
      ),
    ],
    [
      "Decisions",
      closest(
        asked,
        m.data.decisions.map((d) => ({
          name: d.title.replaceAll("`", ""),
          href: `#/decision/${d.id}`,
          note: t(SETTLED[d.state]),
          sign: <Icon name="scale" />,
        })),
        4,
      ),
    ],
    [
      "Roadmap",
      closest(
        asked,
        m.data.proposals.map((p) => ({
          name: p.title,
          href: `#/proposal/${p.id}`,
          note: t(STATE[p.state]),
          sign: <Icon name="lightbulb" />,
        })),
        4,
      ),
    ],
  ];
}

const JOINED: [title: string, source: Hit["source"]][] = [
  ["Decisions", "decision"],
  ["Roadmap", "proposal"],
  ["Journeys", "journey"],
];
/** Found by what they say rather than by their name: they join their own kind, a rule is something else. */
function withHits(m: Model, groups: Found[], hits: Hit[], text: string): Found[] {
  const known = new Set(groups.flatMap(([, all]) => all.map((x) => x.href)));
  const joined = groups.map(([title, all]): Found => {
    const source = JOINED.find(([g]) => g === title)?.[1];
    return [
      title,
      [
        ...all,
        ...hits
          .filter((x) => x.source === source && !known.has(opens(m, x)))
          .slice(0, 2)
          .map((x) => ({ name: x.title.replaceAll("`", ""), href: opens(m, x), sign: signOf(m, x) })),
      ],
    ];
  });
  const pages = hits
    .filter((x) => x.source === "page")
    .map((x) => ({
      name: x.title,
      href: opens(m, x),
      note: m.data.pages.find((p) => p.id === x.at)?.source,
      sign: <Icon name="book-open" />,
    }));
  const all = hits.filter((x) => x.source === "brick" || x.source === "feature");
  const rules: Option[] = all
    .slice(0, 5)
    .map((x) => ({ name: short(x.text.replaceAll("`", ""), 110), href: `${opens(m, x)}?${x.at}`, note: x.title, sign: signOf(m, x) }));
  if (all.length > rules.length)
    rules.push({
      name: t("Every rule close to “{words}”", { words: text }),
      href: `#/find/${encodeURIComponent(text)}`,
      sign: <Icon name="search" />,
    });
  return [...joined, ["Rules", rules], ["Documentation", pages]];
}

const option = css({
  display: "flex",
  alignItems: "center",
  gap: "3",
  minHeight: "10",
  py: "1",
  px: "3",
  borderRadius: "sm",
  textDecoration: "none",
  lineHeight: "snug",
  cursor: "pointer",
  _highlighted: { bg: "accent-surface", color: "accent" },
  "& small": { flex: "0 1 auto", maxWidth: "45%", textAlign: "right", color: "text-soft" },
});
const hint = css({ py: "2", px: "3", fontSize: "sm", color: "text-soft" });

function Answers({ leads }: { leads: string | null }) {
  const m = useProject();
  const [text, setText] = useState("");
  const asked = useDeferredValue(text.trim());
  const answers = useAnswers(leads || isLink(asked) ? "" : asked);
  const groups = useMemo(
    () => withHits(m, named(m, asked, leads), leads || !asked ? [] : (answers.hits ?? []), asked).filter(([, all]) => all.length),
    [m, asked, leads, answers.hits],
  );
  const collection = useMemo(
    () => createListCollection({ items: groups.flatMap(([, all]) => all), itemToValue: (x) => x.href, itemToString: (x) => x.name }),
    [groups],
  );
  const follow = (x: Option | undefined) => {
    if (!x) return;
    if (!x.outside) from = document.getElementById("main");
    close();
    if (!x.outside) go(x.href.split("?")[0]!);
    else if (live) browse(x.href).catch(failed);
    else window.open(x.href, "_blank", "noopener");
  };
  // Someone who types fast presses Enter while the answers to the letters before are still lit: until they
  // choose with the arrows or the mouse, Enter opens the first answer to what is written now.
  const chose = useRef(false);
  const enter = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key.startsWith("Arrow")) chose.current = true;
    const words = e.currentTarget.value.trim();
    if (e.key !== "Enter" || e.nativeEvent.isComposing || !words || chose.current) return;
    e.preventDefault();
    follow(named(m, words, leads).flatMap(([, all]) => all)[0] ?? (asked === words ? groups[0]?.[1][0] : undefined));
  };
  return (
    <Combobox.Root
      open
      collection={collection}
      inputBehavior="autohighlight"
      selectionBehavior="preserve"
      value={[]}
      inputValue={text}
      onInputValueChange={(e) => {
        chose.current = false;
        setText(e.inputValue);
      }}
      onValueChange={(e) => follow(e.items[0])}
      closeOnSelect={false}
      loopFocus
      className={css({ display: "flex", flexDirection: "column", minHeight: "0" })}
    >
      <Combobox.Control>
        <Combobox.Input
          id="query"
          autoFocus
          onKeyDown={enter}
          placeholder={t("A feature, a rule, a view")}
          aria-label={t("Search or go to")}
          spellCheck={false}
          className={css({
            width: "full",
            p: "4",
            border: "0",
            borderBottom: "1px solid",
            borderBottomColor: "border",
            bg: "transparent",
            fontSize: "md",
            outline: "none",
          })}
        />
      </Combobox.Control>
      <Combobox.Content
        id="answers"
        onPointerMove={() => {
          chose.current = true;
        }}
        className={css({ overflowY: "auto", p: "2", outline: "none" })}
      >
        {groups.map(([title, all]) => (
          <Combobox.ItemGroup key={title} aria-label={t(title)}>
            <Combobox.ItemGroupLabel className={hint}>{t(title)}</Combobox.ItemGroupLabel>
            {all.map((x) => (
              <Combobox.Item key={x.href} item={x} className={option} data-href={x.href}>
                {x.sign}
                <span data-what="" className={css({ flex: "1", minWidth: "0" })}>
                  {x.name}
                </span>
                {x.note && <small>{x.note}</small>}
              </Combobox.Item>
            ))}
          </Combobox.ItemGroup>
        ))}
        {!groups.length && (
          <p role="status" className={hint}>
            {!asked
              ? t("Type part of a name.")
              : answers.looking
                ? t("Looking in the rules…")
                : t("Nothing for “{words}”.", { words: asked })}
          </p>
        )}
      </Combobox.Content>
    </Combobox.Root>
  );
}

export function Search() {
  const { open, leads } = useStore(search);
  return (
    <Dialog.Root open={open} onOpenChange={(e) => !e.open && close()} finalFocusEl={() => from} lazyMount unmountOnExit>
      <Portal>
        <Dialog.Backdrop
          className={css({ position: "fixed", inset: "0", zIndex: 8, bg: "color-mix(in oklab, var(--ground) 75%, transparent)" })}
        />
        <Dialog.Positioner
          className={css({
            position: "fixed",
            inset: "0",
            zIndex: 9,
            display: "grid",
            justifyItems: "center",
            alignItems: "start",
            pt: "12vh",
            px: "4",
          })}
        >
          <Dialog.Content
            aria-label={t("Search or go to")}
            className={css({
              width: "min(680px, 100%)",
              maxHeight: "min(70vh, 640px)",
              display: "flex",
              flexDirection: "column",
              overflow: "hidden",
              bg: "surface-raised",
              border: "1px solid",
              borderColor: "border-strong",
              borderRadius: "md",
              boxShadow: "2",
              _open: { animation: "arrive var(--dur-1) var(--ease-move)" },
            })}
          >
            <Answers leads={leads} />
          </Dialog.Content>
        </Dialog.Positioner>
      </Portal>
    </Dialog.Root>
  );
}
