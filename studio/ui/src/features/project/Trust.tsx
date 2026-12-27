import { Dialog } from "@ark-ui/react/dialog";
import { useQuery } from "@tanstack/react-query";
import { css } from "styled-system/css";
import { startAgain } from "~/app/steps";
import { t } from "~/lib/language";
import { projectQueries, useLeaveClosed, useOpenProject } from "~/lib/queries";
import { failed } from "~/lib/say";
import { Button } from "~/ui/controls";
import { Row } from "~/ui/layout";
import { H2, Id, Prose } from "~/ui/text";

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
  width: "min(60ch, 100%)",
  maxHeight: "90dvh",
  overflowY: "auto",
  p: "5",
  bg: "surface-raised",
  border: "1px solid",
  borderColor: "border-strong",
  borderRadius: "lg",
  boxShadow: "2",
});

/** Asked once per folder, and only of one that would have this machine run something. */
export function Trust() {
  const doubt = useQuery(projectQueries.waiting()).data;
  const open = useOpenProject({ onSuccess: startAgain, onError: failed });
  const leave = useLeaveClosed({ onError: failed });
  return (
    <Dialog.Root open={Boolean(doubt)} role="alertdialog" onOpenChange={(e) => !e.open && leave.mutate()}>
      {doubt && (
        <Dialog.Positioner className={veil}>
          <Dialog.Content className={sheet}>
            <Dialog.Title asChild>
              <H2>{t("Do you know who made this folder?")}</H2>
            </Dialog.Title>
            <Id>{doubt.root}</Id>
            <Dialog.Description asChild>
              <p>
                {t(
                  "It brings commands of its own, which git would run on your machine. Open it if they are yours, or if you trust who made it.",
                )}
              </p>
            </Dialog.Description>
            <ul>
              {doubt.commands.map((c) => (
                <li key={c}>
                  <Prose>{`\`${c}\``}</Prose>
                </li>
              ))}
            </ul>
            <Row>
              <Button data-stay autoFocus onClick={() => leave.mutate()}>
                {t("Leave it closed")}
              </Button>
              <Button look="decide" data-trust disabled={open.isPending} onClick={() => open.mutate({ path: doubt.root, sure: true })}>
                {t("I trust it, open it")}
              </Button>
            </Row>
          </Dialog.Content>
        </Dialog.Positioner>
      )}
    </Dialog.Root>
  );
}
