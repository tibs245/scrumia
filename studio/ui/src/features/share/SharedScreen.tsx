import { useQuery } from "@tanstack/react-query";
import { type ReactNode, useEffect } from "react";
import { SwitchTo } from "~/features/SwitchTo";
import { plural, rich, t } from "~/lib/language";
import { browse, linkQueries, useOpenProject, useReceive, workspaceQueries } from "~/lib/queries";
import { failed, say } from "~/lib/say";
import { reason } from "~/lib/told";
import type { Followed } from "~/lib/types";
import { AddProject } from "~/ProjectsScreen";
import { branchAt, hrefOf } from "~/router";
import { Button } from "~/ui/controls";
import { Part, Row, Titled } from "~/ui/layout";
import { Go } from "~/ui/links";
import { Id, None, Soft } from "~/ui/text";

const Named = ({ children }: { children: ReactNode }) => <b lang="">{children}</b>;
const AsItIsHere = ({ f }: { f: Followed }) => <Go href={hrefOf(f.at)}>{t("Open the page as it is here")}</Go>;

/** Nothing stands between the person and the page: they are on the right project and branch, up to date. */
const isReady = (f: Followed) => f.open && f.known && f.behind === 0 && (f.branch == null || f.branch === f.on);

function NotHere({ f }: { f: Followed }) {
  return (
    <>
      <Titled title={rich("Get {name} first", { name: <span lang="">{f.project}</span> })}>
        <Soft measure>{t("This link is about a project the studio never opened on this computer.")}</Soft>
      </Titled>
      <Part
        sign="cloud-download"
        title={t("Not on this computer yet?")}
        says={t("Copy it from its address, with the tool you use for that.")}
      >
        <Id>{f.address}</Id>
        <Row>
          <Button icon="external-link" onClick={() => browse(f.address).catch(failed)}>
            {t("See the project online")}
          </Button>
        </Row>
      </Part>
      <Part sign="folder-open" title={t("Already on this computer?")} says={t("Open its folder once: the link then leads to its page.")}>
        <AddProject />
      </Part>
    </>
  );
}

function Elsewhere({ f, none }: { f: Followed; none?: boolean }) {
  const open = useOpenProject({ onError: failed });
  return (
    <Titled title={t("This page is in another project")}>
      <Soft measure>
        {rich(none ? "The studio will show {name}." : "The studio will show {name} in place of the project on screen.", {
          name: <Named>{f.name}</Named>,
        })}
      </Soft>
      <Row>
        <Button look="go" icon="folder-open" disabled={open.isPending} onClick={() => open.mutate({ path: f.root! })}>
          {t("Open this project")}
        </Button>
      </Row>
    </Titled>
  );
}

function OtherBranch({ f }: { f: Followed }) {
  const work = useQuery(workspaceQueries.all());
  const branch = f.branch!;
  return (
    <Titled title={t("This page is on another branch")}>
      <Soft measure>
        {f.on
          ? rich("It was shared from {branch}, and you are on {on}.", { branch: <Named>{branch}</Named>, on: <Named>{f.on}</Named> })
          : rich("It was shared from {branch}.", { branch: <Named>{branch}</Named> })}
      </Soft>
      <Row>
        <SwitchTo name={branch} blocked={Boolean(work.data?.changed.length)} />
        <Go href={branchAt(branch)}>{t("See what it changes")}</Go>
        <AsItIsHere f={f} />
      </Row>
      {Boolean(work.data?.changed.length) && <Soft small>{t("Record your changes first: they would be left behind.")}</Soft>}
    </Titled>
  );
}

function Behind({ f }: { f: Followed }) {
  const receive = useReceive({ onSuccess: say, onError: failed });
  return (
    <Titled title={t("Something new was sent here")}>
      <Soft measure>
        {t("Receive it to see the page as it was shared with you.")} {plural(f.behind, "record to receive", "records to receive")}.
      </Soft>
      <Row>
        <Button look="go" icon="cloud-download" disabled={receive.isPending} onClick={() => receive.mutate()}>
          {t("Receive")}
        </Button>
        <AsItIsHere f={f} />
      </Row>
    </Titled>
  );
}

const Gone = ({ f }: { f: Followed }) => (
  <Titled title={t("This branch is not to be found")}>
    <Soft measure>{rich("{branch} was not sent, or was taken away once accepted.", { branch: <Named>{f.branch}</Named> })}</Soft>
    {f.offline && <None>{reason(f.offline)}</None>}
    <Row>
      <AsItIsHere f={f} />
    </Row>
  </Titled>
);

/** `none` is told, not asked here: reading a project that is not there takes this screen away, which would then ask again, without end. */
export function SharedScreen({ link, none }: { link: string; none?: boolean }) {
  const found = useQuery(linkQueries.follow(link));
  const f = found.data;
  const ready = f && !found.isFetching && isReady(f);
  // In place of this screen, so that going back does not come through here again.
  useEffect(() => {
    if (ready) location.replace(hrefOf(f.at));
  }, [ready, f]);
  if (found.error)
    return (
      <Titled title={t("This link leads nowhere")}>
        <p>{reason(found.error)}</p>
      </Titled>
    );
  if (!f || ready) return <Soft>{t("Following the link…")}</Soft>;
  if (!f.root) return <NotHere f={f} />;
  if (!f.open) return <Elsewhere f={f} none={none} />;
  if (!f.known) return <Gone f={f} />;
  return f.branch && f.branch !== f.on ? <OtherBranch f={f} /> : <Behind f={f} />;
}
