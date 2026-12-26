import { expect, test } from "vitest";
import { hrefOf, routeOf } from "~/app/router";
import { blocks, contents, spans } from "~/features/documentation/parse";

test("an address comes back as it was given", () => {
  expect(routeOf(hrefOf("area/Le projet & ses règles"))).toEqual({ screen: "area", rest: "Le projet & ses règles" });
  expect(routeOf("")).toEqual({ screen: "", rest: "" });
});

test("the first title is the one of the screen, the others make the contents", () => {
  expect(contents("# Guide\n\n## First\n\ntext\n\n## Second\n", "Guide")).toHaveLength(2);
});

test("a fence keeps its lines, whatever they look like", () => {
  expect(blocks("```\n# not a title\n- not a list\n```\n", "Guide")).toEqual([{ is: "code", text: "# not a title\n- not a list" }]);
});

test("a line reads whole, its marks taken off", () => {
  expect(spans("Run `npm test` **now**.")).toEqual(["Run ", { is: "code", text: "npm test" }, " ", { is: "strong", of: ["now"] }, "."]);
});

test("a fence that never ends does not hang the page", () => {
  expect(blocks("```\nleft open", "Guide")).toEqual([{ is: "code", text: "left open" }]);
});
