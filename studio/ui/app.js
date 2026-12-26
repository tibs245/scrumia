"use strict";
const main = document.getElementById("main");
const status = document.getElementById("status");
const side = document.getElementById("side");
const invoke = window.__TAURI__?.core?.invoke;

/* ---------- Words. English is written where it is used; `FR` in words.js answers for French. ---------- */
let language = "en";
const missingWords = (window.UNTRANSLATED = new Set());
function t(text, args) {
  const said = language === "fr" ? FR[text] ?? (missingWords.add(text), text) : text;
  return args ? said.replace(/\{(\w+)\}/g, (m, k) => args[k] ?? m) : said;
}
/** The same, with elements in place of the names. */
const rich = (text, args) => t(text).split(/\{(\w+)\}/).map((part, i) => (i % 2 ? args[part] : part));
const number = (n) => n.toLocaleString(language);
/** French counts nought and one as one. */
const plural = (n, one, many = one + "s") => t((language === "fr" ? n < 2 : n === 1) ? `{n} ${one}` : `{n} ${many}`, { n: number(n) });

const KIND = { feature: ["Feature", "Features"], constraint: ["Constraint", "Constraints"], data: ["Data", "Data"], mechanism: ["Mechanism", "Mechanisms"], criterion: ["Acceptance criterion", "Acceptance criteria"] };
const SAYS = { feature: "what the product does", constraint: "what must always hold", data: "what is kept, and its shape", mechanism: "how it works", criterion: "how it is checked" };
/** The order bricks are shown in, wherever they are gathered. */
const ORDER = ["feature", "constraint", "data", "mechanism"];
/** Those with a colour and a symbol of their own: a criterion is no brick, and is found the same way. */
const MARKED = [...ORDER, "criterion"];
const FIRST = { feature: ["teal", "flag"], constraint: ["red", "octagon"], data: ["blue", "cylinder"], mechanism: ["ink", "gear"], criterion: ["violet", "tick"] };
/** For a brick that carries no picture of its own. */
const PLAIN = { feature: "flag", constraint: "octagon-alert", data: "database", mechanism: "cog", criterion: "clipboard-check" };
const HUES = { teal: "Teal", red: "Red", blue: "Blue", ink: "Ink", violet: "Violet", gold: "Gold", pink: "Pink", green: "Green", slate: "Slate" };
const VIEWS = {
  Why: ["target"], Screen: ["monitor"], Rules: ["list-checks"], Contract: ["braces"], Data: ["table"], Technical: ["code"], Criteria: ["clipboard-check"],
};
/** The lists of a page about one brick, always in this order: name, picture, what it answers, whose colour. */
const LISTS = {
  Why: ["Why", "target", "Who it is for"],
  Screen: ["Screen", "monitor", "What the person sees", "feature"],
  Rules: ["Rules", "list-checks", "What it does", "feature"],
  Constraints: ["Constraints", "octagon-alert", "What must always be respected", "constraint"],
  Contract: ["Contract and data", "database", "What is exchanged and kept", "data"],
  Criteria: ["Acceptance criteria", "clipboard-check", "How it is checked", "criterion"],
  Technical: ["Technical", "code", "How it is built", "mechanism"],
};
const READINGS = { All: [], Product: ["Contract", "Criteria", "Technical"], Developer: ["Why"], Test: ["Why", "Screen", "Rules", "Constraints", "Contract", "Technical"] };
const CASE = { limit: "limit case", a11y: "accessibility" };
const STATE = { next: "Next version", later: "Later", undecided: "To decide", declined: "Declined" };
const STATEICON = { next: "calendar-check", later: "hourglass", undecided: "circle-question-mark", declined: "ban" };
const PLACES = [
  ["Features", "#/", "Everything the product does, by area", "list-tree"],
  ["Relations", "#/relations", "One brick, what it is made of and what it reaches", "share-2"],
  ["Map", "#/map", "Every brick at once, and what ties them", "waypoints"],
  ["To do", "#/todo", "What waits for you", "check"],
  ["Decisions", "#/decisions", "What was settled, by whom, and what is open", "scale"],
  ["Roadmap", "#/proposals", "What comes next, later, or not at all", "milestone"],
  ["Tickets", "#/tickets", "What is ready, under way and done", "ticket"],
  ["Analysis", "#/analysis", "What each feature weighs", "chart-column"],
  ["Documentation", "#/documentation", "The guides of the project and its modules", "book-open"],
  ["Links", "#/links", "Environments and official documentation", "link"],
  ["My display", "#/preferences", "The language, the typeface, the theme and your colours", "sliders-horizontal"],
];
const MENU = [["#/", "#/relations", "#/map"], ["#/todo", "#/decisions", "#/proposals", "#/tickets"], ["#/analysis", "#/documentation", "#/links"]];
const SETTLED = { open: "To decide", "settled-by-agent": "Chosen by an agent alone", "settled-by-person": "Decided by a person" };
const ANSWERED = { open: "Suggested answer", "settled-by-agent": "An agent chose, nobody has confirmed", "settled-by-person": "Decided" };
const DOMAIN = { product: ["Product", "target", "teal"], ux: ["UX", "eye", "pink"], security: ["Security", "lock", "red"], technical: ["Technical", "code", "violet"], data: ["Data", "table", "blue"], legal: ["Legal", "landmark", "ink"], process: ["Process", "refresh-cw", "green"] };
const IMPACT = { high: "High impact", medium: "Medium impact", low: "Low impact" };
/** Read from the specs, never written in them: a tag cannot be out of date. */
const TAG = {
  screen: ["Screen", "monitor", (b) => b.facts.some((f) => f.view === "Screen")],
  access: ["Accessibility", "accessibility", (b) => b.facts.some((f) => f.case === "a11y")],
  contract: ["Contract", "braces", (b) => b.facts.some((f) => f.view === "Contract")],
  data: ["Data", "table", (b) => b.facts.some((f) => f.view === "Data")],
  untested: ["No automated test", "triangle-alert", (b) => !b.weight.tested],
  idea: ["Ideas waiting", "lightbulb", (b) => ideas(b).length > 0],
  ask: ["Decisions waiting", "circle-question-mark", (b) => pending(b).length > 0],
};
/** The solid mark of a kind, where there is no brick to picture. */
const GEAR = (() => { let d = ""; for (let i = 0; i < 32; i++) { const a = ((i - 0.5) * Math.PI) / 16, r = i % 4 < 2 ? 11 : 8.2; d += `${i ? "L" : "M"}${(12 + r * Math.cos(a)).toFixed(2)} ${(12 + r * Math.sin(a)).toFixed(2)}`; } return `${d}zM12 8.2a3.8 3.8 0 1 0 0 7.6 3.8 3.8 0 0 0 0-7.6z`; })();
const SOLID = {
  flag: ["Flag", "M4 1.5h2.5V3H21l-4 5.500 4 5.500H6.500v8.500H4z"],
  star: ["Star", "M12 1l3.300 7.200 7.700.9-5.700 5.300 1.500 7.700L12 18.300l-6.800 3.800 1.500-7.700L1 9.100l7.700-.9z"],
  window: ["Window", "M2 3h20v18H2zM4.500 9v9.500h15V9z"],
  octagon: ["Stop sign", "M7.500 1.500h9l6 6v9l-6 6h-9l-6-6v-9zM6.500 10.200v3.600h11v-3.600z"],
  lock: ["Lock", "M6 10V7.500a6 6 0 0 1 12 0V10h1.500v12h-15V10zM9 10h6V7.500a3 3 0 0 0-6 0z"],
  shield: ["Shield", "M12 1.500l9 3.300v6.700c0 5.500-3.700 9-9 11-5.300-2-9-5.500-9-11V4.800z"],
  cylinder: ["Cylinder", "M12 1.500c5 0 8.500 1.400 8.500 3.300S17 8.100 12 8.100 3.500 6.700 3.500 4.800 7 1.500 12 1.500zM3.500 7.900c1.700 1.300 4.900 2 8.500 2s6.800-.7 8.500-2v4.400c0 1.900-3.500 3.200-8.500 3.200s-8.500-1.300-8.500-3.200zM3.500 15.200c1.700 1.300 4.900 2 8.500 2s6.800-.7 8.500-2v4.100c0 1.900-3.500 3.200-8.500 3.200s-8.500-1.300-8.500-3.200z"],
  grid: ["Table", "M2 3h20v5H2zM2 10h6v5H2zM10 10h12v5H10zM2 17h6v5H2zM10 17h12v5H10z"],
  sheet: ["Sheet", "M4 1.500h10l6 6v15H4zM8 11v2h8v-2zM8 15.500v2h8v-2z"],
  gear: ["Gear", GEAR],
  bolt: ["Bolt", "M13.500 1L4 13.500h6.500L9 23l11-13.500h-7z"],
  tick: ["Tick", "M3 2h18v20H3zM10.600 17.600l7-8-1.900-1.600-5.200 5.900-2.300-2.300-1.700 1.700z"],
  target: ["Target", "M12 1.500a10.500 10.500 0 1 0 0 21 10.500 10.500 0 0 0 0-21zM12 5.500a6.500 6.500 0 1 1 0 13 6.500 6.500 0 0 1 0-13zM12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z"],
  medal: ["Medal", "M12 1a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM6 15.500L4 23l4-1.500 3 2.500v-7.500zM18 15.500l2 7.500-4-1.500-3 2.500v-7.500z"],
  play: ["Play", "M12 1.500a10.500 10.500 0 1 0 0 21 10.500 10.500 0 0 0 0-21zM9 7l8.500 5L9 17z"],
};
const SYMBOLS = { feature: ["flag", "star", "window", "🎯", "✨"], constraint: ["octagon", "lock", "shield", "⛔", "📏"], data: ["cylinder", "grid", "sheet", "🗄️", "📦"], mechanism: ["gear", "bolt", "play", "⚙️", "🔁"], criterion: ["tick", "target", "medal", "✅", "🧪"] };

/** The language the project is read in: the one chosen, else the interface's, else the one it is written in. */
function reader() {
  const has = (code) => data.languages.some((l) => l.code === code);
  return [mine.chosen["reading-language"], language, data.languages.find((l) => l.main)?.code].find(has) ?? data.languages[0]?.code;
}
let data = window.SNAPSHOT;
let bricks = new Map();
/** What is shown and hidden while reading: it holds from one brick to the next, until the window closes. */
const reading = { hidden: new Set(), off: new Set(), length: "short", kindsOff: new Set(), tags: new Set(), marks: true, unfold: false, seen: null, rail: null };

/** Text always goes in as text: a spec can hold anything, markup included. */
function h(tag, props, ...children) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(props || {})) {
    if (k.startsWith("on")) el.addEventListener(k.slice(2), v);
    else if (v === true) el.setAttribute(k, "");
    else if (v !== false && v != null) el.setAttribute(k, v);
  }
  el.append(...children.flat(9).filter((c) => c != null && c !== false && c !== ""));
  return el;
}
/** Drawn from what the studio ships only, never from a spec. */
function drawing(inner, cls) {
  const box = h("span", { class: cls, "aria-hidden": "true" });
  box.innerHTML = `<svg viewBox="0 0 24 24">${inner}</svg>`;
  return box;
}
const icon = (name, cls = "") => drawing(ICONS[name], `icon ${cls}`);
const show = (...children) => main.replaceChildren(...children.flat(9).filter((c) => c != null && c !== false && c !== ""));
/** What a project wrote: its language is not the interface's, and the page cannot know it. */
const spec = (tag, props, ...children) => h(tag, { lang: "", ...props }, ...children);
const prose = (text) => text.split("`").map((x, i) => (i % 2 ? h("code", {}, x) : x));
const link = (id) => (bricks.has(id) ? `#/brick/${id}` : `#/old/${id}`);
const titleOf = (id) => bricks.get(id)?.title ?? data.legacy.find((l) => l.id === id)?.title ?? id;
const say = (text) => (status.textContent = text);
const words = (name) => { const s = name.replaceAll("-", " "); return s[0].toUpperCase() + s.slice(1); };
const commas = (all, one) => all.flatMap((x, i) => [i ? ", " : "", one(x)]);

/** Same rule as the engine: a sentence that starts with a parameter keeps its capital. */
function fill(text, args = {}) {
  const out = Object.entries(args).reduce((s, [k, v]) => s.replaceAll(`{${k}}`, v), text);
  return text.startsWith("{") && out !== text ? out[0].toUpperCase() + out.slice(1) : out;
}

/* ---------- Marks: colour and frame say the kind, the picture says which brick, the pale tag says the area. ---------- */
const hueOf = (kind) => {
  const asked = mine.chosen[`${kind}-colour`];
  if (HUES[asked] || kind !== "criterion") return HUES[asked] ? asked : FIRST[kind][0];
  // A kind may have been given this colour before the criteria had one.
  const taken = ORDER.map(hueOf);
  return [FIRST.criterion[0], ...Object.keys(HUES)].find((x) => !taken.includes(x));
};
const symbolOf = (kind) => (SYMBOLS[kind].includes(mine.chosen[`${kind}-symbol`]) ? mine.chosen[`${kind}-symbol`] : FIRST[kind][1]);
const symbol = (name) => (SOLID[name] ? drawing(`<path d="${SOLID[name][1]}"/>`, "solid") : h("span", { class: "solid", "aria-hidden": "true" }, name));
const kindMark = (kind) => h("span", { class: "kind", "data-hue": hueOf(kind), "aria-hidden": "true" }, symbol(symbolOf(kind)));
const framed = (kind, name, size = "") => h("span", { class: `m ${kind} ${size}`, "data-hue": hueOf(kind), "aria-hidden": "true" }, icon(ICONS[name] ? name : PLAIN[kind]));
const mark = (b, size) => framed(b.kind, b.icon ?? PLAIN[b.kind], size);
const listMark = (l, size) => (LISTS[l][3] ? framed(LISTS[l][3], LISTS[l][1], size) : icon(LISTS[l][1]));
/** A module is told apart by its own colour and picture, unless the person chose others. */
function lookOf(module) {
  if (!module) return { icon: "folder", colour: "slate" };
  const own = data.looks.find((l) => l.module === module) ?? { icon: "toy-brick", colour: "slate" };
  const [sign, colour] = [mine.chosen[`module:${module}:icon`], mine.chosen[`module:${module}:colour`]];
  return { icon: ICONS[sign] ? sign : own.icon, colour: HUES[colour] ? colour : own.colour, own };
}
const originMark = (module) => { const l = lookOf(module); return h("span", { class: "m source", "data-hue": l.colour, "aria-hidden": "true" }, icon(l.icon)); };
const originTag = (module) => { const l = lookOf(module); return h("span", { class: "area source", "data-hue": l.colour }, icon(l.icon), h("span", {}, module ?? t("This project"))); };
const kindWord = (kind, n = 1) => t(KIND[kind][n > 1 ? 1 : 0]);
/** For who hears the page: what the frame says to who sees it. */
const saidKind = (b) => h("span", { class: "unseen" }, `${kindWord(b.kind)}: `);
const areaIcon = (a) => (ICONS[a.icon] ? icon(a.icon) : h("span", { class: "icon emo", "aria-hidden": "true" }, a.icon));
const areaOf = (b) => data.areas.find((a) => a.name === b?.area) ?? (b?.area ? { icon: "folder", name: b.area, colour: "slate", text: "" } : null);
/** Its name and what it covers, as the reader calls them. */
const areaWords = (a) => data.area_words[reader()]?.[a.name] ?? [a.name, a.text];
const areaTag = (a) => a && h("span", { class: "area", "data-area": a.colour }, areaIcon(a), spec("span", {}, areaWords(a)[0]));
const nameOf = (id) => { const b = bricks.get(id); return h("li", {}, b && mark(b), h("a", { href: link(id) }, b && saidKind(b), spec("span", {}, prose(titleOf(id))))); };

