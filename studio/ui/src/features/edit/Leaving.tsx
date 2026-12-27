import { useEffect } from "react";
import { css } from "styled-system/css";
import { t } from "~/lib/language";
import { useStore } from "~/lib/store";
import { leaving, mayLeave, unsaved, waitingToBeSaved } from "~/lib/unsaved";
import { beforeClosing } from "~/lib/window";
import { Button } from "~/ui/controls";
import { Row } from "~/ui/layout";
import { Sheet } from "~/ui/Sheet";

/** Asked before the window or the project closes on something nobody saved. */
export function Leaving() {
  useStore(unsaved);
  const asked = useStore(leaving);
  const all = waitingToBeSaved();
  const some = all.length > 0;
  // Heard only while something would be lost: otherwise the window closes on its own, even if this page is stuck.
  useEffect(() => {
    if (!some) return;
    const heard = beforeClosing(mayLeave);
    return () => void heard?.then((stop) => stop());
  }, [some]);
  const stay = () => asked?.answer(false);
  return (
    <Sheet
      open={Boolean(asked)}
      onClose={stay}
      size="small"
      title={t("What you wrote is not saved")}
      foot={
        <Row>
          <Button look="go" icon="pencil" onClick={stay} data-stay="">
            {t("Stay and save it")}
          </Button>
          <Button look="bare" onClick={() => asked?.answer(true)} data-leave="">
            {t("Leave without saving")}
          </Button>
        </Row>
      }
    >
      <p>{t("If you leave now, these changes are lost:")}</p>
      <ul className={css({ display: "grid", gap: "1", pl: "5", listStyle: "disc" })}>
        {all.map((w, i) => (
          <li key={i} lang="">
            {w.title || t("Without a name yet")}
          </li>
        ))}
      </ul>
    </Sheet>
  );
}
