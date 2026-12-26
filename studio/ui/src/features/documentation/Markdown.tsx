import { Fragment, type ReactNode } from "react";
import { css } from "styled-system/css";
import { pageAt } from "~/app/router";
import { cx } from "~/lib/cx";
import { type Model, useProject } from "~/lib/model";
import type { Page } from "~/lib/types";
import { outside } from "~/ui/links";
import { pre } from "~/ui/Pre";
import { Id } from "~/ui/text";
import { type Block, blocks, type Span, slug, spans } from "./parse";

/** Where a link of a page leads: another page, or one of the project's links. Anything else stays text. */
function follow({ data }: Model, href: string, page: Page) {
  if (/^https?:/.test(href)) return data.links.some((l) => l.address === href) ? outside(href) : null;
  const path: string[] = [];
  for (const part of [...page.path.split("/").slice(0, -1), ...href.split("#")[0]!.split("/")])
    if (part === "..") path.pop();
    else if (part && part !== ".") path.push(part);
  const at = (page.module ? `${page.module}:` : "") + path.join("/");
  return href[0] !== "#" && data.pages.some((p) => p.id === at) ? { href: pageAt(at) } : null;
}

type On = { page: Page };
function Text({ of, page }: On & { of: Span[] }) {
  const m = useProject();
  return of.map((x, i): ReactNode => {
    if (typeof x === "string") return <Fragment key={i}>{x}</Fragment>;
    if (x.is === "code") return <code key={i}>{x.text}</code>;
    if (x.is === "strong")
      return (
        <strong key={i}>
          <Text of={x.of} page={page} />
        </strong>
      );
    if (x.is === "em")
      return (
        <em key={i}>
          <Text of={x.of} page={page} />
        </em>
      );
    const to = follow(m, x.href, page);
    const inside = <Text of={x.of} page={page} />;
    return (
      <Fragment key={i}>
        {to ? <a {...to}>{inside}</a> : inside}
        {!to && x.named && /^https?:/.test(x.href) && <Id> {x.href}</Id>}
      </Fragment>
    );
  });
}

const code = css({ whiteSpace: "pre", overflowX: "auto" });
const table = css({
  overflowX: "auto",
  "& th, & td": {
    textAlign: "left",
    verticalAlign: "top",
    py: "2",
    pr: "4",
    pl: "0",
    borderBottom: "1px solid",
    borderBottomColor: "border",
  },
  "& th": { color: "text-soft", fontSize: "sm", fontWeight: "body" },
});

function Blocks({ of, page }: On & { of: Block[] }) {
  // biome-ignore lint/suspicious/useIterableCallbackReturn: every kind of block is there, and the compiler checks it
  return of.map((x, i): ReactNode => {
    switch (x.is) {
      case "code":
        return (
          <pre key={i} tabIndex={0} className={cx(pre, code)}>
            {x.text}
          </pre>
        );
      case "rule":
        return <hr key={i} />;
      case "quote":
        return (
          <blockquote key={i}>
            <Blocks of={x.of} page={page} />
          </blockquote>
        );
      case "text":
        return (
          <p key={i}>
            <Text of={spans(x.text)} page={page} />
          </p>
        );
      case "title": {
        const Title = `h${Math.max(2, x.level)}` as "h2";
        return (
          <Title key={i} id={slug(x.text)} tabIndex={-1}>
            <Text of={spans(x.text)} page={page} />
          </Title>
        );
      }
      case "list": {
        const items = x.items.map((item, n) => (
          <li key={n}>
            <Blocks of={item} page={page} />
          </li>
        ));
        return x.start == null ? (
          <ul key={i}>{items}</ul>
        ) : (
          <ol key={i} start={x.start}>
            {items}
          </ol>
        );
      }
      case "table":
        return (
          <div key={i} tabIndex={0} className={table}>
            <table>
              <thead>
                <tr>
                  {x.head.map((c, n) => (
                    <th key={n}>
                      <Text of={spans(c)} page={page} />
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {x.rows.map((r, n) => (
                  <tr key={n}>
                    {r.map((c, k) => (
                      <td key={k}>
                        <Text of={spans(c)} page={page} />
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        );
    }
  });
}

const reading = css({
  display: "grid",
  gridTemplateColumns: "minmax(0, 1fr)",
  gap: "4",
  minWidth: "0",
  maxWidth: "76ch",
  "& > *": { minWidth: "0" },
  "& h2, & h3, & h4": { fontFamily: "display", fontWeight: "strong", lineHeight: "snug", scrollMarginTop: "16", outline: "none" },
  "& h2": { mt: "5", fontSize: "lg" },
  "& h3": { mt: "3", fontSize: "md" },
  "& ul, & ol": { pl: "6", display: "grid", gridTemplateColumns: "minmax(0, 1fr)", gap: "2" },
  "& ul": { listStyle: "disc" },
  "& ol": { listStyle: "decimal" },
  "& li > * + *, & blockquote > * + *": { mt: "2" },
  "& blockquote": { pl: "4", borderLeft: "3px solid", borderLeftColor: "border-strong", color: "text-soft" },
  "& hr": { width: "full", m: "0", border: "0", borderTop: "1px solid", borderTopColor: "border" },
});
/** Every piece of text goes through React, so markup in a page is shown, never applied. */
export const Markdown = ({ text, page }: { text: string; page: Page }) => (
  <article lang="" className={reading} data-reading="">
    <Blocks of={blocks(text, page.title)} page={page} />
  </article>
);