const features = () => data.bricks.filter((b) => b.kind === "feature");
const purpose = (b) => b.facts.find((f) => f.view === "Why")?.text;
const ideas = (b) => data.proposals.filter((p) => b.proposals.includes(p.id) && p.state !== "declined");
const decided = (b) => data.decisions.filter((d) => b.decisions.includes(d.id));
/** What a person settled is green, with a check and the day, wherever the decision is named. */
const standing = (d) => (d.state === "settled-by-person" ? h("small", { class: "settled" }, icon("circle-check"), t(ANSWERED[d.state]), d.settled && [", ", dayOf(d.settled)]) : h("small", { class: "waits" }, t(SETTLED[d.state])));
const pending = (b) => decided(b).filter((d) => d.state !== "settled-by-person");
const tagsOf = (b) => Object.keys(TAG).filter((k) => TAG[k][2](b));
const tagWaits = (k) => (k === "idea" || k === "ask" ? "waits" : "");
const byKind = (all, kind = (x) => x.kind) => [...all].sort((x, y) => ORDER.indexOf(kind(x)) - ORDER.indexOf(kind(y)));
const usesOf = (b) => byKind([...new Set(b.uses.map((u) => u.id))].filter((id) => bricks.has(id)).map((id) => bricks.get(id)));
const reachedBy = (b) => b.reaches.filter((id) => bricks.get(id)?.kind === "feature");
/** All a brick brings in, with the values given on the way, and through what when it is not direct. */
function included(b) {
  const parts = b.weight.parts.slice(1);
  const direct = new Set(b.uses.map((u) => u.id));
  const via = (id) => (direct.has(id) ? null : parts.find((p) => bricks.get(p.id).uses.some((u) => u.id === id))?.id);
  return byKind(parts.map((p) => ({ b: bricks.get(p.id), args: p.args, via: via(p.id) })), (x) => x.b.kind);
}
const once = (all) => all.filter((x, i) => all.findIndex((y) => y.b.id === x.b.id) === i);
/** The other features that hold one of its shared bricks, and which. */
function sharing(b) {
  const out = new Map();
  for (const { b: x } of once(included(b))) for (const f of reachedBy(x)) if (f !== b.id) out.set(f, [...(out.get(f) ?? []), x.id]);
  return out;
}
/** Two features under the same constraint do not work together: only a mechanism or a data ties them. */
const onlyConstraints = (ids) => ids.every((id) => bricks.get(id).kind === "constraint");

/* ---------- Parts shared by the screens ---------- */
const chosen = (props, on, ...children) => h("button", { type: "button", "aria-pressed": String(on), ...props }, ...children);
const group = (label, ...children) => h("div", { class: "switch", role: "group", "aria-label": label }, ...children);
/** Draws the screen again after one of its own controls was used: neither the focus nor what the person was writing is lost. */
async function redraw(screen = route) {
  const key = document.activeElement?.dataset.key;
  const typed = ["own", "said"].map((id) => [id, document.getElementById(id)?.value]);
  const picked = document.querySelector("input[name=option]:checked")?.value;
  await screen();
  for (const [id, value] of typed) if (value != null && document.getElementById(id)) document.getElementById(id).value = value;
  for (const x of document.querySelectorAll("input[name=option]")) x.checked = x.value === picked;
  if (key) document.querySelector(`[data-key="${CSS.escape(key)}"]`)?.focus({ preventScroll: true });
}
const titled = (title, ...under) => h("div", { class: "stack" }, h("h1", {}, title), ...under);
const soft = (...text) => h("p", { class: "soft measure" }, ...text);
/** A part of a page, under the same thick line everywhere. It is announced by a picture, or by a mark already drawn. */
const part = (name, title, n, ...children) => h("section", { class: "part-of" }, h("header", {}, typeof name === "string" ? icon(name) : name, h("h2", {}, title), n != null && h("span", { class: "count" }, number(n))), ...children);

/** Draws a line per use, dashed when another brick stands between, and lights up everything tied to the node under the pointer. */
function wire(map, edges) {
  const NS = "http://www.w3.org/2000/svg";
  const svg = document.createElementNS(NS, "svg");
  svg.setAttribute("aria-hidden", "true");
  svg.setAttribute("class", "wires");
  map.prepend(svg);
  const nodes = new Map([...map.querySelectorAll(".node")].map((n) => [n.dataset.id, n]));
  const paths = edges.filter(([a, b]) => nodes.has(a) && nodes.has(b)).map(([a, b, far]) => {
    const el = document.createElementNS(NS, "path");
    if (far) el.classList.add("far");
    svg.append(el);
    return { a, b, el };
  });
  const draw = () => {
    const box = map.getBoundingClientRect();
    for (const { a, b, el } of paths) {
      let [from, to] = [nodes.get(a).getBoundingClientRect(), nodes.get(b).getBoundingClientRect()];
      const y = (r) => r.top + r.height / 2 - box.top;
      const same = Math.abs(from.left - to.left) < 2;
      if (from.left > to.left) [from, to] = [to, from];
      const x1 = from.right - box.left;
      const x2 = (same ? to.right : to.left) - box.left;
      const bend = same ? 36 : (x2 - x1) / 2;
      el.setAttribute("d", `M${x1},${y(from)} C${x1 + bend},${y(from)} ${same ? x2 + bend : x2 - bend},${y(to)} ${x2},${y(to)}`);
    }
  };
  const light = (id) => {
    const on = new Set([id]);
    const follow = (at, near, far) => paths.filter((p) => p[near] === at && !on.has(p[far])).forEach((p) => { on.add(p[far]); follow(p[far], near, far); });
    follow(id, "a", "b");
    follow(id, "b", "a");
    map.classList.toggle("lit", id != null);
    nodes.forEach((n, k) => n.classList.toggle("on", on.has(k)));
    paths.forEach((p) => p.el.classList.toggle("on", on.has(p.a) && on.has(p.b)));
  };
  nodes.forEach((n, id) => {
    // Not pointerenter: scrolling under a still pointer would take the light from the keyboard.
    n.addEventListener("pointermove", () => light(id));
    n.addEventListener("pointerleave", () => light(map.querySelector(".node:focus-visible")?.dataset.id ?? null));
    n.addEventListener("focus", () => light(id));
    n.addEventListener("blur", () => light(null));
  });
  new ResizeObserver(draw).observe(map);
}

/** Moves each brick near what it is tied to, so that fewer lines cross. */
function arrange(columns, edges) {
  const place = new Map();
  const settle = () => columns.forEach((c) => c.forEach((id, i) => place.set(id, i / Math.max(1, c.length - 1))));
  settle();
  for (let round = 0; round < 8; round++) {
    for (const column of columns) {
      const pull = new Map(column.map((id) => {
        const tied = edges.flatMap(([a, b]) => (a === id ? [b] : b === id ? [a] : [])).map((x) => place.get(x));
        return [id, tied.length ? tied.reduce((x, y) => x + y) / tied.length : place.get(id)];
      }));
      column.sort((x, y) => pull.get(x) - pull.get(y));
      settle();
    }
  }
}

/* ---------- Home ---------- */
/** One line of the tree. What is under it is built when it opens, so a broken loop of inclusions cannot hang the page. */
function branch(b, top = true) {
  const parts = usesOf(b);
  const line = h("div", { class: "line" }, mark(b),
    h("button", { type: "button", class: "name", "aria-haspopup": "dialog", onclick: () => openDrawer(b) }, !top && saidKind(b), spec("span", {}, prose(b.title))),
    top && reading.marks && h("span", { class: "marks" }, tagsOf(b).map((k) => h("span", { title: t(TAG[k][0]), class: `mark ${tagWaits(k)}` }, icon(TAG[k][1]), h("span", { class: "unseen" }, t(TAG[k][0]))))));
  const item = h("li", { "data-id": b.id }, line);
  if (!parts.length) { line.prepend(h("span", { class: "fold" })); return item; }
  const fold = h("button", { type: "button", class: "fold", "aria-label": t("What {name} includes", { name: b.title }), "aria-expanded": "false", onclick: () => {
    const open = fold.getAttribute("aria-expanded") !== "true";
    fold.setAttribute("aria-expanded", String(open));
    if (open) item.append(h("ul", {}, parts.map((p) => branch(p, false))));
    else item.querySelector("ul").remove();
  } }, icon("chevron-right"));
  line.prepend(fold);
  if (top && reading.unfold) fold.click();
  return item;
}

function screenTree() {
  const all = features();
  const kept = all.filter((b) => [...reading.tags].every((k) => TAG[k][2](b)));
  const named = [...new Set(kept.map((b) => b.area ?? ""))].filter((n) => !data.areas.some((a) => a.name === n)).sort((a, b) => (!a) - (!b) || a.localeCompare(b));
  const card = (a, items) => h("section", { "data-area": a.colour }, h("header", {}, areaIcon(a), spec("div", {}, h("h2", {}, areaWords(a)[0]), a.text && h("p", {}, areaWords(a)[1])), h("span", { class: "count" }, String(items.length))), h("ul", {}, items));
  const list = (name) => kept.filter((b) => (b.area ?? "") === name).sort((a, b) => a.title.localeCompare(b.title));
  const old = (l) => h("li", { "data-id": l.id }, h("div", { class: "line" }, h("span", { class: "fold" }), framed("feature", PLAIN.feature), h("a", { class: "name", href: link(l.id) }, spec("span", {}, l.title))));
  const cards = [...data.areas.map((a) => a.name), ...named].map((n) => [n, list(n)]).filter(([, l]) => l.length)
    .map(([n, l]) => card(areaOf({ area: n }) ?? { icon: "folder", name: t("Without an area"), colour: "slate" }, l.map((b) => branch(b))));
  if (data.legacy.length && !reading.tags.size) cards.push(card({ icon: "archive", name: t("Not converted yet"), colour: "slate", text: t("Still in the older format.") }, data.legacy.map(old)));
  const again = (change) => () => { change(); redraw(screenTree); };
  const flip = (k) => again(() => reading.tags.delete(k) || reading.tags.add(k));
  show(titled(t("What the product does"), h("p", { class: "soft", role: "status" }, reading.tags.size ? t("{kept} of {all}", { kept: kept.length, all: plural(all.length, "feature") }) : `${plural(all.length + data.legacy.length, "feature")}. ${t("Choose one to know more, or unfold it to see what it is made of.")}`),
    h("div", { class: "row", role: "group", "aria-label": t("Keep only") }, h("b", {}, t("Keep only")), Object.entries(TAG).map(([k, [label, name, has]]) =>
      chosen({ class: `chip ${tagWaits(k)}`, "data-key": `tag-${k}`, onclick: flip(k) }, reading.tags.has(k), icon(name), t(label), h("small", {}, String(all.filter(has).length))))),
    h("div", { class: "row", role: "group", "aria-label": t("Show") }, h("b", {}, t("Show")), [["marks", "Marks"], ["unfold", "Included bricks"]].map(([k, label]) =>
      chosen({ class: "chip", "data-key": `show-${k}`, onclick: again(() => (reading[k] = !reading[k])) }, reading[k], icon(reading[k] ? "eye" : "eye-off"), t(label))))),
  cards.length ? h("div", { class: "tree" }, cards) : h("p", { class: "none" }, t("No feature has all these marks.")));
}

/* ---------- Drawer ---------- */
const drawer = document.getElementById("drawer");
/** Enough to know whether this is the one, without leaving the screen. Beside it when there is room, over it otherwise. */
function openDrawer(b) {
  const w = b.weight;
  const parts = once(included(b)).map((x) => x.b);
  const list = (title, items) => items.length > 0 && h("section", { class: "stack" }, h("h3", {}, title), h("ul", { class: "links" }, items));
  const why = b.facts.find((f) => f.view === "Why");
  const inWords = (f) => prose(summed(b, f)?.text ?? f.text);
  drawer.replaceChildren(
    h("header", { class: "band", "data-hue": hueOf(b.kind) }, mark(b, "big"), h("div", { class: "stack" }, h("p", { class: "row" }, h("b", {}, kindWord(b.kind)), areaTag(areaOf(b))), spec("h2", { id: "drawer-title" }, prose(b.title))),
      h("button", { type: "button", class: "bare", "aria-label": t("Close"), onclick: () => drawer.close() }, icon("x"))),
    h("div", { class: "inside" },
      h("div", { class: "row" }, h("a", { class: "button go", href: link(b.id) }, t("Read it")), h("a", { class: "button", href: `#/relations/${b.id}` }, icon("share-2"), t("See its relations"))),
      iconPicker(b),
      why ? spec("p", {}, inWords(why), " ", toRead(summed(b, why))) : h("ul", { class: "stack" }, b.facts.filter((f) => f.view !== "Criteria").map((f) => spec("li", {}, h("b", {}, words(f.name)), h("p", { class: "soft" }, inWords(f), " ", toRead(summed(b, f)))))),
      b.kind === "feature" && h("div", { class: "row" }, tagsOf(b).map((k) => h("span", { class: `label ${tagWaits(k)}` }, icon(TAG[k][1]), t(TAG[k][0])))),
      h("dl", { class: "figures" }, [[number(w.total), t("words, all included")], [t("{n} of {all}", { n: w.tested, all: w.criteria }), t("criteria with a test")], b.kind === "feature" ? [String(parts.length), t("shared bricks")] : [String(reachedBy(b).length), t("features reached")]]
        .map(([n, what]) => h("div", {}, h("dt", {}, what), h("dd", {}, n)))),
      list(t("Decisions"), decided(b).map((d) => h("li", { class: "split" }, spec("a", { href: `#/decision/${d.id}` }, prose(d.title)), standing(d)))),
      list(t("Ideas waiting on it"), ideas(b).map((p) => h("li", { class: "split" }, spec("a", { href: `#/proposal/${p.id}` }, p.title), h("small", { class: "soft" }, t(STATE[p.state]))))),
      list(t("Made of"), parts.map((p) => nameOf(p.id))),
      list(t("Included by"), b.used_by.map(nameOf))));
  // Its place first: a drawer shown before it has one takes the focus at the bottom of the page.
  if (!drawer.open) document.getElementById("app").classList.toggle("beside", innerWidth >= 1240) ? drawer.show() : drawer.showModal();
  drawer.scrollTop = 0;
  drawer.focus({ preventScroll: true });
}
drawer.addEventListener("close", () => document.getElementById("app").classList.remove("beside"));
drawer.addEventListener("click", (e) => { if (e.target === drawer && drawer.matches(":modal")) drawer.close(); });

