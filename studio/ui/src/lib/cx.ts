const joined = new Map<string, string>();
/** What a class decides: `hover:bg_accent` is `hover:bg`. An underscore between brackets belongs to a selector. */
function decides(name: string) {
  let depth = 0;
  for (let i = 0; i < name.length; i++) {
    if (name[i] === "[") depth++;
    else if (name[i] === "]") depth--;
    else if (name[i] === "_" && !depth) return name.slice(0, i);
  }
  return name;
}
/** Joins class names, the last one given winning. Panda's own `cx` keeps both of two rivals, and the order of
 * its sheet, which nobody chose, settles which one is seen. */
export function cx(...names: (string | false | null | undefined)[]) {
  const all = names.filter(Boolean).join(" ");
  const known = joined.get(all);
  if (known != null) return known;
  const out = [...new Map(all.split(/\s+/).map((n) => [decides(n), n])).values()].join(" ");
  joined.set(all, out);
  return out;
}
