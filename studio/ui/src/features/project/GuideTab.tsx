import { useRef, useState } from "react";
import { css, cva } from "styled-system/css";
import { tabAt, told } from "~/features/offers";
import { cx } from "~/lib/cx";
import { number, t } from "~/lib/language";
import { useProject } from "~/lib/model";
import { say } from "~/lib/say";
import { Button, Group as Choices, LinkButton } from "~/ui/controls";
import { Icon } from "~/ui/Icon";
import { Part, Row, Stack, surface } from "~/ui/layout";
import { OriginTag } from "~/ui/Marks";
import { Soft } from "~/ui/text";
import { type Command, commandsOf, copied, GROUPS, type Group, groupsIn, pick, STEPS } from "./guide";

const line = css({
  display: "grid",
  gridTemplateColumns: "minmax(0, 4fr) minmax(0, 5fr) 14rem auto",
  alignItems: "center",
  gap: "4",
  py: "3",
  px: "4",
  _tight: { gridTemplateColumns: "minmax(0, 1fr) auto", gap: "3", "& > :nth-child(-n+2)": { gridColumn: "1 / -1" } },
});
const typed = css({
  py: "2",
  px: "3",
  border: "1px solid",
  borderColor: "border",
  borderRadius: "sm",
  bg: "surface-sunken",
  "& i": { display: "inline-block", fontStyle: "normal", color: "text-soft" },
});

function CommandLine({ command }: { command: Command }) {
  const { offer, run } = command;
  const written = useRef<HTMLSpanElement>(null);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(copied(command));
      say(t("{command} is copied. Paste it in Claude Code.", { command: run }));
    } catch {
      if (written.current) getSelection()?.selectAllChildren(written.current);
      say(t("Copying was refused here. The text is selected: copy it with the keyboard."));
    }
  };
  return (
    <div className={line} data-command={run}>
      <b>{told(offer, command.says)}</b>
      <code className={typed}>
        <span ref={written}>{run}</span>
        {command.with && (
          <>
            {" "}
            <i>{told(offer, command.with)}</i>
          </>
        )}
      </code>
      <OriginTag module={offer.module} className={css({ justifySelf: "start" })} />
      <Button look="chip" icon="copy" aria-label={t("Copy {command}", { command: run })} onClick={() => void copy()} data-copy="">
        {t("Copy")}
      </Button>
    </div>
  );
}
const Lines = ({ commands }: { commands: Command[] }) => (
  <ul className={cx(surface, css({ "& > li + li": { borderTop: "1px solid", borderTopColor: "border" } }))}>
    {commands.map((c) => (
      <li key={`${c.offer.module} ${c.run}`}>
        <CommandLine command={c} />
      </li>
    ))}
  </ul>
);

const step = cva({
  base: {
    display: "grid",
    gridTemplateColumns: "minmax(0, 1fr)",
    alignContent: "start",
    gap: "2",
    p: "3",
    border: "2px solid",
    borderColor: "var(--actor)",
    borderRadius: "md",
    bg: "surface",
    textAlign: "left",
    cursor: "pointer",
    "& > span:last-child": { color: "text-soft" },
    _expanded: { bg: "var(--actor-surface)", "& [data-turns]": { transform: "rotate(90deg)" } },
  },
  variants: {
    who: {
      you: { "--actor": "var(--human)", "--actor-surface": "var(--human-surface)" },
      agent: { "--actor": "var(--agent)", "--actor-surface": "var(--agent-surface)" },
    },
  },
});
const actor = css({
  display: "flex",
  alignItems: "center",
  gap: "2",
  color: "var(--actor)",
  fontWeight: "strong",
  fontSize: "sm",
  "& [data-turns]": { display: "grid", marginInlineStart: "auto", transition: "transform var(--dur-1) var(--ease-move)" },
});

function ToDo({ at, commands }: { at: (typeof STEPS)[number]; commands: Command[] }) {
  const found = at.by ? pick(commands, at.by.module, at.by.runs) : [];
  if (at.todo) return <p>{t(at.todo)}</p>;
  if (found.length) return <Lines commands={found} />;
  return (
    <Row>
      <span>{t("No module does this here.")}</span>
      {at.by && (
        <LinkButton look="chip" icon="store" href={tabAt("browse", at.by.module)}>
          {t("See {module}", { module: at.by.module })}
        </LinkButton>
      )}
    </Row>
  );
}

/** The opened step takes a whole row under its own; the steps after it fill the row it left (`dense`). */
function Way({ commands }: { commands: Command[] }) {
  const [open, setOpen] = useState<number | null>(null);
  return (
    <ol
      className={css({
        display: "grid",
        gridTemplateColumns: "repeat(auto-fit, minmax(145px, 1fr))",
        gridAutoFlow: "dense",
        gap: "3",
        _tight: { gridTemplateColumns: "minmax(0, 1fr)" },
      })}
    >
      {STEPS.map((s, i) => {
        const n = i + 1;
        const shown = open === n;
        return (
          <li key={s.title} className={css({ display: "contents" })}>
            <button
              type="button"
              className={step({ who: s.who })}
              aria-expanded={shown}
              aria-controls={shown ? `step-${n}` : undefined}
              onClick={() => setOpen(shown ? null : n)}
              data-step={n}
            >
              <span className={actor}>
                <Icon name={s.who === "you" ? "user" : "bot"} />
                {s.who === "you" ? t("You") : t("Agent")}
                <span data-turns="">
                  <Icon name="chevron-right" />
                </span>
              </span>
              <b>
                {n}. {t(s.title)}
              </b>
              <span>{t(s.says)}</span>
            </button>
            {shown && (
              <div id={`step-${n}`} className={css({ gridColumn: "1 / -1", minWidth: "0", py: "2" })}>
                <ToDo at={s} commands={commands} />
              </div>
            )}
          </li>
        );
      })}
    </ol>
  );
}

/** What to do with the modules of this project, for who does not know their commands. */
export function GuideTab() {
  const { data } = useProject();
  const [group, setGroup] = useState<Group | null>(null);
  const commands = commandsOf(data.offers, data.folders);
  const author = pick(commands, "scrumia-core", ["scrumia-author"]);
  return (
    <>
      <Part sign="route" title={t("From the idea to the merge")} says={t("Open a step to see what to do.")}>
        <Way commands={commands} />
      </Part>
      {commands.length > 0 && (
        <Part sign="square-terminal" title={t("I want to…")} says={t("The commands your modules offer")}>
          <Choices label={t("I want to…")}>
            <Button look="chip" on={!group} onClick={() => setGroup(null)}>
              {t("All {n}", { n: number(commands.length) })}
            </Button>
            {groupsIn(commands).map((g) => (
              <Button key={g} look="chip" on={g === group} onClick={() => setGroup(g)}>
                {t(GROUPS[g])}
              </Button>
            ))}
          </Choices>
          <Lines commands={group ? commands.filter((c) => c.group === group) : commands} />
        </Part>
      )}
      <Part sign="life-buoy" title={t("Something missing?")}>
        <Row>
          <span>{t("A module may already do it.")}</span>
          <LinkButton look="chip" icon="store" href={tabAt("browse")}>
            {t("Browse the modules")}
          </LinkButton>
        </Row>
        {author.length > 0 && (
          <Stack>
            <Soft>{t("Or have your own written: say what you need.")}</Soft>
            <Lines commands={author} />
          </Stack>
        )}
      </Part>
    </>
  );
}
