import { rich, t } from "~/lib/language";
import { Titled } from "./layout";

export const Missing = ({ id }: { id: string }) => (
  <Titled title={t("Not here any more")}>
    <p>{rich("{name} is not in this project.", { name: <code>{id}</code> })}</p>
    <p>
      <a href="#/">{t("Back to the features")}</a>
    </p>
  </Titled>
);
