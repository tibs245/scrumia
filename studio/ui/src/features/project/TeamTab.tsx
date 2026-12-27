import type { ReactNode } from "react";
import { css } from "styled-system/css";
import { plural, rich, t } from "~/lib/language";
import { useProject } from "~/lib/model";
import { Part, Stack } from "~/ui/layout";
import { Go } from "~/ui/links";
import { H3, Soft } from "~/ui/text";
import { Deciders } from "./Deciders";

const CONFIG = ".scrumia/config.yaml";
const Where = ({ file, line }: { file: string; line: string }) => (
  <Soft small>{rich("Set in {file}, under {line}.", { file: <code>{file}</code>, line: <code>{line}</code> })}</Soft>
);

const Setting = ({ title, children }: { title: string; children: ReactNode }) => (
  <Stack gap={2}>
    <H3>{title}</H3>
    {children}
  </Stack>
);

/** Who decides, the languages, and what the studio reads of this project. */
export function TeamTab() {
  const { data } = useProject();
  const own = data.links.filter((l) => !l.module);
  const guides = data.pages.filter((p) => !p.module);
  return (
    <>
      <Part sign="users" title={t("Who decides")} n={data.deciders.length || undefined}>
        <Deciders />
      </Part>
      <Part sign="languages" title={t("Its languages")}>
        <ul className={css({ display: "grid", gap: "2" })}>
          {data.languages.map((l) => (
            <li key={l.code}>
              <b>{l.name}</b>
              {l.main && <span className={css({ color: "text-soft" })}> · {t("the one its rules are written in")}</span>}
            </li>
          ))}
        </ul>
        <Where file="specs/languages.md" line="Languages" />
      </Part>
      <Part sign="monitor" title={t("What the studio shows of it")}>
        <Setting title={t("Tickets")}>
          {data.tickets ? (
            <p>{t("Read from its tracker, {shown} first.", { shown: data.tickets.shown === "board" ? t("by column") : t("by sprint") })}</p>
          ) : (
            <Soft>{t("No tracker is read here.")}</Soft>
          )}
        </Setting>
        <Setting title={t("Links")}>
          {own.length ? (
            <p>
              <Go href="#/links">{plural(own.length, "link")}</Go>
            </p>
          ) : (
            <Soft>{t("It names none itself.")}</Soft>
          )}
          <Where file={CONFIG} line="settings.studio.links" />
        </Setting>
        <Setting title={t("Documentation")}>
          {guides.length ? (
            <p>
              <Go href="#/documentation">{plural(guides.length, "guide")}</Go>
            </p>
          ) : (
            <Soft>{t("It names none itself.")}</Soft>
          )}
          <Where file={CONFIG} line="settings.studio.documentation" />
        </Setting>
      </Part>
    </>
  );
}
