// The board in the browser: places every paper and sticker from src/board/layout.json, scales the
// 1600 x 1000 board (wider with the owner's own pages on it) to the window, fades capped papers, lifts
// a paper to read it, opens essays and the owner's pages as a sheet (each also has its own address,
// /writing/<slug> and /<page>), fills the nightstand from the reading
// sync and opens the whole bookshelf. Add ?check to the address to see whether any text is hidden.

import { greetingTiles, nameSize } from "./text";

const DATA = JSON.parse(document.getElementById("board-data").textContent);
const stage = document.getElementById("stage"), fit = document.getElementById("fit"), decosEl = document.getElementById("decos");
const q = new URLSearchParams(location.search);

// ---------- stickers. Drawn ones are small SVGs; Alt Carbon's own are die-cut PNGs in /board/stickers.
const C = { gold: "#F5C518", red: "#E23A3A", blue: "#2F56D6", green: "#2BA84A", orange: "#F28C28", pink: "#D64BA0" };
const STICKERS = {
  star: (c = "gold") => `<svg viewBox="0 0 64 64"><path d="M32 4l8.6 18.4 20.1 2.4-14.8 13.8 3.9 19.9L32 48.6 14.2 58.5l3.9-19.9L3.3 24.8l20.1-2.4z" fill="${C[c] || C.gold}" stroke="#fff" stroke-width="4" stroke-linejoin="round"/></svg>`,
  heart: () => `<svg viewBox="0 0 64 64"><path d="M32 56S6 40 6 22a13 13 0 0 1 26-3 13 13 0 0 1 26 3c0 18-26 34-26 34z" fill="${C.red}" stroke="#fff" stroke-width="4"/></svg>`,
  cherry: () => `<svg viewBox="0 0 64 64"><path d="M26 34C28 20 36 12 50 6" fill="none" stroke="#2BA84A" stroke-width="3.5" stroke-linecap="round"/><path d="M42 36C40 24 44 14 50 6" fill="none" stroke="#2BA84A" stroke-width="3.5" stroke-linecap="round"/><path d="M50 6c8 2 10 10 6 14-5-2-8-7-6-14z" fill="#2BA84A"/><circle cx="22" cy="44" r="13" fill="#D7262C" stroke="#fff" stroke-width="3"/><circle cx="44" cy="46" r="13" fill="#B41E24" stroke="#fff" stroke-width="3"/><circle cx="17" cy="39" r="3" fill="#fff" opacity=".7"/><circle cx="39" cy="41" r="3" fill="#fff" opacity=".6"/></svg>`,
  smiley: () => `<svg viewBox="0 0 64 64"><circle cx="32" cy="32" r="28" fill="${C.gold}" stroke="#fff" stroke-width="4"/><circle cx="22" cy="26" r="3.5" fill="#1F1A15"/><circle cx="42" cy="26" r="3.5" fill="#1F1A15"/><path d="M18 38c6 9 22 9 28 0" fill="none" stroke="#1F1A15" stroke-width="3.5" stroke-linecap="round"/></svg>`,
  sparkle: () => `<svg viewBox="0 0 64 64"><path d="M32 2c2 18 10 26 30 30-20 4-28 12-30 30-2-18-10-26-30-30 20-4 28-12 30-30z" fill="${C.blue}" stroke="#fff" stroke-width="3" stroke-linejoin="round"/></svg>`,
  arrow: () => `<svg viewBox="0 0 90 54"><path d="M4 44C20 10 50 6 80 22" fill="none" stroke="${C.red}" stroke-width="4" stroke-linecap="round"/><path d="M66 10l16 11-18 8" fill="none" stroke="${C.red}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
  rock: () => `<svg viewBox="0 0 86 86"><circle cx="43" cy="43" r="40" fill="${C.orange}" stroke="#fff" stroke-width="4"/><circle cx="43" cy="43" r="30" fill="none" stroke="#fff" stroke-width="1.5" stroke-dasharray="3 3"/><path d="M30 50c-4-10 6-20 16-18 8 2 14 8 12 16-3 9-24 10-28 2z" fill="#4a3a30"/><text x="43" y="29" text-anchor="middle" font-family="ui-monospace,Menlo,monospace" font-size="7.5" font-weight="700" fill="#fff" letter-spacing="1">BASALT</text><text x="43" y="71" text-anchor="middle" font-family="ui-monospace,Menlo,monospace" font-size="7.5" font-weight="700" fill="#fff" letter-spacing="1">ROCK ON</text></svg>`,
  cap: () => `<svg viewBox="0 0 84 84"><circle cx="42" cy="42" r="38" fill="#B8252A" stroke="#fff" stroke-width="4" stroke-dasharray="6 3"/><circle cx="42" cy="42" r="30" fill="#D7262C" stroke="#fff" stroke-width="2"/><text x="42" y="38" text-anchor="middle" font-family="Caveat Variable,Caveat,cursive" font-size="17" font-weight="700" fill="#fff">chai</text><text x="42" y="54" text-anchor="middle" font-family="ui-monospace,Menlo,monospace" font-size="7" font-weight="700" fill="#fff" letter-spacing="1.5">BREAK</text></svg>`,
  nice: () => `<svg viewBox="0 0 64 64"><circle cx="32" cy="32" r="29" fill="${C.green}" stroke="#fff" stroke-width="4"/><text x="32" y="38" text-anchor="middle" font-family="Caveat Variable,Caveat,cursive" font-size="22" font-weight="700" fill="#fff">nice!</text></svg>`,
  blob: () => `<svg viewBox="0 0 80 72"><path d="M18 10C34-4 62 2 72 18c8 14 4 34-10 44S20 72 10 58-2 24 18 10z" fill="#3919A2" stroke="#fff" stroke-width="4" stroke-linejoin="round"/><text x="40" y="44" text-anchor="middle" font-family="Caveat Variable,Caveat,cursive" font-size="26" font-weight="700" fill="#fff">yay</text></svg>`,
  seal: () => `<svg viewBox="0 0 80 80"><path d="M40 4l6 7 9-3 3 9 9 2-2 9 8 5-6 7 4 9-9 3-1 9-9-1-5 8-7-6-8 5-5-8-9 1-1-9-9-3 4-9-6-7 8-5-2-9 9-2 3-9 9 3z" fill="${C.gold}" stroke="#fff" stroke-width="3" stroke-linejoin="round"/><circle cx="40" cy="40" r="22" fill="none" stroke="#7a5200" stroke-width="1.5" stroke-dasharray="3 2"/><text x="40" y="37" text-anchor="middle" font-family="ui-monospace,Menlo,monospace" font-size="9" font-weight="700" fill="#5a3c00" letter-spacing="1">100%</text><text x="40" y="49" text-anchor="middle" font-family="ui-monospace,Menlo,monospace" font-size="7" font-weight="700" fill="#5a3c00" letter-spacing="1">BASALT</text></svg>`,
  bubble: () => `<svg viewBox="0 0 84 64"><path d="M14 6h56c6 0 10 4 10 10v22c0 6-4 10-10 10H40L22 60l3-12h-11C8 48 4 44 4 38V16C4 10 8 6 14 6z" fill="#fff" stroke="#1F1A15" stroke-width="3" stroke-linejoin="round"/><text x="42" y="36" text-anchor="middle" font-family="Caveat Variable,Caveat,cursive" font-size="26" font-weight="700" fill="#1F1A15">hi!!</text></svg>`,
  bolt: () => `<svg viewBox="0 0 48 72"><path d="M28 2L6 40h16l-6 30 26-44H26z" fill="${C.orange}" stroke="#fff" stroke-width="4" stroke-linejoin="round"/></svg>`,
  flower: () => `<svg viewBox="0 0 72 72"><g fill="${C.pink}" stroke="#fff" stroke-width="3"><ellipse cx="36" cy="14" rx="10" ry="13"/><ellipse cx="36" cy="58" rx="10" ry="13"/><ellipse cx="14" cy="36" rx="13" ry="10"/><ellipse cx="58" cy="36" rx="13" ry="10"/><ellipse cx="20" cy="20" rx="11" ry="11"/><ellipse cx="52" cy="20" rx="11" ry="11"/><ellipse cx="20" cy="52" rx="11" ry="11"/><ellipse cx="52" cy="52" rx="11" ry="11"/></g><circle cx="36" cy="36" r="11" fill="${C.gold}" stroke="#fff" stroke-width="3"/></svg>`,
};
// Picture stickers: any PNG listed here and saved in public/board/stickers/ can be placed from
// layout.json like the drawn ones (the number is its height on the board). None ship with the
// template; Alt Carbon's merch stickers live only on Alt Carbon's own boards.
const PICTURES = {};
for (const [k, h] of Object.entries(PICTURES)) STICKERS[k] = () => `<img src="/board/stickers/${k}.png" alt="" style="height:${h}px" draggable="false">`;

// Extras: small drawn things that fill bare cork when the owner has less on the board than the layout
// was drawn for (placeExtras below). No owner content in them, except the town on the map.
const EXTRAS = {
  chips: () => `<div class="chips">${[["#7FA7C9", "Monsoon 04"], ["#E9B949", "Turmeric 12"], ["#C8664A", "Brick 31"], ["#7C9A5B", "Moss 07"], ["#3F3B52", "Basalt 22"]].map(([c, n]) => `<i style="background:${c}"><span>${n}</span></i>`).join("")}<b>sample card</b></div>`,
  ticket: () => `<div class="ticket"><span class="stub">No. 004127</span><span class="main"><b>Admit one</b><small>Row F · Seat 12</small></span></div>`,
  fortune: () => `<div class="fortune">You will finish the thing you started.<small>Lucky numbers 4 · 8 · 15</small></div>`,
  leaf: () => `<div class="leafcard"><svg viewBox="0 0 80 120"><path d="M40 6C14 30 10 70 38 110c30-38 28-80 2-104z" fill="#7C9A5B" stroke="#566F3D" stroke-width="2"/><path d="M40 12v104M40 40l-14-10M40 56l16-12M40 72l-16-10M40 88l14-10" stroke="#566F3D" stroke-width="2" fill="none" stroke-linecap="round"/></svg><span>found on a walk</span></div>`,
  doodle: () => `<div class="doodle"><svg viewBox="0 0 120 120"><g fill="none" stroke="#2B4C9B" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><circle cx="60" cy="60" r="20"/><path d="M60 22v-12M60 110v-12M22 60h-12M110 60h-12M33 33l-8-8M95 95l-8-8M33 87l-8 8M95 25l-8 8"/><path d="M52 56h.5M68 56h.5M51 67c5 5 13 5 18 0"/></g></svg></div>`,
  button: () => `<div class="button"><span>hello<br>there</span></div>`,
  map: (d) => `<div class="map"><svg viewBox="0 0 240 160" preserveAspectRatio="none"><path d="M-10 120C50 100 90 130 140 96s80-40 120-30M60 -10c10 50-10 90 20 180M170 -10c-20 60 10 110-10 180" stroke="#fff" stroke-width="9" fill="none"/><path d="M-10 52h260" stroke="#F3D98B" stroke-width="7"/><circle cx="118" cy="74" r="9" fill="var(--red)" stroke="#fff" stroke-width="3"/></svg><span>you are here${d.town ? `, ${escHtml(d.town)}` : ""}</span></div>`,
};

// ---------- the editor's preview types into the name and greeting as the owner edits them (the hidden
// text copies marked data-field); redraw the name tag and the letter stickers from that text.
const live = (sel, draw) => {
  const el = stage.querySelector(sel);
  if (el) new MutationObserver(() => draw(el.textContent || "")).observe(el, { childList: true, characterData: true, subtree: true });
};
const escHtml = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
live('.badge .hand > .vh', (name) => {
  const h = stage.querySelector(".badge .hand"), first = name.trim().split(/\s+/)[0] || "";
  h.firstElementChild.textContent = first; h.style.fontSize = nameSize(first) + "px";
});
live('.letters > .vh', (g) => {
  const p = stage.querySelector(".letters"), { html, tile } = greetingTiles(g.trim() || `Hi, I am ${DATA.name.trim().split(/\s+/)[0]}`, escHtml);
  p.firstElementChild.innerHTML = html; p.style.setProperty("--tile", tile + "px");
});

// ---------- place everything
const items = [...stage.querySelectorAll(".item[data-id]")];
const place = (el, p) => {
  el.style.setProperty("--x", p.x); el.style.setProperty("--y", p.y);
  el.style.setProperty("--r", (p.r || 0) + "deg"); el.style.setProperty("--sc", p.s || 1);
  if (p.z) el.style.zIndex = p.z;
};
for (const el of items) place(el, DATA.items[el.dataset.id] || { x: 40, y: 40 });
for (const d of DATA.decos) {
  const el = document.createElement("div");
  el.className = `deco ${d.kind === "tape" ? "washi" : d.kind} ${d.v || ""} ${d.c || ""}`;
  el.setAttribute("aria-hidden", "true");
  if (d.kind === "sticker") el.innerHTML = (STICKERS[d.v] || STICKERS.star)(d.c);
  else if (d.kind === "label") el.textContent = d.t || "";
  place(el, d); decosEl.appendChild(el);
}

// ---------- fit the board to the window, then let it rise in once, as one object
const W = DATA.w || 1600;
const fitStage = () => { const s = Math.min((innerWidth - 56) / W, (innerHeight - 64) / 1000); fit.style.setProperty("--s", s); fit.dataset.s = s; };
fitStage(); addEventListener("resize", fitStage);

// ---------- caps: each .fit block may grow to data-cap board px; past that it fades and counts what is hidden
const capOne = (f, cap) => {
  f.style.maxHeight = cap + "px"; f.classList.add("capped");
  f.parentElement.querySelectorAll(":scope > .more-tag").forEach((t) => t.remove());
  const over = f.scrollHeight > cap + 2; f.classList.toggle("clipped", over);
  if (!over) return;
  const kids = f.matches("ol,ul") ? [...f.children] : [...f.querySelectorAll("p, li")];
  const hidden = kids.filter((k) => k.offsetTop + k.offsetHeight > cap + 2).length;
  const tag = document.createElement("span"); tag.className = "more-tag";
  tag.textContent = (hidden ? `+${hidden} more` : "more") + " · tap to read all";
  f.insertAdjacentElement("afterend", tag);
};

// ---------- room to spare. layout.json is drawn for a full board; an owner with less to say leaves
// bare cork. Two things use it, and neither changes a board that is already full:
//   1. a paper with more to show than its cap grows into the free cork above and below it
//      (moving up if it must), so the board shows more of what the owner wrote;
//   2. the holes left get an extra (layout.json "extras"): a paint chip card, a ticket stub, a pressed
//      leaf. Each has a few spots to try and shows in the first one where no paper is, under the papers.
const PHONE = matchMedia("(max-width:760px), (max-height:460px)");
const GAP = 26, EDGE = 24;
// a paper's box on the board, in board px, with its tilt and scale
const boxOf = (el) => {
  const st = el.style, x = +st.getPropertyValue("--x"), y = +st.getPropertyValue("--y");
  const r = (parseFloat(st.getPropertyValue("--r")) || 0) * Math.PI / 180, sc = +st.getPropertyValue("--sc") || 1;
  const w = el.offsetWidth, h = el.offsetHeight, c = Math.abs(Math.cos(r)), s = Math.abs(Math.sin(r));
  const W = (w * c + h * s) * sc, H = (w * s + h * c) * sc, cx = x + w / 2, cy = y + h / 2;
  return { l: cx - W / 2, r: cx + W / 2, t: cy - H / 2, b: cy + H / 2, cy };
};
const xOverlap = (a, b) => Math.min(a.r, b.r) - Math.max(a.l, b.l);
const hits = (a, b, inset = 12) => xOverlap(a, b) > inset && Math.min(a.b, b.b) - Math.max(a.t, b.t) > inset;
const shown = () => items.filter((el) => el.offsetParent);

const growIntoRoom = () => {
  const papers = shown().filter((el) => el.querySelector(".fit.clipped")).sort((a, b) => boxOf(a).t - boxOf(b).t);
  for (const el of papers) {
    const f = el.querySelector(".fit.clipped"), me = boxOf(el);
    // the papers above and below it: any that share more than a sliver of its width
    const col = shown().filter((o) => o !== el).map(boxOf).filter((o) => xOverlap(o, me) > 24);
    const top = Math.max(EDGE, ...col.filter((o) => o.cy < me.cy).map((o) => o.b));
    const bottom = Math.min(DATA.h - EDGE, ...col.filter((o) => o.cy >= me.cy).map((o) => o.t));
    const down = Math.max(0, bottom - me.b - GAP), up = Math.max(0, me.t - top - GAP);
    const want = f.scrollHeight - f.clientHeight;
    const grow = Math.min(want, down + up);
    if (grow < 40) continue; // not worth a move
    const rise = Math.max(0, grow - down);
    if (rise) el.style.setProperty("--y", +el.style.getPropertyValue("--y") - Math.round(rise));
    capOne(f, +f.dataset.cap + Math.round(grow));
  }
};

const extrasEl = document.createElement("div");
extrasEl.id = "extras"; extrasEl.setAttribute("aria-hidden", "true");
stage.insertBefore(extrasEl, stage.firstChild); // first, so every paper sits on top of the extras
const extras = (DATA.extras || []).filter((e) => EXTRAS[e.v]).map((e) => {
  const el = document.createElement("div");
  el.className = `deco extra ${e.v}`; el.innerHTML = EXTRAS[e.v](DATA);
  extrasEl.appendChild(el);
  return { el, at: e.at || [] };
});
const placeExtras = () => {
  const taken = shown().map(boxOf);
  for (const { el, at } of extras) {
    el.hidden = false;
    const spot = at.find((p) => { place(el, p); const b = boxOf(el); return !taken.some((t) => hits(t, b)); });
    if (spot) taken.push(boxOf(el)); else el.hidden = true;
  }
};

const applyCaps = () => {
  if (q.has("nocap")) return;
  // start again from layout.json each time (the fonts and the syncs arrive later and change heights)
  stage.classList.add("settling");
  for (const el of items) { const p = DATA.items[el.dataset.id]; if (p) el.style.setProperty("--y", p.y); }
  stage.querySelectorAll(".fit[data-cap]").forEach((f) => capOne(f, +f.dataset.cap));
  if (!PHONE.matches) { growIntoRoom(); placeExtras(); }
  requestAnimationFrame(() => stage.classList.remove("settling"));
};
applyCaps();
PHONE.addEventListener?.("change", applyCaps);
document.fonts?.ready.then(applyCaps); // the handwriting font arrives late and changes heights
requestAnimationFrame(() => requestAnimationFrame(() => { fit.classList.add("ready"); stage.classList.add("ready"); }));

// ---------- ?check: every line of text must be visible: not under another paper or sticker, not off-screen
const check = () => {
  document.querySelectorAll(".chk-bad").forEach((e) => e.classList.remove("chk-bad"));
  const issues = [];
  const leaves = [...stage.querySelectorAll(".item p:not(.letters), .item li, .item h1, .item h2, .item h3, .item figcaption, .item .ttl, .item .hand, .item a.stamp span, .item .big, .item .small, .letters b")]
    .filter((e) => e.offsetParent && !e.querySelector("p, li"));
  for (const el of leaves) {
    const item = el.closest(".item"), fitEl = el.closest(".fit.capped");
    const fr = fitEl && fitEl.getBoundingClientRect();
    // sample the words themselves: each line box of the text, at its start, middle and end
    // (text meant only for screen readers, in .vh, is skipped)
    const rects = [];
    const walk = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    for (let t = walk.nextNode(); t; t = walk.nextNode()) {
      if (t.parentElement.closest(".vh") || !t.textContent.trim()) continue;
      const range = document.createRange(); range.selectNodeContents(t); rects.push(...range.getClientRects());
    }
    const pts = [];
    for (const r of rects) {
      if (r.width < 3 || r.height < 3) continue;
      for (const fx of [0.08, 0.5, 0.92]) { const x = r.left + r.width * fx, y = r.top + r.height / 2; if (!(fr && y > fr.bottom - 6)) pts.push([x, y]); }
    }
    if (!pts.length) continue;
    const off = pts.some(([x, y]) => x < 0 || y < 0 || x > innerWidth || y > innerHeight);
    const cover = off ? null : pts.map(([x, y]) => document.elementFromPoint(x, y)).find((h) => h && !item.contains(h) && h !== item);
    if (off || cover) {
      el.classList.add("chk-bad");
      const by = off ? "off screen" : cover.closest(".item")?.dataset.id || (cover.closest(".deco") ? "sticker " + cover.closest(".deco").className.split(" ")[2] : cover.id || cover.tagName);
      issues.push({ paper: item.dataset.id, text: el.textContent.trim().slice(0, 48), by });
    }
  }
  const clipped = [...stage.querySelectorAll(".fit.clipped")].map((f) => f.closest(".item").dataset.id);
  let box = document.getElementById("chk");
  if (!box) { box = document.createElement("div"); box.id = "chk"; document.body.appendChild(box); }
  box.innerHTML = `<b class="${issues.length ? "bad" : ""}">${issues.length ? issues.length + " lines hidden" : "All text visible"}</b> at ${innerWidth}×${innerHeight}` +
    (clipped.length ? `<br>Capped, tap to read all: ${clipped.join(", ")}` : "") +
    (issues.length ? "<ul>" + issues.map((i) => `<li>${i.paper}: “${i.text}” under ${i.by}</li>`).join("") + "</ul>" : "");
  window.__check = { issues, clipped, size: [innerWidth, innerHeight] };
  return window.__check;
};
window.corkCheck = check;
if (q.has("check")) (document.fonts?.ready || Promise.resolve()).then(() => setTimeout(check, 700));

// ---------- essays and the owner's pages: a sheet lifted off the board. /writing/<slug> and /<page> are
// the same board with that sheet open. Links that open one carry data-sheet (the sheet's id).
const sheet = document.getElementById("sheet");
const sheetFor = (path) => {
  const essay = /^\/writing\/([^/]+)\/?$/.exec(path)?.[1];
  if (essay) return "essay-" + essay;
  const page = /^\/([^/]+)\/?$/.exec(path)?.[1];
  return page && (DATA.pages || []).includes(page) ? "page-" + page : null;
};
let opener = null;
const showSheet = (id) => {
  const art = document.getElementById(id); if (!art) return false;
  sheet.querySelectorAll(".essay").forEach((e) => (e.hidden = e !== art));
  document.title = `${art.dataset.title} · ${DATA.name}`;
  sheet.setAttribute("aria-label", art.dataset.title);
  if (sheet.open && !sheet.matches(":modal")) sheet.close(); // opened by the server for its own address
  if (!sheet.open) sheet.showModal();
  const box = sheet.querySelector(".sheet"); box.scrollTop = 0; box.focus({ preventScroll: true });
  return true;
};
const hideSheet = () => { if (sheet.open) sheet.close(); document.title = DATA.name; };
stage.addEventListener("click", (e) => {
  const a = e.target.closest("a[data-sheet]");
  if (!a || e.metaKey || e.ctrlKey || e.shiftKey || e.button) return;
  e.preventDefault(); e.stopPropagation();
  opener = a;
  if (showSheet(a.dataset.sheet)) history.pushState({ sheet: a.dataset.sheet }, "", a.getAttribute("href"));
});
const pinBack = () => { if (history.state?.sheet) history.back(); else { hideSheet(); history.replaceState(null, "", "/"); } };
document.getElementById("unpin").addEventListener("click", (e) => { e.preventDefault(); pinBack(); });
sheet.addEventListener("cancel", (e) => { e.preventDefault(); pinBack(); });
sheet.addEventListener("click", (e) => { if (e.target === sheet) pinBack(); });
sheet.addEventListener("close", () => opener?.focus?.());
addEventListener("popstate", () => { const id = sheetFor(location.pathname); id ? showSheet(id) : hideSheet(); });
{ const id = sheetFor(location.pathname); if (id) showSheet(id); }

// ---------- the nightstand: four books being read, from the reading sync, and the whole shelf on demand
const shelfdlg = document.getElementById("shelfdlg");
const nightstand = stage.querySelector(".nightstand");
if (nightstand) {
  fetch("/reading/view.json", { headers: { accept: "application/json" } }).then((r) => (r.ok ? r.json() : null)).then((view) => {
    const row = nightstand.querySelector("[data-books]");
    const books = (view?.reading || []).filter((b) => b.cover).slice(0, 4);
    if (!books.length) { row.innerHTML = '<span class="wait">Nothing on the go right now.</span>'; return; }
    const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");
    row.innerHTML = books.map((b) => `<figure><img src="${esc(b.cover)}" alt="" width="62" height="93" loading="lazy"><figcaption>${esc(b.title.split(":")[0])}</figcaption></figure>`).join("");
    const n = view.counts || {};
    if (n.reading) nightstand.querySelector("[data-books-count]").textContent = `${n.reading} on the go`;
    if (n.read) nightstand.querySelector("[data-shelf]").textContent = `See all ${n.read.toLocaleString()} books I've read →`;
    applyCaps();
  }).catch(() => {});
}
let shelfReady = false;
// ---------- the contents sheet: posts on Medium and Substack join the list from the posts sync, newest
// first, each with a chip saying where it lives. The sheet's cap does the rest (applyCaps).
const toc = stage.querySelector(".toc ol");
if (toc) {
  fetch("/writing/elsewhere.json", { headers: { accept: "application/json" } }).then((r) => (r.ok ? r.json() : null)).then((v) => {
    if (!v?.posts?.length) return;
    const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");
    const norm = (u) => String(u || "").trim().replace(/^https?:\/\/(www\.)?/, "").replace(/[?#].*$/, "").replace(/\/+$/, "").toLowerCase();
    const out = new Set((DATA.hide || []).map(norm));
    const WHERE = { medium: "Medium", substack: "Substack" };
    for (const p of v.posts) {
      if (!p.date || out.has(norm(p.url))) continue;
      const li = document.createElement("li"); li.dataset.date = p.date;
      li.dataset.field = p.source === "substack" ? "site.substack" : "site.medium"; // the editor: where this row comes from
      li.innerHTML = `<a href="${esc(p.url)}"><span class="ttl">${esc(p.title)}</span><span class="where">${esc(WHERE[p.source] || p.source)}</span><span class="dots"></span><span class="date">${p.date.slice(0, 4)}</span></a>${p.blurb ? `<span class="blurb">${esc(p.blurb)}</span>` : ""}`;
      const older = [...toc.children].find((row) => (row.dataset.date || "") < p.date);
      toc.insertBefore(li, older ?? null);
    }
    applyCaps();
  }).catch(() => {});
}

const openShelf = () => {
  if (!shelfReady) { shelfReady = true; document.dispatchEvent(new Event("astro:page-load")); } // Shelf.astro renders on this event
  shelfdlg.showModal();
};
if (shelfdlg) {
  stage.addEventListener("click", (e) => { if (e.target.closest("[data-shelf], .nightstand figure")) { e.stopPropagation(); openShelf(); } }, true);
  document.getElementById("shelfclose").addEventListener("click", () => shelfdlg.close());
  shelfdlg.addEventListener("click", (e) => { if (e.target === shelfdlg) shelfdlg.close(); });
}

// ---------- lift a paper off the board to read it; click again, the dim, or Esc puts it back
const dim = document.getElementById("dim");
let lifted = null;
const unlift = () => {
  if (!lifted) return;
  lifted.classList.remove("lifted");
  Object.assign(lifted.style, { transform: "", maxHeight: "", overflow: "", overscrollBehavior: "" });
  lifted.removeAttribute("aria-modal"); lifted = null; dim.classList.remove("on");
};
const liftPaper = (el) => {
  if (lifted === el) return unlift();
  unlift(); lifted = el; el.classList.add("lifted"); dim.classList.add("on");
  if (matchMedia("(max-width:760px), (max-height:460px)").matches) return; // phones: the CSS lays it out
  // full content first (caps off), then scale up to fill most of the board; very tall papers scroll inside
  const w = el.offsetWidth, h = el.offsetHeight;
  const sc = Math.min(1.75, (W - 160) / w, Math.max(1.45, 900 / h));
  if (h * sc > 940) Object.assign(el.style, { maxHeight: Math.round(920 / sc) + "px", overflow: "auto", overscrollBehavior: "contain" });
  const hh = Math.min(h * sc, 940) / sc;
  el.style.transform = `translate(${Math.round(W / 2 - w / 2)}px,${Math.round(500 - hh / 2)}px) rotate(0deg) scale(${sc})`;
};
stage.addEventListener("click", (e) => {
  if (e.target.closest("a, button, [data-shelf], .nightstand figure")) return;
  const el = e.target.closest(".item"); if (el) liftPaper(el);
});
// papers can be lifted from the keyboard too
for (const el of items) {
  if (el.matches("a")) continue;
  el.tabIndex = 0;
  el.addEventListener("keydown", (e) => { if ((e.key === "Enter" || e.key === " ") && e.target === el) { e.preventDefault(); liftPaper(el); } });
}
dim.addEventListener("click", unlift);
addEventListener("keydown", (e) => { if (e.key === "Escape" && lifted && !sheet.open && !shelfdlg?.open) unlift(); });
