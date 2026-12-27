import { css } from "styled-system/css";
import { brickChoice, Labelled, madeChoices, making, Words } from "~/features/bits";
import { type Draft, idOf } from "~/features/draft";
import { nameOf } from "~/features/fieldTypes";
import { t } from "~/lib/language";
import { useProject } from "~/lib/model";
import type { Shape } from "~/lib/types";
import { Button, Group, Select } from "~/ui/controls";
import { Row, Stack } from "~/ui/layout";
import { Mark } from "~/ui/Marks";
import { Soft, Spec } from "~/ui/text";
import { Choose } from "./Choose";
import { ALONE, hasLimits, type Typed } from "./types";

const KINDS: Exclude<Typed["is"], "">[] = [
  "text",
  "integer",
  "decimal",
  "boolean",
  "date",
  "time",
  "datetime",
  "identifier",
  "choice",
  "data",
  "list",
];
const word = (is: Shape["is"]) => (is === "integer" ? t("Whole number") : nameOf({ is } as Shape));
const small = css({ maxWidth: "18ch" });

function WhichData({
  value,
  all,
  onPick,
  onMake,
}: {
  value: string;
  all: Draft[];
  onPick: (id: string) => void;
  onMake: (title: string) => void;
}) {
  const m = useProject();
  const known = m.bricks.get(value);
  const made = all.find((d) => idOf(d) === value);
  const options = [
    ...m.data.bricks.filter((b) => b.kind === "data").map((b) => brickChoice(m, b, t("Already there"))),
    ...madeChoices(all, ["data"], t("Already there")),
  ];
  return (
    <Stack gap={2}>
      {(known || made) && (
        <span className={css({ display: "inline-flex", alignItems: "center", gap: "2" })}>
          <Mark b={(known ?? made)!} />
          <Spec>{known ? m.title(known.id) : made!.title}</Spec>
        </span>
      )}
      <Choose
        says={value ? t("Choose another data") : t("Which data")}
        hint={t("A basket, an address…")}
        all={options}
        makes={making(["data"])}
        onPick={onPick}
        onMake={(_, words) => onMake(words)}
      />
    </Stack>
  );
}

/** What a value can be, and its limits: nobody building it should have to guess one. */
export function TypePicker({
  value: x,
  all,
  onChange,
  onMakeData,
  field,
}: {
  value: Typed;
  all: Draft[];
  onChange: (x: Typed) => void;
  onMakeData: (title: string) => void;
  /** A field of something, which may be missing or have to be unique. A value on its own may not. */
  field: boolean;
}) {
  const set = (more: Partial<Typed>) => onChange({ ...x, ...more });
  const ofData = !x.of || !Object.values(ALONE).includes(x.of);
  const counted = x.is === "text" || x.is === "list";
  return (
    <Stack>
      <Select label={t("Type")} value={x.is} onChange={(e) => set({ is: e.currentTarget.value as Typed["is"], of: "" })} data-type="">
        <option value="">{t("Not chosen")}</option>
        {KINDS.filter((k) => field || (k !== "data" && k !== "list")).map((k) => (
          <option key={k} value={k}>
            {word(k)}
          </option>
        ))}
      </Select>
      {x.is === "list" && (
        <Select
          label={t("A list of")}
          value={ofData ? "data" : x.of}
          onChange={(e) => set({ of: e.currentTarget.value === "data" ? "" : e.currentTarget.value })}
        >
          <option value="data">{t("Another data")}</option>
          {Object.entries(ALONE).map(([is, text]) => (
            <option key={is} value={text}>
              {word(is as Shape["is"])}
            </option>
          ))}
        </Select>
      )}
      {(x.is === "data" || (x.is === "list" && ofData)) && (
        <WhichData value={x.of} all={all} onPick={(of) => set({ of })} onMake={onMakeData} />
      )}
      {hasLimits(x) && (
        <Row className={css({ alignItems: "end" })}>
          <Labelled says={x.is === "text" ? t("Characters, at least") : counted ? t("How many, at least") : t("Smallest")}>
            <Words className={small} inputMode="decimal" value={x.min} onType={(min) => set({ min })} data-min="" />
          </Labelled>
          <Labelled says={x.is === "text" ? t("Characters, at most") : counted ? t("How many, at most") : t("Largest")}>
            <Words className={small} inputMode="decimal" value={x.max} onType={(max) => set({ max })} data-max="" />
          </Labelled>
          {x.is === "decimal" && (
            <Labelled says={t("Digits after the point")}>
              <Words className={small} inputMode="numeric" value={x.decimals} onType={(decimals) => set({ decimals })} />
            </Labelled>
          )}
        </Row>
      )}
      {x.is === "choice" && (
        <Labelled says={t("Its only possible values")} note={t("In small letters, separated by commas.")}>
          <Words value={x.among} spellCheck={false} onType={(among) => set({ among })} placeholder="paid, cancelled" />
        </Labelled>
      )}
      {x.is === "datetime" && <Soft small>{t("It always comes with its time zone.")}</Soft>}
      {field && x.is && (
        <Group label={t("What it asks for")}>
          <Button look="chip" on={x.optional} onClick={() => set({ optional: !x.optional })}>
            {t("Optional")}
          </Button>
          <Button look="chip" icon="key" on={x.unique} onClick={() => set({ unique: !x.unique })}>
            {t("Never twice the same")}
          </Button>
        </Group>
      )}
    </Stack>
  );
}
