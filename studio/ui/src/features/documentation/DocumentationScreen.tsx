import { useState } from "react";
import { css } from "styled-system/css";
import { pageAt } from "~/app/router";
import { plural, t } from "~/lib/language";
import { useProject } from "~/lib/model";
import type { Page } from "~/lib/types";
import { CardLink } from "~/ui/Card";
import { Input } from "~/ui/controls";
import { Icon } from "~/ui/Icon";
import { Cards, Lead, Part, Titled } from "~/ui/layout";
import { Go } from "~/ui/links";
import { OriginMark } from "~/ui/Marks";
import { H3, None, Spec } from "~/ui/text";
import { labelOf, shelvesOf } from "./shelves";

const line = css({ display: "block", py: "1" });
/** What a guide is called where it is listed, and the file when two would read the same. */
const PageLink = ({ p, among }: { p: Page; among: Page[] }) => (
  <li>
    <Go href={pageAt(p.id)} className={line}>
      <Spec>{labelOf(p, among) ?? p.title}</Spec>
    </Go>
  </li>
);

export function DocumentationScreen() {
  const m = useProject();
  const [words, setWords] = useState("");
  const shelves = shelvesOf(m, words);
  const n = shelves.reduce((all, s) => all + s.sources.reduce((x, y) => x + y.pages.length, 0), 0);
  return (
    <>
      <Titled title={t("Documentation")}>
        <Lead>{t("The guides of the project first, then those each module brings. The search looks inside them too.")}</Lead>
      </Titled>
      <label className={css({ display: "grid", gap: "1", maxWidth: "46ch" })}>
        <b>{t("Find a guide by its name")}</b>
        <Input id="filter" value={words} onChange={(e) => setWords(e.target.value)} type="search" autoComplete="off" />
      </label>
      <p role="status" className={css({ color: "text-soft" })}>
        {plural(n, "guide")}
      </p>
      {!n && <None>{t("No guide is called so. The search in the menu looks inside the texts.")}</None>}
      {shelves.map(({ module, sources }) => (
        <Part
          key={module ?? ""}
          sign={<OriginMark module={module} />}
          title={module ? <span lang="">{module}</span> : t("This project")}
          n={sources.reduce((x, y) => x + y.pages.length, 0)}
          says={
            module
              ? t("Brought by this module, the same in every project that runs it.")
              : t("Written here, by the people of this project.")
          }
        >
          <Cards>
            {sources.map(({ name, pages }) =>
              pages.length === 1 ? (
                // A source of one page is that page: its name is enough.
                <CardLink key={name} href={pageAt(pages[0]!.id)}>
                  <H3 className={css({ display: "flex", gap: "2", alignItems: "center" })}>
                    <Icon name="file-text" />
                    <Spec>{name}</Spec>
                  </H3>
                  {pages[0]!.title !== name && <Spec className={css({ color: "text-soft" })}>{pages[0]!.title}</Spec>}
                </CardLink>
              ) : (
                <section
                  key={name}
                  className={css({ p: "4", border: "1px solid", borderColor: "border", borderRadius: "md", bg: "surface" })}
                >
                  <H3 className={css({ display: "flex", gap: "2", alignItems: "center", mb: "2" })}>
                    <Icon name="book-open" />
                    <Spec>{name}</Spec>
                  </H3>
                  <ul>
                    {pages.map((p) => (
                      <PageLink key={p.id} p={p} among={pages} />
                    ))}
                  </ul>
                </section>
              ),
            )}
          </Cards>
        </Part>
      ))}
    </>
  );
}
