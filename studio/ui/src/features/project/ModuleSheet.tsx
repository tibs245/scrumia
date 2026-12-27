import { type ReactNode, useEffect, useRef, useState } from "react";
import { css } from "styled-system/css";
import { foldersOf, isBase, offerOf, short, type Tab, tabAt, told } from "~/features/offers";
import { ReadModule } from "~/features/ReadModule";
import { cx } from "~/lib/cx";
import { language, plural, rich, t } from "~/lib/language";
import { useProject } from "~/lib/model";
import { useInstallModule, usePlaceModule, useUpdateModule } from "~/lib/queries";
import { failed, say } from "~/lib/say";
import type { ModuleState, Offer } from "~/lib/types";
import { live } from "~/lib/window";
import { go, pageAt } from "~/router";
import { Button, LinkButton } from "~/ui/controls";
import { Fold } from "~/ui/Fold";
import { Icon } from "~/ui/Icon";
import { Row, Stack, surface } from "~/ui/layout";
import { Go, outside } from "~/ui/links";
import { OriginTag } from "~/ui/Marks";
import { H2, H3, Soft } from "~/ui/text";
import { Said, State } from "./ModuleCard";
import { ModuleSettings } from "./ModuleSettings";
import { CONFIG, isToSetUp, moveOf, type Place, placeName, STATE } from "./modules";

export const cards = css({ gridTemplateColumns: "repeat(auto-fill, minmax(min(280px, 100%), 1fr))", alignItems: "stretch" });
/** Always there to be heard, and no hole in the page while it says nothing. */
export const quietly = css({ _empty: { position: "absolute" } });
const away = css({ _tight: { display: "none" } });
const sides = css({
  display: "grid",
  gridTemplateColumns: "minmax(0, 1fr) minmax(0, 400px)",
  gap: "6",
  alignItems: "start",
  _tight: { gridTemplateColumns: "minmax(0, 1fr)" },
});
/** What was just done is told over the bottom of the window: no button may stay under it. */
const sheet = css({
  p: "5",
  paddingBottom: "80px",
  scrollPaddingBottom: "80px",
  "& :is(button, input, select, a, summary)": { scrollMarginBottom: "80px" },
  borderRadius: "lg",
  boxShadow: "2",
  animation: "slide var(--dur-2) var(--ease-move)",
  position: "sticky",
  top: "4",
  maxHeight: "calc(100dvh - 2 * var(--space-4))",
  overflowY: "auto",
  _tight: { position: "static", maxHeight: "none", animation: "arrive var(--dur-1) var(--ease-move)" },
});
/** It stays in sight while the rest is scrolled: the way out is never lost. */
const head = css({
  position: "sticky",
  top: "0",
  zIndex: 1,
  display: "flex",
  alignItems: "center",
  justifyContent: "space-between",
  gap: "3",
  py: "1",
  bg: "surface",
  _tight: { position: "static", flexWrap: "wrap" },
});
const back = css({ display: "none", px: "0", _tight: { display: "inline-flex", flexBasis: "full", justifyContent: "flex-start" } });
const TITLE = "module-title";

/** A list, and the module opened beside it; where there is no room for both, in its place. */
export function Beside({ tab, opened, intro, children }: { tab: Tab; opened: string | null; intro: ReactNode; children: ReactNode }) {
  const m = useProject();
  // An address can name a module nobody has.
  const module = opened && (offerOf(m, opened) || foldersOf(m, opened).length) ? opened : null;
  const former = useRef<string | null>(null);
  useEffect(() => {
    const left = former.current;
    former.current = module;
    if (!module && !left) return;
    // Once the page has settled: coming from another tab, it takes the keyboard for itself.
    const soon = requestAnimationFrame(() => {
      const card = [...document.querySelectorAll<HTMLElement>("[data-module]")].find((x) => x.dataset.module === left);
      const to = module ? document.getElementById(TITLE) : (card ?? document.querySelector("main"));
      to?.focus({ preventScroll: true });
      // On a phone the menu stays over the top of the page: the margins of what is reached keep it clear of it.
      if (module || card) to?.scrollIntoView({ block: "nearest" });
    });
    return () => cancelAnimationFrame(soon);
  }, [module]);
  const list = (
    <Stack gap={6} className={cx(module && away)}>
      {children}
    </Stack>
  );
  return (
    <>
      <div className={cx(module && away)}>{intro}</div>
      <div className={cx(module && sides)}>
        {list}
        {module && <ModuleSheet key={module} tab={tab} module={module} />}
      </div>
    </>
  );
}

