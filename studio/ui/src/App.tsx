import { useQuery } from "@tanstack/react-query";
import { MotionConfig, motion } from "motion/react";
import { useEffect, useMemo, useRef } from "react";
import { css } from "styled-system/css";
import { cx } from "~/lib/cx";
import { Breadcrumb } from "./app/Breadcrumb";
import { Menu } from "./app/Menu";
import { Opening } from "./app/Opening";
import { pageOf, reachable, screenOf } from "./app/screens";
import { Drawer, useBeside } from "./features/brick/Drawer";
import { Leaving } from "./features/edit/Leaving";
import { Trust } from "./features/project/Trust";
import { StartBranch } from "./features/StartBranch";
import { SharedScreen } from "./features/share/SharedScreen";
import { t } from "./lib/language";
import { type Model, modelOf, ProjectContext } from "./lib/model";
import { chose } from "./lib/preferences";
import { preferenceQueries, studioQueries } from "./lib/queries";
import { failed, say, status } from "./lib/say";
import { useStore } from "./lib/store";
import { reason } from "./lib/told";
import { live, onLinkClicked } from "./lib/window";
import { closeDrawer, drawn, openDrawer } from "./openedDrawer";
import { WhichProject } from "./ProjectsScreen";
import { go, type Route, routeOf, sharedAt, useHash } from "./router";
import { Search, toggleSearch } from "./Search";
import { goBack, whatWasLeft } from "./steps";
import { Prose } from "./ui/text";

const page = css({
  display: "grid",
  alignItems: "start",
  minHeight: "100dvh",
  "--side": "250px",
  gridTemplateColumns: { base: "minmax(0, 1fr)", md: "var(--side) minmax(0, 1fr)" },
});
const besides = css({ xl: { gridTemplateColumns: "var(--side) minmax(0, 1fr) 440px" } });
const slim = css({ "--side": "68px" });
const main = css({
  container: "main / inline-size",
  gridColumnStart: { md: "2" },
  minWidth: "0",
  outline: "none",
  py: { base: "4", md: "5" },
  px: { base: "4", md: "6" },
});
const inside = css({
  display: "grid",
  gridTemplateColumns: "minmax(0, 1fr)",
  gap: "6",
  alignContent: "start",
  maxWidth: "1640px",
  pb: "12",
});

function Studio({ m, route: asked }: { m: Model; route: Route }) {
  const route = reachable(m, asked);
  const at = useRef<HTMLElement>(null);
  const [wideEnough, opened] = [useBeside(), useStore(drawn)];
  const beside = wideEnough && Boolean(opened);
  const folded = chose("menu") === "folded";
  const key = pageOf(route);
  // The page starts anew at each address: from the top, read from its first words, with nothing left over it.
  const former = useRef(key);
  useEffect(() => {
    if (former.current === key) return;
    former.current = key;
    status.set("");
    closeDrawer();
    // Gone back to, it is found as it was left; else it starts from its top.
    const as = whatWasLeft();
    scrollTo(0, as?.scroll ?? 0);
    if (as?.drawn) openDrawer(as.drawn);
    // Not under a search opened meanwhile: it would take the keyboard back with its words selected, and the next letter would erase them.
    if (!document.querySelector("[role=dialog][aria-modal=true]")) at.current?.focus({ preventScroll: true });
  }, [key]);
  return (
    <ProjectContext value={m}>
      <div className={cx(page, folded ? slim : undefined, beside && besides)}>
        <Menu route={route} folded={folded} />
        <main id="main" ref={at} tabIndex={-1} className={main}>
          <motion.div
            key={key}
            className={inside}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.18 }}
          >
            <Breadcrumb route={route} />
            {screenOf(route)}
          </motion.div>
        </main>
        <Drawer />
      </div>
      <Search />
      {live && <StartBranch />}
    </ProjectContext>
  );
}

const line = css({
  position: "fixed",
  bottom: "4",
  left: "50%",
  transform: "translateX(-50%)",
  zIndex: 10,
  width: "max-content",
  maxWidth: "min(80ch, 92vw)",
  py: "3",
  px: "4",
  bg: "text",
  color: "ground",
  borderRadius: "md",
  boxShadow: "2",
  overflowWrap: "anywhere",
  _empty: { display: "none" },
});
const Status = () => (
  <div id="status" role="status" className={line}>
    <Prose>{useStore(status)}</Prose>
  </div>
);

function useKeys() {
  useEffect(() => {
    const press = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && !e.altKey && !e.shiftKey && e.key.toLowerCase() === "k") {
        e.preventDefault();
        toggleSearch();
      }
      // The system's own window has no button for it, and not every one knows the keys.
      if (e.altKey && e.key === "ArrowLeft" && !(e.target as HTMLElement).closest("input, textarea, select")) {
        e.preventDefault();
        goBack();
      }
      // Beside the page the drawer is not modal, so nothing else closes it when the focus is on the page.
      if (e.key === "Escape" && !e.defaultPrevented) {
        if (status.get()) status.set("");
        else closeDrawer();
      }
    };
    addEventListener("keydown", press);
    return () => removeEventListener("keydown", press);
  }, []);
}

export function App() {
  const hash = useHash();
  // The same one until the address changes: what opened there would otherwise fold at each drawing.
  const route = useMemo(() => routeOf(hash), [hash]);
  const preferences = useQuery(preferenceQueries.all());
  const studio = useQuery(studioQueries.all());
  const chosen = preferences.data?.chosen;
  useKeys();
  useEffect(() => onLinkClicked((link) => go(sharedAt(link)), failed), []);
  useEffect(() => {
    if (preferences.error) say(`${t("Your preferences could not be read.")} ${reason(preferences.error)}`);
  }, [preferences.error]);
  // biome-ignore lint/correctness/useExhaustiveDependencies: another language is another project on screen, though nothing here names it
  const m = useMemo(() => studio.data && modelOf(studio.data), [studio.data, chosen]);
  if (preferences.isLoading) return null;
  return (
    <MotionConfig reducedMotion={chosen?.motion === "off" ? "always" : "user"}>
      <Opening ready={Boolean(m || studio.error)}>
        {m ? (
          <Studio m={m} route={route} />
        ) : (
          <main id="main" className={cx(main, inside, css({ maxWidth: "76ch", mx: "auto" }))}>
            {route.screen === "shared" ? <SharedScreen link={route.rest} none /> : <WhichProject why={reason(studio.error)} />}
          </main>
        )}
      </Opening>
      <Trust />
      <Leaving />
      <Status />
    </MotionConfig>
  );
}
