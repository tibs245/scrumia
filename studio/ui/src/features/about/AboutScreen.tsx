import { useQuery } from "@tanstack/react-query";
import { css } from "styled-system/css";
import { dayOf, rich, t } from "~/lib/language";
import { aboutQueries } from "~/lib/queries";
import { reason } from "~/lib/told";
import type { About } from "~/lib/types";
import { Button } from "~/ui/controls";
import { Icon } from "~/ui/Icon";
import { Logo } from "~/ui/Logo";
import { Lead, Part, Row, Stack, Titled } from "~/ui/layout";
import { outside } from "~/ui/links";
import { Tag } from "~/ui/Tag";
import { Soft } from "~/ui/text";

const link = css({ color: "accent", textDecoration: "underline" });
const large = css({ width: "64px", height: "64px" });

/** Whether a later version came out: GitHub is asked by the button, never by the screen. */
function Later({ versions }: { versions: string }) {
  const { data, error, isFetching, refetch } = useQuery(aboutQueries.published());
  return (
    <Stack>
      <Row>
        <Button icon="refresh-cw" disabled={isFetching} onClick={() => void refetch()} data-look-for-later="">
          {t("Look for a later version")}
        </Button>
        <a {...outside(versions)} className={link}>
          {t("See the versions and what changed")}
        </a>
      </Row>
      <div role="status">
        {error && !isFetching && <p>{reason(error)}</p>}
        {data && !error && (
          <Row data-later={data.later}>
            <Tag tone={data.later ? "waits" : "done"} icon={data.later ? "download" : "check"}>
              {data.later ? t("Version {version} is out", { version: data.version }) : t("You have the latest version")}
            </Tag>
            {data.later && data.published && <Soft small>{t("Published on {day}", { day: dayOf(data.published) })}</Soft>}
          </Row>
        )}
        {data?.later && !error && (
          <p>{t("Download it from the page of the versions and install it over this one. Your projects and your choices stay.")}</p>
        )}
      </div>
    </Stack>
  );
}

function Help({ pages }: { pages: About["pages"] }) {
  const all = [
    ["book-open", pages.help, t("The guide of the studio"), t("What each screen is for, how to install it and what it needs.")],
    ["globe", pages.site, t("The site of ScrumIA"), t("What it is, how to begin, and all the modules.")],
    ["bug", pages.problem, t("Report a problem, or ask a question"), t("On GitHub, in public: leave out what is private to your project.")],
  ] as const;
  return (
    <ul className={css({ display: "grid", gap: "4" })}>
      {all.map(([icon, address, title, says]) => (
        <li key={address} className={css({ display: "flex", gap: "3", alignItems: "start" })}>
          <Icon name={icon} className={css({ flex: "none", mt: "1" })} />
          <div className={css({ maxWidth: "76ch" })}>
            <a {...outside(address)} className={link}>
              {title}
            </a>
            <p>{says}</p>
          </div>
        </li>
      ))}
    </ul>
  );
}

/** What one asks of a program before trusting it. Nothing here belongs to a project. */
export function AboutScreen() {
  const { data, error } = useQuery(aboutQueries.all());
  return (
    <>
      <Titled title={t("About")}>
        <Lead>{t("The window on a project's specs. It works on your files: no account, no server.")}</Lead>
      </Titled>
      {error && <p role="alert">{reason(error)}</p>}
      {data && (
        <>
          <Part sign="package" title={t("This version")}>
            <Row>
              <Logo className={large} />
              <div>
                <p data-version={data.version}>
                  <b>ScrumIA Studio {data.version}</b>
                </p>
                {data.dated && <Soft>{t("From the code of {day}", { day: dayOf(data.dated) })}</Soft>}
              </div>
            </Row>
            <Later versions={data.pages.versions} />
          </Part>
          <Part sign="life-buoy" title={t("Help")}>
            <Help pages={data.pages} />
          </Part>
          <Part sign="user" title={t("Who makes it")}>
            <p className={css({ maxWidth: "76ch" })}>
              {rich("ScrumIA is made and maintained by {name}, a freelance developer.", {
                name: (
                  <a {...outside(data.pages.developer)} className={link}>
                    Thibault Barske (tibs245)
                  </a>
                ),
              })}{" "}
              <a {...outside(data.pages.developer_site)} className={link}>
                {t("Their site")}
              </a>
            </p>
            <Soft measure>
              {t("An independent project, neither affiliated with Anthropic nor endorsed by it. Claude Code is a trademark of Anthropic.")}
            </Soft>
          </Part>
          <Part sign="scale" title={t("Licence and warranty")}>
            <Stack>
              <p className={css({ maxWidth: "76ch" })}>
                {t(
                  "Free and open source, under the MIT licence: use it, change it and share it, for work too, as long as its notice stays with it.",
                )}
              </p>
              <p className={css({ maxWidth: "76ch" })}>
                {t(
                  "It is provided as it is, without warranty of any kind. No result is promised, and its authors are not liable for what comes of its use. What your agents write stays yours to read and check.",
                )}
              </p>
              <p>
                <a {...outside(data.pages.licence)} className={link}>
                  {t("Read the licence")}
                </a>
                {" · "}
                <a {...outside(data.pages.source)} className={link}>
                  {t("Read the source")}
                </a>
              </p>
              <Soft measure>{t("This is a summary: only the text of the licence counts.")}</Soft>
            </Stack>
          </Part>
        </>
      )}
    </>
  );
}
