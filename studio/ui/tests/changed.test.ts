import { expect, test } from "vitest";
import { changed } from "../src/lib/changed";

const told = (was: string | null, now: string) => changed(was, now).map((l) => `${{ same: " ", new: "+", gone: "-" }[l.is]}${l.text}`);

test("says what moved, and leaves the rest as it is", () => {
  expect(told("a\nb\nc\n", "a\nx\ny\nc\n")).toEqual([" a", "-b", "+x", "+y", " c"]);
  expect(told("a\n", "a\na\n")).toEqual([" a", "+a"]);
  expect(told("a\nb\n", "a\n")).toEqual([" a", "-b"]);
});
test("a script nobody saw before is shown whole, with nothing marked", () => {
  expect(told(null, "a\nb\n")).toEqual([" a", " b"]);
});
