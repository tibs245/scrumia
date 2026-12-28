import { Dialog } from "@ark-ui/react/dialog";
import { type ReactNode, useEffect, useSyncExternalStore } from "react";
import { css, cva } from "styled-system/css";
import { tagsOf } from "~/features/brickTags";
import { FormInside } from "~/features/ContractForms";
import { allSteps, crossing } from "~/features/journeyWays";
import { ToRead } from "~/features/Rule";
import { DebtTag, StageTag } from "~/features/Stage";
import { cx } from "~/lib/cx";
import { number, t, worded } from "~/lib/language";
import { hasForm, isForm, once, useProject } from "~/lib/model";
import { hueOf } from "~/lib/preferences";
import { useStore } from "~/lib/store";
import type { Brick, Fact } from "~/lib/types";
import { live } from "~/lib/window";
import { closeDrawer, DRAWER, drawn } from "~/openedDrawer";
import { Button, LinkButton } from "~/ui/controls";
import { BrickFresh } from "~/ui/Fresh";
import { Icon } from "~/ui/Icon";
import { band, grow, Row, Stack } from "~/ui/layout";
import { BrickLink, BrickLinks, Go, Links } from "~/ui/links";
import { AreaTag, kindWord, Mark } from "~/ui/Marks";
import { DecisionLinks, ProposalLinks } from "~/ui/Standing";
import { H2, H3, Prose, Spec } from "~/ui/text";
import { Belongs } from "./Belongs";
import { IconPicker } from "./IconPicker";
import { PromptButton } from "./Prompt";
import { Reasons, reasonsOf } from "./Reasons";

const room = matchMedia("(min-width: 1240px)");
const watch = (tell: () => void) => {
  room.addEventListener("change", tell);
  return () => room.removeEventListener("change", tell);
};
/** Beside the page when there is room for both, over it otherwise. */
export const useBeside = () => useSyncExternalStore(watch, () => room.matches);

const place = cva({
  variants: {
    beside: {
      true: { position: "sticky", top: "0", height: "100dvh", minWidth: "0" },
      false: { position: "fixed", insetBlock: "0", right: "0", width: "min(440px, 100vw)", zIndex: 6 },
    },
  },
});
const sheet = css({
  height: "full",
  overflowY: "auto",
  borderLeft: "1px solid",
  borderLeftColor: "border-strong",
  bg: "surface-raised",
  _open: { animation: "slide var(--dur-2) var(--ease-move)" },
});

export function Drawer() {
  const m = useProject();
  const beside = useBeside();
  const b = m.bricks.get(useStore(drawn) ?? "");
  return (
    <Dialog.Root
      ids={{ content: DRAWER }}
      open={Boolean(b)}
      onOpenChange={(e) => !e.open && closeDrawer()}
      modal={!beside}
      trapFocus={!beside}
      closeOnInteractOutside={!beside}
      lazyMount
      unmountOnExit
    >
      {!beside && (
        <Dialog.Backdrop
          className={css({ position: "fixed", inset: "0", zIndex: 6, bg: "color-mix(in oklab, var(--ground) 75%, transparent)" })}
        />
      )}
      <Dialog.Positioner className={place({ beside })}>
        <Dialog.Content className={cx(sheet, !beside && css({ boxShadow: "2" }))}>{b && <Inside key={b.id} b={b} />}</Dialog.Content>
      </Dialog.Positioner>
    </Dialog.Root>
  );
}

const Listed = ({ title, some, children }: { title: string; some: boolean; children: ReactNode }) =>
  some && (
    <Stack>
      <H3>{title}</H3>
      {children}
    </Stack>
  );

/** What it asks for, in the sentences of its summary; a rule nobody summed up comes under its name. */
function Asked({ b }: { b: Brick }) {
  const m = useProject();
  const asked = b.facts.filter((f) => !isForm(f) && !["Criteria", "Why", "Scope"].includes(f.view));
  const lines = new Map<string, { name?: string; old?: boolean }>();
  for (const f of asked) {
    const short = m.summed(b, f);
    lines.set(short?.text ?? f.text, short ? { old: short.old } : { name: f.name });
  }
  return (
    <ul className={css({ display: "grid", gap: "2" })}>
      {[...lines].map(([text, { name, old }]) => (
        <li key={text} lang="">
          {name && <b>{worded(name)} </b>}
          <Prose>{text}</Prose> <ToRead old={old} />
        </li>
      ))}
    </ul>
  );
}

