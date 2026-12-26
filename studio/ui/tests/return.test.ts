import { focusManager } from "@tanstack/react-query";
import { expect, test } from "vitest";
import { readAgainOnReturn } from "~/lib/queries";

test("coming back from a window beside this one reads the project again, once", () => {
  let reads = 0;
  readAgainOnReturn();
  const stop = focusManager.subscribe(() => reads++);
  window.dispatchEvent(new Event("focus"));
  document.dispatchEvent(new Event("visibilitychange"));
  expect(reads).toBe(1);
  stop();
});
