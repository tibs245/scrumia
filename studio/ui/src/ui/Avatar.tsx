import { useState } from "react";
import { css } from "styled-system/css";
import { t } from "~/lib/language";
import { live } from "~/lib/window";

const round = css({
  display: "inline-grid",
  placeItems: "center",
  flex: "none",
  width: "26px",
  height: "26px",
  borderRadius: "pill",
  overflow: "hidden",
  bg: "human-surface",
  color: "human",
  fontSize: "xs",
  fontWeight: "strong",
  textTransform: "uppercase",
});

/** The picture of a GitHub account; its first letters until it is there, and in the
 * exported page, which asks nothing of the network. */
export function Avatar({ login }: { login: string }) {
  const [there, setThere] = useState(false);
  return (
    <span className={round} aria-hidden="true">
      {!there && login.slice(0, 2)}
      {live && (
        <img
          src={`https://github.com/${encodeURIComponent(login)}.png?size=64`}
          alt=""
          referrerPolicy="no-referrer"
          onLoad={() => setThere(true)}
          style={{ width: "100%", height: "100%", display: there ? "block" : "none" }}
        />
      )}
    </span>
  );
}

export const Person = ({ login }: { login: string }) => (
  <span className={css({ display: "inline-flex", alignItems: "center", gap: "2", whiteSpace: "nowrap" })}>
    <Avatar login={login} />
    <span lang="">{login}</span>
  </span>
);

/** Whom an answer is asked of. Nobody named: nothing is said, anyone may answer. */
export const AskedOf = ({ people }: { people: string[] }) =>
  people.length > 0 && (
    <p
      className={css({ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "2", color: "text-soft" })}
      data-asked={people.join(" ")}
    >
      {t("Asked of")}
      {people.map((p) => (
        <Person key={p} login={p} />
      ))}
    </p>
  );