/** Only the pictures nobody carries: two bricks with the same one could not be told apart. */
function iconPicker(b) {
  if (!invoke || b.module) return null;
  const taken = new Set(data.bricks.filter((x) => !x.module && x.id !== b.id).map((x) => x.icon));
  const give = async (name) => {
    try { await invoke("give_icon", { id: b.id, icon: name }); await reload(); openDrawer(bricks.get(b.id)); say(t("Its icon is changed, for everyone who opens this project.")); } catch (e) { say(String(e)); }
  };
  const all = h("div", { class: "pick" });
  return h("details", { class: "swap", ontoggle: (e) => {
    if (e.target.open && !all.children.length) all.append(...Object.keys(ICONS).filter((n) => !taken.has(n)).map((n) => chosen({ title: n, "aria-label": n, onclick: () => give(n) }, n === b.icon, icon(n))));
  } }, h("summary", {}, icon("chevron-right"), t("Change its icon")), h("p", { class: "soft" }, t("The choice holds for the whole project. Icons other bricks carry are left out.")), all);
}

/* ---------- To do ---------- */
/** What a person has to settle, computed from the specs. */
function waiting() {
  const open = data.proposals.filter((p) => p.state === "undecided");
  return {
    decisions: data.decisions.filter((d) => d.state === "open"),
    alone: data.decisions.filter((d) => d.state === "settled-by-agent"),
    questions: open.filter((p) => p.questions.length),
    ready: data.proposals.filter((p) => p.state === "next" && p.changes.length && !p.blockers.length),
    unsorted: open.filter((p) => !p.questions.length),
  };
}

function screenTodo() {
  const { decisions, alone, questions, ready, unsorted } = waiting();
  const some = (name, title, hint, all, body) => all.length > 0 && part(name, t(title), all.length, hint && soft(t(hint)), body(all));
  const cards = (inside) => (all) => h("div", { class: "cards" }, all.map((p) => spec("a", { class: "card", href: `#/proposal/${p.id}` }, h("h3", {}, p.title), inside(p))));
  const why = (p) => h("p", { class: "soft" }, prose(p.reason));
  const problems = (all) => h("ul", { class: "list measure" }, all.map((f) => h("li", {}, spec("span", {}, prose(f.message)), bricks.has(f.about) ? [" ", h("a", { href: link(f.about) }, t("Open"))] : "")));
  const choices = (all) => h("div", { class: "cards" }, all.map(decisionCard));
  const nothing = !decisions.length && !alone.length && !questions.length && !ready.length && !unsorted.length && !data.findings.length;
  show(h("h1", {}, nothing ? t("Nothing waits for you") : t("What waits for you")), translator(toChoose().flatMap(briefly)),
    some("scale", "To decide", "The most pressing first. Each has a suggested answer.", decisions, choices),
    some("bot", "Chosen without you", "An agent settled them while working. Confirm them, or choose otherwise.", alone, choices),
    some("triangle-alert", "To repair", null, data.findings.filter((f) => f.error), problems),
    some("eye", "To look at", null, data.findings.filter((f) => !f.error), problems),
    some("circle-question-mark", "Questions on an idea", "The idea stays closed until someone answers.", questions, cards((p) => h("ul", { class: "asked" }, p.questions.map((q) => h("li", {}, prose(q)))))),
    some("check", "Ready to be approved", "Nothing blocks them: approving writes them into the specs.", ready, cards(why)),
    some("lightbulb", "Ideas to sort", "Next version, later, or declined.", unsorted, cards(why)));
}

/* ---------- Map and relations ---------- */
function screenMap() {
  const edges = data.bricks.flatMap((b) => usesOf(b).map((u) => [u.id, b.id]));
  const of = (...kinds) => data.bricks.filter((b) => kinds.includes(b.kind)).map((b) => b.id);
  const kinds = [["constraint"], ["data", "mechanism"], ["feature"]];
  const columns = kinds.map((k) => of(...k));
  arrange(columns, edges);
  const map = h("div", { class: "map whole" }, columns.map((ids, i) => h("section", { class: "column" }, h("h2", {}, kinds[i].map((k) => h("span", { class: "row" }, kindMark(k), kindWord(k, 2), h("small", {}, String(of(k).length))))), ids.map((id) => {
    const b = bricks.get(id);
    return h("a", { class: "node", href: link(id), "data-id": id }, mark(b), saidKind(b), spec("span", {}, prose(b.title)));
  }))));
  show(titled(t("What the specs are made of"), soft(t("Each feature on the right is assembled from the bricks before it. Point at one to see everything it is tied to, open it to read it."))), map);
  wire(map, edges);
}

/** The centre when none is named: the last brick read, else the feature that shares the most. */
const central = () => bricks.get(reading.seen) ?? features().map((b) => [sharing(b).size, b]).sort(([a], [b]) => b - a)[0]?.[1];

/** One brick in the centre, what it is made of on one side, what it reaches on the other. */
function screenRelations(id) {
  const b = id ? bricks.get(id) : central();
  if (!b) return missing(id);
  const isFeature = b.kind === "feature";
  const all = once(included(b));
  const shown = all.filter((x) => !reading.kindsOff.has(x.b.kind));
  const edges = [];
  const node = (x, small, here) => h(here ? "div" : "button", { type: !here && "button", class: `node ${here ? "here" : ""}`, "data-id": x.id, "data-hue": hueOf(x.kind), "aria-haspopup": !here && "dialog", onclick: here ? () => {} : () => openDrawer(x) }, mark(x, "big"), h("span", {}, saidKind(x), spec("span", {}, prose(x.title)), h("small", {}, small)));
  const family = (kind, title, nodes) => h("div", { class: "family" }, kind ? h("h3", { class: "band", "data-hue": hueOf(kind) }, title, h("span", {}, String(nodes.length))) : h("h3", {}, title), nodes);
  const others = (x) => reachedBy(x).filter((f) => f !== b.id).length;
  const made = ORDER.map((kind) => [kind, shown.filter((x) => x.b.kind === kind)]).filter(([, l]) => l.length).map(([kind, l]) => family(kind, kindWord(kind, l.length), l.map((x) => {
    edges.push(isFeature ? [b.id, x.b.id, !!x.via] : [x.b.id, b.id, !!x.via]);
    const n = others(x.b);
    return node(x.b, [x.via && [rich("Brought by {name}", { name: spec("span", {}, titleOf(x.via)) }), ". "], n ? t("Also in {features}", { features: plural(n, "other feature") }) : t("Only here")]);
  })));
  const reached = isFeature ? sharing(b) : new Map(reachedBy(b).map((f) => [f, [b.id]]));
  const seen = [...reached].map(([f, by]) => [f, by.filter((x) => x === b.id || shown.some((s) => s.b.id === x))]).filter(([, by]) => by.length).sort((x, y) => y[1].length - x[1].length);
  const direct = (f, x) => bricks.get(f).uses.some((u) => u.id === x);
  const inCommon = (by) => rich("In common: {names}", { names: by.length === 1 ? spec("span", {}, titleOf(by[0])) : by.map((x) => h("span", { class: "shared", title: titleOf(x) }, mark(bricks.get(x)), spec("span", { class: "unseen" }, titleOf(x), ". "))) });
  const byArea = (list) => {
    const rank = (x) => data.areas.findIndex((a) => a.name === x) + 1 || 99;
    return [...new Set(list.map(([f]) => bricks.get(f).area ?? ""))].sort((x, y) => rank(x) - rank(y)).map((name) => family(null, areaTag(areaOf({ area: name })) ?? t("Without an area"), list.filter(([f]) => (bricks.get(f).area ?? "") === name).map(([f, by]) => {
      edges.push(...by.map((x) => [x, f, !direct(f, x)]));
      return node(bricks.get(f), isFeature ? inCommon(by) : direct(f, b.id) ? t("Includes it directly") : t("Through another brick"));
    })));
  };
  const loose = isFeature ? seen.filter(([f]) => onlyConstraints(reached.get(f))) : [];
  const close = seen.filter((x) => !loose.includes(x));
  const tied = [byArea(close), loose.length > 0 && h("div", { class: "family loose" }, h("h3", {}, t("Only the same constraint")), soft(t("These features follow a common constraint. Nothing else ties them."))), byArea(loose)];
  const column = (title, inside) => h("div", { class: "column" }, h("h2", {}, title), inside);
  const madeColumn = all.length > 0 && column(t("What it includes"), made);
  const map = h("div", { class: `map relations ${["one", "two", "three"][(all.length > 0) + (reached.size > 0)]}` }, !isFeature && madeColumn, column(t("In the centre"), node(b, areaTag(areaOf(b)) ?? kindWord(b.kind), true)), isFeature && madeColumn,
    reached.size > 0 && column(isFeature ? t("Features sharing these bricks") : t("Features it reaches"), tied));
  const n = isFeature ? seen.length : reached.size;
  const flip = (kind) => () => { reading.kindsOff.delete(kind) || reading.kindsOff.add(kind); redraw(() => screenRelations(b.id)); };
  const line = (name, cls) => h("span", { class: "row stroke-key" }, h("i", { class: `stroke ${cls}` }), name);
  show(heading(b, "Relations"),
    h("div", { class: "row" }, h("button", { type: "button", onclick: () => openPalette("#/relations/") }, icon("search"), t("Put another brick in the centre")),
      all.length > 0 && h("b", {}, t("Show")), ORDER.filter((k) => all.some((x) => x.b.kind === k)).map((k) => chosen({ class: "chip", "data-key": `kind-${k}`, onclick: flip(k) }, !reading.kindsOff.has(k), icon(reading.kindsOff.has(k) ? "eye-off" : "eye"), kindMark(k), kindWord(k, 2), h("small", {}, String(all.filter((x) => x.b.kind === k).length))))),
    h("p", { class: "panel row consequence" }, icon("share-2"), n ? t(isFeature ? "Changing its shared bricks can reach {features}." : "Changing it can reach {features}.", { features: plural(n, isFeature ? "other feature" : "feature") }) : t(isFeature ? "Changing its bricks reaches no other feature." : "Changing it reaches no feature.")),
    h("p", { class: "row soft legend" }, line(t("includes directly"), ""), line(t("through another brick"), "far")),
    map);
  wire(map, edges);
}

/* ---------- One brick ---------- */
/** A criterion written as given, when, then is read in three steps. */
function sentence(f, args) {
  const text = fill(f.text, args);
  if (f.view !== "Criteria") return spec("p", {}, prose(text));
  const [body, ...rest] = text.split(/ Test: /);
  const [when, then] = [body.indexOf(", when "), body.lastIndexOf(", then ")];
  const steps = body.startsWith("Given ") && when > 0 && then > when && [["Given", body.slice(6, when)], ["When", body.slice(when + 7, then)], ["Then", body.slice(then + 7)]];
  return [steps ? h("dl", { class: "steps" }, steps.map(([k, v]) => [h("dt", {}, t(k)), spec("dd", {}, prose(v))])) : spec("p", {}, prose(body)),
    rest.length > 0 && h("p", { class: "soft" }, rich("Test: {name}", { name: spec("span", {}, prose(rest.join(" Test: "))) }))];
}
/** What its summary says of one rule, when that is all the summary speaks of. */
const summed = (b, f) => shortOf(b).find((l) => l.facts.length === 1 && l.facts[0] === f.name);
const brief = (b, f) => (reading.length === "short" ? summed(b, f) : null);
const toRead = (l) => l?.old && h("span", { class: "tag waits" }, t("Summary to read again"));
function fact(brick, f, args, numbered) {
  const short = brief(brick, f);
  return h("details", { class: "fact", open: reading.length === "full" || (numbered && !short && innerWidth > 860) }, h("summary", {}, numbered ? h("span", { class: "number" }, String(numbered)) : icon("chevron-right"), spec("span", { class: "said" }, short ? prose(fill(short.text, args)) : words(f.name)), toRead(short), CASE[f.case] && h("span", { class: "case" }, t(CASE[f.case]))),
    h("div", { class: "body" }, sentence(f, args), h("span", { class: "id" }, [`${brick.id}.${f.name}`, ...f.was].join("  "))));
}
/** The list a rule is read in, whatever brick it comes from. */
const listOf = (b, f) => (f.view === "Data" ? "Contract" : f.view !== "Rules" ? f.view : b.kind === "constraint" ? "Constraints" : b.kind === "data" ? "Contract" : "Rules");
const originOf = (b) => b.module ?? "";
/** A summary missing in the language asked for is read in the main one, else in whichever was written. */
const shortOf = (b) => b.summaries[reader()] ?? b.summaries[data.languages.find((l) => l.main)?.code] ?? Object.values(b.summaries)[0] ?? [];
/** One entry per line shown: a summary and the rules behind it, or one rule under its name. */
function linesOf(b, inc, drawn) {
  // A brick included several times, with other values, is one line that opens on each of its readings.
  const values = new Map();
  for (const x of [{ b, args: {} }, ...inc]) if (!reading.off.has(originOf(x.b))) values.set(x.b, [...(values.get(x.b) ?? []), x.args]);
  return [...values].flatMap(([x, args]) => {
    const left = new Map(x.facts.filter((f) => f.view !== "Why" && !drawn.includes(`${x.id}.${f.name}`)).map((f) => [f.name, f]));
    const short = reading.length !== "short" ? [] : shortOf(x).flatMap(({ facts: names, text, old }) => {
      const facts = names.map((n) => left.get(n)).filter((f, k, all) => f && listOf(x, f) === listOf(x, all.find(Boolean)));
      facts.forEach((f) => left.delete(f.name));
      return facts.length ? [{ b: x, args, facts, text: fill(text, args[0]), old }] : [];
    });
    return [...short, ...[...left.values()].map((f) => ({ b: x, args, facts: [f] }))].map((l) => ({ ...l, list: listOf(x, l.facts[0]), key: l.facts.some((f) => f.case === "essential") }));
  });
}
function lineShown(here, { b, args, facts, text, old, key }) {
  const [first] = facts;
  const checks = first.view === "Criteria";
  const reach = reachedBy(b).length;
  return h("details", { class: "fact", open: reading.length === "full" }, h("summary", {}, icon("chevron-right"), mark(b), spec("span", { class: "said" }, text ? prose(text) : words(first.name)),
    h("span", { class: "notes" }, key && h("span", { class: "key" }, t("Essential")), toRead({ old }), text && checks && h("small", {}, plural(facts.length, "criterion", "criteria")),
      checks && facts.every((f) => /Test: none/.test(f.text)) && h("span", { class: "tag" }, t("no automated test")), !text && CASE[first.case] && h("span", { class: "case" }, t(CASE[first.case]))), originTag(b.module)),
  h("div", { class: "body" }, facts.map((f) => h("div", { class: "told" }, text && spec("b", {}, words(f.name)), args.filter((a, i) => args.findIndex((x) => fill(f.text, x) === fill(f.text, a)) === i).map((a) => sentence(f, a)), h("span", { class: "id" }, [`${b.id}.${f.name}`, ...f.was].join("  ")))),
    b !== here && h("p", { class: "soft" }, rich("From {name}", { name: h("a", { href: link(b.id) }, spec("span", {}, prose(b.title))) }), reach > 1 && [". ", t("Shared: changing it reaches {features}", { features: plural(reach, "feature") })])));
}

