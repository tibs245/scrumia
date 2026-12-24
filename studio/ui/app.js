"use strict";
const main = document.getElementById("main");
const status = document.getElementById("status");
const invoke = window.__TAURI__?.core?.invoke;
const KIND = { constraint: "Shared constraints", data: "Data", mechanism: "Mechanisms", feature: "Features" };
const STATE = { undecided: "To decide", next: "Next version", later: "Later", declined: "Declined" };
const VIEW = {
  Everything: null,
  Product: ["Why", "Rules", "Screen"],
  Developer: ["Rules", "Screen", "Contract", "Data", "Technical", "Criteria"],
  Test: ["Criteria"],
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
    n.addEventListener("pointerenter", () => light(id));
    n.addEventListener("pointerleave", () => light(null));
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
  const old = data.legacy;
  show(
    h("div", { class: "stack" }, h("h1", {}, "What the specs are made of"),
      h("p", { class: "soft measure" }, "Each feature on the right is assembled from the bricks before it. Point at one to see everything it is tied to, open it to read it.")),
    map,
    old.length ? h("section", { class: "stack" }, h("h2", {}, `Not converted yet (${old.length})`),
      h("div", { class: "rows" }, old.map((l) => h("a", { href: `#/old/${l.id}` }, h("span", {}, l.title), h("small", { class: "soft" }, plural(l.words, "word")))))) : "",
  );
  wire(map, edges);
}

function facts(brick, args) {
  const wanted = VIEW[chosenView];
  return data.views.filter((v) => !wanted || wanted.includes(v)).map((view) => {
    const all = brick.facts.filter((f) => f.view === view);
    return all.length && h("section", { class: "section" }, h("h3", {}, view), all.map((f) =>
      h("div", { class: "fact" }, h("p", {}, prose(fill(f.text, args))), h("span", { class: "id" }, [f.name, f.case, ...f.was].filter(Boolean).join("  ")))));
  }).filter(Boolean);
}

