import { type ReactNode, useState } from "react";
import { css } from "styled-system/css";
import { t } from "~/lib/language";
import { HUES } from "~/lib/preferences";
import { ICONS } from "~/lib/window";
import { Button } from "./controls";
import { Fold } from "./Fold";
import { Icon } from "./Icon";

export const Choices = ({ label, children }: { label: string; children: ReactNode }) => (
  <div role="group" aria-label={label} className={css({ display: "flex", flexWrap: "wrap", gap: "1" })}>
    {children}
  </div>
);
export const Hues = ({
  label,
  now,
  among = Object.keys(HUES),
  onPick,
}: {
  label: string;
  now: string;
  among?: string[];
  onPick: (hue: string) => void;
}) => (
  <Choices label={label}>
    {among.map((hue) => (
      <Button
        key={hue}
        look="square"
        on={now === hue}
        data-hue={hue}
        title={t(HUES[hue]!)}
        aria-label={t(HUES[hue]!)}
        onClick={() => onPick(hue)}
      >
        <span className={css({ flex: "none", width: "6", height: "6", borderRadius: "pill", bg: "var(--hue)" })} />
      </Button>
    ))}
  </Choices>
);
/** Four hundred pictures: drawn only once someone wants them. */
export function Pictures({
  title,
  now,
  without,
  note,
  onPick,
}: {
  title: string;
  now: string | null;
  without?: Set<string | null>;
  note?: ReactNode;
  onPick: (icon: string) => void;
}) {
  const [open, setOpen] = useState(false);
  return (
    <Fold title={title} data-pictures="" onToggle={(e) => setOpen(e.currentTarget.open)}>
      {note}
      {open && (
        <div className={css({ maxHeight: "260px", mt: "2", overflowY: "auto" })}>
          <Choices label={title}>
            {Object.keys(ICONS)
              .filter((n) => !without?.has(n))
              .map((n) => (
                <Button key={n} look="square" on={n === now} title={n} aria-label={n} onClick={() => onPick(n)}>
                  <Icon name={n} />
                </Button>
              ))}
          </Choices>
        </div>
      )}
    </Fold>
  );
}
