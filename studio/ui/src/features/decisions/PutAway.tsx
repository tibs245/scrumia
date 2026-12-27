import { useState } from "react";
import { css } from "styled-system/css";
import { instead } from "~/app/steps";
import { t } from "~/lib/language";
import { useArchive, useDeleteDecision } from "~/lib/queries";
import { failed, say } from "~/lib/say";
import type { Decision } from "~/lib/types";
import { Button } from "~/ui/controls";
import { Fold } from "~/ui/Fold";
import { Row, Stack } from "~/ui/layout";
import { Soft } from "~/ui/text";

/** Archived, it is kept and asks nothing any more; deleted, only git may still have it. */
export function PutAway({ d }: { d: Decision }) {
  const [sure, setSure] = useState(false);
  const away = !d.archived;
  const archive = useArchive({
    onSuccess: () => say(away ? t("Archived. It is kept, and asks nothing any more.") : t("It counts again.")),
    onError: failed,
  });
  const erase = useDeleteDecision({
    onSuccess: () => {
      instead("#/decisions");
      say(t("Deleted."));
    },
    onError: failed,
  });
  const busy = archive.isPending || erase.isPending;
  return (
    <Fold title={t("Archive or delete")} data-put-away="">
      <Stack gap={3} className={css({ pt: "3" })}>
        <Row>
          <Button
            icon={away ? "archive" : "archive-restore"}
            disabled={busy}
            onClick={() => archive.mutate({ id: d.id, away, mark: d.mark })}
            data-archive=""
          >
            {away ? t("Archive") : t("Take out of the archive")}
          </Button>
          <Soft>{t("It is kept with its reasons, and no list shows it unless it is asked for.")}</Soft>
        </Row>
        <Row>
          {sure ? (
            <>
              <b>{t("Delete it for good?")}</b>
              <Button icon="trash-2" disabled={busy} onClick={() => erase.mutate({ id: d.id, mark: d.mark })} data-delete-sure="">
                {t("Delete it")}
              </Button>
              <Button look="bare" onClick={() => setSure(false)}>
                {t("Keep it")}
              </Button>
            </>
          ) : (
            <Button icon="trash-2" disabled={busy} onClick={() => setSure(true)} data-delete="">
              {t("Delete")}
            </Button>
          )}
          <Soft>{t("Its file goes. If it was never recorded in git, nothing can bring it back.")}</Soft>
        </Row>
      </Stack>
    </Fold>
  );
}
