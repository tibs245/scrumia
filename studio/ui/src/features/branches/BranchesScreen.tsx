import { useQuery } from "@tanstack/react-query";
import { openStart } from "~/features/StartBranch";
import { t } from "~/lib/language";
import { branchQueries, workspaceQueries } from "~/lib/queries";
import { reason } from "~/lib/told";
import { Button } from "~/ui/controls";
import { Lead, Part, Titled } from "~/ui/layout";
import { None, Soft } from "~/ui/text";
import { Clashes } from "./Clashes";
import { Folders } from "./Folders";
import { Moves } from "./Moves";
import { Tree } from "./Tree";

export function BranchesScreen() {
  const work = useQuery(workspaceQueries.all());
  const all = useQuery({ ...branchQueries.all(), enabled: work.data?.git === true });
  const title = (
    <Titled title={t("Branches")}>
      <Lead>
        {t(
          "A branch is a copy where one can work without disturbing anyone. What it changes reaches the others only once it is proposed and accepted.",
        )}
      </Lead>
    </Titled>
  );
  const w = work.data;
  if (work.error)
    return (
      <>
        {title}
        <None>{reason(work.error)}</None>
      </>
    );
  if (!w)
    return (
      <>
        {title}
        <Soft>{t("Reading the branches…")}</Soft>
      </>
    );
  if (!w.git)
    return (
      <>
        {title}
        <None>{t("This project is not kept in git, so it has no branch.")}</None>
      </>
    );
  return (
    <>
      {title}
      <Clashes w={w} />
      <Moves key={w.branch} w={w} all={all.data ?? []} />
      <Part
        sign="list-tree"
        title={t("All the branches")}
        n={all.data?.length}
        says={t("Each under the one it grew from. As last received.")}
        action={
          <Button look="go" icon="git-branch-plus" onClick={openStart} data-start="">
            {t("Start a branch")}
          </Button>
        }
      >
        {all.error && <None>{reason(all.error)}</None>}
        {all.data && <Tree all={all.data} w={w} />}
      </Part>
      <Folders />
    </>
  );
}
