import { Menu as Ark } from "@ark-ui/react/menu";
import { Portal } from "@ark-ui/react/portal";
import { useQuery } from "@tanstack/react-query";
import { motion } from "motion/react";
import { useState } from "react";
import { css, cva } from "styled-system/css";
import { isJoined, KINDS, kindOf } from "~/features/kinds";
import { openStart } from "~/features/StartBranch";
import { cx } from "~/lib/cx";
import { number, plural, t } from "~/lib/language";
import { useProject, waitingCount } from "~/lib/model";
import { branchQueries, projectQueries, useAddProject, useOpenProject, usePrefer, useSwitchBranch, workspaceQueries } from "~/lib/queries";
import { failed, say } from "~/lib/say";
import { live } from "~/lib/window";
import { FOR_ALL, isThere, MENU, PLACES, type PlaceName } from "~/places";
import { go, type Route } from "~/router";
import { openSearch } from "~/Search";
import { startAgain } from "~/steps";
import { Button } from "~/ui/controls";
import { Icon } from "~/ui/Icon";
import { Logo } from "~/ui/Logo";
import { choice, sheet } from "~/ui/menu";
import { Unseen } from "~/ui/text";
import { placeOf } from "./screens";

const side = css({
  display: "flex",
  flexDirection: "column",
  bg: "surface",
  borderColor: "border",
  gap: "4",
  zIndex: 2,
  // Beside the page it is held by the window, not by the page: nothing written there can take it away.
  position: { base: "sticky", md: "fixed" },
  top: "0",
  bottom: { md: "0" },
  left: { md: "0" },
  width: { md: "var(--side)" },
  maxHeight: "100dvh",
  overflowY: "auto",
  overscrollBehavior: "contain",
  py: { base: "3", md: "4" },
  px: { base: "4", md: "3" },
  borderRightWidth: { base: "0", md: "1px" },
  borderBottomWidth: { base: "1px", md: "0" },
  borderStyle: "solid",
  borderTopWidth: "0",
  borderLeftWidth: "0",
  // Folded, only the pictures stay in sight; who hears the page still hears the names.
  "&[data-folded]": {
    md: {
      px: "2",
      "& [data-what], & [data-title]": {
        position: "absolute",
        width: "1px",
        height: "1px",
        overflow: "hidden",
        clipPath: "inset(50%)",
        whiteSpace: "nowrap",
        flex: "none",
      },
      "& [data-open]": { display: "none" },
      "& [data-head]": { flexDirection: "column" },
      "& [data-count]": { position: "absolute", top: "0", right: "1", fontSize: "xs" },
      "& a, & button": { justifyContent: "center", px: "0" },
    },
  },
});
const item = cva({
  base: {
    position: "relative",
    display: "flex",
    alignItems: "center",
    gap: "3",
    width: "full",
    minHeight: "38px",
    py: "1",
    px: "3",
    border: "0",
    borderRadius: "sm",
    bg: "transparent",
    color: "text-soft",
    textAlign: "left",
    textDecoration: "none",
    lineHeight: "snug",
    cursor: "pointer",
    _hover: { bg: "surface-sunken", color: "text" },
    _current: { color: "accent", fontWeight: "strong", _hover: { bg: "transparent", color: "accent" } },
  },
});
const title = css({ px: "3", pb: "1", fontFamily: "body", fontSize: "sm", fontWeight: "strong", color: "text-faint" });
const lit = css({ position: "absolute", inset: "0", borderRadius: "sm", bg: "accent-surface" });
const above = css({ position: "relative" });
const wide = css({ position: "relative", flex: "1", minWidth: "0" });