const heights = new Map();
function drawingFrame(html, title) {
  const frame = h("iframe", { sandbox: "allow-same-origin", srcdoc: html, title });
  if (heights.has(html)) frame.style.height = heights.get(html);
  // No script runs in there: the page only reads how tall the drawing is.
  const fit = () => { const doc = frame.contentDocument; if (doc?.body) heights.set(html, (frame.style.height = `${doc.documentElement.offsetHeight + 4}px`)); };
  frame.addEventListener("load", () => { fit(); new ResizeObserver(fit).observe(frame); });
  return frame;
}

/** The drawing beside the sentences it draws, joined by a number. */
function screenDrawn(b, inc) {
  const { html, rules } = b.sketch;
  const drawn = rules.map((r, i) => {
    const [id, name] = r.split(".");
    const from = bricks.get(id);
    return fact(from, from.facts.find((f) => f.name === name), b.weight.parts.find((p) => p.id === id)?.args, i + 1);
  });
  const head = (title, n) => h("header", { class: "band", "data-hue": hueOf(b.kind) }, framed(b.kind, "monitor"), h("h3", {}, title), h("span", { class: "count" }, String(n)));
  const rest = b.facts.filter((f) => f.view === "Screen" && !rules.includes(`${b.id}.${f.name}`));
  const brought = inc.filter((x) => !reading.off.has(originOf(x.b))).map((x) => [x, x.b.facts.filter((f) => f.view === "Screen" && !rules.includes(`${x.b.id}.${f.name}`))]).filter(([, l]) => l.length);
  return h("div", { class: "drawn" }, h("div", { class: "stack" }, h("p", { class: "soft" }, t("Numbers mark what this feature brings. Grey is what is there without it.")), drawingFrame(html, t("Sketch of {name}", { name: b.title }))),
    h("div", { class: "stack" }, h("section", { class: "lot" }, head(t("What the drawing shows"), drawn.length), drawn),
      rest.length > 0 && h("section", { class: "lot" }, head(t("The rest of the screen"), rest.length), rest.map((f) => fact(b, f))),
      brought.map(([{ b: x, args }, l]) => h("section", { class: "lot" }, h("header", { class: "band", "data-hue": hueOf(x.kind) }, mark(x), h("h3", {}, h("a", { href: link(x.id) }, spec("span", {}, prose(x.title)))), h("span", { class: "count" }, String(l.length))), l.map((f) => fact(x, f, args))))));
}

function tabs(b, here) {
  return h("div", { class: "tabs" }, [["Read", "book-open", `#/brick/${b.id}`], ["Relations", "share-2", `#/relations/${b.id}`], ["Analysis", "chart-column", `#/analysis/${b.id}`], ...(hasTickets() ? [["Tickets", "ticket", `#/tickets/${b.id}`]] : [])].map(([name, sign, href]) =>
    h("a", { href, "aria-current": name === here && "page" }, icon(sign), t(name))));
}
/** The same head on every page about one brick. */
function heading(b, here) {
  reading.seen = b.id;
  return h("div", { class: "stack" }, h("div", { class: "band top", "data-hue": hueOf(b.kind) }, mark(b, "huge"), h("div", { class: "stack" }, h("div", { class: "row" }, h("b", {}, kindWord(b.kind)), areaTag(areaOf(b)), h("code", {}, b.id)), spec("h1", {}, prose(b.title)))),
    b.module && h("p", { class: "soft" }, rich("Comes with the module {name}, and is changed there.", { name: h("code", {}, b.module) })), tabs(b, here));
}

function glance(b, inc) {
  const own = (v) => b.facts.filter((f) => f.view === v).length;
  const all = (v) => own(v) + inc.reduce((n, x) => n + x.b.facts.filter((f) => f.view === v).length, 0);
  const isFeature = b.kind === "feature";
  const shares = [...sharing(b)];
  const others = isFeature ? shares.filter(([, by]) => !onlyConstraints(by)).map(([f]) => f) : reachedBy(b);
  const loose = isFeature ? shares.length - others.length : 0;
  const kinds = ORDER.map((k) => [k, once(inc).filter((x) => x.b.kind === k).length]).filter(([, n]) => n);
  const big = (n) => h("b", { class: "big" }, number(n));
  return h("section", { class: "panel stack" }, h("h2", {}, t("At a glance")),
    h("p", {}, big(all("Rules")), " ", t("rules"), inc.length > 0 && h("span", { class: "soft" }, ", ", t("{own} its own, {brought} brought by shared bricks", { own: own("Rules"), brought: all("Rules") - own("Rules") }))),
    h("p", {}, big(b.weight.criteria), " ", kindMark("criterion"), " ", t("criteria"), h("span", { class: "soft" }, ", ", t("{n} name an automated test", { n: b.weight.tested }))),
    kinds.length > 0 && h("div", { class: "row" }, kinds.map(([k, n]) => h("span", { class: "label" }, kindMark(k), h("b", {}, String(n)), kindWord(k, n).toLowerCase()))),
    decided(b).length > 0 && h("div", {}, h("p", { class: "soft" }, t("Decisions behind it")), h("ul", { class: "links" }, decided(b).map((d) => h("li", { class: "split" }, spec("a", { href: `#/decision/${d.id}` }, prose(d.title)), standing(d))))),
    b.proposals.length > 0 && h("div", {}, h("p", { class: "soft" }, t("Thought of, not approved")), h("ul", { class: "links" }, data.proposals.filter((p) => b.proposals.includes(p.id)).map((p) => h("li", { class: "split" }, spec("a", { href: `#/proposal/${p.id}` }, p.title), h("small", { class: "soft" }, t(STATE[p.state])))))),
    others.length ? h("div", {}, h("p", { class: "soft" }, isFeature ? t("Shares bricks with") : t("Features it reaches")), h("ul", { class: "links" }, others.map(nameOf))) : h("p", { class: "soft" }, !isFeature ? t("Reaches no feature.") : loose ? t("Shares no data and no mechanism with another feature.") : t("Shares no brick with another feature.")),
    loose > 0 && h("p", {}, h("a", { href: `#/relations/${b.id}` }, t("{features} only follow the same constraint.", { features: plural(loose, "other feature") }))));
}

function screenBrick(id) {
  const b = bricks.get(id);
  if (!b) return missing(id);
  const inc = included(b);
  const again = (change) => () => { change(); redraw(() => screenBrick(id)); };
  const why = b.facts.filter((f) => f.view === "Why");
  // A rule the drawing shows is read beside it, not a second time in its list.
  const draws = b.sketch && !reading.hidden.has("Screen") && !reading.off.has(originOf(b));
  const lines = linesOf(b, inc, draws ? b.sketch.rules : []);
  const all = [b, ...inc.map((x) => x.b)];
  const facts = all.flatMap((x) => x.facts.filter((f) => f.view !== "Why").map((f) => [listOf(x, f), originOf(x)]));
  const present = Object.keys(LISTS).filter((l) => (l === "Why" ? why.length : (l === "Screen" && b.sketch) || facts.some(([x]) => x === l)));
  const howMany = (l) => (l === "Why" ? why.length : l === "Screen" ? facts.filter(([x]) => x === l).length : lines.filter((x) => x.list === l).length);
  const eye = (set, key, name, sign, n) => chosen({ class: "toggle", "data-key": `see-${key}`, onclick: again(() => set.delete(key) || set.add(key)) }, !set.has(key), icon(set.has(key) ? "eye-off" : "eye", "eye"), sign, h("span", { class: "what" }, name), h("span", { class: "n" }, String(n)));
  const same = Object.keys(READINGS).find((r) => READINGS[r].length === reading.hidden.size && READINGS[r].every((v) => reading.hidden.has(v)));
  const origins = [...new Set(all.map(originOf))].sort();
  const summed = all.some((x) => shortOf(x).length);
  const length = reading.length === "short" && !summed ? "titles" : reading.length;
  const rail = h("details", { class: "rail", open: reading.rail ?? innerWidth > 1100, ontoggle: (e) => { reading.rail = e.target.open; } }, h("summary", {}, icon("eye"), t("Show and hide")),
    h("h3", {}, t("Ready-made reading")), group(t("Ready-made reading"), Object.keys(READINGS).map((r) => chosen({ "data-key": `reading-${r}`, onclick: again(() => (reading.hidden = new Set(READINGS[r]))) }, r === same, t(r)))),
    h("h3", {}, t("Reading length")), group(t("Reading length"), Object.entries({ ...(summed && { short: "Summaries" }), titles: "Titles", full: "In full" }).map(([k, name]) => chosen({ "data-key": `length-${k}`, onclick: again(() => (reading.length = k)) }, length === k, t(name)))),
    h("h3", {}, t("Types of information")), present.map((l) => eye(reading.hidden, l, t(LISTS[l][0]), listMark(l), howMany(l))),
    origins.length > 1 && [h("h3", {}, t("Origin")), origins.map((m) => eye(reading.off, m, m || t("This project"), originMark(m), facts.filter(([, x]) => x === m).length))]);
  let place = 0;
  const sections = Object.keys(LISTS).slice(1).map((l) => {
    const rank = l === "Screen" ? 0 : ++place;
    if (!present.includes(l) || reading.hidden.has(l)) return null;
    const [name, , says, kind] = LISTS[l];
    // The essential first: sorting keeps the order they were written in otherwise.
    const mineOnly = lines.filter((x) => x.list === l).sort((x, y) => y.key - x.key);
    const hide = h("button", { type: "button", "aria-label": t("Hide {name}", { name: t(name) }), onclick: again(() => reading.hidden.add(l)) }, icon("eye-off"), h("span", {}, t("Hide")));
    if (l === "Screen" && draws) return h("section", { class: "part-of" }, h("header", {}, icon("monitor"), h("h2", {}, t(name)), h("span", { class: "soft" }, t(says)), hide), screenDrawn(b, inc));
    return mineOnly.length > 0 && h("section", { class: "lot sorted" }, h("header", { class: "band", "data-hue": hueOf(kind) }, listMark(l, "big"), h("div", {}, h("h2", {}, rank ? `${rank}. ${t(name)}` : t(name)), h("p", {}, t(says))), h("span", { class: "count" }, String(mineOnly.length)), hide), mineOnly.map((x) => lineShown(b, x)));
  }).filter(Boolean);
  const reason = why.length > 0 && !reading.hidden.has("Why") && h("section", { class: "panel why stack" }, h("h2", { class: "row" }, icon(VIEWS.Why[0]), t("Why")), why.map((f, i) => spec("p", { class: i ? "soft" : "lead" }, i > 0 && !brief(b, f) && h("b", {}, words(f.name), ". "), prose(brief(b, f)?.text ?? f.text), " ", toRead(brief(b, f)), i === 0 && h("span", { class: "unseen id" }, `${b.id}.${f.name}`))));
  show(heading(b, "Read"), h("div", { class: `top ${reason ? "" : "alone"}` }, reason, glance(b, inc)),
    h("div", { class: "page" }, rail, h("div", { class: "stack wide" }, sections.length ? sections : h("p", { class: "none" }, t("Nothing here for this reading. Choose a type of information to show.")))));
}

/* ---------- Analysis ---------- */
const share = (n, total) => {
  const percent = (100 * n) / Math.max(1, total);
  return percent > 0 && percent < 1 ? t("under 1 %") : `${Math.round(percent)} %`;
};

/** One segment per part. Two colours only: its own text, and what it brings in; the name is in the table and under the pointer. */
function weightBar(b, scale, onPoint) {
  const w = b.weight;
  const bar = h("div", { class: "bar", style: `width:${(100 * w.total) / scale}%` }, w.parts.filter((p) => p.words).map((p) =>
    h("span", { class: "part" + (p.id === b.id ? " own" : ""), style: `flex-grow:${p.words}`, "data-part": w.parts.indexOf(p) })));
  if (onPoint) {
    bar.addEventListener("pointermove", (e) => onPoint(e.target.dataset.part ?? null, e));
    bar.addEventListener("pointerleave", () => onPoint(null));
  }
  return h("div", { class: "track", role: "img", "aria-label": t("{words}, {share} its own", { words: plural(w.total, "word"), share: share(w.parts[0].words, w.total) }) }, bar);
}
const legend = () => h("p", { class: "legend soft" }, h("i", { class: "own" }), t("Its own text"), h("i"), t("Brought in from shared bricks"));

