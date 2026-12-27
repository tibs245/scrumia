import { css } from "styled-system/css";
import { plural, rich, t } from "~/lib/language";
import { useProject } from "~/lib/model";
import { say } from "~/lib/say";
import type { Clash, Workspace } from "~/lib/types";
import { Button, decideBox } from "~/ui/controls";
import { Icon } from "~/ui/Icon";
import { Row } from "~/ui/layout";
import { H2, Soft } from "~/ui/text";
import { FileNamed } from "./FileNamed";

/** What an agent is asked: to show before choosing, whatever the two sides are. */
export function clashRequest(c: Clash, w: Workspace) {
  const files = c.files.map((f) => `- ${f}`).join("\n");
  const sides = c.with
    ? t("On this project, the branch `{mine}` and {theirs} wrote the same lines differently in these files:", {
        mine: w.branch ?? "",
        theirs: c.shared ? t("what others sent to it (`{name}`)", { name: `origin/${c.with}` }) : `\`${c.with}\``,
      })
    : t("On this project, two versions are being joined, and these files are left to settle:");
  return [
    sides,
    files,
    [
      t("Do not choose alone. For each place, show me the two texts side by side, and say in plain words what each protects."),
      t("Then propose one text, or both when they do not contradict each other, and wait for my answer."),
      c.with ? t("Join the two sides with what I chose, without rewriting or forcing anything.") : t("Then finish joining the two sides."),
      t("At the end, run the checks of the project (`scrumia-spec check` for the specs) and tell me what changed."),
    ].join("\n"),
  ].join("\n\n");
}

function One({ c, w }: { c: Clash; w: Workspace }) {
  const m = useProject();
  const text = clashRequest(c, w);
  const name = <b lang="">{c.with}</b>;
  const copy = () =>
    navigator.clipboard.writeText(text).then(
      () => say(t("The request is copied. Paste it to your agent.")),
      () => say(t("Copying was refused here.")),
    );
  return (
    <section className={decideBox} data-clash={c.with ?? ""} aria-label={t("Two versions disagree")}>
      <H2 className={css({ display: "flex", alignItems: "center", gap: "2" })}>
        <Icon name="git-merge" />
        {t("Two versions disagree")}
      </H2>
      <p>
        {!c.with
          ? t("Joining them has begun. Someone still has to choose in {files}.", { files: plural(c.files.length, "file") })
          : c.shared
            ? rich("You and someone else wrote the same lines differently on {name}.", { name })
            : rich("Your branch and {name} wrote the same lines differently.", { name })}
      </p>
      <ul className={css({ display: "grid", gap: "2" })}>
        {c.files.map((f) => (
          <li key={f}>
            <FileNamed path={f} m={m} />
          </li>
        ))}
      </ul>
      <Row>
        <Button look="go" icon="copy" onClick={copy}>
          {t("Copy the request for an agent")}
        </Button>
        <Soft small>{t("It will show you both texts and wait for your choice. Nothing is lost meanwhile.")}</Soft>
      </Row>
    </section>
  );
}

export const Clashes = ({ w }: { w: Workspace }) => w.clashes.map((c) => <One key={`${c.with} ${c.shared}`} c={c} w={w} />);
