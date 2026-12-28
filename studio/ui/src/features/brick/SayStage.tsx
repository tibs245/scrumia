import { useState } from "react";
import { css } from "styled-system/css";
import { Labelled, Sentences } from "~/features/bits";
import { draftOf, placesToBuild, sent } from "~/features/draft";
import { t } from "~/lib/language";
import { useProject } from "~/lib/model";
import { useWriteBricks } from "~/lib/queries";
import { failed, say } from "~/lib/say";
import type { Brick } from "~/lib/types";
import { Button, Group } from "~/ui/controls";
import { Row } from "~/ui/layout";
import { Soft } from "~/ui/text";

export type Said = "draft" | "implemented" | "obsolete";
const ASKS = {
  draft: ["What is still to settle?", "One sentence. It stays a draft until somebody takes it away."],
  obsolete: ["Why does it go, and what takes its place?", "One sentence. Nothing new is built on it from now on."],
} as const;

/** The one line of the file a button changes, and nothing else. `clears` takes that line away. */
export function SayStage({ b, what, clears, onDone }: { b: Brick; what: Said; clears?: string; onDone: () => void }) {
  const m = useProject();
  const [text, setText] = useState("");
  const [apps, setApps] = useState(b.implemented);
  const write = useWriteBricks({
    onSuccess: () => {
      say(t("Saved in the project. Record and send it so that the others see it."));
      onDone();
    },
    onError: failed,
  });
  const save = () => {
    const now = what === "implemented" ? { implemented: apps } : { [what]: clears ? null : text };
    write.mutate({ drafts: [sent(m, { ...draftOf(m, b), ...now })] });
  };
  if (clears)
    return (
      <div className={css({ display: "grid", gap: "1" })}>
        {what === "draft" && <Soft small>{b.draft}</Soft>}
        <Button
          look="soft"
          icon="undo-2"
          className={css({ justifySelf: "start" })}
          disabled={write.isPending}
          onClick={save}
          data-clear={what}
        >
          {clears}
        </Button>
      </div>
    );
  const missing = b.standing?.lacks.length ?? 0;
  return (
    <form
      className={css({ display: "grid", gap: "3", p: "3", borderRadius: "sm", bg: "surface-sunken" })}
      onSubmit={(e) => {
        e.preventDefault();
        save();
      }}
      data-saying={what}
    >
      {what === "implemented" ? (
        <>
          <b>{t("Where is it built?")}</b>
          <Group label={t("Where is it built?")}>
            {placesToBuild(m, b.implemented).map((app) => {
              const on = apps.includes(app);
              return (
                <Button
                  key={app}
                  look="chip"
                  icon={on ? "check" : undefined}
                  on={on}
                  onClick={() => setApps(on ? apps.filter((x) => x !== app) : [...apps, app])}
                  data-place={app}
                >
                  {app}
                </Button>
              );
            })}
          </Group>
          {apps.length > 0 && missing > 0 && <Soft small>{t("What is still missing becomes its debt.")}</Soft>}
        </>
      ) : (
        <Labelled says={t(ASKS[what][0])} note={t(ASKS[what][1])}>
          <Sentences value={text} autoFocus onType={(x) => setText(x.replace(/\s*\n\s*/g, " "))} />
        </Labelled>
      )}
      <Row>
        <Button
          look="go"
          icon="check"
          type="submit"
          disabled={write.isPending || (what === "implemented" ? !apps.length : !text.trim())}
          data-save-stage=""
        >
          {t("Save")}
        </Button>
        <Button look="bare" onClick={onDone}>
          {t("Cancel")}
        </Button>
      </Row>
    </form>
  );
}
