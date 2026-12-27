import { css } from "styled-system/css";
import { t } from "~/lib/language";
import { at, type Rule, useProject } from "~/lib/model";
import { Icon } from "~/ui/Icon";
import { DecisionLinks } from "~/ui/Standing";
import { Prose, Soft } from "~/ui/text";

/** Of the reasons a brick gives, those that say what its rules are there for. */
const PURPOSE = ["protects", "value", "serves"];

/** Why a rule exists: what was decided about it, else what its brick is there for, and that nobody wrote more. */
export function WhyRule({ r }: { r: Rule }) {
  const m = useProject();
  const decisions = m.data.decisions.filter((d) => !d.archived && d.about.includes(at(r)));
  const purpose = PURPOSE.map((name) => r.b.facts.find((f) => f.view === "Why" && f.name === name)).find(Boolean);
  const said = purpose && (m.summed(r.b, purpose)?.text ?? purpose.text);
  return (
    <div className={css({ display: "grid", gap: "2", maxWidth: "76ch" })} data-why-rule={decisions.length ? "decided" : "purpose"}>
      {decisions.length > 0 && (
        <>
          <p>{t("Because this was decided:")}</p>
          <DecisionLinks of={decisions} />
        </>
      )}
      {said && (
        <p className={css({ display: "flex", gap: "2" })}>
          <Icon name="target" className={css({ mt: "0.2em", color: "text-soft" })} />
          <span>
            <b>{r.b.kind === "feature" ? t("The aim of the feature:") : t("What it is there for:")}</b>{" "}
            <span lang="">
              <Prose>{said}</Prose>
            </span>
          </span>
        </p>
      )}
      {!decisions.length && <Soft small>{t("Nobody has written a reason for this rule alone.")}</Soft>}
    </div>
  );
}
