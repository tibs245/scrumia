import { useQuery } from "@tanstack/react-query";
import type { ReactNode } from "react";
import { css } from "styled-system/css";
import { cx } from "~/lib/cx";
import { t } from "~/lib/language";
import { useProject } from "~/lib/model";
import { FIRST, hueOf, MARKED } from "~/lib/preferences";
import { preferenceQueries, usePrefer } from "~/lib/queries";
import { failed, say } from "~/lib/say";
import type { Marked } from "~/lib/types";
import { live } from "~/lib/window";
import { Button } from "~/ui/controls";
import { band, Lead, lot, Part, Stack, surface, Titled } from "~/ui/layout";
import { Framed, KindSymbol, kindWord, OriginTag, PLAIN, SAYS, symbolOf } from "~/ui/Marks";
import { Choices, Hues, Pictures } from "~/ui/Pick";
import { SOLID, SYMBOLS } from "~/ui/symbols";
import { H3, Soft } from "~/ui/text";

type Change = (changes: Record<string, string>) => void;
const option = css({
  fontFamily: "body",
  display: "flex",
  alignItems: "center",
  gap: "3",
  minHeight: "10",
  py: "1",
  px: "2",
  borderRadius: "sm",
  cursor: "pointer",
  _hover: { bg: "surface-sunken" },
  _checked: { bg: "accent-surface", color: "accent", fontWeight: "strong" },
  "& input": { accentColor: "var(--accent)" },
});

/** One thing to choose, and all the ways it can be. */
const Choice = ({
  name,
  title,
  all,
  now,
  change,
}: {
  name: string;
  title: string;
  all: [value: string, label: string][];
  now: string | undefined;
  change: Change;
}) => (
  <fieldset className={cx(surface, css({ m: "0", p: "4", minWidth: "0" }))}>
    <legend className={css({ px: "2", fontWeight: "strong" })}>{title}</legend>
    {all.map(([value, label], i) => (
      <label key={value} className={option} data-sample={name === "font" ? value : undefined}>
        <input
          type="radio"
          name={name}
          value={value}
          checked={(now ?? all[0]![0]) === value || (!all.some(([v]) => v === now) && i === 0)}
          onChange={() => change({ [name]: value })}
        />
        {label}
      </label>
    ))}
  </fieldset>
);
const Named = ({ title, children }: { title: string; children: ReactNode }) => (
  <Stack gap={1}>
    <b>{title}</b>
    {children}
  </Stack>
);

function KindCard({ kind, change }: { kind: Marked; change: Change }) {
  const m = useProject();
  const example = m.data.bricks.find((b) => b.kind === kind)?.icon ?? PLAIN[kind];
  // Two kinds never wear the same colour: the other one takes the colour given up.
  const wear = (hue: string) => {
    const other = MARKED.find((k) => k !== kind && hueOf(k) === hue);
    change({ [`${kind}-colour`]: hue, ...(other && { [`${other}-colour`]: hueOf(kind) }) });
  };
  return (
    <section className={lot} aria-label={kindWord(kind)}>
      <header className={band({ size: "list" })} data-hue={hueOf(kind)}>
        <Framed kind={kind} icon={example} size="big" />
        <div>
          <H3>{kindWord(kind)}</H3>
          <p>{t(SAYS[kind])}</p>
        </div>
      </header>
      <Stack gap={5} className={css({ p: "4" })}>
        <Named title={t("Colour")}>
          <Hues label={`${t("Colour")}, ${kindWord(kind)}`} now={hueOf(kind)} onPick={wear} />
        </Named>
        <Named title={t("Symbol")}>
          <Choices label={`${t("Symbol")}, ${kindWord(kind)}`}>
            {SYMBOLS[kind].map((s) => {
              const name = SOLID[s] ? t(SOLID[s][0]) : s;
              return (
                <Button
                  key={s}
                  look="square"
                  on={symbolOf(kind) === s}
                  title={name}
                  aria-label={name}
                  onClick={() => change({ [`${kind}-symbol`]: s })}
                >
                  <KindSymbol kind={kind} symbol={s} />
                </Button>
              );
            })}
          </Choices>
        </Named>
      </Stack>
    </section>
  );
}
function ModuleCard({ module, change }: { module: string; change: Change }) {
  const look = useProject().look(module);
  return (
    <section className={cx(lot, css({ p: "4", display: "grid", gridTemplateColumns: "minmax(0, 1fr)", gap: "3" }))} aria-label={module}>
      <p>
        <OriginTag module={module} />
      </p>
      <Hues label={`${t("Colour")}, ${module}`} now={look.colour} onPick={(hue) => change({ [`module:${module}:colour`]: hue })} />
      <Pictures title={t("Another icon")} now={look.icon} onPick={(icon) => change({ [`module:${module}:icon`]: icon })} />
    </section>
  );
}
const grid = css({
  display: "grid",
  gridTemplateColumns: "repeat(auto-fill, minmax(min(420px, 100%), 1fr))",
  gap: "4",
  alignItems: "start",
});

