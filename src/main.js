import { CONFIG } from "./config.js";
import { makeWorld } from "./world.js";
/* global PHOTOS */
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)], root = document.documentElement, q = new URLSearchParams(location.search);
const STILL = matchMedia("(prefers-reduced-motion: reduce)").matches || q.has("og"), clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const guestName = (q.get("g") || "").replace(/[-_+]+/g, " ").replace(/\s+/g, " ").trim().slice(0, 40);
let lang = q.get("lang") === "hi" ? "hi" : "en", t = CONFIG.text[lang], world = null, open = false, fn = 0, photo = 0, guests = 2;
const fill = (s, o) => s.replace(/\{(\w+)\}/g, (_, k) => o[k]);

/* ---------- words ---------- */
$(".tabs").append(...t.funcs.map((_, i) => Object.assign(document.createElement("button"), { type: "button", id: "tab" + i }))); $$(".tabs button").forEach((b, i) => { b.setAttribute("role", "tab"); b.setAttribute("aria-controls", "info"); b.onclick = () => goTo(i); });
$(".tabs").addEventListener("keydown", e => { const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]; if (!d) return; e.preventDefault(); const i = (fn + d + 4) % 4; goTo(i); $("#tab" + i).focus({ preventScroll: true }); });
t.dayNames.forEach((_, i) => { const l = document.createElement("label"), c = Object.assign(document.createElement("input"), { type: "checkbox", checked: true, value: i }); l.append(c, document.createElement("span")); $(".days").append(l); });
function words() {
  t = CONFIG.text[lang]; root.lang = lang; document.title = t.title; for (const e of $$("[data-k]")) e.textContent = t[e.dataset.k]; for (const e of $$("[data-al]")) e.setAttribute("aria-label", t[e.dataset.al]);
  $("#lang").textContent = t.lang; $("#lang").lang = lang === "en" ? "hi" : "en"; $("#lang").setAttribute("aria-label", t.langLabel);
  if (world || root.classList.contains("flat")) $("#open").textContent = t.open;
  $("#h1").textContent = CONFIG.names[lang].join(lang === "hi" ? " और " : " & "); $("#who").hidden = !guestName; $("#who").textContent = fill(t.forGuest, { name: guestName });
  $("#travel dl").replaceChildren(...t.travel.map(([a, b]) => { const d = document.createElement("div"), x = document.createElement("dt"), y = document.createElement("dd"); x.textContent = a; y.textContent = b; d.append(x, y); return d; }));
  $$(".tabs button").forEach((b, i) => b.textContent = t.funcs[i].tab); $$(".days span").forEach((s, i) => s.textContent = t.dayNames[i]);
  $(".hint").textContent = t.funcs[fn].tap; calendar(); tick(); showFn(fn, true); showPhoto(photo); $("#err").textContent = ""; if (world) { world.names(CONFIG.names[lang], lang === "hi"); world.places(t.places, lang === "hi"); world.dirty = 4; }
  $$(".bigname").forEach(b => b.textContent = $("#h1").textContent);
}
$("#lang").onclick = () => { lang = lang === "en" ? "hi" : "en"; words(); };
function showFn(i, force) { if (i === fn && !force) return; fn = i; const f = t.funcs[i]; $(".hint").textContent = f.tap; $(".hint").classList.remove("off"); $("#info h3").textContent = f.name; $("#info .when").textContent = f.when; $("#info .what").textContent = f.what; $("#info .wear").textContent = `${t.wearLabel}: ${f.wear}`; $("#info").setAttribute("aria-labelledby", "tab" + i);
  $$(".tabs button").forEach((b, j) => { b.setAttribute("aria-selected", j === i); b.tabIndex = j === i ? 0 : -1; }); if (root.classList.contains("flat")) $("#funcs .look").style.backgroundImage = `url(${PHOTOS["close-" + f.key]})`; }