/** Enough to know whether this is the one, without leaving the screen. */
function Inside({ b }: { b: Brick }) {
  const m = useProject();
  // Beside the page nothing holds the keyboard, so nothing else brings it here.
  useEffect(() => document.getElementById(DRAWER)?.focus(), []);
  const w = b.weight;
  const journeys = crossing(m.journeys, b.id);
  const parts = once(m.included(b)).map((x) => x.b.id);
  const isFeature = b.kind === "feature";
  const why = isFeature && reasonsOf(b)[0];
  const told = (f: Fact) => {
    const short = m.summed(b, f);
    return (
      <>
        <Prose>{short?.text ?? f.text}</Prose> <ToRead old={short?.old} />
      </>
    );
  };
  const figures: [string, string][] = [
    [number(w.total), t("words, all included")],
    [t("{n} of {all}", { n: w.tested, all: w.criteria }), t("criteria with a test")],
    b.kind === "feature" ? [String(parts.length), t("shared bricks")] : [String(m.reached(b).length), t("features reached")],
  ];
  return (
    <>
      <header className={band({ size: "drawer" })} data-hue={hueOf(b.kind)}>
        <Mark b={b} size="big" />
        <Stack gap={1} className={grow}>
          <Row>
            <b>{kindWord(b.kind)}</b>
            <AreaTag area={m.area(b.area)} />
            <BrickFresh id={b.id} />
          </Row>
          <Dialog.Title asChild>
            <H2 lang="">
              <Prose>{m.title(b.id)}</Prose>
            </H2>
          </Dialog.Title>
        </Stack>
        <Button look="bare" icon="x" aria-label={t("Close")} onClick={closeDrawer} />
      </header>
      <div className={css({ p: "5", display: "grid", gridTemplateColumns: "minmax(0, 1fr)", gap: "5", alignContent: "start" })}>
        <Row>
          <LinkButton look="go" href={m.href(b.id)}>
            {t("Read it")}
          </LinkButton>
          <LinkButton icon="share-2" href={`#/relations/${b.id}`}>
            {t("See its relations")}
          </LinkButton>
          {live && !b.module && (
            <LinkButton look="soft" icon="pencil" href={`#/edit/${b.id}`}>
              {t("Edit")}
            </LinkButton>
          )}
          <PromptButton about={{ of: "brick", b }} />
        </Row>
        {b.standing && (
          <Row>
            <StageTag s={b.standing} />
            {b.standing.owed > 0 && <DebtTag n={b.standing.owed} />}
          </Row>
        )}
        <IconPicker b={b} />
        {why ? (
          <p lang="" data-why="">
            {told(why)}
          </p>
        ) : (
          <>
            {(b.kind !== "feature" || reasonsOf(b).length > 0) && (
              <Listed title={t("Why it exists")} some>
                <Reasons b={b} />
              </Listed>
            )}
            {hasForm(b) && <FormInside b={b} />}
            <Listed title={t("What it asks for")} some={b.facts.some((f) => !isForm(f) && !["Criteria", "Why", "Scope"].includes(f.view))}>
              <Asked b={b} />
            </Listed>
          </>
        )}
        {b.kind === "feature" && (
          <Row>
            {tagsOf(m, b).map(([k, x]) => (
              <span
                key={k}
                className={cx(
                  css({ display: "inline-flex", alignItems: "center", gap: "2", fontSize: "sm" }),
                  x.waits && css({ color: "human" }),
                )}
              >
                <Icon name={x.icon} />
                {t(x.name)}
              </span>
            ))}
          </Row>
        )}
        <dl className={css({ display: "grid", gridTemplateColumns: "repeat(3, minmax(0, 1fr))", gap: "4" })}>
          {figures.map(([n, what]) => (
            <div key={what} className={css({ display: "flex", flexDirection: "column-reverse", justifyContent: "flex-end" })}>
              <dt className={css({ color: "text-soft", fontSize: "sm", lineHeight: "snug" })}>{what}</dt>
              <dd className={css({ fontFamily: "display", fontWeight: "strong", fontSize: "lg", lineHeight: "snug" })}>{n}</dd>
            </div>
          ))}
        </dl>
        <Listed title={t("What it is made of")} some={b.parts.length > 0}>
          <BrickLinks ids={b.parts} />
        </Listed>
        <Listed title={t("It is a part of")} some={Boolean(b.part_of)}>
          <BrickLink id={b.part_of ?? ""} />
        </Listed>
        <Listed title={t("Where it belongs")} some={!isFeature}>
          <Belongs b={b} />
        </Listed>
        <Listed title={t("Leads to")} some={Boolean(b.leads?.length)}>
          <Links>
            {m.screens.get(b.id)?.to.map((x) => (
              <li key={`${x.id} ${x.by}`}>
                <BrickLink id={x.id} /> <Spec className={css({ color: "text-soft", fontSize: "sm" })}>{x.by}</Spec>
              </li>
            ))}
          </Links>
        </Listed>
        <Listed title={t("What one does there")} some={journeys.length > 0}>
          {journeys.map((j) => (
            <div key={j.id} data-crossed={j.id}>
              <Go href={`#/journey/${j.id}`}>
                <Spec>{j.title}</Spec>
              </Go>
              <ul className={css({ mt: "1", pl: "3", borderLeft: "2px solid", borderLeftColor: "border" })}>
                {allSteps(j)
                  .filter((s) => s.at === b.id)
                  .map((s) => (
                    <li key={`${s.rule} ${s.text}`} lang="">
                      <Prose>{s.text}</Prose>
                    </li>
                  ))}
              </ul>
            </div>
          ))}
        </Listed>
        <Listed title={t("Decisions")} some={m.decisions(b).length > 0}>
          <DecisionLinks of={b} />
        </Listed>
        <Listed title={t("Ideas around it")} some={m.proposals(b).length > 0}>
          <ProposalLinks of={b} />
        </Listed>
        <Listed title={t("Made of")} some={parts.length > 0}>
          <BrickLinks ids={parts} />
        </Listed>
        <Listed title={t("Included by")} some={b.used_by.length > 0}>
          <BrickLinks ids={b.used_by} />
        </Listed>
      </div>
    </>
  );
}
