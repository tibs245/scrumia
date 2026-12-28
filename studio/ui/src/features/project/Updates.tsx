import { css } from "styled-system/css";
import { dayOf, plural, t } from "~/lib/language";
import { useProject } from "~/lib/model";
import { useLookForUpdates, useUpdateModules } from "~/lib/queries";
import { failed, say } from "~/lib/say";
import { live } from "~/lib/window";
import { Button } from "~/ui/controls";
import { Row, Stack } from "~/ui/layout";
import { Soft } from "~/ui/text";
import type { Placed } from "./modules";

/** A module that states no version is named by the commit it was read from. */
const plain = (version: string) => (/^[0-9a-f]{12}$/.test(version) ? version.slice(0, 7) : version);
export const versionOf = (x: Placed) =>
  x.version && (x.available ? t("{here}, {next} is available", { here: plain(x.version), next: plain(x.available) }) : plain(x.version));

export const useUpdate = () =>
  useUpdateModules({
    onSuccess: () =>
      say(t("Updated on this machine. A session of Claude Code that was already open has to be started again to follow it.")),
    onError: failed,
  });
export const Working = ({ on, says }: { on: boolean; says: string }) => (
  <div role="status" className={css({ color: "text-soft", _empty: { display: "none" } })}>
    {on && says}
  </div>
);

/** The version of one module, and the later one when there is. */
export function Version({ x }: { x: Placed }) {
  const { marketplaces } = useProject().data;
  const update = useUpdate();
  if (!x.version) return null;
  const read = marketplaces.some((k) => !k.trusted && k.modules.includes(x.module));
  return (
    <Stack gap={2} data-version={x.version}>
      <p>
        {t("Version {version}", { version: plain(x.version) })}
        {x.available && <b> · {t("{version} is available", { version: plain(x.available) })}</b>}
      </p>
      {x.available && read && <Soft>{t("Once updated, it waits until you have read what changed.")}</Soft>}
      {live && x.available && (
        <div>
          <Button icon="download" disabled={update.isPending} onClick={() => update.mutate({ modules: [x.module] })} data-update="">
            {t("Update it")}
          </Button>
        </div>
      )}
      <Working on={update.isPending} says={t("Installing. This may take a minute.")} />
    </Stack>
  );
}

/** What can be updated in the whole project, and when that was last looked at. */
export function Updates() {
  const { folders, marketplaces } = useProject().data;
  const update = useUpdate();
  const look = useLookForUpdates({ onSuccess: () => say(t("The marketplaces were asked again.")), onError: failed });
  const late = [...new Set(folders.flatMap((f) => f.modules.filter((x) => x.available).map((x) => x.module)))];
  const day = marketplaces.flatMap((k) => k.looked ?? []).sort()[0];
  const busy = update.isPending || look.isPending;
  if (!folders.some((f) => f.modules.length)) return null;
  return (
    <Stack gap={2} data-updates={late.length}>
      <Row>
        <span>
          <b>{late.length ? plural(late.length, "update available", "updates available") : t("No update known")}</b>
          {day && <Soft small> · {t("last looked for on {day}", { day: dayOf(day) })}</Soft>}
        </span>
        {live && (
          <Button icon="refresh-cw" disabled={busy} onClick={() => look.mutate()} data-look="">
            {t("Look for updates")}
          </Button>
        )}
        {live && late.length > 1 && (
          <Button icon="download" disabled={busy} onClick={() => update.mutate({ modules: late })} data-update-all="">
            {t("Update all")}
          </Button>
        )}
      </Row>
      <Working on={busy} says={update.isPending ? t("Installing. This may take a minute.") : t("Asking the marketplaces…")} />
    </Stack>
  );
}
