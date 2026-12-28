import { css } from "styled-system/css";
import { rich, t } from "~/lib/language";
import { fill } from "~/lib/model";
import type { Args, Fact } from "~/lib/types";
import { Tag } from "~/ui/Tag";
import { Id, Prose, Soft, Spec } from "~/ui/text";

/** A criterion written as given, when, then is read in three steps. */
export function Sentence({ f, args }: { f: Fact; args?: Args }) {
  const text = fill(f.text, args);
  if (f.view !== "Criteria")
    return (
      <p lang="" data-told="">
        <Prose>{text}</Prose>
      </p>
    );
  const [body = "", ...rest] = text.split(/ Test: /);
  const [when, then] = [body.indexOf(", when "), body.lastIndexOf(", then ")];
  const steps: [string, string][] | false = body.startsWith("Given ") &&
    when > 0 &&
    then > when && [
      ["Given", body.slice(6, when)],
      ["When", body.slice(when + 7, then)],
      ["Then", body.slice(then + 7)],
    ];
  return (
    <div className={css({ display: "grid", gap: "2" })} data-told="">
      {steps ? (
        <dl className={css({ display: "grid", gridTemplateColumns: "auto minmax(0, 1fr)", rowGap: "1", columnGap: "3" })}>
          {steps.map(([k, v]) => [
            <dt key={k} className={css({ fontWeight: "strong" })}>
              {t(k)}
            </dt>,
            <dd key={`${k}:`} lang="">
              <Prose>{v}</Prose>
            </dd>,
          ])}
        </dl>
      ) : (
        <p lang="">
          <Prose>{body}</Prose>
        </p>
      )}
      {rest.length > 0 && (
        <Soft>
          {rich("Test: {name}", {
            name: (
              <Spec>
                <Prose>{rest.join(" Test: ")}</Prose>
              </Spec>
            ),
          })}
        </Soft>
      )}
    </div>
  );
}
export const RuleId = ({ id, f }: { id: string; f: Fact }) => (
  <Id data-rule-id={`${id}.${f.name}`}>{[`${id}.${f.name}`, ...f.was].join("  ")}</Id>
);
export const ToRead = ({ old }: { old?: boolean }) => (old ? <Tag tone="waits">{t("Summary to read again")}</Tag> : null);