function PlaceLink({ name, here, count, warns }: { name: PlaceName; here: boolean; count?: number; warns?: string }) {
  const { href, icon, note, name: label } = PLACES[name];
  return (
    <a className={item()} href={href} title={`${t(label)}. ${t(note)}`} aria-current={here ? "page" : undefined}>
      {here && <motion.span layoutId="here" className={lit} transition={{ duration: 0.2 }} />}
      <Icon name={icon} className={above} />
      <span className={wide} data-what="">
        {t(label)}
      </span>
      {warns && (
        <span className={css({ position: "relative", color: "human" })} data-warns="" title={warns}>
          <Icon name="triangle-alert" />
          <Unseen>{warns}</Unseen>
        </span>
      )}
      {count ? (
        <span className={css({ position: "relative", color: "human", fontWeight: "strong" })} data-count="">
          {number(count)}
          <Unseen> {t("wait for a person")}</Unseen>
        </span>
      ) : null}
    </a>
  );
}

const where = css({
  display: "grid",
  gridTemplateColumns: "minmax(0, 1fr)",
  flex: "1",
  minWidth: "0",
  lineHeight: "snug",
  "& small": { color: "text-soft" },
});

const ADD = "add";
const apartInside = css({ mt: "2", borderTop: "1px solid", borderTopColor: "border", borderTopRadius: "0" });

/** The project on screen is always in sight, and one click from the others. */
function Switcher() {
  const projects = useQuery(projectQueries.all());
  const work = useQuery(workspaceQueries.all());
  const open = useOpenProject({ onSuccess: startAgain, onError: failed });
  const add = useAddProject({
    onSuccess: startAgain,
    onError: (e) => {
      failed(e);
      // Where the prompt that makes a project of this folder is.
      go("#/projects");
    },
  });
  if (!live) return null;
  const known = (projects.data ?? []).filter((p) => p.here);
  return (
    <Ark.Root
      // Named here and not on the button: the sheet finds by this name what it opens under.
      ids={{ trigger: "project" }}
      positioning={{ placement: "bottom-start" }}
      onSelect={({ value }) => {
        if (value === ADD) add.mutate();
        else if (value.startsWith("#")) go(value);
        else if (!known.some((p) => p.open && p.root === value)) open.mutate({ path: value });
      }}
    >
      <Ark.Trigger
        className={css({
          display: "flex",
          alignItems: "center",
          gap: "2",
          width: "full",
          py: "2",
          px: "3",
          border: "1px solid",
          borderColor: "border-strong",
          borderRadius: "md",
          bg: "surface",
          textAlign: "left",
          cursor: "pointer",
          _hover: { borderColor: "accent" },
        })}
      >
        <Icon name="folder" />
        <span className={where} data-open="">
          <b>{work.data?.name ?? "…"}</b>
        </span>
        <span data-open="">
          <Icon name="chevrons-up-down" />
        </span>
      </Ark.Trigger>
      <Portal>
        <Ark.Positioner>
          <Ark.Content className={sheet}>
            {known.length > 0 && (
              <Ark.ItemGroup>
                <Ark.ItemGroupLabel className={title}>{t("My projects")}</Ark.ItemGroupLabel>
                {known.map((p) => (
                  <Ark.Item key={p.root} value={p.root} className={choice}>
                    <Icon name="folder" />
                    <span className={where}>
                      {p.name}
                      <small>{p.branch}</small>
                    </span>
                    {p.open && (
                      <>
                        <Icon name="check" className={css({ color: "accent" })} />
                        <Unseen>{t("On screen")}</Unseen>
                      </>
                    )}
                  </Ark.Item>
                ))}
              </Ark.ItemGroup>
            )}
            <Ark.Item value={ADD} className={cx(choice, known.length > 0 && apartInside)} data-add-project="">
              <Icon name="circle-plus" />
              {t("Add a project…")}
            </Ark.Item>
            <Ark.Item value="#/projects" className={choice}>
              <Icon name="folders" />
              {t("Manage my projects")}
            </Ark.Item>
          </Ark.Content>
        </Ark.Positioner>
      </Portal>
    </Ark.Root>
  );
}