function Mending({ module, state }: { module: string; state: ModuleState }) {
  const done = (text: string) => ({ onSuccess: () => say(text), onError: failed });
  const install = useInstallModule(done(t("Installed on this machine.")));
  const update = useUpdateModule(done(t("Updated on this machine.")));
  const says = STATE[state][3];
  return (
    <Stack gap={2}>
      <div>
        <State state={state} />
      </div>
      {says && <Soft>{t(says)}</Soft>}
      {live && state === "absent" && (
        <div>
          <Button icon="download" disabled={install.isPending} onClick={() => install.mutate({ module })} data-install="">
            {t("Install it")}
          </Button>
        </div>
      )}
      {live && state === "update" && (
        <div>
          <Button icon="download" disabled={update.isPending} onClick={() => update.mutate({ module })} data-update="">
            {t("Update it")}
          </Button>
        </div>
      )}
      {live && state === "unread" && (
        <div>
          <ReadModule module={module} />
        </div>
      )}
      <Waiting on={install.isPending || update.isPending} />
    </Stack>
  );
}
const Waiting = ({ on }: { on: boolean }) => (
  <div role="status" className={quietly}>
    {on && t("Installing. This may take a minute.")}
  </div>
);

/** Declared with no aspect chosen, it shows nowhere: only here can one learn why. */
function ToSetUp({ module }: { module: string }) {
  if (!isToSetUp(useProject(), module)) return null;
  return (
    <Stack gap={2} className={css({ p: "3", borderRadius: "sm", bg: "surface-sunken" })} data-to-set-up="">
      <div>
        <Said icon="settings-2">{t("To set up")}</Said>
      </div>
      <Soft>{t("Nothing of it shows in the project until you choose below at least one thing to look at.")}</Soft>
    </Stack>
  );
}

const Brings = ({ o }: { o: Offer }) =>
  (o.rules > 0 || o.commands.length > 0) && (
    <Stack gap={2}>
      <H3>{t("What it brings")}</H3>
      {o.rules > 0 && <p>{plural(o.rules, "rule the agents follow", "rules the agents follow")}</p>}
      <ul className={css({ display: "grid", gap: "2" })}>
        {o.commands.map((c) => (
          <li key={c.run}>
            <p>{told(o, c.says)}</p>
            <Soft small>
              <code>{c.with ? `${c.run} ${told(o, c.with)}` : c.run}</code>
            </Soft>
          </li>
        ))}
      </ul>
    </Stack>
  );

const further = css({ display: "inline-flex", alignItems: "center", gap: "2", color: "accent" });
function Further({ module, o }: { module: string; o?: Offer }) {
  const guides = useProject().data.pages.filter((p) => p.module === module);
  const site = o && (o.pages[language()] ?? o.pages.en);
  if (!site && !o?.readme && !guides.length) return null;
  return (
    <Stack gap={2}>
      <H3>{t("To know more")}</H3>
      <ul className={css({ display: "grid", gap: "2" })}>
        {site && (
          <li>
            <Go {...outside(site)} className={further}>
              <Icon name="globe" />
              {t("Its page on the site")}
            </Go>
          </li>
        )}
        {o?.readme && (
          <li>
            <Go {...outside(o.readme)} className={further}>
              <Icon name="file-text" />
              {t("Its full description")}
            </Go>
          </li>
        )}
      </ul>
      {guides.length > 0 && (
        <Fold title={plural(guides.length, "guide")}>
          <ul className={css({ display: "grid", gap: "2" })}>
            {guides.map((p) => (
              <li key={p.id}>
                <Go href={pageAt(p.id)} className={further}>
                  <Icon name="book-open" />
                  <span lang="">{p.title}</span>
                </Go>
              </li>
            ))}
          </ul>
        </Fold>
      )}
    </Stack>
  );
}