function screenAnalysis(id) {
  return id ? analysisOf(id) : analysisOfAll();
}

function analysisOfAll() {
  const all = features().sort((a, b) => b.weight.total - a.weight.total);
  const scale = Math.max(1, ...all.map((b) => b.weight.total));
  const of = (n, whole) => t("{n} of {all}", { n, all: whole });
  show(titled(t("What each feature weighs"),
    soft(t("The words an agent holds in its context if it brings in the whole feature. The middle one here is {words}.", { words: plural(data.middle, "word") })), legend()),
  h("div", { class: "scroll panel" }, h("table", {}, h("thead", {}, h("tr", {}, ["Feature", "Words", "", "Criteria with a test", "Checks met"].map((x) => h("th", { scope: "col" }, x && t(x))))),
    h("tbody", {}, all.map((b) => h("tr", {},
      h("th", { scope: "row" }, h("a", { class: "marked", href: `#/analysis/${b.id}` }, mark(b), spec("span", {}, prose(b.title)))),
      h("td", { class: "figure" }, number(b.weight.total)),
      h("td", { class: "wide" }, weightBar(b, scale)),
      h("td", { class: "figure" }, of(b.weight.tested, b.weight.criteria)),
      h("td", { class: "figure" }, of(b.weight.checks.filter((c) => c.met).length, b.weight.checks.length))))))));
}

function analysisOf(id) {
  const b = bricks.get(id);
  if (!b) return missing(id);
  const w = b.weight;
  const tip = h("div", { class: "tip", hidden: true });
  const line = (kind, f, args) => h("div", { class: "told" }, sentence(f, args), h("span", { class: "id" }, `${kind}.${f.name}`));
  const rows = w.parts.map((p, i) => {
    const inner = bricks.get(p.id);
    const others = inner.used_by.filter((u) => u !== b.id).length;
    return h("details", { "data-row": i }, h("summary", {}, h("span", { class: "name" }, h("i", { class: i ? "" : "own" }), mark(inner), i ? spec("span", {}, prose(inner.title)) : t("Its own text")),
      h("span", { class: "soft" }, i ? (others ? t("also in {bricks}", { bricks: plural(others, "other brick") }) : t("only here")) : ""), h("span", { class: "figure" }, plural(p.words, "word")), h("span", { class: "figure" }, share(p.words, w.total))),
    h("div", { class: "body" }, data.views.map((v) => { const all = inner.facts.filter((f) => f.view === v); return all.length ? h("section", { class: "stack" }, h("h3", { class: "row" }, icon(VIEWS[v][0]), t(v)), all.map((f) => line(p.id, f, p.args))) : null; }),
      i ? h("p", {}, h("a", { href: link(p.id) }, t("Open this brick"))) : null));
  });
  const point = (row, e) => {
    rows.forEach((r) => r.classList.toggle("on", r.dataset.row === row));
    box.querySelectorAll(".part").forEach((s) => s.classList.toggle("off", row != null && s.dataset.part !== row));
    tip.hidden = row == null;
    if (row == null) return;
    const p = w.parts[row];
    tip.replaceChildren(h("b", {}, plural(p.words, "word")), " ", +row ? spec("span", {}, titleOf(p.id)) : t("Its own text"), `, ${share(p.words, w.total)}`);
    if (e) tip.style.left = `${Math.min(Math.max(0, e.clientX - box.getBoundingClientRect().left), box.clientWidth - tip.offsetWidth)}px`;
  };
  const box = h("div", { class: "weigh" }, weightBar(b, w.total, point), tip);
  rows.forEach((r) => { r.addEventListener("pointerenter", () => point(r.dataset.row)); r.addEventListener("pointerleave", () => point(null)); });
  const times = data.middle ? w.total / data.middle : 0;
  const isFeature = b.kind === "feature";
  show(heading(b, "Analysis"),
    part("chart-column", t("{words} once everything is brought in", { words: plural(w.total, "word") }), null,
      isFeature && times > 0 && soft(t("{times} times the middle feature of this project ({words}).", { times: times.toLocaleString(language, { minimumFractionDigits: 1, maximumFractionDigits: 1 }), words: plural(data.middle, "word") })),
      box, legend(), h("div", { class: "parts" }, rows)),
    isFeature && part("clipboard-check", t("What can be checked by counting"), null,
      h("ul", { class: "list" }, w.checks.map((c) => h("li", { class: c.met ? "met" : "unmet" }, icon(c.met ? "circle-check" : "x"), h("b", {}, c.met ? t("Yes") : t("No")), h("span", {}, t(c.what), c.of && ` (${t("{n} of {all}", { n: c.of[0], all: c.of[1] })})`)))),
      w.longest && h("p", { class: "soft" }, t("Longest sentence to read:"), " ", h("code", {}, w.longest[0]), `, ${plural(w.longest[1], "word")}.`)));
}

function screenOld(id) {
  const l = data.legacy.find((x) => x.id === id);
  if (!l) return missing(id);
  show(
    h("div", { class: "stack measure" }, h("span", { class: "id" }, l.id), spec("h1", {}, l.title), spec("p", {}, prose(l.brief)),
      h("p", { class: "soft" }, t("{words}, status {status}. Still one directory of files: it can be searched here, and read there.", { words: plural(l.words, "word"), status: l.status || "?" }))),
    l.links.length > 0 && part("link", t("Its index names"), null, h("div", { class: "rows" }, l.links.map((x) => spec("a", { href: link(x) }, titleOf(x))))));
}

/* ---------- Tickets ---------- */
/** The copy that opens in a browser holds no ticket: it would show yesterday's as today's. */
const hasTickets = () => Boolean(invoke && data.tickets);
let board = null;
let boardShown = null;
async function readTickets(finished) {
  try { board = { ...(await invoke("tickets", { finished })), at: new Date(), problem: null }; } catch (e) { board = { ...board, problem: String(e) }; }
}
/** A label looks as it does on the tracker. By day its colour is the ground, and the text takes whichever ink reads best on it. */
function labelTag(name) {
  const colour = board.colours?.[name];
  if (!colour) return h("span", { class: "tag" }, name);
  const [r, g, b] = [0, 2, 4].map((i) => parseInt(colour.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  const tag = h("span", { class: `tag label-of ${0.2126 * r + 0.7152 * g + 0.0722 * b < 0.19 ? "deep" : ""}` }, name);
  tag.style.setProperty("--label", `#${colour}`);
  return tag;
}
function ticketCard(x, where) {
  const body = [h("h3", {}, x.title), h("small", {}, [x.number ? `#${x.number}` : t("Draft"), where].filter(Boolean).join(" · ")),
    x.labels.length > 0 && h("span", { class: "row" }, x.labels.map(labelTag))];
  return x.url ? spec("a", { class: "card ticket", ...outside({ address: x.url }) }, body) : spec("div", { class: "card ticket" }, body);
}
function lanes(groups) {
  return h("div", { class: "lanes", tabindex: 0, role: "group", "aria-label": t("Tickets") }, groups.map(([name, all, where]) => h("section", { class: "stack" }, spec("h2", {}, name, " ", h("span", { class: "count" }, `(${all.length})`)),
    all.length ? all.map((x) => ticketCard(x, where?.(x))) : h("p", { class: "soft" }, t("None.")))));
}
/** The nearest date first; a sprint without a date after them, and tickets without a sprint last. */
function bySprint() {
  const all = board.columns.flatMap((c) => c.tickets.map((x) => ({ ...x, status: c.name })));
  const sprints = all.reduce((m, x) => m.set(x.milestone ?? "", [...(m.get(x.milestone ?? "") ?? []), x]), new Map());
  const due = (list) => list.find((x) => x.due)?.due ?? "9999";
  return [...sprints].sort(([a, x], [b, y]) => (!a) - (!b) || due(x).localeCompare(due(y)) || a.localeCompare(b, undefined, { numeric: true })).map(([name, list]) => [name || t("No sprint"), list, (x) => x.status]);
}
/** All the tickets, or those that name one brick. */
async function screenTickets(id) {
  const b = id && bricks.get(id);
  if (id && !b) return missing(id);
  const title = () => (b ? heading(b, "Tickets") : h("h1", {}, t("Tickets")));
  const own = () => [...board.columns.flatMap((c) => c.tickets.map((x) => ({ ...x, status: c.name }))), ...board.closed.map((x) => ({ ...x, status: t("Closed without being finished") })), ...board.discussions.map((x) => ({ ...x, status: t("Discussion") }))].filter((x) => x.bricks.includes(b.id));
  const here = location.hash;
  const read = async (finished) => {
    say(t("Reading the tickets…"));
    await readTickets(finished);
    if (location.hash !== here) return;
    say("");
    draw();
  };
  const draw = () => {
    const shown = boardShown ?? data.tickets.shown;
    const known = board?.at;
    const button = (name, label, act, on) => h("button", { type: "button", "aria-pressed": on, onclick: act }, icon(name), label);
    show(title(), h("div", { class: "stack" },
      board?.problem && h("div", { class: "decide", role: "alert" }, h("h2", {}, t("The tickets could not be read")), h("p", {}, board.problem), known && h("p", { class: "soft" }, t("What follows is from the last time."))),
      known && h("p", { class: "soft" }, [t("Read at {time}.", { time: board.at.toLocaleTimeString(language, { hour: "2-digit", minute: "2-digit" }) }), !board.finished && t("Finished tickets are left out."), t("Nothing can be changed from here.")].filter(Boolean).join(" ")),
      known && board.read < board.total && h("p", {}, t("Only {read} of {all} are shown: the tracker holds more than one reading brings.", { read: board.read, all: plural(board.total, "ticket") })),
      group(t("Tickets"), known && !b && [["board", "By column", "table"], ["sprints", "By sprint", "calendar"]].map(([v, label, name]) => button(name, t(label), () => { boardShown = v; draw(); }, String(shown === v))),
        button("refresh-cw", t("Read again"), () => read(board?.finished ?? false)), known && button(board.finished ? "eye" : "eye-off", t("With finished ones"), () => read(!board.finished), String(board.finished)))),
      known && b && (own().length ? h("div", { class: "cards" }, own().map((x) => ticketCard(x, [x.status, x.milestone].filter(Boolean).join(" · ")))) : h("p", { class: "none" }, rich("No ticket names it. One that writes {name} in its text shows here.", { name: h("code", {}, b.id) }))),
      known && !b && lanes(shown === "sprints" ? bySprint() : board.columns.map((c) => [c.name, c.tickets, (x) => x.milestone])),
      known && !b && [["Closed without being finished", "ban", board.closed], ["Discussions", "send", board.discussions]].map(([title, name, all]) => all.length > 0 && part(name, t(title), all.length, h("div", { class: "cards" }, all.map((x) => ticketCard(x, x.status))))));
  };
  if (board) return draw();
  show(title(), h("p", { class: "soft" }, t("Reading the tickets…")));
  await read(false);
}

/* ---------- Links and documentation ---------- */
const outside = (l) => ({ href: l.address, target: "_blank", rel: "noopener noreferrer" });
/** A module that is not installed brings no link, and without any link this screen does not exist. */
function screenLinks() {
  const from = [...new Set(data.links.map((l) => l.module))];
  show(titled(t("Links"), soft(t("They open in your own browser."))),
    from.map((m) => part(originMark(m), m ?? t("This project"), null, h("div", { class: "cards" }, data.links.filter((l) => l.module === m).map((l) => spec("a", { class: "card", ...outside(l) }, h("h3", { class: "row" }, icon("external-link"), l.name), h("span", { class: "id" }, l.address)))))));
}

const pageAt = (id) => `#/page/${encodeURIComponent(id)}`;
/** The first line that holds a word asked for. */
const passage = (text, asked) => text.split("\n").find((l) => asked.some((w) => l.toLowerCase().includes(w)))?.replace(/^[#>\s*|-]+/, "") ?? "";

function screenDocumentation() {
  const whose = [...new Set(data.pages.map((p) => p.module))];
  const rows = (all) => h("div", { class: "rows" }, all.map(([p, name]) => spec("a", { href: pageAt(p.id) }, name)));
  // A source of one page is that page: its name is enough.
  const sources = (all) => {
    const named = [...new Set(all.map((p) => p.source))].map((s) => [s, all.filter((p) => p.source === s)]);
    const alone = named.filter(([, of]) => of.length === 1).map(([s, [p]]) => [p, s]);
    return [alone.length ? rows(alone) : null, ...named.filter(([, of]) => of.length > 1).map(([s, of]) => h("section", { class: "stack" }, spec("h3", {}, s), rows(of.map((p) => [p, p.title]))))];
  };
  show(titled(t("Documentation"), soft(t("What the project and its modules give to read. The search looks in it too."))),
    whose.map((m) => part(originMark(m), m ?? t("This project"), null, sources(data.pages.filter((p) => p.module === m)))));
}

async function screenPage(id) {
  const p = data.pages.find((x) => x.id === id);
  if (!p) return missing(id);
  let text;
  try { text = p.text ?? (await invoke("page", { id })); } catch (e) { return say(String(e)); }
  if (decodeURIComponent(location.hash) !== `#/page/${id}`) return;
  show(h("div", { class: "stack measure" }, h("p", { class: "soft" }, h("a", { href: "#/documentation" }, t("Documentation")), `, ${p.module ?? t("this project")}, ${p.source}`), spec("h1", {}, p.title), h("span", { class: "id" }, p.path)),
    spec("article", { class: "reading measure" }, markdown(text, p, true)));
}

/** Where a link of a page leads: another page, or one of the project's links. Anything else stays text. */
function follow(href, page) {
  if (/^https?:/.test(href)) return data.links.some((l) => l.address === href) ? outside({ address: href }) : null;
  const path = [];
  for (const part of [...page.path.split("/").slice(0, -1), ...href.split("#")[0].split("/")]) part === ".." ? path.pop() : part && part !== "." && path.push(part);
  const at = (page.module ? `${page.module}:` : "") + path.join("/");
  return href[0] !== "#" && data.pages.some((p) => p.id === at) ? { href: pageAt(at) } : null;
}

/** Only what guides use. Every piece of text goes through `h`, so markup in a page is shown, never applied. */
function inline(text, page) {
  const out = [];
  const found = /(`+)(.+?)\1(?!`)|\*\*(.+?)\*\*|(?<![\w*])[*_](?![\s*_])([^*_]+?)[*_](?![\w*])|!?\[((?:`[^`]*`|[^\]`])*)\]\(([^)\s]+)[^)]*\)|<(https?:[^>\s]+)>|\\([!-/:-@[-`{-~])/;
  for (let m; (m = found.exec(text)); text = text.slice(m.index + m[0].length)) {
    out.push(text.slice(0, m.index));
    if (m[2] != null) out.push(h("code", {}, m[2].trim()));
    else if (m[3] != null) out.push(h("strong", {}, inline(m[3], page)));
    else if (m[4] != null) out.push(h("em", {}, inline(m[4], page)));
    else if (m[8] != null) out.push(m[8]);
    else {
      const [label, href] = m[7] ? [null, m[7]] : [m[5], m[6]];
      const to = follow(href, page);
      const shown = label == null || label === href ? [href] : inline(label, page);
      out.push(to ? h("a", to, shown) : shown, !to && label !== href && label != null && /^https?:/.test(href) ? h("span", { class: "id" }, ` ${href}`) : null);
    }
  }
  return [...out, text];
}

function markdown(text, page, whole = false) {
  const lines = (whole ? text.replace(/^---\n[\s\S]*?\n---\n/, "").replace(/<!--[\s\S]*?-->/g, "") : text).split(/\r?\n/);
  const out = [];
  const ITEM = /^(\s*)([-*+]|\d+[.)])(\s+)(.*)$/;
  const cells = (l) => l.trim().replace(/^\||\|$/g, "").split(/(?<!\\)\|/).map((c) => c.trim().replaceAll("\\|", "|"));
  const rule = (l) => /^\s*\|?\s*:?-+:?\s*(\|\s*:?-+:?\s*)*\|?\s*$/.test(l ?? "") && l.includes("|");
  const starts = (i) => /^\s*(```|~~~|#{1,6}\s|>)/.test(lines[i]) || ITEM.test(lines[i]) || (lines[i].includes("|") && rule(lines[i + 1]));
  let titled = !whole;
  const first = lines.findIndex((l) => l.trim());
  if (whole && lines[first]?.trim() === page.title) lines[first] = "";
  for (let i = 0; i < lines.length;) {
    const line = lines[i];
    const fence = /^(\s*)(`{3,}|~{3,})/.exec(line);
    const head = /^\s*(#{1,6})\s+(.*?)\s*#*$/.exec(line);
    const item = ITEM.exec(line);
    if (!line.trim()) i++;
    else if (fence) {
      const code = [];
      for (i++; i < lines.length && !(lines[i].trim().startsWith(fence[2]) && !lines[i].trim().replaceAll(fence[2][0], "")); i++) code.push(lines[i].startsWith(fence[1]) ? lines[i].slice(fence[1].length) : lines[i]);
      i++;
      out.push(h("pre", { tabindex: 0 }, code.join("\n")));
    } else if (head) {
      // The first title is the one of the screen.
      if (head[1].length === 1 && !titled) titled = true;
      else out.push(h(`h${Math.max(2, head[1].length)}`, {}, inline(head[2], page)));
      i++;
    } else if (/^\s*([-*_])(\s*\1){2,}\s*$/.test(line)) { out.push(h("hr")); i++; }
    else if (/^\s*>/.test(line)) {
      const quoted = [];
      for (; i < lines.length && /^\s*>/.test(lines[i]); i++) quoted.push(lines[i].replace(/^\s*> ?/, ""));
      out.push(h("blockquote", {}, markdown(quoted.join("\n"), page)));
    } else if (item) {
      const items = [];
      const numbered = /\d/.test(item[2]);
      for (let m; i < lines.length && (m = ITEM.exec(lines[i])) && m[1].length === item[1].length && /\d/.test(m[2]) === numbered;) {
        const deep = m[1].length + m[2].length + Math.min(m[3].length, 4);
        const inner = [m[4]];
        for (i++; i < lines.length; i++) {
          const indent = lines[i].search(/\S/);
          if (indent >= deep || (indent > m[1].length && ITEM.test(lines[i]))) inner.push(lines[i].slice(Math.min(indent, deep)));
          else if (indent < 0) {
            const next = lines.slice(i).find((l) => l.trim());
            if (!next || (next.search(/\S/) < deep && !(next.search(/\S/) === m[1].length && ITEM.test(next)))) break;
            inner.push("");
          } else if (!starts(i) && inner.at(-1)) inner.push(lines[i].trim());
          else break;
        }
        items.push(h("li", {}, markdown(inner.join("\n"), page)));
      }
      out.push(h(numbered ? "ol" : "ul", numbered ? { start: parseInt(item[2], 10) } : {}, items));
    } else if (line.includes("|") && rule(lines[i + 1])) {
      const top = cells(line);
      const rows = [];
      for (i += 2; i < lines.length && lines[i].includes("|") && lines[i].trim(); i++) rows.push(cells(lines[i]));
      out.push(h("div", { class: "scrolls", tabindex: 0 }, h("table", {}, h("thead", {}, h("tr", {}, top.map((c) => h("th", {}, inline(c, page))))), h("tbody", {}, rows.map((r) => h("tr", {}, r.map((c) => h("td", {}, inline(c, page)))))))));
    } else {
      const words = [line.trim()];
      for (i++; i < lines.length && lines[i].trim() && !starts(i); i++) words.push(lines[i].trim());
      out.push(h("p", {}, inline(words.join(" "), page)));
    }
  }
  return out;
}

/* ---------- Roadmap ---------- */
function screenProposals() {
  show(titled(t("The roadmap"), soft(t("Nothing here is built, and nobody should build it: a proposal enters the specs only when it is approved. Declined ones stay, so the same idea is not studied twice."))),
    h("div", { class: "board" }, Object.entries(STATE).map(([state, name]) => {
      const all = data.proposals.filter((p) => p.state === state);
      return part(STATEICON[state], t(name), all.length, all.length ? all.map((p) =>
        h("a", { class: "card", href: `#/proposal/${p.id}` }, spec("h3", {}, p.title), spec("p", { class: "soft" }, prose(p.reason)),
          state !== "declined" && h("small", {}, p.blockers.length ? t("{things} to settle first", { things: plural(p.blockers.length, "thing") }) : t("Ready, {tickets}", { tickets: plural(p.tickets.length, "ticket") }))))
        : h("p", { class: "soft" }, t("None.")));
    })));
}

