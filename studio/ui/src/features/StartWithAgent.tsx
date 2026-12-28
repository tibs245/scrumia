import { t } from "~/lib/language";
import { Part, Stack } from "~/ui/layout";
import { H3, Soft } from "~/ui/text";
import { ToCopy } from "./ToCopy";

const GUIDE = "https://tibs245.github.io/scrumia/llms.txt";

/** The same two prompts as the start page of the site: tools/test_build_site.py holds them together. */
export function StartWithAgent() {
  const starts = [
    [
      "new",
      t("A new project"),
      t(
        "Read all of {guide} (with curl, not a summary) and follow it to start a new project with ScrumIA in this folder. Ask me before you install or write anything, one question at a time.",
        { guide: GUIDE },
      ),
    ],
    [
      "existing",
      t("A project that has code"),
      t(
        "Read all of {guide} (with curl, not a summary) and follow it to add ScrumIA to the project in this folder, and write the specs of what it already does. Ask me before you install or write anything, one question at a time.",
        { guide: GUIDE },
      ),
    ],
  ] as const;
  return (
    <Part sign="bot" title={t("Not a ScrumIA project yet?")}>
      <Soft measure>
        {t(
          "Your agent can prepare it with you: install the modules, set them up, and write the first specs. Open Claude Code in the folder of the project and paste one of these prompts. Then come back here and choose the folder.",
        )}
      </Soft>
      <Stack gap={5}>
        {starts.map(([id, title, text]) => (
          <Stack key={id} gap={2} data-start-with={id}>
            <H3>{title}</H3>
            <ToCopy
              prose
              text={text}
              name={t("Copy the prompt: {title}", { title })}
              says={t("The prompt is copied. Paste it to your agent.")}
            />
          </Stack>
        ))}
      </Stack>
    </Part>
  );
}
