import { useQuery } from "@tanstack/react-query";
import { css } from "styled-system/css";
import { pageAt } from "~/app/router";
import { cx } from "~/lib/cx";
import { t } from "~/lib/language";
import { useProject } from "~/lib/model";
import { pageQueries } from "~/lib/queries";
import type { Page } from "~/lib/types";
import { Fold } from "~/ui/Fold";
import { Icon } from "~/ui/Icon";
import { Stack } from "~/ui/layout";
import { Go } from "~/ui/links";
import { Missing } from "~/ui/Missing";
import { H1, H3, Id, None, Soft, Spec } from "~/ui/text";
import { Markdown } from "./Markdown";
import { contents } from "./parse";
import { labelOf, shelvesOf, useNeighbours } from "./shelves";

export function PageScreen({ id }: { id: string }) {
  const p = useProject().data.pages.find((x) => x.id === id);
  return p ? <Reading key={id} p={p} /> : <Missing id={id} />;
}

const item = css({
  display: "block",
  py: "1",
  px: "2",
  borderRadius: "sm",
  _current: { bg: "accent-surface", color: "accent", fontWeight: "strong" },
});
/** The guides around this one: one reads the next without going back to the list. */
function Around({ p }: { p: Page }) {
  const m = useProject();
  return shelvesOf(m).map(({ module, sources }) => (
    <Fold key={module ?? ""} title={<span lang="">{module ?? t("This project")}</span>} open={module === p.module}>
      <ul>
        {sources.flatMap((s) =>
          s.pages.map((x) => (
            <li key={x.id}>
              <Go href={pageAt(x.id)} aria-current={x.id === p.id ? "page" : undefined} className={item}>
                <Spec>{s.pages.length === 1 ? s.name : (labelOf(x, s.pages) ?? x.title)}</Spec>
              </Go>
            </li>
          )),
        )}
      </ul>
    </Fold>
  ));
}
/** The address already says which guide is open, so a part of it is reached without changing it. */
const jump = (slug: string) => {
  const at = document.getElementById(slug);
  at?.scrollIntoView({ block: "start" });
  at?.focus({ preventScroll: true });
};
const Contents = ({ all }: { all: { slug: string; text: string }[] }) => (
  <Stack gap={1}>
    <H3>{t("In this guide")}</H3>
    <ol>
      {all.map((x) => (
        <li key={x.slug}>
          <button
            type="button"
            className={cx(
              item,
              css({
                width: "full",
                border: "0",
                bg: "transparent",
                color: "inherit",
                textAlign: "left",
                cursor: "pointer",
                _hover: { color: "accent" },
              }),
            )}
            onClick={() => jump(x.slug)}
          >
            <Spec>{x.text}</Spec>
          </button>
        </li>
      ))}
    </ol>
  </Stack>
);

const aside = css({
  position: "sticky",
  top: "5",
  alignSelf: "start",
  maxHeight: "calc(100dvh - var(--space-8))",
  overflowY: "auto",
  fontSize: "sm",
});
function Reading({ p }: { p: Page }) {
  const read = useQuery({ ...pageQueries.detail(p.id), enabled: p.text == null });
  const { before, after } = useNeighbours(p.id);
  const text = p.text ?? read.data;
  const parts = text ? contents(text, p.title) : [];
  return (
    <div className={css({ display: "grid", gridTemplateColumns: { base: "minmax(0, 1fr)", lg: "210px minmax(0, 1fr) 210px" }, gap: "6" })}>
      <aside aria-label={t("Other guides")} className={cx(aside, css({ display: { base: "none", lg: "block" } }))}>
        <Around p={p} />
      </aside>
      <Stack gap={6}>
        <Stack>
          <H1 lang="">{p.title}</H1>
          <Soft>
            <span lang="">{p.module ?? t("This project")}</span> · <Id>{p.path}</Id>
          </Soft>
        </Stack>
        {parts.length > 1 && (
          <div className={css({ display: { base: "block", lg: "none" } })}>
            <Fold title={t("In this guide")}>
              <Contents all={parts} />
            </Fold>
          </div>
        )}
        {text != null ? (
          <Markdown text={text} page={p} />
        ) : read.isError ? (
          <None>{String(read.error)}</None>
        ) : (
          <Soft>{t("Reading the guide…")}</Soft>
        )}
        <nav
          aria-label={t("Read on")}
          className={css({
            display: "flex",
            flexWrap: "wrap",
            justifyContent: "space-between",
            gap: "4",
            pt: "4",
            maxWidth: "76ch",
            borderTop: "1px solid",
            borderTopColor: "border",
          })}
        >
          {before ? (
            <Go href={pageAt(before.id)}>
              <Icon name="chevron-left" /> <Spec>{before.title}</Spec>
            </Go>
          ) : (
            <span />
          )}
          {after && (
            <Go href={pageAt(after.id)} className={css({ textAlign: "right" })}>
              <Spec>{after.title}</Spec> <Icon name="chevron-right" />
            </Go>
          )}
        </nav>
      </Stack>
      <aside aria-label={t("In this guide")} className={cx(aside, css({ display: { base: "none", lg: "block" } }))}>
        {parts.length > 1 && <Contents all={parts} />}
      </aside>
    </div>
  );
}