function showPhoto(i) { photo = i; $("#cap").textContent = t.photos[i]; }
function calendar() { const [y, m] = CONFIG.month, first = (new Date(Date.UTC(y, m - 1, 1)).getUTCDay() + 6) % 7, n = new Date(Date.UTC(y, m, 0)).getUTCDate(), d = CONFIG.days, cell = (x, c) => Object.assign(document.createElement("span"), { textContent: x, className: c });
  $("#cal").replaceChildren(...t.dow.map(x => cell(x, "h")), ...Array.from({ length: first }, () => cell("", "")), ...Array.from({ length: n }, (_, i) => cell(i + 1, d.includes(i + 1) ? "on" + (i + 1 === d[0] ? " a" : "") + (i + 1 === d.at(-1) ? " z" : "") : ""))); }
function tick() { let s = Math.floor((new Date(CONFIG.start) - Date.now()) / 60000); const c = $("#count"); if (s <= 0) { c.textContent = t.today; return; } const v = [Math.floor(s / 1440), Math.floor(s / 60) % 24, s % 60];
  c.replaceChildren(...v.map((x, i) => { const d = document.createElement("div"), b = document.createElement("b"); b.textContent = x; d.append(b, t.units[i]); return d; })); }
setInterval(tick, 20000);
$("#map").href = CONFIG.map; $("#save").href = "https://calendar.google.com/calendar/render?" + new URLSearchParams({ action: "TEMPLATE", text: "Arjun & Saanvi, wedding", dates: `${CONFIG.calendar.from}/${CONFIG.calendar.to}`, location: "Jaipur" });

/* ---------- reply ---------- */
$("#nm").value = guestName;
const setGuests = n => { guests = clamp(n, 1, 10); $("#n").textContent = guests; $("#less").disabled = guests === 1; $("#more").disabled = guests === 10; world?.guests(guests); };
$("#less").onclick = () => setGuests(guests - 1); $("#more").onclick = () => setGuests(guests + 1);
const send = m => window.open(`https://wa.me/${CONFIG.whatsapp}?text=${encodeURIComponent(m)}`, "_blank", "noopener");
const who = () => { const n = $("#nm").value.trim(); if (!n) { $("#err").textContent = t.needName; $("#nm").focus(); } return n; };
$("form").onsubmit = e => { e.preventDefault(); $("#err").textContent = ""; const name = who(); if (!name) return; const d = $$(".days input:checked").map(c => t.dayNames[c.value]); if (!d.length) { $("#err").textContent = t.needDay; return; } send(fill(t.msgYes, { name, n: guests, days: d.join(", ") })); };
$("#no").onclick = () => { $("#err").textContent = ""; const name = who(); if (name) send(fill(t.msgNo, { name })); };
$("#nm").oninput = () => { $("#err").textContent = ""; };
$("#share").onclick = async () => { const u = new URL(location.href); u.searchParams.delete("g"); u.searchParams.delete("og"); u.hash = ""; try { if (navigator.share) await navigator.share({ title: t.title, url: u.href }); else { await navigator.clipboard.writeText(u.href); $("#share").textContent = t.copied; setTimeout(() => $("#share").textContent = t.share, 2200); } } catch { } };
$("#again").onclick = () => { scrollTo(0, 0); if (world) { world.st.p = world.st.walk = 0; world.st.panTo = 0; } shut(); };

/* ---------- photographs ---------- */
const box = $("#box"), enlarge = i => { box.querySelector("img").src = PHOTOS["photo-" + (i + 1)]; box.querySelector("img").alt = box.querySelector("p").textContent = t.photos[i]; box.showModal(); };
$("#big").onclick = () => enlarge(photo); box.querySelector("button").onclick = () => box.close(); box.onclick = e => { if (e.target === box) box.close(); };

