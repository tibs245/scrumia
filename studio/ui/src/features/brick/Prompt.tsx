import { Popover } from "@ark-ui/react/popover";
import { Portal } from "@ark-ui/react/portal";
import { useRef, useState } from "react";
import { css } from "styled-system/css";
import { cx } from "~/lib/cx";
import { number, t } from "~/lib/language";
import { useProject } from "~/lib/model";
import { PARTS, type PartName, promptOf, type Subject, tasks } from "~/lib/prompt";
import { say } from "~/lib/say";
import { Button, button, Group, Select, Textarea } from "~/ui/controls";
import { Icon } from "~/ui/Icon";
import { Row, Stack } from "~/ui/layout";
import { Soft } from "~/ui/text";

const box = css({
  zIndex: 7,
  width: "min(560px, 94vw)",
  maxHeight: "min(86dvh, var(--available-height, 86dvh))",
  overflowY: "auto",
  p: "4",
  display: "grid",
  gap: "4",
  bg: "surface-raised",
  border: "1px solid",
  borderColor: "border-strong",
  borderRadius: "md",
  boxShadow: "2",
  outline: "none",
});

function Inside({ about, done }: { about: Subject; done: () => void }) {
  const m = useProject();
  const all = tasks(about);
  const [asked, setAsked] = useState(0);
  const [part, setPart] = useState<PartName>("all");
  const [whole, setWhole] = useState(false);
  // What the person typed is theirs until they ask for another prompt.
  const [typed, setTyped] = useState<string | null>(null);
  const area = useRef<HTMLTextAreaElement>(null);
  const text = typed ?? promptOf(m, about, all[asked]!, part, whole);
  const other =
    <T,>(set: (value: T) => void) =>
    (value: T) => {
      set(value);
      setTyped(null);
    };
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      done();
      say(t("The prompt is copied. Paste it to your agent."));
    } catch {
      area.current?.select();
      say(t("Copying was refused here. The text is selected: copy it with the keyboard."));
    }
  };
  return (
    <>
      <Group label={t("What to ask")}>
        {all.map((x, i) => (
          <Button key={x.name} look="chip" icon={x.icon} on={i === asked} onClick={() => other(setAsked)(i)}>
            {x.name}
          </Button>
        ))}
      </Group>
      {about.of === "brick" && (
        <Stack gap={2}>
          <Select label={t("What the agent reads")} value={part} onChange={(e) => other(setPart)(e.target.value as PartName)}>
            {(Object.keys(PARTS) as PartName[])
              .filter((k) => about.b.kind === "feature" || k !== "screen")
              .map((k) => (
                <option key={k} value={k}>
                  {t(PARTS[k])}
                </option>
              ))}
          </Select>
          <label className={css({ display: "flex", gap: "2", alignItems: "baseline" })}>
            <input type="checkbox" checked={whole} onChange={(e) => other(setWhole)(e.target.checked)} />
            <span>
              {t("Write the rules in the prompt")} <Soft small>{t("For an agent that cannot read this project.")}</Soft>
            </span>
          </label>
        </Stack>
      )}
      <Textarea ref={area} aria-label={t("The prompt")} rows={9} value={text} onChange={(e) => setTyped(e.target.value)} />
      <Row>
        <Button look="go" icon="copy" onClick={() => void copy()}>
          {t("Copy the prompt")}
        </Button>
        <Soft small>{t("{n} words", { n: number(text.split(/\s+/).filter(Boolean).length) })}</Soft>
      </Row>
    </>
  );
}

/** A request ready to paste, that names exactly what is on screen. */
export function PromptButton({ about }: { about: Subject }) {
  const [open, setOpen] = useState(false);
  return (
    <Popover.Root open={open} onOpenChange={(e) => setOpen(e.open)} positioning={{ placement: "bottom-end" }} lazyMount unmountOnExit>
      <Popover.Trigger className={cx(button({ look: "chip" }), css({ flex: "none" }))} data-prompt={about.of}>
        <Icon name="wand-sparkles" />
        {t("Prompt")}
      </Popover.Trigger>
      <Portal>
        <Popover.Positioner>
          <Popover.Content className={box}>
            <Popover.Title asChild>
              <b>{t("Ask an agent about this")}</b>
            </Popover.Title>
            <Inside about={about} done={() => setOpen(false)} />
          </Popover.Content>
        </Popover.Positioner>
      </Portal>
    </Popover.Root>
  );
}
