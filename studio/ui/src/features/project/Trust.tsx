import { Dialog } from "@ark-ui/react/dialog";
import { useQuery } from "@tanstack/react-query";
import { css } from "styled-system/css";
import { changed } from "~/lib/changed";
import { t } from "~/lib/language";
import { projectQueries, useLeaveClosed, useOpenProject, useTrust } from "~/lib/queries";
import { failed, say } from "~/lib/say";
import type { Doubt, Script } from "~/lib/types";
import { startAgain } from "~/steps";
import { Button } from "~/ui/controls";
import { Fold } from "~/ui/Fold";
import { Row } from "~/ui/layout";
import { Pre } from "~/ui/Pre";
import { H2, Id, Soft } from "~/ui/text";

const veil = css({
  position: "fixed",
  inset: "0",
  zIndex: 9,
  bg: "color-mix(in oklab, var(--ground) 75%, transparent)",
  display: "grid",
  placeItems: "center",
  p: "4",
});
const sheet = css({
  display: "grid",
  gap: "4",
  width: "min(80ch, 100%)",
  maxHeight: "90dvh",
  overflowY: "auto",
  p: "5",
  bg: "surface-raised",
  border: "1px solid",
  borderColor: "border-strong",
  borderRadius: "lg",
  boxShadow: "2",
});

const line = css({
  display: "block",
  textDecoration: "none",
  minHeight: "1lh",
  "&[data-is=new]": { bg: "accent-surface", fontWeight: "medium" },
  "&[data-is=gone]": { color: "text-soft" },
});
const SIGN = { same: "  ", new: "+ ", gone: "- " };

function Shown({ s }: { s: Script }) {
  if (!s.shown) return <Soft small>{t("This file is not text, so it cannot be shown here.")}</Soft>;
  return (
    <Pre>
      {changed(s.was, s.now).map((l, i) => {
        const As = l.is === "new" ? "ins" : l.is === "gone" ? "del" : "span";
        return (
          <As key={`${i} ${l.text}`} className={line} data-is={l.is}>
            {s.was === null ? "" : SIGN[l.is]}
            {l.text}
          </As>
        );
      })}
    </Pre>
  );
}

const question = (d: Doubt) =>
  d.known
    ? {
        title: t("What git runs here has changed"),
        body: t(
          "Git runs these scripts on your machine when you record, send, receive or change branch. Read what is new before you answer.",
        ),
      }
    : {
        title: t("Do you know who made this folder?"),
        body: t(
          "It brings commands of its own, which git would run on your machine. Open it if they are yours, or if you trust who made it.",
        ),
      };

/** The line that sent the person here has nothing more to say, and it covers the buttons under it. */
const answered = () => say("");

/** Asked of a folder that would have this machine run something, and again only of what changed there. */
export function Trust() {
  const doubt = useQuery(projectQueries.waiting()).data;
  const open = useOpenProject({ onSuccess: startAgain, onError: failed });
  const leave = useLeaveClosed({ onSuccess: answered, onError: failed });
  const trust = useTrust({
    onSuccess: () => {
      answered();
      if (doubt && !doubt.open) open.mutate({ path: doubt.root });
    },
    onError: failed,
  });
  const asked = doubt && question(doubt);
  return (
    <Dialog.Root open={Boolean(doubt)} role="alertdialog" onOpenChange={(e) => !e.open && leave.mutate()}>
      {doubt && asked && (
        <Dialog.Positioner className={veil}>
          <Dialog.Content className={sheet}>
            <Dialog.Title asChild>
              <H2>{asked.title}</H2>
            </Dialog.Title>
            <Id>{doubt.root}</Id>
            <Dialog.Description asChild>
              <p>{asked.body}</p>
            </Dialog.Description>
            <ul className={css({ display: "grid", gap: "2" })}>
              {doubt.scripts.map((s) => (
                <li key={s.name} data-script={s.name}>
                  <Fold
                    open={doubt.scripts.length < 4}
                    title={
                      <>
                        <Id>{s.name}</Id>
                        {doubt.known && <Soft small>{s.was === null ? t("New") : t("Changed")}</Soft>}
                      </>
                    }
                  >
                    <Shown s={s} />
                  </Fold>
                </li>
              ))}
            </ul>
            <Row>
              <Button data-stay autoFocus onClick={() => leave.mutate()}>
                {doubt.open ? t("Not now") : t("Leave it closed")}
              </Button>
              <Button look="decide" data-trust disabled={trust.isPending || open.isPending} onClick={() => trust.mutate()}>
                {doubt.open ? t("I trust these scripts") : t("I trust it, open it")}
              </Button>
            </Row>
          </Dialog.Content>
        </Dialog.Positioner>
      )}
    </Dialog.Root>
  );
}
