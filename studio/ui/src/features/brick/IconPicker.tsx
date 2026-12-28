import { t } from "~/lib/language";
import { useProject } from "~/lib/model";
import { useGiveIcon } from "~/lib/queries";
import { failed, say } from "~/lib/say";
import type { Brick } from "~/lib/types";
import { live } from "~/lib/window";
import { Pictures } from "~/ui/Pick";
import { Soft } from "~/ui/text";

/** Only the pictures nobody carries: two bricks with the same one could not be told apart. */
export function IconPicker({ b }: { b: Brick }) {
  const { data } = useProject();
  const give = useGiveIcon({ onSuccess: () => say(t("Its icon is changed, for everyone who opens this project.")), onError: failed });
  if (!live || b.module) return null;
  const taken = new Set(data.bricks.filter((x) => !x.module && x.id !== b.id).map((x) => x.icon));
  return (
    <Pictures
      title={t("Change its icon")}
      now={b.icon}
      without={taken}
      note={<Soft>{t("The choice holds for the whole project. Icons other bricks carry are left out.")}</Soft>}
      onPick={(icon) => give.mutate({ id: b.id, icon })}
    />
  );
}
