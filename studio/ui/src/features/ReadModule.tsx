import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { css } from "styled-system/css";
import { tabAt } from "~/features/offers";
import { plural, rich, t } from "~/lib/language";
import { unreadQueries, useAcceptModule } from "~/lib/queries";
import { failed, say } from "~/lib/say";
import { reason } from "~/lib/told";
import type { Unread } from "~/lib/types";
import { Button } from "~/ui/controls";
import { Fold } from "~/ui/Fold";
import { Row } from "~/ui/layout";
import { Go } from "~/ui/links";
import { Pre } from "~/ui/Pre";
import { Sheet } from "~/ui/Sheet";
import { Tag } from "~/ui/Tag";
import { Id, Soft } from "~/ui/text";

function Text({ x, known, open }: { x: Unread["texts"][number]; known: boolean; open: boolean }) {
  return (
    <Fold
      open={open || x.hides}
      data-text={x.name}
      title={
        <>
          <Id>{x.name}</Id>
          {known && <Soft small>{x.changed ? t("Changed") : t("New")}</Soft>}
          {x.hides && (
            <Tag tone="waits" icon="triangle-alert">
              {t("Hidden characters")}
            </Tag>
          )}
        </>
      }
    >
      {x.hides && <p>{t("This file holds characters that no screen shows, but that an agent reads. They are written here as [U+…].")}</p>}
      {x.shown ? <Pre>{x.text}</Pre> : <Soft small>{t("This file is not text, so it cannot be shown here.")}</Soft>}
    </Fold>
  );
}

function Shown({ x, onLeave }: { x: Unread; onLeave: () => void }) {
  return (
    <>
      <p>
        {x.known
          ? t("You read this module before. Here is what is new or has changed since.")
          : t("Somebody else wrote these files. Your agents will follow what they say. Look for anything you would not ask for yourself.")}
      </p>
      {!x.sound && <p>{t("One of its files cannot be checked, so nobody can say yes. Its author has to repair it.")}</p>}
      <Soft small>
        {rich("If you know its author well, {settings}: its updates will not be asked about.", {
          settings: (
            <Go href={tabAt("installed")} onClick={onLeave}>
              {t("trust its marketplace")}
            </Go>
          ),
        })}
      </Soft>
      <Soft small>{plural(x.texts.length, "file to read", "files to read")}</Soft>
      <ul className={css({ display: "grid", gap: "2" })}>
        {x.texts.map((s) => (
          <li key={s.name}>
            <Text x={s} known={x.known} open={x.texts.length < 4} />
          </li>
        ))}
      </ul>
    </>
  );
}

/** Reads, over the page, what a module from elsewhere tells the agents, and says yes to that and nothing else. */
export function ReadModule({ module }: { module: string }) {
  const [open, setOpen] = useState(false);
  const read = useQuery({ ...unreadQueries.all(), enabled: open });
  const x = read.data?.find((u) => u.module === module);
  const accept = useAcceptModule({
    onSuccess: () => {
      setOpen(false);
      say(t("Read. Your agents follow this module from now on."));
    },
    onError: failed,
  });
  return (
    <>
      <Button icon="eye" onClick={() => setOpen(true)} data-read-module={module}>
        {t("Read its instructions")}
      </Button>
      <Sheet
        open={open}
        onClose={() => setOpen(false)}
        over={t("What this module tells your agents")}
        title={module}
        foot={
          <Row>
            <Button onClick={() => setOpen(false)} data-stay="">
              {t("Not now")}
            </Button>
            <Button
              look="decide"
              icon="check"
              disabled={!x?.sound || read.isFetching || accept.isPending}
              onClick={() => x && accept.mutate({ key: x.key, mark: x.mark })}
              data-accept-module=""
            >
              {t("I have read them, my agents may follow them")}
            </Button>
          </Row>
        }
      >
        {x ? (
          <Shown x={x} onLeave={() => setOpen(false)} />
        ) : read.error ? (
          <p>{reason(read.error)}</p>
        ) : (
          <Soft>{read.isFetching ? t("Reading…") : t("Nothing is left to read in this module.")}</Soft>
        )}
      </Sheet>
    </>
  );
}
