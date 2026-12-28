import { expect, test } from "vitest";
import { asked, closest, corrected, passage, stem } from "~/lib/closeness";

const names = ["Qui peut approuver une proposition ?", "Le studio : contrats et données", "Les contrôles avant fusion"].map((name) => ({
  name,
  around: name.startsWith("Qui") ? "Un agent peut-il valider une idée à ma place ?" : "",
}));
const found = (text: string) => closest(asked(text), names, 3).map((x) => x.name);

test("a question typed as one says it finds the decision asked in other words", () => {
  expect(found("qui valide")).toEqual([names[0]!.name]);
  expect(found("QUI VALIDE les idées ?")).toEqual([names[0]!.name]);
});
test("another ending is the same word, another word is not", () => {
  expect(stem("valide")).toBe(stem("validation"));
  expect(stem("fusionner")).toBe(stem("fusion"));
  expect(found("controler")).toEqual([names[2]!.name]);
  expect(found("contrat")).toEqual([names[1]!.name]);
});
test("small words count only when there is nothing else", () => {
  expect(asked("où est la fusion")).toEqual(["fusion"]);
  expect(asked("pour qui")).toEqual(["pour", "qui"]);
});
test("a word mistyped becomes the nearest one written, and a word known is left alone", () => {
  const known = new Set(["fusion", "branche", "proposition"]);
  expect(corrected(["fuison", "brnache", "propositon", "fusions"], known)).toEqual(["fusion", "branche", "proposition", "fusions"]);
  expect(corrected(["dyslexie", "abc"], known)).toEqual(["dyslexie", "abc"]);
});
test("what answers is a whole sentence", () => {
  expect(passage(["merge"], "It starts here. See `a.md` before a merge, always. It ends.")).toBe("See `a.md` before a merge, always.");
});
