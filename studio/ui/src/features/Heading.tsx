import { useEffect } from "react";
import { css } from "styled-system/css";
import { StageTag } from "~/features/Stage";
import { rich, t } from "~/lib/language";
import { useProject } from "~/lib/model";
import { hueOf } from "~/lib/preferences";
import { read } from "~/lib/reading";
import type { Brick } from "~/lib/types";
import { live } from "~/lib/window";
import { isThere, type PlaceName } from "~/places";
import { LinkButton } from "~/ui/controls";
import { BrickFresh } from "~/ui/Fresh";
import { Icon } from "~/ui/Icon";
import { band, beside, Row, Stack } from "~/ui/layout";
import { AreaTag, kindWord, Mark } from "~/ui/Marks";
import { H1, Prose, Soft } from "~/ui/text";

export const Tabs = ({ all }: { all: { name: string; icon: string; href: string; here: boolean }[] }) => (
  <div
    className={css({ display: "flex", flexWrap: "wrap", columnGap: "6", borderBottom: "1px solid", borderBottomColor: "border" })}
    data-tabs=""
  >
    {all.map((x) => (
      <a
        key={x.href}
        href={x.href}
        aria-current={x.here ? "page" : undefined}
        className={css({
          display: "flex",
          alignItems: "center",
          gap: "2",
          minHeight: "10",
          textDecoration: "none",
          color: "text-soft",
          borderBottom: "3px solid",
          borderBottomColor: "transparent",
          _hover: { color: "text" },
          _current: { color: "accent", borderColor: "accent", fontWeight: "strong" },
        })}
      >
        <Icon name={x.icon} />
        {t(x.name)}
      </a>
    ))}
  </div>
);

/** The same head on every page about one brick. */
export function Heading({ b, here }: { b: Brick; here: "Read" | "Relations" | "Analysis" | "Tickets" }) {
  const m = useProject();
  // The relations open on the last brick read.
  useEffect(() => read({ seen: b.id }), [b.id]);
  const tabs: [string, string, string, PlaceName][] = [
    ["Read", "book-open", "brick", "features"],
    ["Relations", "share-2", "relations", "relations"],
    ["Analysis", "chart-column", "analysis", "analysis"],
    ["Tickets", "ticket", "tickets", "tickets"],
  ];
  return (
    <Stack>
      <div className={band({ size: "page" })} data-hue={hueOf(b.kind)} data-band="">
        <Mark b={b} size="huge" />
        <Stack gap={2} className={beside}>
          <Row>
            <b>{kindWord(b.kind)}</b>
            <AreaTag area={m.area(b.area)} />
            <code>{b.id}</code>
            {b.standing && (
              <span className={css({ display: "inline-flex", borderRadius: "pill", bg: "surface" })}>
                <StageTag s={b.standing} />
              </span>
            )}
            <BrickFresh id={b.id} />
          </Row>
          <H1 lang="">
            <Prose>{m.title(b.id)}</Prose>
          </H1>
        </Stack>
        {live && !b.module && (
          <LinkButton look="go" icon="pencil" href={`#/edit/${b.id}`} data-edit="">
            {t("Edit")}
          </LinkButton>
        )}
      </div>
      {b.module && <Soft>{rich("Comes with the module {name}, and is changed there.", { name: <code>{b.module}</code> })}</Soft>}
      <Tabs
        all={tabs
          .filter(([, , , place]) => isThere(place, m))
          .map(([name, icon, screen]) => ({ name, icon, href: `#/${screen}/${b.id}`, here: name === here }))}
      />
    </Stack>
  );
}
