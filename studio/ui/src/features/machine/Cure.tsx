import { ToCopy } from "~/features/ToCopy";
import { t } from "~/lib/language";
import type { Tool } from "~/lib/types";
import { Stack } from "~/ui/layout";
import { outside } from "~/ui/links";
import { STATES } from "./tools";

/** What to type to have a command that is missing or too old; nothing when it is ready. */
export function Cure({ tool }: { tool: Tool }) {
  const todo = STATES[tool.state][3];
  if (!todo) return null;
  return (
    <Stack gap={2}>
      <p>{tool.cure ? t(todo, { version: tool.oldest ?? "" }) : t("Install it from its site, then come back here.")}</p>
      {tool.cure && (
        <ToCopy text={tool.cure} name={t("Copy {command}", { command: tool.cure })} says={t("Copied. Paste it in a terminal.")} />
      )}
      {tool.page && (
        <p>
          <a {...outside(tool.page)}>{t("How to install it, for each system")}</a>
        </p>
      )}
    </Stack>
  );
}