const brickLink = (id) => (bricks.has(id) ? h("a", { class: "marked", href: link(id) }, mark(bricks.get(id)), spec("span", {}, prose(titleOf(id)))) : spec("a", { href: link(id) }, titleOf(id)));

function screenProposal(id) {
  const p = data.proposals.find((x) => x.id === id);
  if (!p) return missing(id);
  const OP = { create: "New brick", use: "Includes", add: "Adds", change: "Rewords", remove: "Removes" };
  const list = (title, items) => items.length > 0 && h("section", { class: "stack" }, h("h3", {}, title), h("ul", { class: "list" }, items));
  show(
    h("div", { class: "stack measure" }, h("p", { class: "row soft" }, icon(STATEICON[p.state]), t(STATE[p.state])), spec("h1", {}, p.title), spec("p", {}, prose(p.reason))),
    h("div", { class: "split-page" },
      part("pencil", t("What it changes"), p.changes.length, p.changes.map((c) => {
        const brick = c.target.split(/[. ]/)[0];
        return h("div", { class: "change" }, h("p", { class: "row" }, h("b", {}, t(OP[c.op])), bricks.has(brick) ? brickLink(brick) : h("code", {}, brick)),
          h("span", { class: "id" }, c.target),
          h("div", { class: c.before && c.after ? "sides" : "sides one" }, c.before && h("p", {}, h("small", {}, t("Today")), spec("span", {}, prose(c.before))), c.after && h("p", { class: "new" }, h("small", {}, t("Proposed")), spec("span", {}, prose(c.after)))));
      }), p.touches.length > 0 && h("p", { class: "change" }, t("Also concerns"), " ", commas(p.touches, (x) => spec("a", { href: link(x) }, titleOf(x))))),
      h("aside", { class: "stack panel" },
        list(t("To settle first"), p.blockers.map((b) => spec("li", {}, prose(b)))),
        list(t("Features to check again"), p.recheck.map((r) => h("li", {}, brickLink(r)))),
        list(t("Tickets it would open"), p.tickets.map((x) => h("li", {}, spec("span", {}, x.title), x.after.length > 0 && h("small", { class: "soft" }, " ", t("after {bricks}", { bricks: x.after.map(titleOf).join(", ") }))))))),
    invoke ? sorting(p) : h("p", { class: "soft" }, t("This is a read-only copy. Decide from the application, or tell your agent.")),
  );
}

function sorting(p) {
  const reason = h("textarea", { id: "reason", rows: 2 });
  reason.value = p.reason;
  const act = async (work, done) => {
    try { await done(await work()); } catch (e) { say(String(e)); }
  };
  const move = (state) => act(() => invoke("decide", { id: p.id, to: state, reason: reason.value }), async () => { await reload(); say(t("Now: {state}.", { state: t(STATE[state]) })); });
  const approve = () => act(() => invoke("approve", { id: p.id }), async (tickets) => {
    await reload(false);
    show(
      h("div", { class: "stack measure" }, h("h1", {}, t("Written into the specs")),
        h("p", {}, t("“{title}” is now part of the specs on this branch, and the proposal is gone from the folder: git keeps it. Nothing was committed or sent to the tracker.", { title: p.title }))),
      tickets.map((x) => spec("section", { class: "stack" }, h("h2", {}, x.title), h("pre", {}, x.body))));
    scrollTo(0, 0);
    main.focus({ preventScroll: true });
  });
  return h("section", { class: "decide" }, h("h2", {}, t("Your decision")), h("label", { for: "reason" }, t("Reason")), reason,
    h("div", { class: "switch" },
      h("button", { type: "button", class: "primary", id: "approve", disabled: p.blockers.length > 0, onclick: approve }, icon("check"), t("Approve and write into the specs")),
      Object.entries(STATE).filter(([s]) => s !== p.state).map(([s, name]) => h("button", { type: "button", "data-state": s, onclick: () => move(s) }, icon(STATEICON[s]), t("Move to {state}", { state: t(name).toLowerCase() })))));
}

/* ---------- Decisions ---------- */
/** Translations live here until the window closes: they help to read, and nothing keeps them. */
const heard = new Map();
let original = false;
const target = () => { const own = mine.chosen["reading-language"]; return own && own !== "interface" ? own : language; };
const heardKey = (text) => `${target()} ${text}`;
const inWords = (text) => (!original && heard.get(heardKey(text))) || text;
/** A person's own words are never translated: neither what they said, nor the answer they wrote. */
const offered = (d) => d.options.filter((o) => o.name !== "own-answer");
const briefly = (d) => [d.title, d.situation, ...offered(d).filter((o) => o.name === d.answer).map((o) => o.text)];
const wholly = (d) => [d.title, d.situation, ...d.why.filter((w) => !d.said || !w.includes(d.said)), ...d.context, ...offered(d).flatMap((o) => [o.text, ...o.gains, ...o.costs])];

const toChoose = () => data.decisions.filter((d) => d.state !== "settled-by-person");
function translator(texts) {
  const main = data.languages.find((l) => l.main)?.code;
  const all = [...new Set(texts)];
  if (!invoke || !main || main === target() || !all.length) return null;
  const left = all.filter((x) => !heard.has(heardKey(x)));
  const name = new Intl.DisplayNames([language], { type: "language" }).of(target());
  const ask = async (e) => {
    const [button, to] = [e.currentTarget, target()];
    button.disabled = true;
    button.lastChild.textContent = t("Translating…");
    try {
      const said = await invoke("translate", { to, texts: left });
      left.forEach((x, i) => heard.set(`${to} ${x}`, said[i] ?? x));
      original = false;
      if (button.isConnected) await redraw();
    } catch (x) { say(String(x)); button.disabled = false; button.lastChild.textContent = t("Translate into {language}", { language: name }); }
  };
  return h("div", { class: "translator" },
    left.length < all.length && h("p", {}, h("b", {}, t("Automatic translation.")), " ", t("It may be wrong: the original is what counts.")),
    left.length > 0 && h("button", { type: "button", id: "translate", onclick: ask }, icon("languages"), h("span", {}, t("Translate into {language}", { language: name }))),
    left.length < all.length && h("button", { type: "button", id: "original", "aria-pressed": String(original), onclick: () => { original = !original; redraw(); } }, icon("eye"), t("Show the original")),
    left.length === all.length && soft(t("Only to read it here. Nothing is written in the project.")));
}

const chosenAnswer = (d) => d.options.find((o) => o.name === d.answer);
/** The impact is a scale: how full the tag and its bars are says how much, the hue only repeats it. */
const LEVEL = { high: [3, "red"], medium: [2, "gold"], low: [1, "slate"] };
const bars = (n) => h("span", { class: "bars", "aria-hidden": "true" }, [1, 2, 3].map((i) => h("span", { class: i <= n ? "full" : null })));
const about = (d) => h("div", { class: "row" }, h("span", { class: "tag hued", "data-hue": DOMAIN[d.domain]?.[2] ?? "slate" }, DOMAIN[d.domain] && icon(DOMAIN[d.domain][1]), t(DOMAIN[d.domain]?.[0] ?? d.domain)), h("span", { class: `tag hued impact ${d.impact}`, "data-hue": LEVEL[d.impact]?.[1] ?? "slate" }, LEVEL[d.impact] && bars(LEVEL[d.impact][0]), t(IMPACT[d.impact] ?? d.impact)), d.blocks && h("span", { class: "tag waits" }, icon("octagon-alert"), t("Blocks work")));

function decisionCard(d) {
  return h("a", { class: `card asks ${d.state}`, href: `#/decision/${d.id}` }, spec("h3", {}, prose(inWords(d.title))), d.state !== "settled-by-person" && spec("p", { class: "soft" }, prose(inWords(d.situation))),
    chosenAnswer(d) && h("p", { class: "outcome" }, h("small", {}, d.state === "settled-by-person" && icon("circle-check"), rich("{state}: ", { state: t(ANSWERED[d.state]) }), d.state === "settled-by-person" && d.settled && h("span", { class: "on" }, dayOf(d.settled))), spec("span", {}, prose(inWords(chosenAnswer(d).text)))), about(d));
}

