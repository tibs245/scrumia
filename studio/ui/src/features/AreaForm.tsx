import { useState } from "react";
import { css } from "styled-system/css";
import { Labelled, Sentences, Words } from "~/features/edit/bits";
import { toldIn } from "~/features/edit/draft";
import { languageName, t } from "~/lib/language";
import { useProject } from "~/lib/model";
import { useWriteArea } from "~/lib/queries";
import { failed, say } from "~/lib/say";
import type { Area } from "~/lib/types";
import { Button } from "~/ui/controls";
import { Icon } from "~/ui/Icon";
import { Row } from "~/ui/layout";
import { Hues, Pictures } from "~/ui/Pick";
import { Sheet } from "~/ui/Sheet";

/** The colours the engine takes for an area. */
export const COLOURS = ["violet", "gold", "pink", "green", "slate"];

function AreaForm({ area, title = "", onDone }: { area?: Area; title?: string; onDone: (name: string | null) => void }) {
  const m = useProject();
  const language = toldIn(m);
  const translated = language != null && language !== m.main;
  const [now, setNow] = useState<Area>(area ?? { name: title, icon: "folder", colour: "slate", text: "" });
  const [told, setTold] = useState(() => {
    const known = area && m.data.area_words[language ?? ""]?.[area.name];
    return { name: known?.[0] ?? "", text: known?.[1] ?? "" };
  });
  const save = useWriteArea({
    onSuccess: () => {
      say(t("Saved in the project. Record and send it so that the others see it."));
      onDone(now.name.trim());
    },
    onError: failed,
  });
  const set = (more: Partial<Area>) => setNow({ ...now, ...more });
  return (
    <form
      className={css({ display: "grid", gridTemplateColumns: "minmax(0, 1fr)", gap: "4" })}
      data-area-form=""
      onSubmit={(e) => {
        e.preventDefault();
        const words = translated && told.name.trim() && told.text.trim() ? { language, ...told } : null;
        save.mutate({ area: { ...now, was: area?.name ?? null, told: words } });
      }}
    >
      <Labelled says={t("Name of the area")}>
        <Words required value={now.name} onType={(name) => set({ name: name.replace(/[()]/g, "") })} data-title="" />
      </Labelled>
      <Labelled says={t("What it covers")}>
        <Sentences required value={now.text} onType={(text) => set({ text })} />
      </Labelled>
      {translated && (
        <>
          <Labelled says={t("Its name, in {language}", { language: languageName(language) })}>
            <Words value={told.name} onType={(name) => setTold({ ...told, name })} />
          </Labelled>
          <Labelled says={t("What it covers, in {language}", { language: languageName(language) })}>
            <Sentences value={told.text} onType={(text) => setTold({ ...told, text })} />
          </Labelled>
        </>
      )}
      <Hues label={t("Its colour")} among={COLOURS} now={now.colour} onPick={(colour) => set({ colour })} />
      <Row>
        <span data-hue={now.colour} className={css({ color: "var(--hue)", fontSize: "xl" })}>
          <Icon name={now.icon} />
        </span>
        <Pictures title={t("Change its icon")} now={now.icon} onPick={(icon) => set({ icon })} />
      </Row>
      <Row>
        <Button type="submit" look="go" disabled={save.isPending}>
          {t("Save")}
        </Button>
        <Button look="bare" onClick={() => onDone(null)}>
          {t("Cancel")}
        </Button>
      </Row>
    </form>
  );
}
/** An area is written over the page that asks for it, wherever one is named. */
export const AreaSheet = ({ open, area, onDone }: { open: boolean; area?: Area; onDone: (name: string | null) => void }) => (
  <Sheet
    open={open}
    onClose={() => onDone(null)}
    size="small"
    hue={area?.colour}
    sign={<Icon name={area?.icon ?? "folder"} className={css({ fontSize: "xl" })} />}
    title={area ? t("Edit this area") : t("A new area")}
  >
    <AreaForm area={area} onDone={onDone} />
  </Sheet>
);
