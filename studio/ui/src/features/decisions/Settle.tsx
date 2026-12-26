import { useForm } from "@tanstack/react-form";
import { css } from "styled-system/css";
import { t } from "~/lib/language";
import { answerOf } from "~/lib/model";
import { useSettle } from "~/lib/queries";
import { failed, say } from "~/lib/say";
import type { Decision } from "~/lib/types";
import { Button, decideBox, Input, radio, Textarea } from "~/ui/controls";
import { Fold } from "~/ui/Fold";
import { H2, Prose } from "~/ui/text";
import { forgetWords, offered, useInWords, wholly } from "./translation";

const OWN = "own-answer";
const answered = css({ display: "flex", alignItems: "center", gap: "3" });

export function Settle({ d }: { d: Decision }) {
  const inWords = useInWords();
  const settle = useSettle({
    onSuccess: () => {
      forgetWords(wholly(d));
      scrollTo(0, 0);
      say(t("Decided. The bricks it concerns may need rewording."));
    },
    onError: failed,
  });
  const form = useForm({
    defaultValues: { option: d.answer ?? "", own: d.answer === OWN ? (answerOf(d)?.text ?? "") : "", said: "" },
    onSubmit: ({ value: { option, own, said } }) => {
      if (!option || (option === OWN && !own.trim())) return say(t("Write your answer, or choose one of the others."));
      const text = option === OWN ? own : d.options.find((o) => o.name === option)?.text;
      settle.mutate({
        id: d.id,
        mark: d.mark,
        option,
        own: option === OWN ? own : "",
        said: said.trim() || `Chosen in the studio: ${text}`,
      });
    },
  });
  const body = (
    <form
      className={decideBox}
      data-decide=""
      onSubmit={(e) => {
        e.preventDefault();
        void form.handleSubmit();
      }}
    >
      {d.state !== "settled-by-person" && <H2>{t(d.state === "open" ? "Your decision" : "Confirm it, or choose otherwise")}</H2>}
      <form.Field name="option">
        {(option) => (
          <div role="radiogroup" aria-label={t("Answer")} className={css({ display: "grid", gap: "2" })}>
            {offered(d).map((o) => (
              <label key={o.name} className={answered} data-answered="">
                <input
                  type="radio"
                  name="option"
                  value={o.name}
                  className={radio}
                  checked={option.state.value === o.name}
                  onChange={() => option.handleChange(o.name)}
                />
                <span lang="">
                  <Prose>{inWords(o.text)}</Prose>
                  {inWords(o.text) !== o.text && (
                    <small data-written="" className={css({ display: "block", color: "text-soft" })}>
                      <Prose>{o.text}</Prose>
                    </small>
                  )}
                </span>
              </label>
            ))}
            <div className={answered}>
              <input
                type="radio"
                name="option"
                value={OWN}
                className={radio}
                aria-label={t("Another answer, written beside")}
                checked={option.state.value === OWN}
                onChange={() => option.handleChange(OWN)}
              />
              <form.Field name="own">
                {(own) => (
                  <Input
                    id="own"
                    aria-label={t("Another answer")}
                    placeholder={t("Another answer")}
                    value={own.state.value}
                    onChange={(e) => {
                      own.handleChange(e.currentTarget.value);
                      option.handleChange(OWN);
                    }}
                  />
                )}
              </form.Field>
            </div>
          </div>
        )}
      </form.Field>
      <label htmlFor="said">{t("Why this answer")}</label>
      <form.Field name="said">
        {(said) => (
          <Textarea
            id="said"
            rows={2}
            placeholder={t("Your reason, if you want to leave one")}
            value={said.state.value}
            onChange={(e) => said.handleChange(e.currentTarget.value)}
          />
        )}
      </form.Field>
      <div>
        <Button type="submit" look="decide" disabled={settle.isPending}>
          {t("Decide")}
        </Button>
      </div>
    </form>
  );
  // Once decided, the choice is what the page shows: changing it is one step away.
  return d.state === "settled-by-person" ? (
    <Fold title={t("Change your mind")} data-again="">
      {body}
    </Fold>
  ) : (
    body
  );
}