const narrowed = { state: "", domain: "", impact: "" };
function screenDecisions() {
  const cards = h("div", { class: "cards" });
  const found = h("p", { class: "soft", role: "status" });
  const draw = () => {
    const kept = data.decisions.filter((d) => Object.entries(narrowed).every(([k, v]) => !v || d[k] === v));
    cards.replaceChildren(...kept.map(decisionCard));
    found.textContent = kept.length === data.decisions.length ? t("{questions}, the most pressing first.", { questions: plural(kept.length, "question") }) : t("{kept} of {all}", { kept: kept.length, all: plural(data.decisions.length, "question") });
  };
  const pick = (key, label, names) => h("label", {}, label, h("select", { onchange: (e) => { narrowed[key] = e.target.value; draw(); } },
    [["", "All"], ...names].map(([v, name]) => h("option", { value: v, selected: narrowed[key] === v }, t(name)))));
  const text = h("pre", { hidden: true, tabindex: 0 });
  draw();
  show(titled(t("What was decided, and what is open"), found,
    h("div", { class: "filters" }, pick("state", t("State"), Object.entries(SETTLED)), pick("domain", t("Domain"), Object.entries(DOMAIN).map(([k, [name]]) => [k, name])), pick("impact", t("Impact"), Object.entries(IMPACT)))),
    translator(toChoose().flatMap(briefly)), cards,
    invoke && part("send", t("Tell the agents at work"), null, soft(t("What changed since the last commit, by name only. Each agent opens what concerns it.")),
      h("div", {}, h("button", { type: "button", id: "changes", onclick: async () => { try { text.textContent = await invoke("changes"); text.hidden = false; text.focus(); } catch (e) { say(String(e)); } } }, icon("pencil"), t("Write the message"))), text));
}

const dayOf = (day) => { const at = new Date(`${day}T00:00:00Z`); return isNaN(at) ? day : at.toLocaleDateString(language, { dateStyle: "long", timeZone: "UTC" }); };
/** Answer first, then why, then the choices side by side, then where the question comes from. */
function screenDecision(id) {
  const d = data.decisions.find((x) => x.id === id);
  if (!d) return missing(id);
  const answer = chosenAnswer(d);
  const lines = (all, sign) => all.map((x) => h("li", { class: sign }, icon(sign), h("span", {}, h("span", { class: "unseen" }, `${sign === "plus" ? t("For") : t("Against")}: `), spec("span", {}, prose(inWords(x))))));
  const brickOf = (a) => a.split(".")[0];
  show(
    h("div", { class: "stack measure" }, spec("h1", {}, prose(inWords(d.title))), spec("p", { class: "situation" }, prose(inWords(d.situation))), about(d), translator(wholly(d))),
    h("section", { class: `answer ${d.state}` }, h("p", { class: "verdict" }, icon({ open: "circle-question-mark", "settled-by-agent": "bot" }[d.state] ?? "circle-check"), h("b", {}, t(ANSWERED[d.state])), d.settled && h("span", {}, dayOf(d.settled))),
      answer ? spec("p", { class: "decided" }, prose(inWords(answer.text))) : h("p", { class: "decided" }, t("No answer suggested yet.")),
      d.why.length > 0 && spec("ul", { class: "reasons" }, d.why.map((w) => h("li", {}, prose(inWords(w))))), d.said && !d.why.some((w) => w.includes(d.said)) && spec("p", { class: "soft" }, `“${d.said}”`)),
    d.drawn && drawingFrame(d.drawn, t("Drawing for: {name}", { name: d.title })),
    part("scale", t("The choices"), null, h("div", { class: "options" }, d.options.map((o) => h("div", { class: `card ${o.name === d.answer ? "picked" : "aside"} ${d.state}` }, o.name === d.answer && h("p", { class: "verdict" }, icon(d.state === "settled-by-person" ? "circle-check" : d.state === "open" ? "circle-question-mark" : "bot"), h("b", {}, t(d.state === "open" ? "Suggested" : d.state === "settled-by-person" ? "Chosen" : "Chosen by an agent"))), spec("h3", {}, prose(inWords(o.text))),
      h("ul", { class: "trade" }, lines(o.gains, "plus"), lines(o.costs, "minus")))))),
    part("book-open", t("Where it comes from"), null, spec("ul", { class: "reasons" }, d.context.map((c) => h("li", {}, prose(inWords(c))))),
      h("div", { class: "row" }, h("b", {}, t("It concerns")), [...new Set(d.about.map(brickOf))].map(brickLink)),
      d.reach.length > 0 && h("details", { class: "swap" }, h("summary", {}, icon("chevron-right"), t("Another answer would reach {features}", { features: plural(d.reach.length, "feature") })), h("ul", { class: "links body" }, d.reach.map(nameOf)))),
    invoke ? settling(d) : h("p", { class: "soft" }, t("This is a read-only copy. Decide from the application, or tell your agent.")));
}

function settling(d) {
  const said = h("textarea", { id: "said", rows: 2, placeholder: t("Your reason, if you want to leave one") });
  const own = h("input", { id: "own", type: "text", "aria-label": t("Another answer"), placeholder: t("Another answer"), oninput: () => { form.elements.option.value = "own-answer"; } });
  const form = h("form", { class: "decide", onsubmit: async (e) => {
    e.preventDefault();
    const option = form.elements.option.value;
    const mine = option === "own-answer";
    if (mine && !own.value.trim()) { own.focus(); return say(t("Write your answer, or choose one of the others.")); }
    const text = mine ? own.value : d.options.find((o) => o.name === option)?.text;
    try { await invoke("settle", { id: d.id, option, own: mine ? own.value : "", said: said.value.trim() || `Chosen in the studio: ${text}` }); wholly(d).forEach((x) => heard.delete(heardKey(x))); await reload(); scrollTo(0, 0); say(t("Decided. The bricks it concerns may need rewording.")); } catch (x) { say(String(x)); }
  } }, d.state !== "settled-by-person" && h("h2", {}, t(d.state === "open" ? "Your decision" : "Confirm it, or choose otherwise")),
    h("div", { class: "list", role: "radiogroup", "aria-label": t("Answer") }, d.options.filter((o) => o.name !== "own-answer").map((o) => h("label", { class: "answered" }, h("input", { type: "radio", name: "option", value: o.name, checked: o.name === d.answer, required: true }), spec("span", {}, prose(inWords(o.text)), inWords(o.text) !== o.text && h("small", { class: "written" }, prose(o.text))))),
      h("div", { class: "answered" }, h("input", { type: "radio", name: "option", value: "own-answer", "aria-label": t("Another answer, written beside"), checked: d.answer === "own-answer" }), own)),
    h("label", { for: "said" }, t("Why this answer")), said, h("div", {}, h("button", { class: "primary" }, t("Decide"))));
  if (d.answer === "own-answer") own.value = chosenAnswer(d).text;
  // Once decided, the choice is what the page shows: changing it is one step away.
  return d.state === "settled-by-person" ? h("details", { class: "swap" }, h("summary", {}, icon("chevron-right"), t("Change your mind")), form) : form;
}

/* ---------- Search ---------- */
/** The summaries that hold every word: a person searches with the words they read. */
function summedUp(query) {
  const asked = query.toLowerCase().split(/\s+/).filter(Boolean);
  return data.bricks.flatMap((b) => shortOf(b).filter((l) => asked.every((w) => `${b.title} ${l.text}`.toLowerCase().includes(w)))
    .map((l) => ({ at: `${b.id}.${l.facts[0]}`, title: b.title, text: l.text, source: "brick" })));
}
async function answersTo(query) {
  const [short, rules] = [summedUp(query).slice(0, 8), await ruled(query)];
  const seen = new Set(short.map((x) => x.at));
  return [...short, ...rules.filter((x) => !seen.has(x.at)).map((x) => ({ ...x, title: x.source === "brick" ? titleOf(x.at.split(".")[0]) : x.title }))];
}
/** The copy has no engine behind it: it keeps the facts that hold every word. */
async function ruled(query) {
  if (invoke) return invoke("find", { query });
  const asked = query.toLowerCase().split(/\s+/).filter(Boolean);
  return data.bricks.flatMap((b) => b.facts
    .filter((f) => asked.every((w) => `${b.title} ${f.name} ${f.text}`.toLowerCase().includes(w)))
    .map((f) => ({ at: `${b.id}.${f.name}`, title: b.title, text: f.text, source: "brick" }))).slice(0, 12).concat(data.pages.filter((p) => asked.every((w) => `${p.title} ${p.text}`.toLowerCase().includes(w))).slice(0, 5)
    .map((p) => ({ at: p.id, title: p.title, text: passage(p.text, asked), source: "page" })));
}
const opens = (hit) => hit.source === "page" ? pageAt(hit.at) : hit.source === "decision" ? `#/decision/${hit.at.split("/").pop().replace(".md", "")}` : hit.source === "brick" ? link(hit.at.split(".")[0]) : hit.source === "proposal" ? `#/proposal/${hit.at.split("/").pop().replace(".md", "")}` : `#/old/${hit.at.split(" § ")[0].replace(/\/[^/]+$/, "")}`;
const short = (text, max) => (text.length > max ? text.slice(0, max) + "…" : text);
const signOf = (hit) => (hit.source === "brick" && bricks.has(hit.at.split(".")[0]) ? mark(bricks.get(hit.at.split(".")[0])) : icon({ page: "book-open", decision: "scale", proposal: "lightbulb" }[hit.source] ?? "archive"));

async function screenFind(query) {
  const hits = await answersTo(query);
  show(h("h1", {}, hits.length ? t("Closest to “{words}”", { words: query }) : t("Nothing for “{words}”", { words: query })),
    h("div", { class: "cards" }, hits.map((x) => spec("a", { class: "card", href: opens(x) }, h("h3", { class: "row" }, signOf(x), x.title), h("p", {}, prose(short(x.text, 420))), h("span", { class: "id" }, x.at)))));
}

const palette = document.getElementById("palette");
const query = document.getElementById("query");
const answers = document.getElementById("answers");

/** Lower is closer: the start of the name, then of one of its words, then anywhere in it, then around it. */
function closeness(words, name, around = "") {
  const [n, a] = [name.toLowerCase(), around.toLowerCase()];
  if (!words.every((w) => n.includes(w) || a.includes(w))) return null;
  if (n.startsWith(words[0])) return 0;
  if (n.split(/[^\p{L}\p{N}]+/u).some((x) => x.startsWith(words[0]))) return 1;
  return n.includes(words[0]) ? 2 : 3;
}
function closest(words, items, max) {
  return items.map((x) => [closeness(words, x.name, x.around), x]).filter(([c]) => c != null).sort(([a], [b]) => a - b).slice(0, max).map(([, x]) => x);
}

/** A part no module and no project asked for has no place anywhere. */
const absent = (href) => ({ "#/links": !data.links.length, "#/tickets": !hasTickets(), "#/documentation": !data.pages.length })[href] ?? false;

/** Where a brick found in the search opens: its page, or the centre of the relations when that is what was asked. */
let leads = null;
function named(text) {
  const asked = text.toLowerCase().split(/\s+/).filter(Boolean);
  const places = PLACES.filter(([, href]) => !absent(href)).map(([name, href, note, sign]) => ({ name: t(name), href, note: t(note), sign: icon(sign) }));
  if (!asked.length) return leads ? [] : [["Go to", places]];
  const brick = (b) => ({ name: b.title, href: leads ? leads + b.id : link(b.id), note: b.area ? areaWords(areaOf(b))[0] : kindWord(b.kind), sign: mark(b), around: `${b.id} ${b.written} ${b.area ?? ""}` });
  const found = [["Features", closest(asked, [...features().map(brick), ...(leads ? [] : data.legacy).map((l) => ({ name: l.title, href: link(l.id), note: t("Not converted yet"), sign: icon("archive"), around: l.id }))], 6)],
    ["Shared bricks", closest(asked, data.bricks.filter((b) => b.kind !== "feature").map(brick), leads ? 8 : 4)]];
  if (leads) return found;
  return [
    ["Go to", closest(asked, places, 3)],
    ["Links", closest(asked, data.links.map((l) => ({ ...outside(l), name: l.name, note: l.address, sign: icon("link"), around: `${l.address} ${l.module ?? ""}` })), 4)],
    ...found,
    ["Decisions", closest(asked, data.decisions.map((d) => ({ name: d.title.replaceAll("`", ""), href: `#/decision/${d.id}`, note: t(SETTLED[d.state]), sign: icon("scale") })), 4)],
    ["Roadmap", closest(asked, data.proposals.map((p) => ({ name: p.title, href: `#/proposal/${p.id}`, note: t(STATE[p.state]), sign: icon("lightbulb") })), 4)],
  ];
}

function point(option) {
  answers.querySelector("[aria-selected=true]")?.setAttribute("aria-selected", "false");
  option?.setAttribute("aria-selected", "true");
  option?.scrollIntoView({ block: "nearest" });
  if (option) query.setAttribute("aria-activedescendant", option.id);
  else query.removeAttribute("aria-activedescendant");
}

function offer(groups, empty) {
  const kept = answers.querySelector("[aria-selected=true]")?.getAttribute("href");
  let n = 0;
  answers.replaceChildren(...groups.filter(([, all]) => all.length).map(([title, all]) => h("div", { role: "group", "aria-label": t(title) }, h("p", { class: "soft", "aria-hidden": "true" }, t(title)),
    all.map((x) => h("a", { role: "option", id: `answer-${n++}`, tabindex: -1, href: x.href, target: x.target, rel: x.rel, "aria-selected": "false" }, x.sign, h("span", { class: "what" }, x.name), x.note && h("small", {}, x.note))))));
  if (!n) answers.append(h("p", { class: "soft", role: "status" }, empty));
  return [...answers.querySelectorAll("[role=option]")].find((o) => o.getAttribute("href") === kept);
}

