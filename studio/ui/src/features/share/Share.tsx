import { Popover } from "@ark-ui/react/popover";
import { Portal } from "@ark-ui/react/portal";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { css } from "styled-system/css";
import { cx } from "~/lib/cx";
import { t } from "~/lib/language";
import { linkQueries, workspaceQueries } from "~/lib/queries";
import { failed, say } from "~/lib/say";
import { reason } from "~/lib/told";
import type { Workspace } from "~/lib/types";
import { Button, button } from "~/ui/controls";
import { Icon } from "~/ui/Icon";
import { Row, Stack } from "~/ui/layout";
import { Go } from "~/ui/links";
import { Tag } from "~/ui/Tag";
import { Id, Soft } from "~/ui/text";

/** What the person who receives the link would not find. */
function missing(w: Workspace) {
  if (w.branch !== w.main && !w.published) return "Your branch is only on this computer: send it first, or nobody will find it.";
  if (w.changed.length || w.ahead) return "Something here is not sent yet: the others will see it without that.";
  return null;
}

function Inside({ at, done }: { at: string; done: () => void }) {
  const link = useQuery(linkQueries.write(at));
  const work = useQuery(workspaceQueries.all());
  const lacks = work.data && missing(work.data);
  const copy = (text: string) =>
    navigator.clipboard.writeText(text).then(() => {
      done();
      say(t("The link is copied."));
    }, failed);
  if (link.error) return <p>{reason(link.error)}</p>;
  if (!link.data) return <Soft>{t("Making the link…")}</Soft>;
  return (
    <Stack gap={3}>
      <Id data-link="">{link.data}</Id>
      {lacks && (
        <Stack gap={2}>
          <Tag tone="waits" icon="triangle">
            {t("Not everything is sent")}
          </Tag>
          <p>
            {t(lacks)} <Go href="#/branches">{t("Go to the branches")}</Go>
          </p>
        </Stack>
      )}
      <Soft small>{t("Whoever has the studio pastes it in the search, and arrives here.")}</Soft>
      <Row>
        <Button look="go" icon="link" onClick={() => void copy(link.data)}>
          {t("Copy the link")}
        </Button>
      </Row>
    </Stack>
  );
}

const box = css({
  zIndex: 7,
  width: "min(400px, 92vw)",
  p: "4",
  display: "grid",
  gap: "3",
  bg: "surface-raised",
  border: "1px solid",
  borderColor: "border-strong",
  borderRadius: "md",
  boxShadow: "2",
  outline: "none",
});
export function Share({ at }: { at: string }) {
  const [open, setOpen] = useState(false);
  return (
    <Popover.Root open={open} onOpenChange={(e) => setOpen(e.open)} positioning={{ placement: "bottom-end" }} lazyMount unmountOnExit>
      <Popover.Trigger className={cx(button({ look: "chip" }), css({ flex: "none" }))} data-share="">
        <Icon name="share" />
        {t("Share")}
      </Popover.Trigger>
      <Portal>
        <Popover.Positioner>
          <Popover.Content className={box}>
            <Popover.Title asChild>
              <b>{t("Share this page")}</b>
            </Popover.Title>
            <Inside at={at} done={() => setOpen(false)} />
          </Popover.Content>
        </Popover.Positioner>
      </Portal>
    </Popover.Root>
  );
}