const under = css({ fontSize: "sm" });
const START = "start";
const LATEST = 6;
/** The branch one works on wears a colour of its own: blue for one's own, the colour of what waits for a person on everyone's. */
const onBranch = cva({
  base: {
    display: "flex",
    alignItems: "center",
    gap: "2",
    width: "full",
    minHeight: "10",
    py: "2",
    px: "3",
    border: "2px solid",
    borderRadius: "md",
    textAlign: "left",
    cursor: "pointer",
    lineHeight: "snug",
    _hover: { borderColor: "text" },
    "& b": { overflowWrap: "anywhere" },
  },
  variants: {
    whose: {
      mine: { bg: "accent", color: "accent-ink", borderColor: "accent" },
      everyones: { bg: "surface", color: "human", borderColor: "human" },
    },
  },
});

/** What one is about to change, never to be looked for, and one click from another branch or a new one. */
function OnBranch() {
  const work = useQuery(workspaceQueries.all());
  const [open, setOpen] = useState(false);
  const all = useQuery({ ...branchQueries.all(), enabled: open });
  const change = useSwitchBranch({ onSuccess: say, onError: failed });
  const w = work.data;
  if (!w?.git) return null;
  const everyones = w.branch === w.main;
  const n = w.changed.length;
  // Changing branch leaves nothing behind: until all is recorded, only a new one can be started.
  const others = (all.data ?? []).filter((b) => !b.current && !b.folder && (b.main || !isJoined(b))).slice(0, LATEST);
  return (
    <Ark.Root
      ids={{ trigger: "on-branch" }}
      open={open}
      onOpenChange={(e) => setOpen(e.open)}
      positioning={{ placement: "bottom-start" }}
      onSelect={({ value }) => {
        if (value === START) openStart();
        else if (value.startsWith("#")) go(value);
        else change.mutate({ name: value });
      }}
    >
      <Ark.Trigger
        className={onBranch({ whose: everyones || !w.branch ? "everyones" : "mine" })}
        title={w.branch ?? undefined}
        data-whose={everyones ? "everyones" : "mine"}
      >
        <Icon name="git-branch" />
        <span className={where} data-what="">
          <Unseen>{t("You work on")} </Unseen>
          <b lang="">{w.branch ?? t("On no branch")}</b>
          {everyones && <span className={under}>{t("Everyone's branch")}</span>}
          {n > 0 && (
            <span className={under} data-unrecorded="">
              {plural(n, "file not recorded", "files not recorded")}
            </span>
          )}
        </span>
        <span data-open="">
          <Icon name="chevrons-up-down" />
        </span>
      </Ark.Trigger>
      <Portal>
        <Ark.Positioner>
          <Ark.Content className={sheet}>
            <Ark.Item value={START} className={choice} data-start="">
              <Icon name="git-branch-plus" />
              <b>{t("Start a branch")}</b>
            </Ark.Item>
            <Ark.Item value="#/branches" className={choice}>
              <Icon name="list-tree" />
              {t("See the branches")}
            </Ark.Item>
            {others.length > 0 && (
              <Ark.ItemGroup className={apartInside}>
                <Ark.ItemGroupLabel className={cx(title, css({ pt: "2" }))}>
                  {n > 0 ? t("Record your changes to work on another one") : t("Work on another one")}
                </Ark.ItemGroupLabel>
                {others.map((b) => (
                  <Ark.Item key={b.name} value={b.name} className={choice} disabled={n > 0} data-to-branch={b.name}>
                    <Icon name={b.main ? "users" : (KINDS[kindOf(b.name) ?? ""]?.[1] ?? "git-branch")} />
                    <span className={cx(where, css({ overflowWrap: "anywhere" }))} lang="">
                      {b.name}
                    </span>
                  </Ark.Item>
                ))}
              </Ark.ItemGroup>
            )}
          </Ark.Content>
        </Ark.Positioner>
      </Portal>
    </Ark.Root>
  );
}

