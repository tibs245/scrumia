import { t } from "~/lib/language";
import { useSwitchBranch } from "~/lib/queries";
import { failed, say } from "~/lib/say";
import { Button } from "~/ui/controls";

/** Changing branch replaces the files: what is not recorded must be, before. */
export function SwitchTo({ name, blocked }: { name: string; blocked: boolean }) {
  const change = useSwitchBranch({ onSuccess: say, onError: failed });
  return (
    <Button
      disabled={change.isPending || blocked}
      title={blocked ? t("Record your changes first: they would be left behind.") : undefined}
      onClick={() => change.mutate({ name })}
    >
      {t("Work on this one")}
    </Button>
  );
}
