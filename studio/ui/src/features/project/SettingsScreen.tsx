import type { ReactNode } from "react";
import { css } from "styled-system/css";
import { plural, rich, t } from "~/lib/language";
import { type Model, useProject } from "~/lib/model";
import { Card } from "~/ui/Card";
import { Cards, Lead, Part, Row, Stack, Titled } from "~/ui/layout";
import { Go } from "~/ui/links";
import { OriginTag } from "~/ui/Marks";
import { H3, Soft } from "~/ui/text";
import { Deciders } from "./Deciders";

const CONFIG = ".scrumia/config.yaml";
const Where = ({ file, line }: { file: string; line: string }) => (
  <Soft small>{rich("Set in {file}, under {line}.", { file: <code>{file}</code>, line: <code>{line}</code> })}</Soft>
);

function brings(m: Model, module: string): { n: number; says: string; href: string }[] {
  const count = <T extends { module: string | null }>(all: T[]) => all.filter((x) => x.module === module).length;
  const [bricks, pages, links] = [count(m.data.bricks), count(m.data.pages), count(m.data.links)];
  return [
    { n: bricks, says: plural(bricks, "shared brick"), href: "#/map" },
    { n: pages, says: plural(pages, "guide"), href: "#/documentation" },
    { n: links, says: plural(links, "link"), href: "#/links" },
  ].filter((x) => x.n);
}
const Setting = ({ title, children }: { title: string; children: ReactNode }) => (
  <Stack gap={2}>
    <H3>{title}</H3>
    {children}
  </Stack>
);

/** What the team shares. It is shown here and changed in its file, where the change is reviewed like any other. */
export function SettingsScreen() {
  const m = useProject();
  const { data } = m;
  const own = data.links.filter((l) => !l.module);
  const guides = data.pages.filter((p) => !p.module);
  return (
    <>
      <Titled title={t("This project's settings")}>
        <Lead>
          {t(
            "Shared by its whole team: they are files of the project, and a change to them is reviewed like any other. What only concerns you is under “For all my projects”.",
          )}
        </Lead>
      </Titled>
      <Part sign="toy-brick" title={t("Its modules")} n={data.modules.length} says={t("Each one brings rules, guides and links.")}>
        <Cards>
          {data.modules.map((x) => {
            const all = brings(m, x);
            return (
              <Card key={x}>
                <p>
                  <OriginTag module={x} />
                </p>
                {all.length ? (
                  <Row>
                    {all.map((y) => (
                      <Go key={y.href} href={y.href}>
                        {y.says}
                      </Go>
                    ))}
                  </Row>
                ) : (
                  <Soft>{t("It works for the agents, and shows nothing here.")}</Soft>
                )}
              </Card>
            );
          })}
        </Cards>
        <Where file={CONFIG} line="modules" />
      </Part>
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