const group = css({ display: "grid", gap: "tight" });
/** What follows the person from one project to the next, at the foot of the menu. */
const apart = css({ display: "grid", gap: "tight", pt: "4", borderTop: "3px solid", borderTopColor: "border" });

export function Menu({ route, folded }: { route: Route; folded: boolean }) {
  const m = useProject();
  const prefer = usePrefer({ onError: (e) => live && failed(e) });
  const [open, setOpen] = useState(false);
  const [at, setAt] = useState(route);
  // Folded again by the way out, wherever it led.
  if (at !== route) {
    setAt(route);
    setOpen(false);
  }
  const here = placeOf(route);
  const work = useQuery(workspaceQueries.all());
  const counts: Partial<Record<PlaceName, number>> = { todo: waitingCount(m), branches: work.data?.changed.length ?? 0 };
  const clash = work.data?.clashes.length ? t("Two versions disagree: open the branches to see where.") : undefined;
  const more = css({ display: { base: "none", md: "grid" }, gap: "tight" });
  const shown = css({ display: "grid", gap: "tight" });
  return (
    <nav className={side} aria-label={t("Screens")} data-folded={folded || undefined}>
      <div className={css({ display: "flex", alignItems: "center", gap: "2" })} data-head="">
        <a
          className={css({
            display: "flex",
            alignItems: "center",
            gap: "2",
            flex: "1",
            minWidth: "0",
            py: "1",
            fontFamily: "display",
            fontWeight: "strong",
            lineHeight: "1.6",
            textDecoration: "none",
          })}
          href="#/"
        >
          <Logo />
          <span data-what="">ScrumIA Studio</span>
        </a>
        <Button
          look="bare"
          icon="menu"
          aria-label={t("Menu")}
          aria-expanded={open}
          onClick={() => setOpen(!open)}
          className={css({ display: { base: "inline-flex", md: "none" } })}
        />
        <Button
          id="fold-menu"
          look="bare"
          icon={folded ? "panel-left-open" : "panel-left-close"}
          aria-label={folded ? t("Unfold the menu") : t("Fold the menu")}
          title={folded ? t("Unfold the menu") : t("Fold the menu")}
          aria-expanded={!folded}
          onClick={() => prefer.mutate({ menu: folded ? "open" : "folded" })}
          className={css({ display: { base: "none", md: "inline-flex" }, color: "text-soft" })}
        />
      </div>
      <div className={css({ display: "grid", gridTemplateColumns: "minmax(0, 1fr)", gap: "2" })}>
        <Switcher />
        <OnBranch />
      </div>
      <button
        type="button"
        id="search"
        className={item()}
        aria-haspopup="dialog"
        aria-keyshortcuts="Control+K Meta+K"
        onClick={() => openSearch()}
      >
        <Icon name="search" />
        <span className={wide} data-what="">
          {t("Search")}
        </span>
        <span aria-hidden="true" data-open="">
          <kbd className={css({ fontFamily: "mono", fontSize: "xs", color: "text-faint", display: { base: "none", md: "inline" } })}>
            {/Mac|iPhone|iPad/.test(navigator.platform) ? "⌘ K" : "Ctrl K"}
          </kbd>
        </span>
      </button>
      {MENU.map(([name, places]) => (
        <div
          key={name}
          role="group"
          aria-label={t(name)}
          className={open ? shown : more}
          style={name === FOR_ALL ? { marginTop: "auto" } : undefined}
        >
          <div className={name === FOR_ALL ? apart : group}>
            <p className={title} data-title="">
              {t(name)}
            </p>
            {places
              .filter((p) => isThere(p, m))
              .map((p) => (
                <PlaceLink key={p} name={p} here={here === p} count={counts[p]} warns={p === "branches" ? clash : undefined} />
              ))}
          </div>
        </div>
      ))}
    </nav>
  );
}
