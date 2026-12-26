import { plural, t } from "~/lib/language";
import { useProject } from "~/lib/model";
import { Part, Titled } from "~/ui/layout";
import { Go, Links } from "~/ui/links";
import { Missing } from "~/ui/Missing";
import { Id, Prose, Soft, Spec } from "~/ui/text";

/** A feature still written in the former format: one directory of files, read where it is. */
export function FormerScreen({ id }: { id: string }) {
  const m = useProject();
  const l = m.data.legacy.find((x) => x.id === id);
  if (!l) return <Missing id={id} />;
  return (
    <>
      <Titled title={<Spec>{l.title}</Spec>}>
        <Id>{l.id}</Id>
        <p lang="">
          <Prose>{l.brief}</Prose>
        </p>
        <Soft>
          {t("{words}, status {status}. Still one directory of files: it can be searched here, and read there.", {
            words: plural(l.words, "word"),
            status: l.status || "?",
          })}
        </Soft>
      </Titled>
      {l.links.length > 0 && (
        <Part sign="link" title={t("Its index names")}>
          <Links>
            {l.links.map((x) => (
              <li key={x}>
                <Go href={m.href(x)}>
                  <Spec>{m.title(x)}</Spec>
                </Go>
              </li>
            ))}
          </Links>
        </Part>
      )}
    </>
  );
}