let asked = 0;
async function narrow() {
  const mine = ++asked;
  const text = query.value.trim();
  const groups = named(text);
  point(null);
  offer(groups, text ? t("Looking in the rules…") : t("Type part of a name."));
  point(answers.querySelector("[role=option]"));
  if (!text) return;
  if (leads) return void (answers.querySelector("[role=option]") ?? offer([], t("Nothing for “{words}”.", { words: text })));
  await new Promise((go) => setTimeout(go, 120));
  const hits = mine === asked ? await answersTo(text).catch(() => []) : [];
  if (mine !== asked) return;
  const pages = hits.filter((x) => x.source === "page").map((x) => ({ name: x.title, href: opens(x), note: data.pages.find((p) => p.id === x.at)?.source, sign: icon("book-open") }));
  // Found by what they say rather than by their name: they join their own kind, a rule is something else.
  const joined = (title, source) => groups.find(([g]) => g === title)?.[1].push(...hits.filter((x) => x.source === source && !groups.some(([, l]) => l.some((y) => y.href === opens(x)))).slice(0, 2).map((x) => ({ name: x.title.replaceAll("`", ""), href: opens(x), sign: signOf(x) })));
  joined("Decisions", "decision");
  joined("Roadmap", "proposal");
  const all = hits.filter((x) => x.source !== "page" && x.source !== "decision" && x.source !== "proposal");
  const rules = all.slice(0, 5).map((x) => ({ name: short(x.text.replaceAll("`", ""), 110), href: opens(x), note: x.title, sign: signOf(x) }));
  if (all.length > rules.length) rules.push({ name: t("Every rule close to “{words}”", { words: text }), href: `#/find/${encodeURIComponent(text)}`, sign: icon("search") });
  point(offer([...groups, ["Rules", rules], ["Documentation", pages]], t("Nothing for “{words}”.", { words: text })) ?? answers.querySelector("[role=option]"));
}

function openPalette(to = null) {
  if (!data || palette.open) return;
  leads = to;
  query.value = "";
  palette.showModal();
  narrow();
}

/* ---------- My display ---------- */
/** The copy keeps them in the browser; a page that may not store anything still applies them until it closes. */
const KEPT = "scrumia-preferences";
let mine = { path: null, chosen: {} };
async function preferences() {
  if (invoke) mine = await invoke("preferences");
  else try { mine.chosen = JSON.parse(localStorage.getItem(KEPT)) ?? {}; } catch { /* no storage here */ }
  apply();
}
function apply() {
  const root = document.documentElement;
  const asked = mine.chosen.language;
  language = asked === "fr" || asked === "en" ? asked : /^fr\b/i.test(navigator.language) ? "fr" : "en";
  root.lang = language;
  for (const name of ["font", "theme"]) root.dataset[name] = mine.chosen[name] ?? "";
}
async function prefer(changes) {
  for (const [name, value] of Object.entries(changes)) {
    if (invoke) await invoke("prefer", { name, value });
    mine.chosen = { ...mine.chosen, [name]: value };
  }
  if (!invoke) try { localStorage.setItem(KEPT, JSON.stringify(mine.chosen)); } catch { say(t("This browser keeps nothing: the choice lasts until the page closes.")); }
}

function screenPreferences() {
  const CHOICES = {
    language: [t("Language of the interface"), { system: t("Same as the system"), en: "English", fr: "Français" }],
    // One language leaves nothing to choose.
    ...(data.languages.length > 1 && { "reading-language": [t("Language of the project's texts"), { interface: t("Same as the interface"), ...Object.fromEntries(data.languages.map((l) => [l.code, l.name])) }] }),
    font: [t("Typeface"), { standard: "Standard", mono: "Monospace", opendyslexic: "OpenDyslexic", system: t("Your system's") }],
    theme: [t("Theme"), { system: t("Same as the system"), light: t("Light"), dark: t("Dark") }],
  };
  const change = (changes) => prefer(changes).catch((e) => say(String(e))).finally(() => { apply(); frame(); redraw(screenPreferences); });
  // Two kinds never wear the same colour: the other one takes the colour given up.
  const colour = (kind, hue) => { const other = MARKED.find((k) => k !== kind && hueOf(k) === hue); change({ [`${kind}-colour`]: hue, ...(other && { [`${other}-colour`]: hueOf(kind) }) }); };
  const example = (kind) => data.bricks.find((b) => b.kind === kind);
  const kindCard = (kind) => h("section", { class: "lot", "aria-label": kindWord(kind) }, h("header", { class: "band", "data-hue": hueOf(kind) }, framed(kind, example(kind)?.icon ?? PLAIN[kind], "big"), h("div", {}, h("h3", {}, kindWord(kind)), h("p", {}, t(SAYS[kind])))),
    h("div", { class: "inside" }, h("div", { class: "row" }, h("b", {}, t("Colour"))), h("div", { class: "pick", role: "group", "aria-label": `${t("Colour")}, ${kindWord(kind)}` }, Object.entries(HUES).map(([hue, name]) => chosen({ class: "swatch", "data-hue": hue, "data-key": `${kind}-${hue}`, title: t(name), "aria-label": t(name), onclick: () => colour(kind, hue) }, hueOf(kind) === hue))),
      h("div", { class: "row" }, h("b", {}, t("Symbol"))), h("div", { class: "pick", role: "group", "aria-label": `${t("Symbol")}, ${kindWord(kind)}` }, SYMBOLS[kind].map((s) => chosen({ "data-key": `${kind}-${s}`, title: SOLID[s] ? t(SOLID[s][0]) : s, "aria-label": SOLID[s] ? t(SOLID[s][0]) : s, onclick: () => change({ [`${kind}-symbol`]: s }) }, symbolOf(kind) === s, h("span", { class: "kind", "data-hue": hueOf(kind) }, symbol(s)))))));
  const modules = [...new Set([...data.looks.map((l) => l.module), ...data.bricks.map((b) => b.module), ...data.links.map((l) => l.module), ...data.pages.map((p) => p.module)])].filter(Boolean).sort();
  const moduleCard = (m) => {
    const look = lookOf(m);
    const all = h("div", { class: "pick" });
    const pictures = () => Object.keys(ICONS).map((n) => chosen({ title: n, "aria-label": n, "data-key": `${m}-${n}`, onclick: () => change({ [`module:${m}:icon`]: n }) }, look.icon === n, icon(n)));
    return h("section", { class: "lot inside", "aria-label": m }, h("p", {}, originTag(m)),
      h("div", { class: "pick", role: "group", "aria-label": `${t("Colour")}, ${m}` }, Object.entries(HUES).map(([hue, name]) => chosen({ class: "swatch", "data-hue": hue, "data-key": `${m}-${hue}`, title: t(name), "aria-label": t(name), onclick: () => change({ [`module:${m}:colour`]: hue }) }, look.colour === hue))),
      h("details", { class: "swap", ontoggle: (e) => { if (e.target.open && !all.children.length) all.append(...pictures()); } }, h("summary", {}, icon("chevron-right"), t("Another icon")), all));
  };
  const first = { language: "system", "reading-language": "interface", font: "standard", theme: "system", ...Object.fromEntries(MARKED.flatMap((k) => [[`${k}-colour`, FIRST[k][0]], [`${k}-symbol`, FIRST[k][1]]])),
    ...Object.fromEntries(modules.flatMap((m) => ["icon", "colour"].filter((k) => mine.chosen[`module:${m}:${k}`]).map((k) => [`module:${m}:${k}`, lookOf(m).own[k]]))) };
  show(titled(t("My display"), soft(t("Yours alone: it follows you in every project, and no repository holds it."))),
    h("div", { class: "fieldsets" }, Object.entries(CHOICES).map(([name, [title, all]]) => h("fieldset", {}, h("legend", {}, title), Object.entries(all).map(([value, label]) =>
      h("label", { "data-sample": name === "font" && value }, h("input", { type: "radio", name, value, "data-key": `${name}-${value}`, checked: (mine.chosen[name] ?? Object.keys(all)[0]) === value, onchange: () => change({ [name]: value }) }), label))))),
    soft(t("Titles and summaries are read in the language chosen. The rules stay in the one the project is written in.")),
    part("brush", t("My marks for each type of information"), null, soft(t("Colour, frame and name say the kind. The picture inside says which brick it is.")), h("div", { class: "kinds" }, MARKED.map(kindCard))),
    modules.length > 0 && part("toy-brick", t("My marks for each module"), null, soft(t("Each module comes with its own. They tell where a rule, a guide or a link comes from.")), h("div", { class: "kinds" }, modules.map(moduleCard))),
    h("div", { class: "row" }, h("button", { type: "button", "data-key": "first", onclick: () => change(first) }, icon("undo-2"), t("Back to the first settings"))),
    mine.path ? h("p", { class: "soft" }, t("Kept in"), " ", h("code", {}, mine.path)) : h("p", { class: "soft" }, t("This copy keeps them in the browser.")));
}

/* ---------- The window ---------- */
function missing(id) {
  show(h("h1", {}, t("Not here any more")), h("p", {}, rich("{name} is not in this project.", { name: h("code", {}, id) })));
}

function chooseFolder(error) {
  const input = h("input", { id: "folder", required: true, placeholder: "/path/to/project" });
  show(h("form", { class: "stack measure", onsubmit: async (e) => {
    e.preventDefault();
    try { await invoke("open", { path: input.value }); board = null; await reload(); say(""); } catch (x) { say(String(x)); }
  } }, h("h1", {}, t("Which project?")), h("p", { class: "soft" }, error), h("label", { for: "folder" }, t("Folder that holds specs/bricks")), input, h("div", {}, h("button", { class: "primary" }, t("Open")))));
}

/** The menu and the fixed words around the screens; drawn again when the language or the project changes. */
function frame() {
  const [, , preferencesNote] = PLACES.at(-1);
  const place = (href) => { const [name, , note, sign] = PLACES.find((p) => p[1] === href); return absent(href) ? null : h("a", { href, title: t(note) }, icon(sign), h("span", { class: "what" }, t(name)), href === "#/todo" && todo > 0 && h("span", { class: "n" }, String(todo), h("span", { class: "unseen" }, ` ${t("wait for a person")}`))); };
  const todo = Object.values(waiting()).reduce((n, all) => n + all.length, data.findings.length);
  const menu = h("button", { type: "button", class: "bare menu", "aria-label": t("Menu"), "aria-expanded": String(side.classList.contains("open")), onclick: () => menu.setAttribute("aria-expanded", String(side.classList.toggle("open"))) }, icon("menu"));
  side.setAttribute("aria-label", t("Screens"));
  side.replaceChildren(h("div", { class: "head" }, h("a", { class: "brand", href: "#/" }, "ScrumIA Studio"), menu),
    h("div", { class: "places" }, h("button", { type: "button", id: "search", "aria-haspopup": "dialog", "aria-keyshortcuts": "Control+K Meta+K", onclick: () => openPalette() }, icon("search"), h("span", { class: "what" }, t("Search")), h("kbd", { "aria-hidden": "true" }, /Mac|iPhone|iPad/.test(navigator.platform) ? "⌘ K" : "Ctrl K")),
      h("a", { href: "#/preferences", title: t(preferencesNote) }, icon("sliders-horizontal"), h("span", { class: "what" }, t("My display")))),
    ...MENU.map((all, i) => h("div", { class: `places ${i ? "more" : ""}` }, all.map(place))));
  for (const el of [palette, query]) el.setAttribute("aria-label", t("Search or go to"));
  query.placeholder = t("A feature, a rule, a view");
  answers.setAttribute("aria-label", t("Answers"));
  current();
}

const SCREENS = { brick: [screenBrick, "#/"], analysis: [screenAnalysis, "#/analysis"], old: [screenOld, "#/"], relations: [screenRelations, "#/relations"], proposals: [screenProposals, "#/proposals"], proposal: [screenProposal, "#/proposals"], decisions: [screenDecisions, "#/decisions"], decision: [screenDecision, "#/decisions"], map: [screenMap, "#/map"], todo: [screenTodo, "#/todo"], preferences: [screenPreferences, "#/preferences"], find: [screenFind, null], links: [screenLinks, "#/links"], tickets: [screenTickets, "#/tickets"], documentation: [screenDocumentation, "#/documentation"], page: [screenPage, "#/documentation"] };
function where() {
  const path = decodeURIComponent(location.hash.slice(2));
  const [name, rest] = [path.split("/")[0], path.split("/").slice(1).join("/")];
  const [screen, place] = SCREENS[name] ?? [];
  return screen && !absent(`#/${name}`) ? { screen, rest, place: name === "tickets" && rest ? "#/" : place } : { screen: screenTree, rest: "", place: "#/" };
}
function current() {
  for (const a of side.querySelectorAll("a:not(.brand)")) a.getAttribute("href") === where().place ? a.setAttribute("aria-current", "page") : a.removeAttribute("aria-current");
}
async function route() {
  if (!data) return;
  const { screen, rest } = where();
  await screen(rest);
  current();
}

async function reload(draw = true) {
  data = await invoke("studio");
  use();
  if (draw) await route();
}

function use() {
  // The title follows the reader everywhere it is shown; the one it was written with is still searched for.
  for (const b of data.bricks) {
    const written = b.title;
    Object.defineProperties(b, { written: { value: written }, title: { get: () => b.titles[reader()] ?? written } });
  }
  bricks = new Map(data.bricks.map((b) => [b.id, b]));
  frame();
}

// The window has no tabs: it hands a link to the person's own browser.
if (invoke) addEventListener("click", (e) => {
  const out = e.target.closest?.("a[target=_blank]");
  if (!out) return;
  e.preventDefault();
  invoke("browse", { address: out.getAttribute("href") }).catch((x) => say(String(x)));
});
addEventListener("hashchange", async () => { say(""); drawer.close(); side.classList.remove("open"); await route(); scrollTo(0, 0); main.focus({ preventScroll: true }); });
addEventListener("keydown", (e) => {
  // Beside the page, the drawer is not modal: the browser does not close it by itself.
  if (e.key === "Escape" && drawer.open && !drawer.matches(":modal") && !palette.open) drawer.close();
  if (!(e.ctrlKey || e.metaKey) || e.altKey || e.shiftKey || e.key.toLowerCase() !== "k") return;
  e.preventDefault();
  if (palette.open) palette.close();
  else openPalette();
});
query.addEventListener("input", narrow);
query.addEventListener("keydown", (e) => {
  const all = [...answers.querySelectorAll("[role=option]")];
  const at = all.findIndex((o) => o.getAttribute("aria-selected") === "true");
  const step = { ArrowDown: 1, ArrowUp: -1 }[e.key];
  if (step && all.length) { e.preventDefault(); point(all[(at + step + all.length) % all.length]); }
  if (e.key === "Enter" && !e.isComposing) { e.preventDefault(); all[at]?.click(); }
});
answers.addEventListener("pointermove", (e) => { const o = e.target.closest("[role=option]"); if (o && o.getAttribute("aria-selected") !== "true") point(o); });
palette.addEventListener("click", (e) => { if (e.target === palette || e.target.closest("[role=option]")) palette.close(); });
palette.addEventListener("close", () => asked++);
(async () => {
  await preferences().catch((e) => { apply(); say(`${t("Your preferences could not be read.")} ${e}`); });
  if (data) { use(); route(); } else if (invoke) reload().catch((e) => chooseFolder(String(e)));
})();