/* ---------- the door ---------- */
const doorEl = $("#door"); let going = 0, grab = null;            // going: 1 opening, -1 falling shut
function shut() { open = false; root.classList.add("locked"); $("#main").inert = true; doorEl.classList.remove("off"); doorEl.inert = false; $("#open").focus({ preventScroll: true }); if (world) world.dirty = 4; }
function enter(focus) { open = true; going = 0; root.classList.remove("locked"); $("#main").inert = false; doorEl.classList.add("off"); doorEl.inert = true; if (world) { world.st.p = world.st.walk = 1; world.dirty = 4; } if (focus) { const e = $("#invite"); scrollTo(0, e.offsetTop + (e.offsetHeight - innerHeight) * .5); } }
function push(knock) { if (open || going > 0 || $("#open").disabled) return; if (!world || STILL) return enter(); if (knock) world.knock(performance.now()); going = 1; world.st.wait = knock ? 780 : 0; doorEl.classList.add("off"); }
$("#open").onclick = e => { e.stopPropagation(); push(true); };
$("#skip").onclick = e => { e.stopPropagation(); enter(true); };
doorEl.addEventListener("pointerdown", e => { if (e.target.closest("button") || !world || going > 0 || $("#open").disabled) return; grab = { x: e.clientX, y: e.clientY, s: e.clientX < innerWidth / 2 ? -1 : 1, moved: false, id: e.pointerId }; doorEl.setPointerCapture(e.pointerId); });
doorEl.addEventListener("pointermove", e => { if (!grab || e.pointerId !== grab.id) return; const d = (e.clientX - grab.x) * grab.s, a = Math.abs(e.clientX - grab.x); if (a > 6) grab.moved = true; if (STILL) return; going = 0; world.st.p = clamp(Math.max(d, a * .6) / (Math.min(innerWidth, 620) * .75), 0, .85); world.dirty = 4; });
const drop = e => { if (!grab || e.pointerId !== grab.id) return; const g = grab; grab = null; if (!g.moved) return push(true); if (STILL) return enter(); if (world.st.p > .16) push(false); else going = -1; };
doorEl.addEventListener("pointerup", drop); doorEl.addEventListener("pointercancel", e => { if (grab && e.pointerId === grab.id) { grab = null; going = -1; } });

/* ---------- walking ---------- */
const stages = ["names", "invite", "funcs", "travel", "photos", "reply", "end"].map(n => ({ n, el: $("#" + n) }));
const goTo = i => { const e = $("#funcs"), r = e.offsetHeight - innerHeight; scrollTo({ top: e.offsetTop + r * (i + .34) / 4, behavior: "auto" }); if (root.classList.contains("flat")) showFn(i); };
const look = $("#funcs .look"); let pan = null;
look.addEventListener("pointerdown", e => { if (!world) return; if (e.target.closest("button")) return; pan = { x: e.clientX, y: e.clientY, p: world.st.panTo, id: e.pointerId, far: 0 }; look.setPointerCapture(e.pointerId); });
look.addEventListener("pointermove", e => { if (!pan || e.pointerId !== pan.id) return; const d = e.clientX - pan.x; pan.far = Math.max(pan.far, Math.abs(d), Math.abs(e.clientY - pan.y)); world.st.panTo = clamp(pan.p - d / look.clientWidth * 1.9, -1, 1); world.dirty = 4; });
const toss = (x, y) => { const b = look.getBoundingClientRect(); world?.throwAt(CONFIG.text.en.funcs[fn].key, x - b.left, y - b.top, b.width); $(".hint").classList.add("off"); };
look.addEventListener("pointerup", e => { if (pan && e.pointerId === pan.id && pan.far < 9) toss(e.clientX, e.clientY); pan = null; }); look.addEventListener("pointercancel", () => { pan = null; });
$(".hint").onclick = () => { const b = look.getBoundingClientRect(); toss(b.left + b.width / 2, b.top + b.height * .6); };
let mx = null; const brush = (x, y, dx) => { if (!world) return; const w = world.touch, r = $("#invite").getBoundingClientRect(), s = r.top > 0 ? r.top : r.bottom < innerHeight ? r.bottom - innerHeight : 0; w.x = x; w.y = y - s; w.vx = dx; w.on = 160; };
addEventListener("pointermove", e => { if (mx !== null && open) brush(e.clientX, e.clientY, e.clientX - mx); mx = e.clientX; }, { passive: true });
addEventListener("touchmove", e => { const p = e.touches[0]; if (mx !== null && open) brush(p.clientX, p.clientY, p.clientX - mx); mx = p.clientX; }, { passive: true }); addEventListener("touchend", () => { mx = null; }, { passive: true });
const wall = $("#photos .pin"); let sw = null;
wall.addEventListener("pointerdown", e => { if (!world || e.target.closest("button")) return; sw = { x: e.clientX, y: scrollY, id: e.pointerId, far: 0 }; });
addEventListener("pointermove", e => { if (!sw || e.pointerId !== sw.id) return; const d = sw.x - e.clientX; sw.far = Math.max(sw.far, Math.abs(d)); if (sw.far > 8) scrollTo(0, sw.y + d * ($("#photos").offsetHeight - innerHeight) / 5 / Math.min(innerWidth * .8, 520)); });
addEventListener("pointerup", e => { if (!sw || e.pointerId !== sw.id) return; const s = sw; sw = null; if (s.far < 8 && Math.abs(scrollY - s.y) < 6 && !box.open) { const i = world.hit(e.clientX, e.clientY); if (i !== undefined) enlarge(i); } }); addEventListener("pointercancel", () => { sw = null; });