export function PreferencesScreen() {
  const m = useProject();
  const { data: kept } = useQuery(preferenceQueries.all());
  const prefer = usePrefer({
    onError: (e) => (live ? failed(e) : say(t("This browser keeps nothing: the choice lasts until the page closes."))),
  });
  const change: Change = (changes) => prefer.mutate(changes);
  const chosen = kept?.chosen ?? {};
  const { languages } = m.data;
  const own = (module: string) =>
    (["icon", "colour"] as const)
      .filter((k) => chosen[`module:${module}:${k}`])
      .map((k) => [`module:${module}:${k}`, m.look(module).own[k]]);
  const first = {
    language: "system",
    "reading-language": "interface",
    font: "standard",
    theme: "system",
    motion: "system",
    ...Object.fromEntries([
      ...MARKED.flatMap((k) => [
        [`${k}-colour`, FIRST[k][0]],
        [`${k}-symbol`, FIRST[k][1]],
      ]),
      ...m.modules.flatMap(own),
    ]),
  };
  const pick = (name: string, title: string, all: [string, string][]) => (
    <Choice name={name} title={title} all={all} now={chosen[name]} change={change} />
  );
  return (
    <>
      <Titled title={t("My display")}>
        <Lead>{t("Yours alone: it follows you in every project, and no repository holds it.")}</Lead>
      </Titled>
      <div className={css({ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(240px, 100%), 1fr))", gap: "4" })}>
        {pick("language", t("Language of the interface"), [
          ["system", t("Same as the system")],
          ["en", "English"],
          ["fr", "Français"],
        ])}
        {languages.length > 1 &&
          pick("reading-language", t("Language of the project's texts"), [
            ["interface", t("Same as the interface")],
            ...languages.map((l): [string, string] => [l.code, l.name]),
          ])}
        {pick("font", t("Typeface"), [
          ["standard", "Standard"],
          ["mono", "Monospace"],
          ["opendyslexic", "OpenDyslexic"],
          ["system", t("Your system's")],
        ])}
        {pick("theme", t("Theme"), [
          ["system", t("Same as the system")],
          ["light", t("Light")],
          ["dark", t("Dark")],
        ])}
        {pick("motion", t("Animations"), [
          ["system", t("Same as the system")],
          ["off", t("None")],
        ])}
      </div>
      <Soft measure>{t("Titles and summaries are read in the language chosen. The rules stay in the one the project is written in.")}</Soft>
      <Part sign="brush" title={t("My marks for each type of information")}>
        <Soft>{t("Colour, frame and name say the kind. The picture inside says which brick it is.")}</Soft>
        <div className={grid}>
          {MARKED.map((k) => (
            <KindCard key={k} kind={k} change={change} />
          ))}
        </div>
      </Part>
      {m.modules.length > 0 && (
        <Part sign="toy-brick" title={t("My marks for each module")}>
          <Soft>{t("Each module comes with its own. They tell where a rule, a guide or a link comes from.")}</Soft>
          <div className={grid}>
            {m.modules.map((x) => (
              <ModuleCard key={x} module={x} change={change} />
            ))}
          </div>
        </Part>
      )}
      <div>
        <Button icon="undo-2" onClick={() => change(first)}>
          {t("Back to the first settings")}
        </Button>
      </div>
      <Soft>
        {kept?.path ? (
          <>
            {t("Kept in")} <code>{kept.path}</code>
          </>
        ) : (
          t("This copy keeps them in the browser.")
        )}
      </Soft>
    </>
  );
}
