"use strict";
const main = document.getElementById("main");
const status = document.getElementById("status");
const invoke = window.__TAURI__?.core?.invoke;
const KIND = { constraint: "Shared constraints", data: "Data", mechanism: "Mechanisms", feature: "Features" };
const STATE = { next: "Next version", later: "Later", undecided: "To decide", declined: "Declined" };
const PLACES = [
  ["Features", "#/", "Everything the product does, by area", "tree"],
  ["Map", "#/map", "Explore what is tied to what", "map"],
  ["Roadmap", "#/proposals", "What comes next, later, or not at all", "road"],
  ["Decisions", "#/decisions", "What was settled, by whom, and what is open", "scales"],
  ["To do", "#/todo", "What waits for you", "todo"],
  ["Analysis", "#/analysis", "What each feature weighs", "bars"],
  ["Tickets", "#/tickets", "What is ready, under way and done", "ticket"],
  ["Links", "#/links", "Environments and official documentation", "link"],
  ["Documentation", "#/documentation", "The guides of the project and its modules", "book"],
  ["Preferences", "#/preferences", "The typeface and the theme you read with", "sliders"],
];
const SETTLED = { open: "To decide", "settled-by-agent": "Chosen by an agent alone", "settled-by-person": "Decided by a person" };
const ANSWERED = { open: "Suggested answer", "settled-by-agent": "An agent chose, nobody has confirmed", "settled-by-person": "Decided" };
const DOMAIN = { product: "🎯 Product", ux: "👁️ UX", security: "🔒 Security", technical: "⚙️ Technical", data: "🗄️ Data", legal: "⚖️ Legal", process: "🔁 Process" };
const CHOICES = {
  font: ["Typeface", { standard: "Standard", mono: "Monospace", opendyslexic: "OpenDyslexic", system: "Your system's" }],
  theme: ["Theme", { system: "Same as the system", light: "Light", dark: "Dark" }],
};
const VIEW = {
  Everything: null,
  Product: ["Why", "Rules", "Screen"],
  Developer: ["Rules", "Screen", "Contract", "Data", "Technical", "Criteria"],
  Test: ["Criteria"],
};
const ICON = {
  search: '<circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/>',
  chevron: '<path d="M9 6l6 6-6 6"/>',
  close: '<path d="M6 6l12 12M18 6L6 18"/>',
  tree: '<path d="M5 4v14h6M5 10h6M14 7h6v5h-6zM14 15h6v5h-6z"/>',
  map: '<circle cx="5" cy="12" r="2.5"/><circle cx="19" cy="5" r="2.5"/><circle cx="19" cy="19" r="2.5"/><path d="M7.5 11l9-5M7.5 13l9 5"/>',
  road: '<path d="M4 5h4v14H4zM10 5h4v9h-4zM16 5h4v6h-4z"/>',
  scales: '<path d="M12 4v16M7 20h10M5 7h14M5 7l-3 7h6zM19 7l-3 7h6z"/>',
  plus: '<path d="M12 6v12M6 12h12"/>',
  minus: '<path d="M6 12h12"/>',
  todo: '<path d="M4 12l5 5L20 6"/>',
  bars: '<path d="M5 20V10M12 20V4M19 20v-7"/>',
  ticket: '<path d="M4 7h16v3.5a1.5 1.5 0 0 0 0 3V17H4v-3.5a1.5 1.5 0 0 0 0-3zM14 7v2M14 11v2M14 15v2"/>',
  link: '<path d="M10 14a4 4 0 0 0 6 0l3-3a4 4 0 0 0-6-6l-1 1M14 10a4 4 0 0 0-6 0l-3 3a4 4 0 0 0 6 6l1-1"/>',
  book: '<path d="M12 6c-2-1.5-5-2-8-2v14c3 0 6 .5 8 2 2-1.5 5-2 8-2V4c-3 0-6 .5-8 2zM12 6v14"/>',
  sliders: '<path d="M4 8h9M17 8h3M4 16h3M11 16h9"/><circle cx="15" cy="8" r="2"/><circle cx="9" cy="16" r="2"/>',
  screen: '<rect x="3" y="4" width="18" height="12" rx="1.5"/><path d="M8 20h8M12 16v4"/>',
  access: '<circle cx="12" cy="4.5" r="1.7"/><path d="M5 9l7 1.5L19 9M12 10.5V15M12 15l-3 6M12 15l3 6"/>',
  contract: '<path d="M8 4c-3 0-2 4-2 6s-2 2-2 2 2 0 2 2-1 6 2 6M16 4c3 0 2 4 2 6s2 2 2 2-2 0-2 2 1 6-2 6"/>',
  data: '<ellipse cx="12" cy="6" rx="7" ry="3"/><path d="M5 6v12c0 1.7 3.1 3 7 3s7-1.3 7-3V6M5 12c0 1.7 3.1 3 7 3s7-1.3 7-3"/>',
  untested: '<path d="M12 4l9 16H3zM12 10v4M12 17v.5"/>',
  ask: '<circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.7.3-1 .8-1 1.7M12 16.5v.3"/>',
  idea: '<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9V15h7v-1.1A6 6 0 0 0 12 3z"/>',
};
/** Read from the specs, never written in them: a tag cannot be out of date. */
const TAG = {
  screen: ["Screen", (b) => b.facts.some((f) => f.view === "Screen")],
  access: ["Accessibility", (b) => b.facts.some((f) => f.case === "a11y")],
  contract: ["Contract", (b) => b.facts.some((f) => f.view === "Contract")],
  data: ["Data", (b) => b.facts.some((f) => f.view === "Data")],
  untested: ["No automated test", (b) => !b.weight.tested],
  idea: ["Ideas waiting", (b) => ideas(b).length > 0],
  ask: ["Decisions waiting", (b) => pending(b).length > 0],
};
let data = window.SNAPSHOT;
let chosenView = "Everything";
let bricks = new Map();

/** Text always goes in as text: a spec can hold anything, markup included. */
function h(tag, props, ...children) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(props || {})) {
    if (k.startsWith("on")) el.addEventListener(k.slice(2), v);
    else if (v === true) el.setAttribute(k, "");
    else if (v !== false && v != null) el.setAttribute(k, v);
  }
  el.append(...children.flat(9).filter((c) => c != null && c !== false));
  return el;
}
/** Drawn from the constants above only, never from a spec. */
function icon(name) {
  const box = document.createElement("span");
  box.className = "icon";
  box.setAttribute("aria-hidden", "true");
  box.innerHTML = `<svg viewBox="0 0 24 24">${ICON[name]}</svg>`;
  return box;
}
const show = (...children) => main.replaceChildren(...children.flat(9).filter((c) => c != null && c !== false && c !== ""));
const prose = (text) => text.split("`").map((t, i) => (i % 2 ? h("code", {}, t) : t));
const plural = (n, one, many = one + "s") => `${n.toLocaleString("en")} ${n === 1 ? one : many}`;
const link = (id) => (bricks.has(id) ? `#/brick/${id}` : `#/old/${id}`);
const titleOf = (id) => bricks.get(id)?.title ?? data.legacy.find((l) => l.id === id)?.title ?? id;
const say = (text) => (status.textContent = text);

