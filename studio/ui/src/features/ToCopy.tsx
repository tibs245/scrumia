import { useRef } from "react";
import { css } from "styled-system/css";
import { t } from "~/lib/language";
import { say } from "~/lib/say";
import { Button } from "~/ui/controls";
import { Row, Stack } from "~/ui/layout";

const line = css({ py: "2", px: "3", borderRadius: "sm", bg: "surface-sunken", overflowWrap: "anywhere", whiteSpace: "pre-wrap" });

/** What is typed or pasted elsewhere: commands as they are, or a text for an agent. */
export function ToCopy({ text, name, says, prose }: { text: string; name: string; says: string; prose?: boolean }) {
  const written = useRef<HTMLElement>(null);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      say(says);
    } catch {
      if (written.current) getSelection()?.selectAllChildren(written.current);
      say(t("Copying was refused here. The text is selected: copy it with the keyboard."));
    }
  };
  const button = (
    <Button look="chip" icon="copy" aria-label={name} onClick={() => void copy()} data-copy="">
      {t("Copy")}
    </Button>
  );
  if (prose)
    return (
      <Stack gap={2} className={css({ maxWidth: "76ch" })}>
        <p ref={written as React.RefObject<HTMLParagraphElement | null>} className={line}>
          {text}
        </p>
        <div>{button}</div>
      </Stack>
    );
  return (
    <Row>
      <code ref={written} className={line}>
        {text}
      </code>
      {button}
    </Row>
  );
}
