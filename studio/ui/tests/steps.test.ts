import { beforeEach, expect, test } from "vitest";
import { arrive, cameFrom, instead, startAgain, whatWasLeft } from "~/app/steps";

const heard = () => new Promise((done) => addEventListener("hashchange", done, { once: true }));
/** As the page does: told by the browser, one page at a time. */
async function moved(how: () => void) {
  const told = heard();
  how();
  await told;
  arrive();
}
const open = (href: string) =>
  moved(() => {
    location.hash = href;
  });

beforeEach(async () => {
  if (location.hash !== "#/") await open("#/");
  startAgain();
});

test("the way back is the page one comes from, and not the one above it", async () => {
  await open("#/todo");
  await open("#/brick/feature/map");
  expect(cameFrom()).toBe("#/todo");
  await moved(() => history.back());
  expect(location.hash).toBe("#/todo");
  expect(cameFrom()).toBe("#/");
});

test("a page gone back to is found as it was left, once", async () => {
  await open("#/todo");
  Object.assign(window, { scrollY: 640 });
  await open("#/decisions");
  Object.assign(window, { scrollY: 0 });
  expect(whatWasLeft()).toBeNull();
  await moved(() => history.back());
  expect(whatWasLeft()).toMatchObject({ scroll: 640 });
  expect(whatWasLeft()).toBeNull();
});

test("what was deleted is no page to go back to", async () => {
  await open("#/decisions");
  await open("#/decision/gone");
  await moved(() => instead("#/roadmap"));
  expect(cameFrom()).toBe("#/decisions");
});

test("another project starts with no way back into the former one", async () => {
  await open("#/brick/feature/map");
  await moved(startAgain);
  expect(cameFrom()).toBeNull();
});