function Places({ module, official }: { module: string; official: boolean }) {
  const m = useProject();
  const [turned, setTurned] = useState<Place[]>([]);
  const place = usePlaceModule({
    onSuccess: () => say(t("Saved in the project. Record and send it so that the others see it.")),
    onError: failed,
  });
  const inside = foldersOf(m, module);
  const was = inside.map((f) => f.name);
  const next = m.data.folders.map((f) => f.name).filter((p) => was.includes(p) !== turned.includes(p));
  const move = moveOf(was, next);
  const held = inside.flatMap((f) => f.modules.filter((x) => x.module === module));
  const settled = official && held.every((x) => x.written);
  const erased = inside.filter(
    (f) => move.gone.includes(f.name) && f.modules.some((x) => x.module === module && Object.keys(x.values).length),
  );
  const locked = !live || !settled || place.isPending;
  return (
    <form
      className={css({ display: "grid", gridTemplateColumns: "minmax(0, 1fr)", gap: "3" })}
      onSubmit={(e) => {
        e.preventDefault();
        place.mutate({ module, folders: next }, { onSuccess: () => setTurned([]) });
      }}
    >
      <fieldset className={css({ border: "0", minWidth: "0" })}>
        <legend className={css({ p: "0", mb: "1" })}>
          <H3>{t("For which folders?")}</H3>
        </legend>
        {m.data.folders.map((f) => (
          <label key={f.name ?? ""} className={css({ display: "flex", alignItems: "center", gap: "3", minHeight: "10" })}>
            <input
              type="checkbox"
              className={css({ flex: "none", width: "5", height: "5", m: "0", accentColor: "var(--accent)" })}
              checked={next.includes(f.name)}
              disabled={locked}
              onChange={() => setTurned((all) => (all.includes(f.name) ? all.filter((p) => p !== f.name) : [...all, f.name]))}
              data-folder={f.name ?? ""}
            />
            <span className={css({ minWidth: "0" })}>{f.name ?? t("The whole project")}</span>
          </label>
        ))}
      </fieldset>
      {!settled && <Soft small>{rich("This one is changed in its file, {file}.", { file: <code>{CONFIG}</code> })}</Soft>}
      {live && settled && (
        <>
          {erased.map((f) => (
            <p key={f.name ?? ""} className={css({ color: "human" })}>
              {t("Its settings for {folder} are erased.", { folder: placeName(f.name) })}
            </p>
          ))}
          <div>
            <Button
              type="submit"
              look="go"
              icon={move.icon}
              disabled={place.isPending || !(move.added.length || move.gone.length)}
              data-place=""
            >
              {move.says}
            </Button>
          </div>
          <Waiting on={place.isPending && move.added.length > 0} />
          {(move.added.length > 0 || !was.length) && (
            <Soft small>{rich("Installs the module, then adds a line to {file}. Nothing is sent.", { file: <code>{CONFIG}</code> })}</Soft>
          )}
        </>
      )}
    </form>
  );
}

function ModuleSheet({ tab, module }: { tab: Tab; module: string }) {
  const m = useProject();
  const o = offerOf(m, module);
  const inside = foldersOf(m, module);
  const held = inside.flatMap((f) => f.modules.filter((x) => x.module === module));
  const goes = o?.goes.filter((x) => offerOf(m, x)) ?? [];
  const where =
    isBase(module) && !inside.length ? (
      <Soft>{t("It comes with the first module you add: nothing to choose.")}</Soft>
    ) : (
      <Places module={module} official={o?.official ?? held.some((x) => x.official)} />
    );
  return (
    <aside className={cx(surface, sheet)} aria-labelledby={TITLE} data-sheet={module}>
      <Stack gap={5}>
        <div className={head}>
          <LinkButton look="bare" icon="undo-2" href={tabAt(tab)} className={back}>
            {t("Back to the list")}
          </LinkButton>
          <OriginTag module={module} />
          <Button look="bare" icon="x" aria-label={t("Close")} onClick={() => go(tabAt(tab))} className={css({ px: "2" })} data-close="" />
        </div>
        <H2 id={TITLE} tabIndex={-1} className={css({ outline: "none", _tight: { scrollMarginTop: "300px" } })}>
          {o ? told(o, o.says) : short(module)}
        </H2>
        {held[0] && <Mending module={module} state={held.find((x) => x.state !== "ready")?.state ?? "ready"} />}
        <ToSetUp module={module} />
        {o && inside.length > 0 && <ModuleSettings o={o} inside={inside} />}
        {inside.length > 0 && where}
        {o && <Brings o={o} />}
        {!inside.length && where}
        {goes.length > 0 && (
          <Stack gap={2}>
            <H3>{t("Goes well with")}</H3>
            <Row>
              {goes.map((x) => (
                <a
                  key={x}
                  href={tabAt(foldersOf(m, x).length ? tab : "browse", x)}
                  className={css({ borderRadius: "pill", textDecoration: "none" })}
                >
                  <OriginTag module={x} />
                </a>
              ))}
            </Row>
          </Stack>
        )}
        <Further module={module} o={o} />
      </Stack>
    </aside>
  );
}
