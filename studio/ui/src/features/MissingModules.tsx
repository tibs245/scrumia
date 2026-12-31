import { useQuery } from "@tanstack/react-query";
import { css } from "styled-system/css";
import { plural, t } from "~/lib/language";
import { useProject } from "~/lib/model";
import { toolQueries, useInstallModules } from "~/lib/queries";
import { failed, say } from "~/lib/say";
import type { Finding } from "~/lib/types";
import { live } from "~/lib/window";
import { Button } from "~/ui/controls";
import { Fold } from "~/ui/Fold";
import { Panel, Row, Stack } from "~/ui/layout";
import { OriginTag } from "~/ui/Marks";
import { Prose, Soft } from "~/ui/text";
import { Cure } from "./machine/Cure";
import { CONFIG } from "./project/modules";
import { ToCopy } from "./ToCopy";

/** Told once for all of them by what is below, and not module by module. */
export const isAbsence = (f: Finding) => /^`[^`]+` is not installed on this machine: what it adds does not show\.$/.test(f.message);

/** What the project runs and this machine lacks: one click for the modules of ScrumIA, or what to type or to ask. */
export function MissingModules() {
  const { folders } = useProject().data;
  const { data: tools } = useQuery(toolQueries.all());
  const command = tools?.find((x) => x.name === "scrumia" && x.state !== "ready");
  const install = useInstallModules({
    onSuccess: () => say(t("Installed on this machine. A session of Claude Code that was already open has to be started again.")),
    onError: failed,
  });
  const absent = new Map(folders.flatMap((f) => f.modules.filter((x) => x.state === "absent").map((x) => [x.module, x.official] as const)));
  if (!absent.size) return null;
  const all = [...absent.keys()];
  const ours = all.filter((x) => absent.get(x));
  const commands = [
    "claude plugin marketplace add tibs245/scrumia --scope project",
    ...ours.map((x) => `claude plugin install ${x}@scrumia --scope project`),
  ].join("\n");
  const prompt = t(
    "These modules are declared in {file} and are not installed on this machine: {modules}. Install each one for this project, with `claude plugin install <module>@<marketplace> --scope project`. Its key in the file says where it comes from. Ask me before you add a marketplace other than tibs245/scrumia. When it is done, run `scrumia-extends --check` and tell me what is still missing.",
    { file: `\`${CONFIG}\``, modules: all.map((x) => `\`${x}\``).join(", ") },
  );
  return (
    <Panel data-missing={all.length}>
      <Stack gap={3}>
        <p>
          <b>{plural(all.length, "module is not installed on this machine", "modules are not installed on this machine")}</b>
        </p>
        <Soft measure>{t("The project uses them. Until they are here, what they add does not show.")}</Soft>
        <Row>
          {all.map((x) => (
            <OriginTag key={x} module={x} />
          ))}
        </Row>
        {live && ours.length > 0 && (
          <div>
            <Button
              look="go"
              icon="download"
              disabled={install.isPending}
              onClick={() => install.mutate({ modules: ours })}
              data-install-all=""
            >
              {ours.length === all.length ? t("Install what is missing") : t("Install those of ScrumIA")}
            </Button>
          </div>
        )}
        <div role="status" className={css({ color: "text-soft", _empty: { display: "none" } })}>
          {install.isPending && t("Installing. This may take a minute.")}
        </div>
        {ours.length < all.length && (
          <Soft measure>{t("Those of another marketplace are installed by your agent: copy its prompt below.")}</Soft>
        )}
        {ours.length > 0 && (
          <Fold title={t("With commands")} data-commands="">
            <ToCopy
              text={commands}
              name={t("Copy the commands")}
              says={t("Copied. Paste it in a terminal, in the folder of the project.")}
            />
          </Fold>
        )}
        <Fold title={t("With your agent")} open={!ours.length} data-ask-agent="">
          <ToCopy prose text={prompt} name={t("Copy the prompt")} says={t("The prompt is copied. Paste it to your agent.")} />
        </Fold>
        {command && (
          <Stack gap={2} data-tool={command.name} data-state={command.state}>
            <p>
              <Prose>{t("Your agents also need the command `scrumia` to read these modules. It is installed apart.")}</Prose>
            </p>
            <Cure tool={command} />
          </Stack>
        )}
      </Stack>
    </Panel>
  );
}
