/** Only what guides use of Markdown: a page is read into blocks, and a line into spans. */
export type Span =
  | string
  | { is: "code"; text: string }
  | { is: "strong"; of: Span[] }
  | { is: "em"; of: Span[] }
  | { is: "link"; href: string; of: Span[]; named: boolean };
export type Block =
  | { is: "code" | "text"; text: string }
  | { is: "rule" }
  | { is: "title"; level: number; text: string }
  | { is: "quote"; of: Block[] }
  | { is: "list"; start: number | null; items: Block[][] }
  | { is: "table"; head: string[]; rows: string[][] };

export const slug = (title: string) =>
  title
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, "-")
    .replace(/^-|-$/g, "");
const plain = (all: Span[]): string => all.map((x) => (typeof x === "string" ? x : "text" in x ? x.text : plain(x.of))).join("");
/** The second-level titles, for the table of contents. */
export const contents = (text: string, title: string) =>
  blocks(text, title).flatMap((b) => (b.is === "title" && b.level === 2 ? [{ slug: slug(b.text), text: plain(spans(b.text)) }] : []));

const FOUND =
  /(`+)(.+?)\1(?!`)|\*\*(.+?)\*\*|(?<![\w*])[*_](?![\s*_])([^*_]+?)[*_](?![\w*])|!?\[((?:`[^`]*`|[^\]`])*)\]\(([^)\s]+)[^)]*\)|<(https?:[^>\s]+)>|\\([!-/:-@[-`{-~])/;
export function spans(text: string): Span[] {
  const out: Span[] = [];
  for (let m = FOUND.exec(text); m; text = text.slice(m.index + m[0].length), m = FOUND.exec(text)) {
    out.push(text.slice(0, m.index));
    const [, , code, strong, em, label, href, bare, escaped] = m;
    if (code != null) out.push({ is: "code", text: code.trim() });
    else if (strong != null) out.push({ is: "strong", of: spans(strong) });
    else if (em != null) out.push({ is: "em", of: spans(em) });
    else if (escaped != null) out.push(escaped);
    else if (bare != null) out.push({ is: "link", href: bare, of: [bare], named: false });
    else if (href != null) out.push({ is: "link", href, of: label === href ? [href] : spans(label ?? ""), named: label !== href });
  }
  return [...out, text];
}

const ITEM = /^(\s*)([-*+]|\d+[.)])(\s+)(.*)$/;
const cells = (l: string) =>
  l
    .trim()
    .replace(/^\||\|$/g, "")
    .split(/(?<!\\)\|/)
    .map((c) => c.trim().replaceAll("\\|", "|"));
const isRule = (l = "") => /^\s*\|?\s*:?-+:?\s*(\|\s*:?-+:?\s*)*\|?\s*$/.test(l) && l.includes("|");
const isTable = (lines: string[], i: number) => lines[i]!.includes("|") && isRule(lines[i + 1]);
const starts = (lines: string[], i: number) => /^\s*(```|~~~|#{1,6}\s|>)/.test(lines[i]!) || ITEM.test(lines[i]!) || isTable(lines, i);
const indent = (l: string) => l.search(/\S/);

/** One item of a list: its first line, then all that is written under it, brought back to the margin. */
function item(lines: string[], from: number, m: RegExpExecArray): [inner: string[], next: number] {
  const margin = m[1]!.length;
  const deep = margin + m[2]!.length + Math.min(m[3]!.length, 4);
  const inner = [m[4]!];
  let i = from + 1;
  for (; i < lines.length; i++) {
    const line = lines[i]!;
    const at = indent(line);
    if (at >= deep || (at > margin && ITEM.test(line))) inner.push(line.slice(Math.min(at, deep)));
    else if (at < 0) {
      const next = lines.slice(i).find((l) => l.trim());
      if (!next || (indent(next) < deep && !(indent(next) === margin && ITEM.test(next)))) break;
      inner.push("");
    } else if (!starts(lines, i) && inner.at(-1)) inner.push(line.trim());
    else break;
  }
  return [inner, i];
}

function read(lines: string[], titled: boolean): Block[] {
  const out: Block[] = [];
  for (let i = 0; i < lines.length; ) {
    const line = lines[i]!;
    const fence = /^(\s*)(`{3,}|~{3,})/.exec(line);
    const head = /^\s*(#{1,6})\s+(.*?)\s*#*$/.exec(line);
    const first = ITEM.exec(line);
    if (!line.trim()) i++;
    else if (fence) {
      const [, margin = "", mark = ""] = fence;
      const code: string[] = [];
      for (i++; i < lines.length && !(lines[i]!.trim().startsWith(mark) && !lines[i]!.trim().replaceAll(mark[0]!, "")); i++)
        code.push(lines[i]!.startsWith(margin) ? lines[i]!.slice(margin.length) : lines[i]!);
      i++;
      out.push({ is: "code", text: code.join("\n") });
    } else if (head) {
      // The first title is the one of the screen.
      if (head[1]!.length === 1 && !titled) titled = true;
      else out.push({ is: "title", level: head[1]!.length, text: head[2]! });
      i++;
    } else if (/^\s*([-*_])(\s*\1){2,}\s*$/.test(line)) {
      out.push({ is: "rule" });
      i++;
    } else if (/^\s*>/.test(line)) {
      const quoted: string[] = [];
      for (; i < lines.length && /^\s*>/.test(lines[i]!); i++) quoted.push(lines[i]!.replace(/^\s*> ?/, ""));
      out.push({ is: "quote", of: read(quoted, true) });
    } else if (first) {
      const items: Block[][] = [];
      const numbered = /\d/.test(first[2]!);
      for (
        let m = ITEM.exec(line);
        m && m[1]!.length === first[1]!.length && /\d/.test(m[2]!) === numbered;
        m = i < lines.length ? ITEM.exec(lines[i]!) : null
      ) {
        const [inner, next] = item(lines, i, m);
        items.push(read(inner, true));
        i = next;
      }
      out.push({ is: "list", start: numbered ? parseInt(first[2]!, 10) : null, items });
    } else if (isTable(lines, i)) {
      const rows: string[][] = [];
      for (i += 2; i < lines.length && lines[i]!.includes("|") && lines[i]!.trim(); i++) rows.push(cells(lines[i]!));
      out.push({ is: "table", head: cells(line), rows });
    } else {
      const words = [line.trim()];
      for (i++; i < lines.length && lines[i]!.trim() && !starts(lines, i); i++) words.push(lines[i]!.trim());
      out.push({ is: "text", text: words.join(" ") });
    }
  }
  return out;
}
export function blocks(text: string, title: string): Block[] {
  const lines = text
    .replace(/^---\n[\s\S]*?\n---\n/, "")
    .replace(/<!--[\s\S]*?-->/g, "")
    .split(/\r?\n/);
  const first = lines.findIndex((l) => l.trim());
  if (lines[first]?.trim() === title) lines[first] = "";
  return read(lines, false);
}