function screenBrick(id) {
  const b = bricks.get(id);
  if (!b) return missing(id);
  const around = h("div", { class: "map" },
    h("div", { class: "list" }, h("h2", {}, "Includes"), b.uses.length ? [...new Set(b.uses.map((u) => u.id))].map((u) => node(u)) : h("p", { class: "soft" }, "Nothing.")),
    h("div", { class: "list" }, node(b.id, null, true)),
    h("div", { class: "list" }, h("h2", {}, "Included by"), b.used_by.length ? b.used_by.map((u) => node(u)) : h("p", { class: "soft" }, "Nothing.")));
  const own = facts(b, {});
  const proposals = data.proposals.filter((p) => b.proposals.includes(p.id));
  show(
    h("div", { class: "stack" }, h("span", { class: "id" }, b.id), h("h1", {}, b.title)),
    around,
    h("div", { class: "switch", role: "group", "aria-label": "Reader" }, Object.keys(VIEW).map((v) =>
      h("button", { type: "button", "aria-pressed": String(v === chosenView), onclick: () => { chosenView = v; screenBrick(id); main.querySelector("[aria-pressed=true]").focus(); } }, v))),
    h("div", { class: "page" },
      h("div", {},
        own.length ? own : h("p", { class: "soft" }, "Nothing of its own for this reader."),
        b.sketch && chosenView !== "Test" && h("section", { class: "section" }, h("h3", {}, "Sketch"), h("iframe", { sandbox: "", srcdoc: b.sketch, title: `Sketch of ${b.title}` })),
        b.includes.length ? h("section", { class: "section" }, h("h2", {}, "Included from elsewhere"), b.includes.map((i) => {
          const inner = bricks.get(i.id);
          return h("details", {}, h("summary", {}, h("span", {}, inner.title), h("small", { class: "soft" }, plural(inner.words, "word"))),
            h("div", { class: "body" }, facts(inner, i.args), h("p", {}, h("a", { href: link(i.id) }, "Open this brick"))));
        })) : ""),
      h("aside", { class: "stack" },
        h("h2", {}, "A change here reaches"),
        b.reaches.length ? h("ul", { class: "list" }, b.reaches.map((r) => h("li", {}, h("a", { href: link(r) }, titleOf(r))))) : h("p", { class: "soft" }, "Nothing else."),
        proposals.length ? [h("h2", {}, "Thought of, not approved"), h("ul", { class: "list" }, proposals.map((p) => h("li", {}, h("a", { href: `#/proposal/${p.id}` }, p.title), h("br"), h("small", { class: "soft" }, STATE[p.state]))))] : "")),
  );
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

function screenProposals() {
  show(
    h("div", { class: "stack" }, h("h1", {}, "What was thought of"),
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
    invoke ? decision(p) : h("p", { class: "soft" }, "This is a read-only copy. Decide from the application or with `scrumia-spec decide`.".replaceAll("`", "")),
  );
}

function decision(p) {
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

function screenProblems() {
  const part = (title, all) => all.length ? h("section", { class: "stack" }, h("h2", {}, `${title} (${all.length})`), h("ul", { class: "list measure" }, all.map((f) =>
    h("li", {}, prose(f.message), bricks.has(f.about) ? [" ", h("a", { href: link(f.about) }, "Open")] : "")))) : "";
  const all = data.findings;
  show(h("h1", {}, all.length ? "What does not hold together" : "Everything holds together"), part("Errors", all.filter((f) => f.error)), part("To look at", all.filter((f) => !f.error)));
}

async function screenFind(query) {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  // The copy has no engine behind it: it keeps the facts that hold every word.
  const hits = invoke ? await invoke("find", { query }) : data.bricks.flatMap((b) => b.facts
    .filter((f) => words.every((w) => `${b.title} ${f.name} ${f.text}`.toLowerCase().includes(w)))
    .map((f) => ({ at: `${b.id}.${f.name}`, title: b.title, text: f.text, source: "brick" }))).slice(0, 12);
  const target = (hit) => hit.source === "brick" ? link(hit.at.split(".")[0]) : hit.source === "proposal" ? `#/proposal/${hit.at.split("/").pop().replace(".md", "")}` : `#/old/${hit.at.split(" § ")[0].replace(/\/[^/]+$/, "")}`;
  show(h("h1", {}, hits.length ? `Closest to “${query}”` : `Nothing for “${query}”`),
    h("div", { class: "list" }, hits.map((x) => h("a", { class: "card", href: target(x) }, h("h3", {}, x.title), h("p", {}, prose(x.text.length > 420 ? x.text.slice(0, 420) + "…" : x.text)), h("span", { class: "id" }, x.at)))));
}

function missing(id) {
  show(h("h1", {}, "Not here any more"), h("p", {}, h("code", {}, id), " is not in this project."));
}

function chooseFolder(error) {
  const input = h("input", { id: "folder", required: true, placeholder: "/path/to/project" });
  show(h("form", { class: "stack measure", onsubmit: async (e) => {
    e.preventDefault();
    try { await invoke("open", { path: input.value }); await reload(); say(""); } catch (x) { say(String(x)); }
  } }, h("h1", {}, "Which project?"), h("p", { class: "soft" }, error), h("label", { for: "folder" }, "Folder that holds specs/bricks"), input, h("div", {}, h("button", { class: "primary" }, "Open"))));
}

async function route() {
  if (!data) return;
  const path = decodeURIComponent(location.hash.slice(2));
  const [screen, rest] = [path.split("/")[0], path.split("/").slice(1).join("/")];
  await ({ brick: screenBrick, old: screenOld, proposals: screenProposals, proposal: screenProposal, problems: screenProblems, find: screenFind }[screen] || screenMap)(rest);
  const section = { "": "#/", brick: "#/", old: "#/", proposal: "#/proposals", proposals: "#/proposals", problems: "#/problems" }[screen];
  for (const a of document.querySelectorAll("nav a")) a.toggleAttribute("aria-current", a.getAttribute("href") === section);
}

async function reload(draw = true) {
  data = await invoke("studio");
  use();
  if (draw) await route();
}

function use() {
  bricks = new Map(data.bricks.map((b) => [b.id, b]));
  document.getElementById("problem-count").textContent = data.findings.length || "";
}

addEventListener("hashchange", async () => { say(""); await route(); scrollTo(0, 0); main.focus({ preventScroll: true }); });
document.getElementById("search").addEventListener("submit", (e) => {
  e.preventDefault();
  const q = document.getElementById("query").value.trim();
  if (q) location.hash = `#/find/${encodeURIComponent(q)}`;
});
if (data) { use(); route(); } else if (invoke) reload().catch((e) => chooseFolder(String(e)));
