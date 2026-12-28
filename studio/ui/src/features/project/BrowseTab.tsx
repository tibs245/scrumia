import { useState } from "react";
import { css } from "styled-system/css";
import { isHere, told } from "~/features/offers";
import { t } from "~/lib/language";
import { useProject } from "~/lib/model";
import { Button, Group, Input } from "~/ui/controls";
import { Icon } from "~/ui/Icon";
import { Cards, Stack } from "~/ui/layout";
import { None } from "~/ui/text";
import { ModuleCard, Said } from "./ModuleCard";
import { Beside, cards, quietly } from "./ModuleSheet";
import { byName, type Chosen, found, GROUP } from "./modules";

/** All that ScrumIA publishes, whether this project uses it or not. */
export function BrowseTab({ opened }: { opened: string | null }) {
  const m = useProject();
  const [asked, setAsked] = useState("");
  const [group, setGroup] = useState<Chosen>(null);
  const shown = found(
    m.data.offers.filter((o) => o.official),
    asked,
    group,
  ).sort(byName);
  return (
    <Beside
      tab="browse"
      opened={opened}
      intro={
        <Stack gap={5}>
          <div className={css({ position: "relative" })}>
            <Icon name="search" className={css({ position: "absolute", left: "3", top: "50%", translate: "0 -50%", color: "text-soft" })} />
            <Input
              type="search"
              className={css({ minHeight: "12", paddingLeft: "10" })}
              aria-label={t("Search a module")}
              placeholder={t("For example: forms, Kotlin, tests")}
              value={asked}
              onChange={(e) => setAsked(e.currentTarget.value)}
              data-search-modules=""
            />
          </div>
          <Group label={t("Kinds of modules")}>
            <Button look="chip" on={!group} onClick={() => setGroup(null)}>
              {t("All modules")}
            </Button>
            {(Object.keys(GROUP) as (keyof typeof GROUP)[]).map((k) => (
              <Button key={k} look="chip" icon={GROUP[k][1]} on={group === k} onClick={() => setGroup(k)} data-group={k}>
                {t(GROUP[k][0])}
              </Button>
            ))}
          </Group>
        </Stack>
      }
    >
      <div role="status" className={quietly}>
        {!shown.length && <None>{t("No module matches. Try another word.")}</None>}
      </div>
      <Cards className={cards}>
        {shown.map((o) => (
          <ModuleCard
            key={o.module}
            tab="browse"
            module={o.module}
            open={o.module === opened}
            mark={
              isHere(m, o.module) && (
                <Said icon="circle-check" colour="ok">
                  {t("Installed here")}
                </Said>
              )
            }
          >
            <p>{told(o, o.says)}</p>
          </ModuleCard>
        ))}
      </Cards>
    </Beside>
  );
}
