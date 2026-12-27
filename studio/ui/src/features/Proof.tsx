import { css } from "styled-system/css";
import { cx } from "~/lib/cx";
import { t, worded } from "~/lib/language";
import { isProvable, type Rule, ruleHref, useProject } from "~/lib/model";
import { Icon } from "~/ui/Icon";
import { Prose } from "~/ui/text";
import { WhyRule } from "./WhyRule";

const list = css({ display: "grid", gap: "1", mt: "1", pl: "3", borderLeft: "2px solid", borderLeftColor: "border", fontSize: "sm" });
const quiet = css({ display: "inline-flex", gap: "2", minHeight: "6", lineHeight: "snug", _hover: { color: "accent" } });

/** One sentence of the specs, which opens on all there is to know of it. */
export function RuleLink({ r, className }: { r: Rule; className?: string }) {
  const m = useProject();
  const short = m.summed(r.b, r.f);
  return (
    <a href={ruleHref(r)} className={cx(quiet, className)} lang="" data-to-rule={`${r.b.id}.${r.f.name}`}>
      <Icon name={r.f.view === "Criteria" ? "clipboard-check" : "list-checks"} className={css({ mt: "0.2em", color: "text-soft" })} />
      <span>{short ? <Prose>{short.text}</Prose> : worded(r.f.name)}</span>
    </a>
  );
}

/** Under a criterion, the rules it proves; under a rule, the criteria that prove it. */
export function Proofs({ r }: { r: Rule }) {
  const m = useProject();
  const checks = r.f.view === "Criteria";
  const all = checks ? m.proven(r) : m.proofs(r);
  return (
    <>
      {isProvable(r.f) && (
        <div>
          <b className={css({ fontSize: "sm" })}>{t("Why it exists")}</b>
          <WhyRule r={r} />
        </div>
      )}
      {all.length > 0 && (
        <div data-proofs="">
          <b className={css({ fontSize: "sm" })}>{checks ? t("What it proves") : t("What proves it")}</b>
          <ul className={list}>
            {all.map((x) => (
              <li key={`${x.b.id}.${x.f.name}`}>
                <RuleLink r={x} />
              </li>
            ))}
          </ul>
        </div>
      )}
      {(checks || isProvable(r.f)) && (
        <a href={ruleHref(r)} className={css({ fontSize: "sm", width: "fit-content" })} data-about-rule="">
          {checks ? t("All about this criterion") : t("All about this rule")}
        </a>
      )}
    </>
  );
}