let last = 0, sy = -1, seenBefore = new Set(), slow = 0; const smooth = (a, b, x) => { x = clamp((x - a) / (b - a)); return x * x * (3 - 2 * x); };
function where() { // the 3D places on screen (two while one slides into the next), and how far through each the guest has walked
  if (!open) return [{ stage: "door", t: 0 }]; const vh = innerHeight, list = [];
  for (const s of stages) { const r = s.el.getBoundingClientRect(); if (r.bottom <= 0 || r.top >= vh) continue; const f = { stage: s.n, r, t: clamp(-r.top / Math.max(1, r.height - vh)), shift: r.top > 0 ? r.top : r.bottom < vh ? r.bottom - vh : 0 };
    if (s.n === "funcs") { const b = look.getBoundingClientRect(); f.area = { x: b.left, y: f.shift, w: b.width, h: Math.ceil(b.height) + 1 }; }
    if (s.n === "reply") { const b = $("#reply .strip").getBoundingClientRect(); f.area = { x: b.left, y: b.top, w: b.width, h: b.height + 1 }; }
    list.push(f); }
  return list;
}
const beats = (n, f) => { // which words are showing in the two scrolling scenes
  if (n === "invite") { const a = STILL ? .5 : f.t; $("#invite").classList.toggle("one", a > .2 && a < .66); $("#invite").classList.toggle("two", a >= .66); }
  if (n === "travel") { const i = Math.min(4, Math.floor(f.t * 5)); $$("#travel dl>div").forEach((d, j) => d.classList.toggle("on", j === Math.max(0, i - 1))); }
};
function frame(now) {
  requestAnimationFrame(frame); const dt = Math.min(now - last, 60); if (document.hidden || !world) { last = now; return; } const st = world.st;
  if (going > 0) { world.dirty = 4; if (st.wait > 0) st.wait -= dt; else if (st.p < 1) st.p = Math.min(1, st.p + dt / 1500); if (st.p > .42) st.walk = Math.min(1, st.walk + dt / 3300); if (st.walk >= 1) enter(); }
  else if (going < 0) { st.p = Math.max(0, st.p - dt / 500); world.dirty = 4; if (!st.p) going = 0; }
  if (scrollY !== sy) { sy = scrollY; world.dirty = 4; }
  const list = where(), seen = new Set(list.map(f => f.stage)), cur = going ? 0 : (slow = (slow + 1) % 2);
  if (cur && world.dirty < 3 && list.every(f => f.stage === "door" || f.stage === "reply" || f.stage === "end")) return;      // lamps alone flicker well enough at half speed
  last = now; if (!list.length) return; let more = false; if ([...seen].some(n => !seenBefore.has(n))) world.dirty = 4;
  if (world.dirty <= 0 && !list.some(f => f.stage !== "names" && f.stage !== "photos") ) { seenBefore = seen; return; }
  if (STILL && world.dirty <= 0) { seenBefore = seen; return; } world.dirty--;
  for (const f of list) { const fresh = !seenBefore.has(f.stage), want = { door: "dusk", names: "dusk", reply: "wedding", end: "wedding" }[f.stage]; if (want) world.setTime(want, true);
    if (f.stage === "funcs") { const i = clamp(Math.floor(f.t * 4), 0, 3); if (i !== fn) showFn(i); f.key = CONFIG.text.en.funcs[fn].key; f.sub = f.t >= 1 ? 1 : f.t * 4 - i; f.near = smooth(.46, .64, f.sub) * (i < 3 ? 1 - smooth(.94, 1, f.sub) : 1); world.setTime("crowd-" + f.key, fresh); }
    if (f.stage === "photos") { const i = Math.round(f.t * 5); if (i !== photo) showPhoto(i); }
    if (f.stage === "invite") f.open = STILL ? 1 : smooth(.02, .36, f.t); if (f.stage === "invite" || f.stage === "travel") beats(f.stage, f);
    if (f.stage === "end") $("#end .last").classList.toggle("on", STILL || f.t > .72);
    if (world.draw(f, now, dt)) more = true; }
  seenBefore = seen; if (more) world.dirty = Math.max(world.dirty, 2);
}
function flat() { // this phone has no 3D: the same photos and words on a plain page
  world = null; root.classList.add("flat"); $("#open").disabled = false; $("#open").textContent = t.open; const bg = (s, n) => { $(s).style.backgroundImage = `linear-gradient(transparent 50%,rgb(16 11 8/.85)),url(${PHOTOS[n]})`; };
  bg("#door", "door"); bg("#names .pin", "dusk"); bg("#reply .strip", "wedding"); bg("#end .pin", "wedding"); $("#end .last").classList.add("on"); $(".hint").hidden = true; showFn(fn, true); $("#invite").classList.add("one", "two");
  const b = Object.assign(document.createElement("p"), { className: "bigname", textContent: $("#h1").textContent }); b.setAttribute("aria-hidden", "true"); $("#names .pin").append(b);
  const g = Object.assign(document.createElement("div"), { className: "grid" }); t.photos.forEach((c, i) => g.append(Object.assign(new Image(), { src: PHOTOS["photo-" + (i + 1)], alt: c, loading: "lazy" }))); $("#photos .pin").append(g);
  addEventListener("scroll", () => { const r = $("#funcs").getBoundingClientRect(); if (r.top < 0 && r.bottom > innerHeight) showFn(clamp(Math.floor(-r.top / (r.height - innerHeight) * 4), 0, 3)); }, { passive: true });
}
(async () => {
  history.scrollRestoration = "manual"; scrollTo(0, 0); words(); setGuests(2);
  try {
    if (q.has("flat")) throw 0;
    const [w] = await Promise.all([makeWorld($("#gl"), PHOTOS, STILL), document.fonts.load('500 40px "Bodoni Moda"', "Arjun"), document.fonts.load('400 40px "Tiro Devanagari Hindi"', "अर्जुन")]);
    world = w; w.names(CONFIG.names[lang], lang === "hi"); w.places(t.places, lang === "hi"); if (STILL) root.classList.add("still"); $("#open").disabled = false; $("#open").textContent = t.open; w.guests(guests); requestAnimationFrame(frame);
    let rt; new ResizeObserver(() => { clearTimeout(rt); rt = setTimeout(() => { w.size(); w.names(CONFIG.names[lang], lang === "hi"); }, 80); }).observe($("#gl")); $("#gl").addEventListener("webglcontextlost", e => { e.preventDefault(); flat(); });
    if (q.has("og")) { enter(); $("#lang").hidden = true; }
    await w.rest(); root.classList.add("all");
  } catch (e) { if (e) console.warn("Showing the plain version:", e?.message || e); flat(); }
})();
