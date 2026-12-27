import type { ListName } from "~/lib/model";
import type { View } from "~/lib/types";

/** What each part of a brick holds, said to whoever writes it: its name, what goes in it, and what adds one more. */
export const PARTS: Record<View, [name: string, says: string, more: string, one: string]> = {
  Why: ["Why", "Who it helps, and what goes wrong without it.", "Add a reason", "Reason"],
  Scope: ["Scope", "What is covered here, and what is left to others.", "Add a limit of the scope", "Limit of the scope"],
  Rules: ["Rules", "One rule, one sentence. Something one can check.", "Add a rule", "Rule"],
  Screen: ["Screen", "What the person sees, and where.", "Add something seen on screen", "Seen on screen"],
  Contract: ["Exchanges", "What this part and another one send each other.", "Add an exchange", "Exchange"],
  Data: ["Kept data", "What has to be remembered.", "Add something kept", "Kept data"],
  Technical: ["Technical", "How it is built, for those who build it.", "Add a technical point", "Technical point"],
  Criteria: ["Acceptance criteria", "How one sees that it works, on a real case.", "Add a criterion", "Acceptance criterion"],
  Sends: ["What is sent", "One line for each piece of information.", "Add something sent", "Sent"],
  Receives: ["What comes back", "One line for each piece of information.", "Add something that comes back", "Comes back"],
  Refusals: ["Why it may be refused", "Each reason, under a short name.", "Add a reason to refuse", "Reason to refuse"],
  Fields: ["What it holds", "One line for each piece of information.", "Add a field", "Field"],
  Values: ["Its only possible values", "Each value, and what it means.", "Add a value", "Value"],
};
/** What a line can be marked as. */
export const CASES: Partial<Record<View, [value: string, name: string][]>> = {
  Scope: [
    ["in", "Covered here"],
    ["out", "Left to others"],
  ],
  Criteria: [
    ["nominal", "Everything goes well"],
    ["limit", "At the limit, or something goes wrong"],
    ["a11y", "Accessibility"],
  ],
  Rules: [["essential", "Essential"]],
  Screen: [["a11y", "Accessibility"]],
};
export const EFFECTS: ["reads" | "changes", string][] = [
  ["reads", "It only reads"],
  ["changes", "It changes something"],
];
/** What adds one more to each list. */
export const ADDS: Record<Exclude<ListName, "Why">, string> = {
  Screen: "Add something seen on screen",
  Rules: "Add a rule",
  Constraints: "Add a constraint",
  Contract: "Add a contract or data",
  Criteria: "Add a criterion",
  Technical: "Add a technical point",
  Scope: "Add a limit of the scope",
};