/** Same rule as the engine: a sentence that starts with a parameter keeps its capital. */
function fill(text, args = {}) {
  const out = Object.entries(args).reduce((t, [k, v]) => t.replaceAll(`{${k}}`, v), text);
  return text.startsWith("{") && out !== text ? out[0].toUpperCase() + out.slice(1) : out;
}

function node(id, note, here) {
  return h("a", { class: "node" + (here ? " here" : ""), href: link(id), "data-id": id }, h("span", {}, titleOf(id)), note && h("small", {}, note));
}

/** Draws a line per use, and lights up everything tied to the node under the pointer. */
function wire(map, edges) {
  const NS = "http://www.w3.org/2000/svg";
  const svg = document.createElementNS(NS, "svg");
  svg.setAttribute("aria-hidden", "true");
  map.prepend(svg);
  const nodes = new Map([...map.querySelectorAll(".node")].map((n) => [n.dataset.id, n]));
  const paths = edges.filter(([a, b]) => nodes.has(a) && nodes.has(b)).map(([a, b]) => {
    const el = document.createElementNS(NS, "path");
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

const features = () => data.bricks.filter((b) => b.kind === "feature");
const purpose = (b) => b.facts.find((f) => f.view === "Why")?.text ?? "";
const ideas = (b) => data.proposals.filter((p) => b.proposals.includes(p.id) && p.state !== "declined");
const decided = (b) => data.decisions.filter((d) => b.decisions.includes(d.id));
const pending = (b) => decided(b).filter((d) => d.state !== "settled-by-person");
const tagsOf = (b) => Object.keys(TAG).filter((t) => TAG[t][1](b));
const areaOf = (b) => data.areas.find((a) => a.name === b?.area) ?? { icon: "•", name: b?.area ?? "Without an area", colour: "slate", text: "" };
const tile = (area) => h("span", { class: "tile", "data-colour": area.colour, "aria-hidden": "true" }, area.icon);

/** One line of the tree. What is under it is built when it opens, so a broken loop of inclusions cannot hang the page. */
function branch(id, top = true) {
  const b = bricks.get(id);
  const parts = b ? [...new Set(b.uses.map((u) => u.id))] : [];
  const line = h("div", { class: "line" },
    top && b ? h("button", { type: "button", class: "name", "aria-haspopup": "dialog", onclick: () => openDrawer(b) }, b.title) : h("a", { class: "name", href: link(id) }, titleOf(id)),
    top && b && h("span", { class: "marks" }, tagsOf(b).map((t) => h("span", { title: TAG[t][0], class: `mark ${t}` }, icon(t), h("span", { class: "unseen" }, TAG[t][0])))));
  const item = h("li", { "data-id": id }, line);
  if (parts.length) {
    line.prepend(h("button", { type: "button", class: "fold", "aria-label": `What ${titleOf(id)} includes`, "aria-expanded": "false", onclick: (e) => {
      const open = e.currentTarget.getAttribute("aria-expanded") !== "true";
      e.currentTarget.setAttribute("aria-expanded", String(open));
      if (open) item.append(h("ul", {}, parts.map((p) => branch(p, false))));
      else item.querySelector("ul").remove();
    } }, icon("chevron")));
  }
  return item;
}

const chosenTags = new Set();
function screenTree() {
  const all = features();
  const names = [...data.areas.map((a) => a.name), ...new Set(all.map((b) => b.area ?? "").filter((n) => !data.areas.some((a) => a.name === n)).sort((a, b) => (!a) - (!b) || a.localeCompare(b)))];
  const byTitle = (list) => [...list].sort((a, b) => a.title.localeCompare(b.title));
  const area = (a, list) => h("section", { "data-colour": a.colour }, h("header", {}, tile(a), h("div", {}, h("h2", {}, a.name), a.text && h("p", { class: "soft" }, a.text)), h("span", { class: "count" }, String(list.length))),
    h("ul", {}, byTitle(list).map((x) => branch(x.id))));
  const tree = h("div", { class: "tree" });
  const found = h("p", { class: "soft", role: "status" });
  const draw = () => {
    const kept = all.filter((b) => [...chosenTags].every((t) => TAG[t][1](b)));
    tree.replaceChildren(...names.map((n) => [n, kept.filter((b) => (b.area ?? "") === n)]).filter(([, list]) => list.length).map(([, list]) => area(areaOf(list[0]), list)));
    if (data.legacy.length && !chosenTags.size) tree.append(area({ icon: "📦", name: "Not converted yet", colour: "slate", text: "Still in the older format." }, data.legacy));
    found.textContent = chosenTags.size ? `${kept.length} of ${plural(all.length, "feature")}${chosenTags.size > 1 ? " with all of these" : ""}` : `${plural(all.length + data.legacy.length, "feature")}. Choose one to know more, or unfold it to see what it is made of.`;
  };
  draw();
  show(h("div", { class: "stack" }, h("h1", {}, "What the product does"), found,
    h("div", { class: "chips", role: "group", "aria-label": "Keep only" }, Object.entries(TAG).map(([t, [label, has]]) =>
      h("button", { type: "button", class: `chip ${t}`, "aria-pressed": String(chosenTags.has(t)), onclick: (e) => {
        if (!chosenTags.delete(t)) chosenTags.add(t);
        e.currentTarget.setAttribute("aria-pressed", String(chosenTags.has(t)));
        draw();
      } }, icon(t), label, h("small", {}, String(all.filter(has).length)))))), tree);
}

const drawer = document.getElementById("drawer");
/** Enough to know whether this is the one, without leaving the tree. */
function openDrawer(b) {
  const a = areaOf(b);
  const w = b.weight;
  const parts = [...new Set(b.uses.map((u) => u.id))];
  const list = (title, items) => items.length ? h("section", { class: "stack" }, h("h3", {}, title), h("ul", { class: "links" }, items)) : null;
  drawer.dataset.colour = a.colour;
  drawer.replaceChildren(
    h("header", {}, tile(a), h("div", {}, h("p", { class: "soft" }, a.name), h("h2", { id: "drawer-title" }, b.title)),
      h("button", { type: "button", class: "bare", "aria-label": "Close", onclick: () => drawer.close() }, icon("close"))),
    h("div", { class: "inside" },
      h("p", {}, prose(purpose(b))),
      h("div", { class: "chips" }, tagsOf(b).map((t) => h("span", { class: `chip ${t}` }, icon(t), TAG[t][0]))),
      h("dl", { class: "figures" }, [[w.total.toLocaleString("en"), "words, all included"], [`${w.tested} of ${w.criteria}`, "criteria with a test"], [String(parts.length), parts.length === 1 ? "brick included" : "bricks included"]]
        .map(([n, what]) => h("div", {}, h("dt", {}, what), h("dd", {}, n)))),
      list("Decisions", decided(b).map((d) => h("li", {}, h("a", { href: `#/decision/${d.id}` }, prose(d.title)), h("small", { class: d.state === "settled-by-person" ? "soft" : "yours" }, SETTLED[d.state])))),
      list("Ideas waiting on it", ideas(b).map((p) => h("li", {}, h("a", { href: `#/proposal/${p.id}` }, p.title), h("small", { class: "soft" }, STATE[p.state])))),
      list("Made of", parts.map((p) => h("li", {}, h("a", { href: link(p) }, titleOf(p)))))),
    h("footer", {}, h("a", { class: "go", href: link(b.id) }, "Read it"), h("a", { href: `#/analysis/${b.id}` }, "Analysis")));
  drawer.showModal();
}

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
  const part = (title, hint, all, body) => all.length ? h("section", { class: "stack" }, h("h2", {}, `${title} (${all.length})`), h("p", { class: "soft measure" }, hint),
    h("div", { class: "cards" }, all.map((p) => h("a", { class: "card", href: `#/proposal/${p.id}` }, h("h3", {}, p.title), body(p))))) : "";
  const why = (p) => h("p", { class: "soft" }, prose(p.reason));
  const problem = (f) => h("li", {}, prose(f.message), bricks.has(f.about) ? [" ", h("a", { href: link(f.about) }, "Open")] : "");
  const repair = [["To repair", data.findings.filter((f) => f.error)], ["To look at", data.findings.filter((f) => !f.error)]]
    .map(([title, all]) => all.length ? h("section", { class: "stack" }, h("h2", {}, `${title} (${all.length})`), h("ul", { class: "list measure" }, all.map(problem))) : "");
  const choices = (title, hint, all) => all.length ? h("section", { class: "stack" }, h("h2", {}, `${title} (${all.length})`), h("p", { class: "soft measure" }, hint), h("div", { class: "cards" }, all.map(decisionCard))) : "";
  const nothing = !decisions.length && !alone.length && !questions.length && !ready.length && !unsorted.length && !data.findings.length;
  show(h("h1", {}, nothing ? "Nothing waits for you" : "What waits for you"),
    choices("To decide", "The most pressing first. Each has a suggested answer.", decisions),
    choices("Chosen without you", "An agent settled them while working. Confirm them, or choose otherwise.", alone),
    repair,
    part("Questions on an idea", "The idea stays closed until someone answers.", questions, (p) => h("ul", { class: "asked" }, p.questions.map((q) => h("li", {}, prose(q))))),
    part("Ready to be approved", "Nothing blocks them: approving writes them into the specs.", ready, why),
    part("Ideas to sort", "Next version, later, or declined.", unsorted, why));
}

function screenMap() {
  const edges = data.bricks.flatMap((b) => [...new Set(b.uses.map((u) => u.id))].map((u) => [u, b.id]));
  const of = (...kinds) => data.bricks.filter((b) => kinds.includes(b.kind)).map((b) => b.id);
  const columns = [of("constraint"), of("data", "mechanism"), of("feature")];
  arrange(columns, edges);
  const names = [KIND.constraint, `${KIND.data} and ${KIND.mechanism.toLowerCase()}`, KIND.feature];
  const map = h("div", { class: "map whole" }, columns.map((ids, i) => h("section", { class: "group" }, h("h2", {}, names[i]), ids.map((id) => {
    const n = bricks.get(id).proposals.length;
    return node(id, n ? plural(n, "proposal") : null);
  }))));
  show(
    h("div", { class: "stack" }, h("h1", {}, "What the specs are made of"),
      h("p", { class: "soft measure" }, "Each feature on the right is assembled from the bricks before it. Point at one to see everything it is tied to, open it to read it.")),
    map,
  );
  wire(map, edges);
}

const wanted = (view) => !VIEW[chosenView] || VIEW[chosenView].includes(view);

function fact(f, args, number) {
  return h("div", { class: "fact" }, number && h("span", { class: "number" }, number),
    h("p", {}, prose(fill(f.text, args))), h("span", { class: "id" }, [f.name, f.case, ...f.was].filter(Boolean).join("  ")));
}

function section(brick, view, drawn) {
  const all = brick.facts.filter((f) => f.view === view && !drawn.includes(`${brick.id}.${f.name}`));
  return wanted(view) && all.length ? h("section", { class: "section" }, h("h2", {}, view), all.map((f) => fact(f))) : null;
}

function drawingFrame(html, title) {
  const frame = h("iframe", { sandbox: "allow-same-origin", srcdoc: html, title });
  // No script runs in there: the page only reads how tall the drawing is.
  const fit = () => { const doc = frame.contentDocument; if (doc?.body) frame.style.height = `${doc.documentElement.offsetHeight + 4}px`; };
  frame.addEventListener("load", () => { fit(); new ResizeObserver(fit).observe(frame); });
  return frame;
}

/** The drawing beside the sentences it draws, joined by a number. */
function screenWithSketch(b) {
  const { html, rules } = b.sketch;
  const frame = drawingFrame(html, `Sketch of ${b.title}`);
  const drawn = rules.map((r, i) => {
    const [id, name] = r.split(".");
    const from = bricks.get(id);
    return fact(from.facts.find((f) => f.name === name), b.weight.parts.find((p) => p.id === id)?.args, i + 1);
  });
  const rest = b.facts.filter((f) => f.view === "Screen" && !rules.includes(`${b.id}.${f.name}`));
  return h("section", { class: "section" }, h("h2", {}, "Screen"),
    h("p", { class: "soft" }, "Numbers mark what this feature brings. Grey is what is there without it."),
    h("div", { class: "drawn" }, frame, h("div", { class: "section" }, drawn)),
    rest.map((f) => fact(f)));
}

function tabs(b, here) {
  return h("div", { class: "tabs" }, [["Read", `#/brick/${b.id}`], ["Analysis", `#/analysis/${b.id}`], ...(hasTickets() ? [["Tickets", `#/tickets/${b.id}`]] : [])].map(([name, href]) =>
    h("a", { href, "aria-current": name === here && "page" }, name)));
}
const heading = (b, here) => h("div", { class: "stack" }, b.kind === "feature" ? h("div", { class: "where" }, tile(areaOf(b)), h("span", {}, areaOf(b).name), h("span", { class: "id" }, b.id)) : h("span", { class: "id" }, b.id), b.module && h("p", { class: "soft" }, "Comes with the module ", h("code", {}, b.module), ", and is changed there."), h("h1", {}, b.title), tabs(b, here));

function screenBrick(id) {
  const b = bricks.get(id);
  if (!b) return missing(id);
  const drawn = b.sketch && wanted("Screen");
  const order = ["Why", "Screen", ...data.views.filter((v) => v !== "Why" && v !== "Screen")];
  const own = order.map((v) => (v === "Screen" && drawn ? screenWithSketch(b) : section(b, v, drawn ? b.sketch.rules : []))).filter(Boolean);
  const proposals = data.proposals.filter((p) => b.proposals.includes(p.id));
  show(
    heading(b, "Read"),
    h("div", { class: "switch", role: "group", "aria-label": "Reader" }, Object.keys(VIEW).map((v) =>
      h("button", { type: "button", "aria-pressed": String(v === chosenView), onclick: () => { chosenView = v; screenBrick(id); main.querySelector("[aria-pressed=true]").focus(); } }, v))),
    proposals.length ? h("p", { class: "soft" }, "Thought of, not approved: ", proposals.flatMap((p, i) => [i ? ", " : "", h("a", { href: `#/proposal/${p.id}` }, p.title), ` (${STATE[p.state].toLowerCase()})`])) : "",
    decided(b).length ? h("p", { class: "soft" }, "Decisions behind it: ", decided(b).flatMap((d, i) => [i ? ", " : "", h("a", { href: `#/decision/${d.id}` }, prose(d.title)), ` (${SETTLED[d.state].toLowerCase()})`])) : "",
    h("div", {}, own.length ? own : h("p", { class: "soft" }, "Nothing of its own for this reader.")),
  );
}

const share = (n, total) => {
  const percent = (100 * n) / Math.max(1, total);
  return percent > 0 && percent < 1 ? "under 1 %" : `${Math.round(percent)} %`;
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
  return h("div", { class: "track", role: "img", "aria-label": `${plural(w.total, "word")}, ${share(w.parts[0].words, w.total)} its own` }, bar);
}
const legend = () => h("p", { class: "legend soft" }, h("i", { class: "own" }), "Its own text", h("i"), "Brought in from shared bricks");

function screenAnalysis(id) {
  return id ? analysisOf(id) : analysisOfAll();
}

function analysisOfAll() {
  const all = data.bricks.filter((b) => b.kind === "feature").sort((a, b) => b.weight.total - a.weight.total);
  const scale = Math.max(1, ...all.map((b) => b.weight.total));
  show(h("div", { class: "stack" }, h("h1", {}, "What each feature weighs"),
    h("p", { class: "soft measure" }, `The words an agent holds in its context if it brings in the whole feature. The middle one here is ${plural(data.middle, "word")}.`), legend()),
  h("div", { class: "scroll" }, h("table", {}, h("thead", {}, h("tr", {}, ["Feature", "Words", "", "Criteria with a test", "Checks met"].map((t) => h("th", { scope: "col" }, t)))),
    h("tbody", {}, all.map((b) => h("tr", {},
      h("th", { scope: "row" }, h("a", { href: `#/analysis/${b.id}` }, b.title)),
      h("td", { class: "figure" }, b.weight.total.toLocaleString("en")),
      h("td", { class: "wide" }, weightBar(b, scale)),
      h("td", { class: "figure" }, `${b.weight.tested} of ${b.weight.criteria}`),
      h("td", { class: "figure" }, `${b.weight.checks.filter((c) => c.met).length} of ${b.weight.checks.length}`)))))));
}

function analysisOf(id) {
  const b = bricks.get(id);
  if (!b) return missing(id);
  const w = b.weight;
  const tip = h("div", { class: "tip", hidden: true });
  const rows = w.parts.map((p, i) => {
    const inner = bricks.get(p.id);
    const others = inner.used_by.filter((u) => u !== b.id).length;
    return h("details", { "data-row": i }, h("summary", {}, h("span", { class: "name" }, h("i", { class: i ? "" : "own" }), i ? inner.title : "Its own text"),
      h("span", { class: "soft" }, i ? (others ? `also in ${plural(others, "other brick")}` : "only here") : ""), h("span", { class: "figure" }, plural(p.words, "word")), h("span", { class: "figure" }, share(p.words, w.total))),
    h("div", { class: "body" }, data.views.map((v) => { const all = inner.facts.filter((f) => f.view === v); return all.length ? h("section", { class: "section" }, h("h3", {}, v), all.map((f) => fact(f, p.args))) : null; }),
      i ? h("p", {}, h("a", { href: link(p.id) }, "Open this brick")) : null));
  });
  const point = (part, e) => {
    rows.forEach((r) => r.classList.toggle("on", r.dataset.row === part));
    box.querySelectorAll(".part").forEach((s) => s.classList.toggle("off", part != null && s.dataset.part !== part));
    tip.hidden = part == null;
    if (part == null) return;
    const p = w.parts[part];
    tip.replaceChildren(h("b", {}, plural(p.words, "word")), ` ${+part ? titleOf(p.id) : "Its own text"}, ${share(p.words, w.total)}`);
    if (e) tip.style.left = `${Math.min(Math.max(0, e.clientX - box.getBoundingClientRect().left), box.clientWidth - tip.offsetWidth)}px`;
  };
  const box = h("div", { class: "weigh" }, weightBar(b, w.total, point), tip);
  rows.forEach((r) => { r.addEventListener("pointerenter", () => point(r.dataset.row)); r.addEventListener("pointerleave", () => point(null)); });
  const times = data.middle ? w.total / data.middle : 0;
  const around = h("div", { class: "map" },
    h("div", { class: "list" }, h("h3", {}, "Includes"), b.uses.length ? [...new Set(b.uses.map((u) => u.id))].map((u) => node(u)) : h("p", { class: "soft" }, "Nothing.")),
    h("div", { class: "list" }, node(b.id, null, true)),
    h("div", { class: "list" }, h("h3", {}, "Included by"), b.used_by.length ? b.used_by.map((u) => node(u)) : h("p", { class: "soft" }, "Nothing.")));
  const further = b.reaches.filter((r) => !b.used_by.includes(r));
  show(heading(b, "Analysis"),
    h("section", { class: "stack" }, h("h2", {}, `${plural(w.total, "word")} once everything is brought in`),
      b.kind === "feature" && times ? h("p", { class: "soft" }, `${times.toFixed(1)} times the middle feature of this project (${plural(data.middle, "word")}).`) : "",
      box, legend(), h("div", { class: "parts" }, rows)),
    b.kind === "feature" ? h("section", { class: "stack" }, h("h2", {}, "What can be checked by counting"),
      h("ul", { class: "list" }, w.checks.map((c) => h("li", { class: c.met ? "met" : "unmet" }, h("b", {}, c.met ? "Yes" : "No"), c.what))),
      w.longest ? h("p", { class: "soft" }, "Longest sentence to read: ", h("code", {}, w.longest[0]), `, ${plural(w.longest[1], "word")}.`) : "") : "",
    h("section", { class: "stack" }, h("h2", {}, "What it is tied to"), around,
      further.length ? h("p", {}, "A change here also reaches ", further.flatMap((r, i) => [i ? ", " : "", h("a", { href: link(r) }, titleOf(r))]), ".") : ""));
  wire(around, [...b.uses.map((u) => [u.id, b.id]), ...b.used_by.map((u) => [b.id, u])]);
}

function screenOld(id) {
  const l = data.legacy.find((x) => x.id === id);
  if (!l) return missing(id);
  show(
    h("div", { class: "stack measure" }, h("span", { class: "id" }, l.id), h("h1", {}, l.title), h("p", {}, prose(l.brief)),
      h("p", { class: "soft" }, `${plural(l.words, "word")}, status ${l.status || "unknown"}. Still one directory of files: it can be searched here, and read there.`)),
    l.links.length ? h("section", { class: "stack" }, h("h2", {}, "Its index names"), h("div", { class: "rows" }, l.links.map((x) => h("a", { href: link(x) }, titleOf(x))))) : "");
}

/** The copy that opens in a browser holds no ticket: it would show yesterday's as today's. */
const hasTickets = () => Boolean(invoke && data.tickets);
let board = null;
let boardShown = null;
async function readTickets(finished) {
  try { board = { ...(await invoke("tickets", { finished })), at: new Date(), problem: null }; } catch (e) { board = { ...board, problem: String(e) }; }
}
function ticketCard(t, where) {
  const body = [h("h3", {}, t.title), h("small", {}, [t.number ? `#${t.number}` : "Draft", where].filter(Boolean).join(" · ")),
    t.labels.length ? h("span", { class: "chips" }, t.labels.map((l) => h("span", { class: "chip" }, l))) : null];
  return t.url ? h("a", { class: "card ticket", ...outside({ address: t.url }) }, body) : h("div", { class: "card ticket" }, body);
}
function lanes(groups) {
  return h("div", { class: "lanes", tabindex: 0, role: "group", "aria-label": "Tickets" }, groups.map(([name, all, where]) => h("section", { class: "stack" }, h("h2", {}, `${name} (${all.length})`),
    all.length ? all.map((t) => ticketCard(t, where?.(t))) : h("p", { class: "soft" }, "None."))));
}
/** The nearest date first; a sprint without a date after them, and tickets without a sprint last. */
function bySprint() {
  const all = board.columns.flatMap((c) => c.tickets.map((t) => ({ ...t, status: c.name })));
  const sprints = all.reduce((m, t) => m.set(t.milestone ?? "", [...(m.get(t.milestone ?? "") ?? []), t]), new Map());
  const due = (list) => list.find((t) => t.due)?.due ?? "9999";
  return [...sprints].sort(([a, x], [b, y]) => (!a) - (!b) || due(x).localeCompare(due(y)) || a.localeCompare(b, undefined, { numeric: true })).map(([name, list]) => [name || "No sprint", list, (t) => t.status]);
}
/** All the tickets, or those that name one brick. */
async function screenTickets(id) {
  const b = id && bricks.get(id);
  if (id && !b) return missing(id);
  const title = () => (b ? heading(b, "Tickets") : h("h1", {}, "Tickets"));
  const own = () => [...board.columns.flatMap((c) => c.tickets.map((t) => ({ ...t, status: c.name }))), ...board.closed.map((t) => ({ ...t, status: "Closed without being finished" })), ...board.discussions.map((t) => ({ ...t, status: "Discussion" }))].filter((t) => t.bricks.includes(b.id));
  const here = location.hash;
  const read = async (finished) => {
    say("Reading the tickets…");
    await readTickets(finished);
    if (location.hash !== here) return;
    say("");
    draw();
  };
  const draw = () => {
    const shown = boardShown ?? data.tickets.shown;
    const known = board?.at;
    const button = (label, act, pressed) => h("button", { type: "button", "aria-pressed": pressed, onclick: act }, label);
    show(h("div", { class: "stack" }, title(),
      board?.problem && h("div", { class: "decide", role: "alert" }, h("h2", {}, "The tickets could not be read"), h("p", {}, board.problem), known && h("p", { class: "soft" }, "What follows is from the last time.")),
      known && h("p", { class: "soft" }, `Read at ${board.at.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}. ${board.finished ? "" : "Finished tickets are left out. "}Nothing can be changed from here.`),
      known && board.read < board.total && h("p", {}, `Only ${board.read} of ${plural(board.total, "ticket")} are shown: the tracker holds more than one reading brings.`),
      h("div", { class: "switch" }, known && !b && [["board", "By column"], ["sprints", "By sprint"]].map(([v, label]) => button(label, () => { boardShown = v; draw(); }, String(shown === v))),
        button("Read again", () => read(board?.finished ?? false)), known && button("With finished ones", () => read(!board.finished), String(board.finished)))),
      known && b && (own().length ? h("div", { class: "cards" }, own().map((t) => ticketCard(t, [t.status, t.milestone].filter(Boolean).join(" · ")))) : h("p", {}, "No ticket names it. One that writes ", h("code", {}, b.id), " in its text shows here.")),
      known && !b && lanes(shown === "sprints" ? bySprint() : board.columns.map((c) => [c.name, c.tickets, (t) => t.milestone])),
      known && !b && [["Closed without being finished", board.closed], ["Discussions", board.discussions]].map(([title, all]) => all.length ? h("section", { class: "stack" }, h("h2", {}, `${title} (${all.length})`), h("div", { class: "cards" }, all.map((t) => ticketCard(t, t.status)))) : null));
  };
  if (board) return draw();
  show(title(), h("p", { class: "soft" }, "Reading the tickets…"));
  await read(false);
}

const outside = (l) => ({ href: l.address, target: "_blank", rel: "noopener noreferrer" });
/** A module that is not installed brings no link, and without any link this screen does not exist. */
function screenLinks() {
  const from = [...new Set(data.links.map((l) => l.module))];
  show(h("div", { class: "stack" }, h("h1", {}, "Links"), h("p", { class: "soft measure" }, "They open in your own browser.")),
    from.map((m) => h("section", { class: "stack" }, h("h2", {}, m ?? "This project"),
      h("div", { class: "cards" }, data.links.filter((l) => l.module === m).map((l) => h("a", { class: "card", ...outside(l) }, h("h3", {}, l.name), h("span", { class: "id" }, l.address)))))));
}

const pageAt = (id) => `#/page/${encodeURIComponent(id)}`;
/** The first line that holds a word asked for. */
const passage = (text, words) => text.split("\n").find((l) => words.some((w) => l.toLowerCase().includes(w)))?.replace(/^[#>\s*|-]+/, "") ?? "";

function screenDocumentation() {
  const whose = [...new Set(data.pages.map((p) => p.module))];
  const rows = (all) => h("div", { class: "rows" }, all.map(([p, name]) => h("a", { href: pageAt(p.id) }, name)));
  // A source of one page is that page: its name is enough.
  const sources = (all) => {
    const named = [...new Set(all.map((p) => p.source))].map((s) => [s, all.filter((p) => p.source === s)]);
    const alone = named.filter(([, of]) => of.length === 1).map(([s, [p]]) => [p, s]);
    return [alone.length ? rows(alone) : null, ...named.filter(([, of]) => of.length > 1).map(([s, of]) => h("section", { class: "stack" }, h("h3", {}, s), rows(of.map((p) => [p, p.title]))))];
  };
  show(h("div", { class: "stack" }, h("h1", {}, "Documentation"), h("p", { class: "soft measure" }, "What the project and its modules give to read. The search looks in it too.")),
    whose.map((m) => h("section", { class: "stack source" }, h("h2", {}, m ?? "This project"), sources(data.pages.filter((p) => p.module === m)))));
}

async function screenPage(id) {
  const p = data.pages.find((x) => x.id === id);
  if (!p) return missing(id);
  let text;
  try { text = p.text ?? (await invoke("page", { id })); } catch (e) { return say(String(e)); }
  if (decodeURIComponent(location.hash) !== `#/page/${id}`) return;
  show(h("div", { class: "stack measure" }, h("p", { class: "soft" }, h("a", { href: "#/documentation" }, "Documentation"), `, ${p.module ?? "this project"}, ${p.source}`), h("h1", {}, p.title), h("span", { class: "id" }, p.path)),
    h("article", { class: "reading measure" }, markdown(text, p, true)));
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

function screenProposals() {
  show(
    h("div", { class: "stack" }, h("h1", {}, "The roadmap"),
      h("p", { class: "soft measure" }, "Nothing here is built, and nobody should build it: a proposal enters the specs only when it is approved. Declined ones stay, so the same idea is not studied twice.")),
    h("div", { class: "board" }, Object.entries(STATE).map(([state, name]) => {
      const all = data.proposals.filter((p) => p.state === state);
      return h("section", { class: "stack" }, h("h2", {}, `${name} (${all.length})`), all.length ? all.map((p) =>
        h("a", { class: "card", href: `#/proposal/${p.id}` }, h("h3", {}, p.title), h("p", { class: "soft" }, prose(p.reason)),
          state === "declined" ? "" : h("small", {}, p.blockers.length ? plural(p.blockers.length, "thing") + " to settle first" : `Ready, ${plural(p.tickets.length, "ticket")}`)))
        : h("p", { class: "soft" }, "None."));
    })));
}

function screenProposal(id) {
  const p = data.proposals.find((x) => x.id === id);
  if (!p) return missing(id);
  const OP = { create: "New brick", use: "Includes", add: "Adds", change: "Rewords", remove: "Removes" };
  const list = (title, items) => items.length ? [h("h2", {}, title), h("ul", { class: "list" }, items)] : "";
  show(
    h("div", { class: "stack measure" }, h("span", { class: "id" }, STATE[p.state]), h("h1", {}, p.title), h("p", {}, prose(p.reason))),
    h("div", { class: "page" },
      h("div", {}, h("h2", {}, "What it changes"), p.changes.map((c) => {
        const brick = c.target.split(/[. ]/)[0];
        return h("div", { class: "change" }, h("p", {}, h("b", {}, `${OP[c.op]}:`), " ", bricks.has(brick) ? h("a", { href: link(brick) }, titleOf(brick)) : h("code", {}, brick)),
          h("span", { class: "id" }, c.target),
          h("div", { class: c.before && c.after ? "sides" : "sides one" }, c.before && h("p", {}, h("small", {}, "Today"), prose(c.before)), c.after && h("p", { class: "new" }, h("small", {}, "Proposed"), prose(c.after))));
      }), p.touches.length ? h("p", { class: "change" }, "Also concerns ", p.touches.flatMap((t, i) => [i ? ", " : "", h("a", { href: link(t) }, titleOf(t))])) : ""),
      h("aside", { class: "stack" },
        list("To settle first", p.blockers.map((b) => h("li", {}, prose(b)))),
        list("Features to check again", p.recheck.map((r) => h("li", {}, h("a", { href: link(r) }, titleOf(r))))),
        list("Tickets it would open", p.tickets.map((t) => h("li", {}, t.title, t.after.length ? h("small", { class: "soft" }, ` after ${t.after.map(titleOf).join(", ")}`) : "")))),
    ),
    invoke ? sorting(p) : h("p", { class: "soft" }, "This is a read-only copy. Decide from the application or with `scrumia-spec decide`.".replaceAll("`", "")),
  );
}

function sorting(p) {
  const reason = h("textarea", { id: "reason", rows: 2 });
  reason.value = p.reason;
  const act = async (work, done) => {
    try { await done(await work()); } catch (e) { say(String(e)); }
  };
  const move = (state) => act(() => invoke("decide", { id: p.id, to: state, reason: reason.value }), async () => { await reload(); say(`Now: ${STATE[state]}.`); });
  const approve = () => act(() => invoke("approve", { id: p.id }), async (tickets) => {
    await reload(false);
    show(
      h("div", { class: "stack measure" }, h("h1", {}, "Written into the specs"),
        h("p", {}, `“${p.title}” is now part of the specs on this branch, and the proposal is gone from the folder: git keeps it. Nothing was committed or sent to the tracker.`)),
      tickets.map((t) => h("section", { class: "stack" }, h("h2", {}, t.title), h("pre", {}, t.body))));
    scrollTo(0, 0);
    main.focus({ preventScroll: true });
  });
  return h("section", { class: "decide" }, h("h2", {}, "Your decision"), h("label", { for: "reason" }, "Reason"), reason,
    h("div", { class: "switch" },
      h("button", { type: "button", class: "primary", id: "approve", disabled: p.blockers.length > 0, onclick: approve }, "Approve and write into the specs"),
      Object.entries(STATE).filter(([s]) => s !== p.state).map(([s, name]) => h("button", { type: "button", "data-state": s, onclick: () => move(s) }, `Move to ${name.toLowerCase()}`))));
}

const chosenAnswer = (d) => d.options.find((o) => o.name === d.answer);
const about = (d) => h("div", { class: "chips" }, h("span", { class: "chip" }, DOMAIN[d.domain] ?? d.domain), h("span", { class: `chip impact ${d.impact}` }, `${d.impact[0].toUpperCase()}${d.impact.slice(1)} impact`), d.blocks && h("span", { class: "chip idea" }, "Blocks work"));

function decisionCard(d) {
  return h("a", { class: `card asks ${d.state}`, href: `#/decision/${d.id}` }, h("h3", {}, prose(d.title)), d.state !== "settled-by-person" && h("p", { class: "soft" }, prose(d.situation)),
    chosenAnswer(d) && h("p", {}, h("small", {}, `${ANSWERED[d.state]}: `), prose(chosenAnswer(d).text)), about(d));
}

const narrowed = { state: "", domain: "", impact: "" };
function screenDecisions() {
  const cards = h("div", { class: "cards" });
  const found = h("p", { class: "soft", role: "status" });
  const draw = () => {
    const kept = data.decisions.filter((d) => Object.entries(narrowed).every(([k, v]) => !v || d[k] === v));
    cards.replaceChildren(...kept.map(decisionCard));
    found.textContent = kept.length === data.decisions.length ? `${plural(kept.length, "question")}, the most pressing first.` : `${kept.length} of ${plural(data.decisions.length, "question")}`;
  };
  const pick = (key, label, names) => h("label", {}, label, h("select", { onchange: (e) => { narrowed[key] = e.target.value; draw(); } },
    [["", "All"], ...Object.entries(names)].map(([v, name]) => h("option", { value: v, selected: narrowed[key] === v }, name))));
  const text = h("pre", { hidden: true, tabindex: 0 });
  draw();
  show(h("div", { class: "stack" }, h("h1", {}, "What was decided, and what is open"), found,
    h("div", { class: "filters" }, pick("state", "State", SETTLED), pick("domain", "Domain", DOMAIN), pick("impact", "Impact", { high: "High", medium: "Medium", low: "Low" }))),
    cards,
    invoke ? h("section", { class: "stack" }, h("h2", {}, "Tell the agents at work"), h("p", { class: "soft measure" }, "What changed since the last commit, by name only. Each agent opens what concerns it."),
      h("div", {}, h("button", { type: "button", id: "changes", onclick: async () => { try { text.textContent = await invoke("changes"); text.hidden = false; text.focus(); } catch (e) { say(String(e)); } } }, "Write the message")), text) : "");
}

/** Answer first, then why, then the choices side by side, then where the question comes from. */
function screenDecision(id) {
  const d = data.decisions.find((x) => x.id === id);
  if (!d) return missing(id);
  const answer = chosenAnswer(d);
  const lines = (all, sign) => all.map((t) => h("li", { class: sign }, icon(sign), h("span", {}, h("span", { class: "unseen" }, sign === "plus" ? "For: " : "Against: "), prose(t))));
  show(
    h("div", { class: "stack measure" }, h("h1", {}, prose(d.title)), h("p", { class: "situation" }, prose(d.situation)), about(d)),
    h("section", { class: `answer ${d.state}` }, h("p", { class: "soft" }, ANSWERED[d.state], d.settled && `, ${d.settled}`),
      h("p", { class: "said" }, answer ? prose(answer.text) : "No answer suggested yet."),
      d.why.length ? h("ul", { class: "why" }, d.why.map((w) => h("li", {}, prose(w)))) : "", d.said && !d.why.some((w) => w.includes(d.said)) && h("p", { class: "soft" }, `“${d.said}”`)),
    d.drawn ? drawingFrame(d.drawn, `Drawing for: ${d.title}`) : "",
    h("section", { class: "stack" }, h("h2", {}, "The choices"), h("div", { class: "options" }, d.options.map((o) => h("div", { class: "card" + (o.name === d.answer ? " picked" : "") }, h("h3", {}, prose(o.text)),
      o.name === d.answer && h("small", {}, d.state === "open" ? "Suggested" : "Chosen"), h("ul", { class: "trade" }, lines(o.gains, "plus"), lines(o.costs, "minus")))))),
    h("section", { class: "stack measure" }, h("h2", {}, "Where it comes from"), h("ul", { class: "why" }, d.context.map((c) => h("li", {}, prose(c)))),
      h("p", {}, "It concerns ", d.about.flatMap((a, i) => [i ? ", " : "", h("a", { href: link(a.split(".")[0]) }, titleOf(a.split(".")[0]))]), "."),
      d.reach.length ? h("details", {}, h("summary", {}, `Another answer would reach ${plural(d.reach.length, "feature")}`), h("ul", { class: "links body" }, d.reach.map((r) => h("li", {}, h("a", { href: link(r) }, titleOf(r)))))) : ""),
    invoke ? settling(d) : h("p", { class: "soft" }, "This is a read-only copy. Decide from the application, or tell your agent."));
}

function settling(d) {
  const said = h("textarea", { id: "said", rows: 2, placeholder: "Your reason, if you want to leave one" });
  const own = h("input", { id: "own", type: "text", "aria-label": "Another answer", placeholder: "Another answer", oninput: () => { form.elements.option.value = "own-answer"; } });
  const form = h("form", { class: "decide", onsubmit: async (e) => {
    e.preventDefault();
    const option = form.elements.option.value;
    const mine = option === "own-answer";
    if (mine && !own.value.trim()) { own.focus(); return say("Write your answer, or choose one of the others."); }
    const text = mine ? own.value : d.options.find((o) => o.name === option)?.text;
    try { await invoke("settle", { id: d.id, option, own: mine ? own.value : "", said: said.value.trim() || `Chosen in the studio: ${text}` }); await reload(); scrollTo(0, 0); say("Decided. The bricks it concerns may need rewording."); } catch (x) { say(String(x)); }
  } }, h("h2", {}, { open: "Your decision", "settled-by-agent": "Confirm it, or choose otherwise" }[d.state] ?? "Change your mind"),
    h("div", { class: "list", role: "radiogroup", "aria-label": "Answer" }, d.options.filter((o) => o.name !== "own-answer").map((o) => h("label", { class: "pick" }, h("input", { type: "radio", name: "option", value: o.name, checked: o.name === d.answer, required: true }), h("span", {}, prose(o.text)))),
      h("div", { class: "pick" }, h("input", { type: "radio", name: "option", value: "own-answer", "aria-label": "Another answer, written beside", checked: d.answer === "own-answer" }), own)),
    h("label", { for: "said" }, "Why"), said, h("div", {}, h("button", { class: "primary" }, "Decide")));
  if (d.answer === "own-answer") own.value = chosenAnswer(d).text;
  return form;
}

/** The copy has no engine behind it: it keeps the facts that hold every word. */
async function answersTo(query) {
  if (invoke) return invoke("find", { query });
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  return data.bricks.flatMap((b) => b.facts
    .filter((f) => words.every((w) => `${b.title} ${f.name} ${f.text}`.toLowerCase().includes(w)))
    .map((f) => ({ at: `${b.id}.${f.name}`, title: b.title, text: f.text, source: "brick" }))).slice(0, 12).concat(data.pages.filter((p) => words.every((w) => `${p.title} ${p.text}`.toLowerCase().includes(w))).slice(0, 5)
    .map((p) => ({ at: p.id, title: p.title, text: passage(p.text, words), source: "page" })));
}
const target = (hit) => hit.source === "page" ? pageAt(hit.at) : hit.source === "decision" ? `#/decision/${hit.at.split("/").pop().replace(".md", "")}` : hit.source === "brick" ? link(hit.at.split(".")[0]) : hit.source === "proposal" ? `#/proposal/${hit.at.split("/").pop().replace(".md", "")}` : `#/old/${hit.at.split(" § ")[0].replace(/\/[^/]+$/, "")}`;
const short = (text, max) => (text.length > max ? text.slice(0, max) + "…" : text);

async function screenFind(query) {
  const hits = await answersTo(query);
  show(h("h1", {}, hits.length ? `Closest to “${query}”` : `Nothing for “${query}”`),
    h("div", { class: "list" }, hits.map((x) => h("a", { class: "card", href: target(x) }, h("h3", {}, x.title), h("p", {}, prose(short(x.text, 420))), h("span", { class: "id" }, x.at)))));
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

function named(text) {
  const words = text.toLowerCase().split(/\s+/).filter(Boolean);
  const places = PLACES.filter(([, href]) => !absent(href)).map(([name, href, note, sign]) => ({ name, href, note, sign: icon(sign) }));
  if (!words.length) return [["Go to", places]];
  const brick = (b) => ({ name: b.title, href: link(b.id), note: b.area ?? KIND[b.kind], sign: b.kind === "feature" && tile(areaOf(b)), around: `${b.id} ${b.area ?? ""}` });
  return [
    ["Go to", closest(words, places, 3)],
    ["Links", closest(words, data.links.map((l) => ({ ...outside(l), name: l.name, note: l.module ?? "This project", sign: icon("link"), around: `${l.address} ${l.module ?? ""}` })), 4)],
    ["Features", closest(words, [...features().map(brick), ...data.legacy.map((l) => ({ name: l.title, href: link(l.id), note: "Not converted yet", around: l.id }))], 6)],
    ["Shared bricks", closest(words, data.bricks.filter((b) => b.kind !== "feature").map(brick), 4)],
    ["Decisions", closest(words, data.decisions.map((d) => ({ name: d.title.replaceAll("`", ""), href: `#/decision/${d.id}`, note: SETTLED[d.state], sign: icon("scales") })), 4)],
    ["Roadmap", closest(words, data.proposals.map((p) => ({ name: p.title, href: `#/proposal/${p.id}`, note: STATE[p.state], sign: icon("idea") })), 4)],
  ];
}

function mark(option) {
  answers.querySelector("[aria-selected=true]")?.setAttribute("aria-selected", "false");
  option?.setAttribute("aria-selected", "true");
  option?.scrollIntoView({ block: "nearest" });
  if (option) query.setAttribute("aria-activedescendant", option.id);
  else query.removeAttribute("aria-activedescendant");
}

function offer(groups, empty) {
  const kept = answers.querySelector("[aria-selected=true]")?.getAttribute("href");
  let n = 0;
  answers.replaceChildren(...groups.filter(([, all]) => all.length).map(([title, all]) => h("div", { role: "group", "aria-label": title }, h("p", { class: "soft", "aria-hidden": "true" }, title),
    all.map((x) => h("a", { role: "option", id: `answer-${n++}`, tabindex: -1, href: x.href, target: x.target, rel: x.rel, "aria-selected": "false" }, x.sign, h("span", { class: "what" }, x.name), x.note && h("small", {}, x.note))))));
  if (!n) answers.append(h("p", { class: "soft", role: "status" }, empty));
  return [...answers.querySelectorAll("[role=option]")].find((o) => o.getAttribute("href") === kept);
}

let asked = 0;
async function narrow() {
  const mine = ++asked;
  const text = query.value.trim();
  const groups = named(text);
  mark(null);
  offer(groups, "Looking in the rules…");
  mark(answers.querySelector("[role=option]"));
  if (!text) return;
  await new Promise((go) => setTimeout(go, 120));
  const hits = mine === asked ? await answersTo(text).catch(() => []) : [];
  if (mine !== asked) return;
  const pages = hits.filter((x) => x.source === "page").map((x) => ({ name: x.title, href: target(x), note: data.pages.find((p) => p.id === x.at)?.source, sign: icon("book") }));
  const all = hits.filter((x) => x.source !== "page");
  const rules = all.slice(0, 5).map((x) => ({ name: short(x.text.replaceAll("`", ""), 110), href: target(x), note: x.title }));
  if (all.length > rules.length) rules.push({ name: `Every rule close to “${text}”`, href: `#/find/${encodeURIComponent(text)}` });
  mark(offer([...groups, ["Rules", rules], ["Documentation", pages]], `Nothing for “${text}”.`) ?? answers.querySelector("[role=option]"));
}

for (const el of document.querySelectorAll("[data-icon]")) el[el.id === "search" ? "append" : "prepend"](icon(el.dataset.icon));

function openPalette() {
  if (!data || palette.open) return;
  query.value = "";
  palette.showModal();
  narrow();
}

/** The copy keeps them in the browser; a page that may not store anything still applies them until it closes. */
const KEPT = "scrumia-preferences";
let mine = { path: null, chosen: {} };
async function preferences() {
  if (invoke) mine = await invoke("preferences");
  else try { mine.chosen = JSON.parse(localStorage.getItem(KEPT)) ?? {}; } catch { /* no storage here */ }
  apply();
}
function apply() {
  for (const name of Object.keys(CHOICES)) document.documentElement.dataset[name] = mine.chosen[name] ?? "";
}
async function prefer(name, value) {
  if (invoke) await invoke("prefer", { name, value });
  mine.chosen = { ...mine.chosen, [name]: value };
  if (!invoke) try { localStorage.setItem(KEPT, JSON.stringify(mine.chosen)); } catch { say("This browser keeps nothing: the choice lasts until the page closes."); }
  apply();
}

function screenPreferences() {
  show(h("div", { class: "stack" }, h("h1", {}, "What you read with"),
    h("p", { class: "soft measure" }, "Yours alone: it follows you in every project, and no repository holds it.")),
    Object.entries(CHOICES).map(([name, [title, all]]) => h("fieldset", {}, h("legend", {}, title), Object.entries(all).map(([value, label]) =>
      h("label", { "data-sample": name === "font" && value }, h("input", { type: "radio", name, value, checked: (mine.chosen[name] ?? Object.keys(all)[0]) === value, onchange: () => prefer(name, value).catch((e) => { say(String(e)); screenPreferences(); }) }), label)))),
    mine.path ? h("p", { class: "soft" }, "Kept in ", h("code", {}, mine.path)) : h("p", { class: "soft" }, "This copy keeps them in the browser."));
}

function missing(id) {
  show(h("h1", {}, "Not here any more"), h("p", {}, h("code", {}, id), " is not in this project."));
}

function chooseFolder(error) {
  const input = h("input", { id: "folder", required: true, placeholder: "/path/to/project" });
  show(h("form", { class: "stack measure", onsubmit: async (e) => {
    e.preventDefault();
    try { await invoke("open", { path: input.value }); board = null; await reload(); say(""); } catch (x) { say(String(x)); }
  } }, h("h1", {}, "Which project?"), h("p", { class: "soft" }, error), h("label", { for: "folder" }, "Folder that holds specs/bricks"), input, h("div", {}, h("button", { class: "primary" }, "Open"))));
}

async function route() {
  if (!data) return;
  const path = decodeURIComponent(location.hash.slice(2));
  const [screen, rest] = [path.split("/")[0], path.split("/").slice(1).join("/")];
  await ({ brick: screenBrick, analysis: screenAnalysis, old: screenOld, proposals: screenProposals, proposal: screenProposal, decisions: screenDecisions, decision: screenDecision, map: screenMap, todo: screenTodo, preferences: screenPreferences, find: screenFind, links: data.links.length && screenLinks, tickets: hasTickets() && screenTickets, documentation: data.pages.length && screenDocumentation, page: screenPage }[screen] || screenTree)(rest);
  const section = { "": "#/", brick: "#/", old: "#/", analysis: "#/analysis", proposal: "#/proposals", proposals: "#/proposals", decisions: "#/decisions", decision: "#/decisions", map: "#/map", todo: "#/todo", links: "#/links", tickets: "#/tickets", documentation: "#/documentation", page: "#/documentation", preferences: "#/preferences" }[screen];
  for (const a of document.querySelectorAll("nav a, .mine")) a.toggleAttribute("aria-current", a.getAttribute("href") === (screen === "tickets" && rest ? "#/" : section));
}

async function reload(draw = true) {
  data = await invoke("studio");
  use();
  if (draw) await route();
}

function use() {
  bricks = new Map(data.bricks.map((b) => [b.id, b]));
  for (const a of document.querySelectorAll("nav a")) a.hidden = absent(a.getAttribute("href"));
  document.getElementById("todo-count").textContent = Object.values(waiting()).reduce((n, all) => n + all.length, data.findings.length) || "";
}

// The window has no tabs: it hands a link to the person's own browser.
if (invoke) addEventListener("click", (e) => {
  const out = e.target.closest?.("a[target=_blank]");
  if (!out) return;
  e.preventDefault();
  invoke("browse", { address: out.getAttribute("href") }).catch((x) => say(String(x)));
});
addEventListener("hashchange", async () => { say(""); drawer.close(); await route(); scrollTo(0, 0); main.focus({ preventScroll: true }); });
const search = document.getElementById("search");
search.querySelector("kbd").textContent = /Mac|iPhone|iPad/.test(navigator.platform) ? "⌘ K" : "Ctrl K";
search.addEventListener("click", openPalette);
addEventListener("keydown", (e) => {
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
  if (step && all.length) { e.preventDefault(); mark(all[(at + step + all.length) % all.length]); }
  if (e.key === "Enter" && !e.isComposing) { e.preventDefault(); all[at]?.click(); }
});
answers.addEventListener("pointermove", (e) => { const o = e.target.closest("[role=option]"); if (o && o.getAttribute("aria-selected") !== "true") mark(o); });
palette.addEventListener("click", (e) => { if (e.target === palette || e.target.closest("[role=option]")) palette.close(); });
drawer.addEventListener("click", (e) => { if (e.target === drawer) drawer.close(); });
palette.addEventListener("close", () => asked++);
(async () => {
  await preferences().catch((e) => say(`Your preferences could not be read. ${e}`));
  if (data) { use(); route(); } else if (invoke) reload().catch((e) => chooseFolder(String(e)));
})();
