import { css } from "styled-system/css";
import { short } from "~/features/offers";
import { t } from "~/lib/language";
import { useProject } from "~/lib/model";
import { useTrustMarketplace } from "~/lib/queries";
import { failed, say } from "~/lib/say";
import type { Studio } from "~/lib/types";
import { live } from "~/lib/window";
import { Button, Group } from "~/ui/controls";
import { Cards, Part, Stack, surface } from "~/ui/layout";
import { Id, Soft } from "~/ui/text";

type Marketplace = Studio["marketplaces"][number];

/** The two levels of trust, and what each one asks of the person. */
const LEVELS = [
  { trusted: true, icon: "shield-check", name: "Trusted", says: "Your agents follow its modules, updates included. Nothing to read." },
  { trusted: false, icon: "eye", name: "To read", says: "You read its modules first, then what changes at each update." },
];

function One({ x }: { x: Marketplace }) {
  const trust = useTrustMarketplace({ onSuccess: () => say(t("Recorded in the project.")), onError: failed });
  const now = LEVELS.find((l) => l.trusted === x.trusted)!;
  return (
    <div className={surface} data-marketplace={x.name}>
      <Stack gap={3} className={css({ p: "4" })}>
        <Id>{x.name}</Id>
        <Group label={t("Trust in {name}", { name: x.name })}>
          {LEVELS.map((l) => (
            <Button
              key={l.name}
              icon={l.icon}
              on={l === now}
              disabled={!live || trust.isPending}
              onClick={() => l !== now && trust.mutate({ name: x.name, trusted: l.trusted })}
              data-trusted={l.trusted}
            >
              {t(l.name)}
            </Button>
          ))}
        </Group>
        <p>{t(now.says)}</p>
        <Soft small>{x.modules.length ? x.modules.map(short).join(", ") : t("No module of it is used here.")}</Soft>
      </Stack>
    </div>
  );
}

/** How far the project trusts each place its modules come from. */
export function Marketplaces() {
  const { marketplaces } = useProject().data;
  return (
    <Part sign="shield-check" title={t("Trust in the marketplaces")} n={marketplaces.length}>
      <Soft measure>{t("A marketplace is where modules come from. What you choose here holds for the whole team.")}</Soft>
      <Cards>
        {marketplaces.map((x) => (
          <One key={x.name} x={x} />
        ))}
      </Cards>
    </Part>
  );
}
