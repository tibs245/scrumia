import { css } from "styled-system/css";
import { MissingModules } from "~/features/MissingModules";
import { offerOf, tabAt, told } from "~/features/offers";
import { rich, t } from "~/lib/language";
import { useProject } from "~/lib/model";
import { LinkButton } from "~/ui/controls";
import { Cards, Part, Row, Stack } from "~/ui/layout";
import { OriginTag } from "~/ui/Marks";
import { Soft } from "~/ui/text";
import { Marketplaces } from "./Marketplaces";
import { ModuleCard, Said, State } from "./ModuleCard";
import { Beside, cards } from "./ModuleSheet";
import { CONFIG, isToSetUp, mainSetting, type Placed } from "./modules";
import { Updates, versionOf } from "./Updates";

const OlderForm = () => <Soft small>{t("Written in an older form: change it in its file.")}</Soft>;

function Whole({ x, open }: { x: Placed; open: boolean }) {
  const m = useProject();
  const offer = offerOf(m, x.module);
  const set = offer && mainSetting(offer, x.values);
  return (
    <ModuleCard tab="installed" module={x.module} open={open} mark={<State state={x.state} />}>
      {offer && <p>{told(offer, offer.says)}</p>}
      <Row className={css({ color: "text-soft" })}>
        <Said icon="settings-2">{isToSetUp(m, x.module) ? t("To set up") : (set ?? t("Nothing to set"))}</Said>
        {m.data.pages.some((p) => p.module === x.module) && <Said icon="book-open">{t("Guides")}</Said>}
        {x.version && <Said icon="tag">{versionOf(x)}</Said>}
      </Row>
      {!x.written && <OlderForm />}
    </ModuleCard>
  );
}

const chip = css({
  display: "inline-flex",
  alignItems: "center",
  gap: "2",
  minHeight: "10",
  borderRadius: "pill",
  textDecoration: "none",
  _tight: { scrollMarginTop: "200px" },
  "&:hover > :first-child, &[aria-current] > :first-child": { outline: "2px solid var(--accent)" },
});
const Own = ({ x, open }: { x: Placed; open: boolean }) => (
  <li>
    <a href={tabAt("installed", x.module)} className={chip} aria-current={open || undefined} data-module={x.module}>
      <OriginTag module={x.module} />
      {x.state !== "ready" && <State state={x.state} />}
    </a>
  </li>
);

/** What is on, folder by folder. */
export function InstalledTab({ opened }: { opened: string | null }) {
  const { folders } = useProject().data;
  return (
    <Beside
      tab="installed"
      opened={opened}
      intro={
        <Stack gap={3}>
          <Soft measure>{t("What is on, and for which folders. A click opens its settings.")}</Soft>
          <Updates />
          <MissingModules />
        </Stack>
      }
    >
      {folders.map((f) => (
        <Part
          key={f.name ?? ""}
          sign={f.name === null ? "folders" : "folder"}
          title={f.name ?? t("The whole project")}
          n={f.modules.length}
          says={f.name !== null && f.modules.length ? t("On top of those of the project") : undefined}
        >
          {!f.modules.length ? null : f.name === null ? (
            <Cards className={cards}>
              {f.modules.map((x) => (
                <Whole key={x.module} x={x} open={x.module === opened} />
              ))}
            </Cards>
          ) : (
            <ul className={css({ display: "flex", flexWrap: "wrap", columnGap: "3", rowGap: "1" })}>
              {f.modules.map((x) => (
                <Own key={x.module} x={x} open={x.module === opened} />
              ))}
            </ul>
          )}
          {f.name !== null && f.modules.some((x) => !x.written) && <OlderForm />}
          {!f.modules.length && (
            <Row>
              <Soft>{f.name === null ? t("No module yet.") : t("No module of its own: it follows those of the project.")}</Soft>
              <LinkButton look="soft" icon="plus" href={tabAt("browse")}>
                {t("Add a module here")}
              </LinkButton>
            </Row>
          )}
        </Part>
      ))}
      <Marketplaces />
      <Soft small>{rich("Kept in {file}.", { file: <code>{CONFIG}</code> })}</Soft>
    </Beside>
  );
}
