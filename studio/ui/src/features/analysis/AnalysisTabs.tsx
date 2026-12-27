import { Tabs } from "~/features/Heading";
import { measuredIn } from "~/lib/maturity";
import { useProject } from "~/lib/model";

/** One view needs no tabs: the second is there only when the project asked for it. */
export function AnalysisTabs({ here }: { here: "weight" | "risks" }) {
  if (!measuredIn(useProject().data)) return null;
  return (
    <Tabs
      all={[
        { name: "What each feature weighs", icon: "weight", href: "#/analysis", here: here === "weight" },
        { name: "Risk analysis", icon: "gauge", href: "#/risks", here: here === "risks" },
      ]}
    />
  );
}
