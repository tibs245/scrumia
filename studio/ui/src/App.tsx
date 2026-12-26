import { useQuery } from "@tanstack/react-query";
import { MotionConfig, motion } from "motion/react";
import { type ReactNode, useEffect, useMemo, useRef } from "react";
import { css } from "styled-system/css";
import { cx } from "~/lib/cx";
import { Breadcrumb } from "./app/Breadcrumb";
import { Menu } from "./app/Menu";
import { isThere } from "./app/places";
import { type Route, routeOf, useHash } from "./app/router";
import { Search, toggleSearch } from "./app/Search";
import { isScreen, placeOf } from "./app/trail";
import { AnalysisScreen } from "./features/analysis/AnalysisScreen";
import { BrickAnalysis } from "./features/analysis/BrickAnalysis";
import { BranchesScreen } from "./features/branches/BranchesScreen";
import { BranchScreen } from "./features/branches/BranchScreen";
import { BrickScreen } from "./features/brick/BrickScreen";
import { Drawer, useBeside } from "./features/brick/Drawer";
import { closeDrawer, drawn } from "./features/brick/drawn";
import { DecisionScreen } from "./features/decisions/DecisionScreen";
import { DecisionsScreen } from "./features/decisions/DecisionsScreen";
import { DocumentationScreen } from "./features/documentation/DocumentationScreen";
import { PageScreen } from "./features/documentation/PageScreen";
import { FindScreen } from "./features/find/FindScreen";
import { FormerScreen } from "./features/find/FormerScreen";
import { JourneyScreen } from "./features/journeys/JourneyScreen";
import { JourneysScreen } from "./features/journeys/JourneysScreen";
import { PreferencesScreen } from "./features/preferences/PreferencesScreen";
import { LinksScreen } from "./features/project/LinksScreen";
import { ProjectsScreen, WhichProject } from "./features/project/ProjectsScreen";
import { SettingsScreen } from "./features/project/SettingsScreen";
import { MapScreen } from "./features/relations/MapScreen";
import { RelationsScreen } from "./features/relations/RelationsScreen";
import { ProposalScreen } from "./features/roadmap/ProposalScreen";
import { RoadmapScreen } from "./features/roadmap/RoadmapScreen";
import { SharedScreen } from "./features/share/SharedScreen";
import { TicketsScreen } from "./features/tickets/TicketsScreen";
import { TodoScreen } from "./features/todo/TodoScreen";
import { TreeScreen } from "./features/tree/TreeScreen";
import { t } from "./lib/language";
import { type Model, modelOf, ProjectContext } from "./lib/model";
import { applyPreferences } from "./lib/preferences";
import { preferenceQueries, studioQueries } from "./lib/queries";
import { say, status } from "./lib/say";
import { useStore } from "./lib/store";
import { reason } from "./lib/told";
import { live } from "./lib/window";
import { Prose } from "./ui/text";

function screenOf({ screen, rest }: Route): ReactNode {
  switch (screen) {
    case "area":
      return <TreeScreen only={rest} />;
    case "brick":
      return <BrickScreen id={rest} />;
    case "old":
      return <FormerScreen id={rest} />;
    case "relations":
      return <RelationsScreen id={rest} />;
    case "map":
      return <MapScreen />;
    case "journeys":
      return <JourneysScreen />;
    case "journey":
      return <JourneyScreen id={rest} />;
    case "documentation":
      return <DocumentationScreen />;
    case "page":
      return <PageScreen id={rest} />;
    case "links":
      return <LinksScreen />;
    case "todo":
      return <TodoScreen />;
    case "decisions":
      return <DecisionsScreen />;
    case "decision":
      return <DecisionScreen id={rest} />;
    case "proposals":
      return <RoadmapScreen />;
    case "proposal":
      return <ProposalScreen id={rest} />;
    case "tickets":
      return <TicketsScreen id={rest} />;
    case "analysis":
      return rest ? <BrickAnalysis id={rest} /> : <AnalysisScreen />;
    case "branches":
      return <BranchesScreen />;
    case "branch":
      return <BranchScreen name={rest} />;
    case "project":
      return <SettingsScreen />;
    case "projects":
      return <ProjectsScreen />;
    case "preferences":
      return <PreferencesScreen />;
    case "shared":
      return <SharedScreen link={rest} />;
    case "find":
      return <FindScreen words={rest} />;
    default:
      return <TreeScreen />;
  }
}
/** An address nothing answers to, or a part this project does not have, leads home. */
function reachable(m: Model, route: Route): Route {
  const place = placeOf(route);
  const there = isScreen(route.screen) && (!place || isThere(place, m)) && !(route.screen === "tickets" && !isThere("tickets", m));
  if (route.screen === "shared") return live ? route : { screen: "", rest: "" };
  return there ? route : { screen: "", rest: "" };
}

const page = css({
  display: "grid",
  alignItems: "start",
  minHeight: "100dvh",
  gridTemplateColumns: { base: "minmax(0, 1fr)", md: "250px minmax(0, 1fr)" },
});
const besides = css({ xl: { gridTemplateColumns: "250px minmax(0, 1fr) 440px" } });
const main = css({
  container: "main / inline-size",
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
  const key = `${route.screen}/${route.rest}`;
  // The page starts anew at each address: from the top, read from its first words, with nothing left over it.
  const former = useRef(key);
  useEffect(() => {
    if (former.current === key) return;
    former.current = key;
    status.set("");
    closeDrawer();
    scrollTo(0, 0);
    at.current?.focus({ preventScroll: true });
  }, [key]);
  return (
    <ProjectContext value={m}>
      <div className={cx(page, beside && besides)}>
        <Menu route={route} />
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
    </ProjectContext>
  );
}

const line = css({
  position: "fixed",
  bottom: "4",
  left: "50%",
  transform: "translateX(-50%)",
  zIndex: 8,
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
  const route = routeOf(useHash());
  const preferences = useQuery(preferenceQueries.all());
  const studio = useQuery(studioQueries.all());
  const chosen = preferences.data?.chosen;
  useKeys();
  useEffect(() => {
    if (preferences.error) say(`${t("Your preferences could not be read.")} ${reason(preferences.error)}`);
  }, [preferences.error]);
  // Before anything is drawn below: the colours, the symbols and the language are read from there.
  const wanted = useMemo(() => {
    applyPreferences(chosen ?? {});
    return chosen;
  }, [chosen]);
  // biome-ignore lint/correctness/useExhaustiveDependencies: another language is another project on screen, though nothing here names it
  const m = useMemo(() => studio.data && modelOf(studio.data), [studio.data, wanted]);
  if (preferences.isLoading) return null;
  return (
    <MotionConfig reducedMotion={chosen?.motion === "off" ? "always" : "user"}>
      {m ? (
        <Studio m={m} route={route} />
      ) : studio.error && !studio.isFetching ? (
        <main id="main" className={cx(main, inside, css({ maxWidth: "76ch", mx: "auto" }))}>
          <WhichProject why={reason(studio.error)} />
        </main>
      ) : (
        <p className={css({ p: "6", color: "text-soft" })}>{t("Reading the project…")}</p>
      )}
      <Status />
    </MotionConfig>
  );
}
