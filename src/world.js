/* The haveli. The courtyard is one photograph projected back onto the walls and floor it was taken of, so the camera can really move inside it. */
import * as T from "three";
import { makePetals, makeCurtain, makeBackdrop, makeRoad } from "./festive.js";
T.ColorManagement.enabled = false;
const F = 1173, W = 1720, H = 1290, HX = 860, HY = 770;             // the photo's own lens, worked out from its perspective lines
const S = 2.4 / 795, GATE = 1;                                      // door picture: metres per pixel; the gate stands one metre behind the place the photo was taken from
const Y = v => (1764 - v) * S - 1.5, X = u => (u - 539) * S;
const ARCH = [[141, 1764], [141, 737], [151, 733], [155, 715], [187, 671], [181, 630], [172, 596], [174, 569], [184, 550], [197, 541], [196, 493], [203, 471], [223, 449], [261, 436], [262, 412], [278, 384], [302, 367], [352, 364], [364, 338], [400, 313], [463, 318], [480, 296], [512, 280], [531, 269], [539, 242], [547, 270], [579, 285], [608, 304], [615, 318], [679, 315], [707, 331], [724, 362], [763, 363], [793, 377], [810, 398], [816, 434], [851, 445], [872, 465], [881, 486], [881, 541], [896, 552], [904, 569], [906, 598], [897, 630], [891, 671], [922, 711], [927, 731], [937, 737], [937, 1764]];
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), mix = (a, b, t) => a + (b - a) * t, ease = t => t * t * (3 - 2 * t);

export async function makeWorld(canvas, PHOTOS, STILL) {
  const gl = new T.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });
  gl.outputColorSpace = T.LinearSRGBColorSpace; gl.autoClear = false; gl.setClearColor(0x16110d);
  const show = src => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => no(new Error("picture did not load")); i.src = src; });
  let heard = 0; const pull = async (src, k) => { // a download that notices when the signal has gone quiet; every second try takes a fresh connection
    const stop = new AbortController(), alive = () => { heard = performance.now(); }; alive(); const t = setInterval(() => { if (performance.now() - heard > 6000 + 3000 * k) stop.abort(); }, 500);      // quiet = nothing arriving for any picture
    try { const r = await fetch(src, { signal: stop.signal, credentials: k % 2 ? "omit" : "same-origin" }); if (!r.ok) throw new Error("picture did not load"); const bits = [], rd = r.body.getReader(); for (; ;) { const { done, value } = await rd.read(); if (done) break; bits.push(value); alive(); }
      const u = URL.createObjectURL(new Blob(bits, { type: r.headers.get("content-type") || "" })); try { return await show(u); } finally { URL.revokeObjectURL(u); } } finally { clearInterval(t); } };
  const img = async src => { const web = /^http/.test(location.protocol) && !src.startsWith("data:"); for (let k = 0; ; k++) try { return await (web ? pull(src, k) : show(src)); } catch (e) { if (k > 3) throw e; await new Promise(r => setTimeout(r, 500 * (k + 1))); } };
  const tex = (i, mip = true) => { const t = new T.Texture(i); t.generateMipmaps = mip; t.minFilter = mip ? T.LinearMipmapLinearFilter : T.LinearFilter; t.anisotropy = mip ? 4 : 1; t.needsUpdate = true; return t; };
  const paint = (w, h, f) => { const c = document.createElement("canvas"); c.width = w; c.height = h; f(c.getContext("2d"), w, h); return c; };
  const pics = {}, coming = {}, pause = ms => new Promise(r => setTimeout(r, ms));
  const get = n => coming[n] ||= img(PHOTOS[n]).then(i => pics[n] = tex(i, !n.startsWith("sky"))).catch(e => { delete coming[n]; throw e; });
  const [door, mask] = await Promise.all([get("door"), get("sky"), get("dusk"), get("sky-dusk")]);

  /* ---------- courtyard ---------- */
  const yard = new T.Scene(), u = { A: { value: pics.dusk }, B: { value: pics.dusk }, sA: { value: pics["sky-dusk"] }, sB: { value: pics["sky-dusk"] }, mask: { value: mask }, m: { value: 0 }, back: { value: 0 }, dim: { value: 1 } };
  const vs = "varying vec3 p; void main(){ p = position; gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.); }";
  const head = `precision highp float; varying vec3 p; uniform sampler2D A, B, sA, sB, mask; uniform float m, back, dim;
    vec2 at(){ float d = max(-p.z, .02); return vec2(${HX}. + ${F}. * p.x / d, ${HY}. - ${F}. * p.y / d) / vec2(${W}., ${H}.); }
    float turn(vec2 q){ return smoothstep(0., .5, m * 1.5 - clamp(q.x * .7 + q.y * .3, 0., 1.)); }`;
  const walls = new T.ShaderMaterial({ uniforms: u, vertexShader: vs, side: T.DoubleSide, transparent: true, fragmentShader: head + `
    void main(){ vec2 q = at(), t = vec2(q.x, 1. - q.y); float s = q.y < .319 ? texture2D(mask, vec2(q.x, 1. - max(q.y, .004) * ${(H / 412).toFixed(5)})).r : 0.;
      s = max(s, smoothstep(0., -.003, q.y)); if (s > .97) discard; vec3 c = mix(texture2D(A, t).rgb, texture2D(B, t).rgb, turn(q));
      c = mix(c, vec3(.2, .15, .125), smoothstep(.97, 1.12, q.y)); float near = mix(1., smoothstep(-.2, -5.2, p.z), back); gl_FragColor = vec4(c * dim * mix(.05, 1., near), 1. - s); }` });
  const skyM = new T.ShaderMaterial({ uniforms: u, vertexShader: vs, depthWrite: false, fragmentShader: head + `
    void main(){ vec2 q = at(); vec2 t = vec2(q.x, 1. - clamp(q.y * ${(H / 412).toFixed(5)}, .02, .98)); float up = clamp(-q.y, 0., 1.);
      vec3 c = mix(texture2D(sA, t).rgb, texture2D(sB, t).rgb, turn(q)); gl_FragColor = vec4(c * dim * (1. - .45 * up), 1.); }` });
  const quads = (m, order, ...q) => { const g = new T.BufferGeometry(), a = []; for (const [p0, p1, p2, p3] of q) a.push(...p0, ...p1, ...p2, ...p0, ...p2, ...p3); g.setAttribute("position", new T.Float32BufferAttribute(a, 3)); const o = new T.Mesh(g, m); o.frustumCulled = false; o.renderOrder = order; yard.add(o); return o; };
  const cx = -.107, cz = -12.5, k = 1.0034, L = 13.5, lo = -1.6, hi = 18;
  quads(skyM, 0, [[-90, -10, -60], [90, -10, -60], [90, 90, -60], [-90, 90, -60]]);
  quads(walls, 2, [[cx - k * L, lo, cz + L], [cx, lo, cz], [cx, hi, cz], [cx - k * L, hi, cz + L]], [[cx, lo, cz], [cx + k * L, lo, cz + L], [cx + k * L, hi, cz + L], [cx, hi, cz]], [[cx - k * L, lo, cz + L], [cx + k * L, lo, cz + L], [cx, lo, cz], [cx, lo, cz]]);

  /* the names, standing behind the rooftops */
  const nameM = new T.MeshBasicMaterial({ transparent: true, depthWrite: false }), nameO = new T.Mesh(new T.PlaneGeometry(1, 1), nameM); nameO.renderOrder = 1; yard.add(nameO);
  let nameSet = null;
  function names(list, hindi) {
    const wide = view.w / view.h > .9, key = list + wide + hindi; if (nameSet === key) return; nameSet = key;
    const face = hindi ? '"Tiro Devanagari Hindi"' : '"Bodoni Moda"', px = 300, lines = wide ? [list.join(hindi ? " और " : " & ")] : list, lh = hindi ? 1.2 : .94;
    const c = paint(8, 8, g => { }), g = c.getContext("2d"); g.font = `500 ${px}px ${face}`; const w = Math.max(...lines.map(t => g.measureText(t).width)) + 60;
    c.width = Math.ceil(w); c.height = Math.ceil(px * (lh * lines.length + .42)); g.font = `500 ${px}px ${face}`; g.textAlign = "center"; g.textBaseline = "alphabetic"; g.fillStyle = g.strokeStyle = "#fbf1dd"; g.lineWidth = hindi ? 1 : 6; g.lineJoin = "round";       // the stroke keeps the hairlines visible against the sky
    lines.forEach((t, i) => { const y = px * (lh * i + (hindi ? 1.05 : .95)); g.strokeText(t, c.width / 2, y); g.fillText(t, c.width / 2, y); });
    nameM.map?.dispose(); nameM.map = tex(c); nameM.needsUpdate = true; nameO.userData = { r: c.width / c.height, wide, hi: hindi };
  }

  /* ---------- lamps ---------- */
  const matcap = (a, b, c, spot) => tex(paint(128, 128, g => { const r = g.createRadialGradient(46, 36, 4, 64, 64, 66); r.addColorStop(0, a); r.addColorStop(.35, b); r.addColorStop(1, c); g.fillStyle = r; g.fillRect(0, 0, 128, 128); if (spot) { g.fillStyle = spot; g.beginPath(); g.ellipse(84, 98, 26, 8, -.5, 0, 7); g.fill(); } }));
  const clay = new T.MeshMatcapMaterial({ matcap: matcap("#e08a4f", "#a24d24", "#2c120a") }), brass = new T.MeshMatcapMaterial({ matcap: matcap("#fff0bd", "#b98a3c", "#2e1c0b", "rgba(255,226,160,.5)") });
  const bowl = new T.LatheGeometry([[0, 0], [.5, .02], [.85, .22], [1, .5], [.93, .52], [.7, .3], [0, .22]].map(p => new T.Vector2(...p)), 28);
  { const p = bowl.attributes.position; for (let i = 0; i < p.count; i++) { const z = p.getZ(i), r = Math.hypot(p.getX(i), z); if (z > 0 && Math.abs(p.getX(i)) < r * .5 && r > .6) p.setZ(i, z * 1.22); } bowl.computeVertexNormals(); }
  const glowT = tex(paint(128, 128, g => { const r = g.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, "rgba(255,176,84,.95)"); r.addColorStop(.22, "rgba(255,132,42,.42)"); r.addColorStop(.6, "rgba(220,84,20,.1)"); r.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = r; g.fillRect(0, 0, 128, 128); }));
  const flameT = tex(paint(64, 128, g => { const s = (c, w, h, y) => { g.fillStyle = c; g.beginPath(); g.moveTo(32, y - h); g.bezierCurveTo(32 + w * .3, y - h * .55, 32 + w, y - h * .35, 32, y); g.bezierCurveTo(32 - w, y - h * .35, 32 - w * .3, y - h * .55, 32, y - h); g.fill(); }; g.filter = "blur(3px)"; s("#ff8a22", 34, 108, 118); s("#ffc552", 24, 82, 114); g.filter = "blur(2px)"; s("#fff6d4", 13, 50, 110); }));
  const add = map => new T.SpriteMaterial({ map, blending: T.AdditiveBlending, depthWrite: false, transparent: true });
  const lampList = [];
  function lamp(size, at, home) {
    const o = new T.Group(), b = new T.Mesh(bowl, clay), f = new T.Sprite(add(flameT)), g = new T.Sprite(add(glowT)), pool = new T.Mesh(new T.PlaneGeometry(1, 1), new T.MeshBasicMaterial({ map: glowT, blending: T.AdditiveBlending, depthWrite: false, transparent: true }));
    pool.rotation.x = -Math.PI / 2; pool.position.y = .03; pool.scale.setScalar(6.4); f.center.set(.5, .06); f.position.set(0, .36, .5); f.scale.set(.62, 1.24, 1); g.position.set(0, .9, .5); g.scale.setScalar(4.6);
    b.renderOrder = pool.renderOrder = 4; pool.renderOrder = 3; f.renderOrder = 6; g.renderOrder = 5; o.add(pool, b, g, f); o.scale.setScalar(size); o.position.set(...at); home.add(o);
    const l = { o, f, g, pool, on: 1, to: 1, s: Math.random() * 9 }; lampList.push(l); return l;
  }
  const guestG = new T.Group(), pathG = new T.Group(), sill = new T.Group(); yard.add(guestG, pathG, sill);
  const guest = [0, 1, -1, 2, -2, 3, -3, 4, -4, 5].map((i, n) => lamp(.115, [(n < 5 ? i : [-1.5, .5, 1.5, -.5, 2.5][n - 5]) * .43, lo + .01, n < 5 ? -4.45 : -5.1], guestG)); guest.forEach(l => { l.on = l.to = 0; });
  for (let i = 0; i < 6; i++) for (const s of [-1, 1]) lamp(.13, [s * (.78 + i * .05), lo + .01, -1.6 - i * 1.05], pathG);
  for (const x of [-1.02, 1.02]) lamp(.13, [x, -1.63, GATE + .34], sill);

  /* ---------- gate ---------- */
  const gate = new T.Group(); yard.add(gate);
  const pts = ARCH.map(([a, b]) => new T.Vector2(X(a), Y(b)));
  const uvFlat = g => { const p = g.attributes.position, q = g.attributes.uv; for (let i = 0; i < p.count; i++) q.setXY(i, (p.getX(i) / S + 539) / 1080, 1 - (1764 - (p.getY(i) + 1.5) / S) / 1920); return g; };
  const frameGeo = (a, b) => { const s = new T.Shape([[a, 1920], [b, 1920], [b, 0], [a, 0]].map(([m, n]) => new T.Vector2(X(m), Y(n)))); s.holes.push(new T.Path(pts)); return uvFlat(new T.ShapeGeometry(s)); };
  function jamb(d) { // the thickness of the wall inside the arch, coloured from the stone beside it
    const a = [], c = [], q = pts; for (let i = 0; i < q.length - 1; i++) { const A = q[i], B = q[i + 1], n = Math.abs(B.x - A.x) / (A.distanceTo(B) + 1e-6), f = [.52 - .2 * n, .43 - .17 * n, .34 - .14 * n], e = f.map(v => v * .32); a.push(A.x, A.y, 0, B.x, B.y, 0, B.x, B.y, -d, A.x, A.y, 0, B.x, B.y, -d, A.x, A.y, -d); c.push(...f, ...f, ...e, ...f, ...e, ...e); }
    const g = new T.BufferGeometry(); g.setAttribute("position", new T.Float32BufferAttribute(a, 3)); g.setAttribute("color", new T.Float32BufferAttribute(c, 3)); return g;
  }
  const stone = new T.MeshBasicMaterial({ map: door }), jambM = new T.MeshBasicMaterial({ vertexColors: true, side: T.DoubleSide }), edge = new T.MeshBasicMaterial({ color: 0x0c1722 });
  const frame = new T.Mesh(frameGeo(0, 1080), stone); gate.add(frame, new T.Mesh(jamb(.42), jambM)); gate.position.z = GATE;
  const PITCH = 1000 * S, night = new T.MeshBasicMaterial({ color: 0x100b08 }), slim = frameGeo(39, 1039);
  const ember = new T.MeshBasicMaterial({ color: 0x1c0f0a });
  const colonnade = (home, a, b, n, lit = [.66, .3, .12], dark) => { // the wall goes on as more arches, each deeper in the dark
    for (const s of [-1, 1]) { const x0 = s < 0 ? a : b; for (let i = 1; i <= n; i++) { const o = new T.Mesh(slim, new T.MeshBasicMaterial({ map: door, color: new T.Color(.72, .62, .6).multiplyScalar(lit[i - 1]) })), k = new T.Mesh(new T.PlaneGeometry(dark ? PITCH * .97 : PITCH, dark ? 5.1 : 6), dark ? ember : night); o.position.set(x0 + s * i * PITCH, 0, -.006); k.position.set(x0 + s * i * PITCH, dark ? 1.1 : 1, -.3); home.add(o, k); } const e = new T.Mesh(new T.PlaneGeometry(30, 12), night); e.visible = !dark; e.position.set(x0 + s * ((n + .5) * PITCH + 15), 1, -.006); home.add(e); } };
  colonnade(gate, 0, 0, 3);
  const leaves = [-1, 1].map(s => {
    const mid = 540, half = s < 0 ? [...pts.slice(0, 25), new T.Vector2(X(mid), Y(1764))] : [new T.Vector2(X(mid), Y(1764)), ...pts.slice(24)];
    const g = uvFlat(new T.ExtrudeGeometry(new T.Shape(half), { depth: .09, bevelEnabled: false })), hx = s < 0 ? X(141) : X(937); g.translate(-hx, 0, -.09);
    const o = new T.Mesh(g, [new T.MeshBasicMaterial({ map: door }), edge]); o.position.set(hx, 0, -.012); gate.add(o); o.userData.s = s; return o;
  });
  const ring = new T.Group(), rx = X(642) - leaves[1].position.x; { const plate = new T.Mesh(new T.LatheGeometry([[0, .05], [.05, .045], [.07, .02], [.115, .014], [.125, 0]].map(p => new T.Vector2(...p)), 32), brass); plate.rotation.x = Math.PI / 2; const knob = new T.Mesh(new T.TorusGeometry(.03, .013, 10, 20), brass); knob.rotation.y = Math.PI / 2; knob.position.z = .05; ring.position.set(rx, Y(1040), 0); leaves[1].add(ring); ring.add(plate, knob); }
  const hoop = new T.Group(), torus = new T.Mesh(new T.TorusGeometry(.125, .017, 14, 48), brass); torus.position.y = -.125; hoop.position.z = .062; hoop.add(torus); ring.add(hoop);
  const warm = new T.Mesh(new T.PlaneGeometry(5.4, 5.4), new T.MeshBasicMaterial({ map: glowT, blending: T.AdditiveBlending, transparent: true, depthWrite: false, opacity: .34 })); warm.position.set(0, -.7, .06); warm.renderOrder = 4; gate.add(warm);
  const dusk = new T.Color(.7, .65, .66); stone.color.copy(dusk); leaves.forEach(l => l.material[0].color.set(.78, .76, .8));

  /* ---------- the arcade with the photographs ---------- */
  const hall = new T.Scene(), prints = [], backM = new T.MeshBasicMaterial({ color: 0x7a6c78 });
  async function buildHall() {
    const g = slim, j = jamb(.5), m = new T.MeshBasicMaterial({ map: door, color: new T.Color(.8, .73, .68) });
    const list = await Promise.all([1, 2, 3, 4, 5, 6].map(i => get("photo-" + i)));
    list.forEach((t, i) => {
      const o = new T.Group(); o.position.x = i * PITCH; o.add(new T.Mesh(g, m), new T.Mesh(j, jambM));
      const w = 1.62, h = w * 4 / 3, hang = new T.Group(); hang.position.set(0, 2.3, -.3);
      const card = new T.Mesh(new T.BoxGeometry(w + .12, h + .12, .03), new T.MeshBasicMaterial({ color: 0xf1e6d2 })), pic = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map: t })); card.position.y = -h / 2 - .42; pic.position.set(0, card.position.y, .017);
      const cord = new T.MeshBasicMaterial({ color: 0xc89a3d }); for (const s of [-1, 1]) { const c = new T.Mesh(new T.CylinderGeometry(.008, .008, 1.5, 6), cord); c.position.set(s * w * .36, .4, 0); hang.add(c); const f = new T.Mesh(new T.SphereGeometry(.045, 14, 10), new T.MeshMatcapMaterial({ matcap: clay.matcap, color: 0xffc04a })); f.position.set(s * w * .36, -.36, .02); hang.add(f); }
      hang.add(card, pic); o.add(hang); const l = new T.Mesh(new T.PlaneGeometry(4, 4), warm.material.clone()); l.material.opacity = .26; l.position.set(0, -.6, -.7); o.add(l); hall.add(o); pic.userData.i = i; prints.push({ hang, pic, a: 0, v: 0 });
    });
    colonnade(hall, 0, 5 * PITCH, 2);
    const b = new T.Mesh(new T.PlaneGeometry(9.5, 9.5 * .75), backM); backM.map = pics.wedding || pics.dusk; for (let i = 0; i < 4; i++) { const c = b.clone(); c.position.set(-2 + i * 9.4, 1.2, -3.6); c.scale.x = i % 2 ? -1 : 1; hall.add(c); } backM.side = T.DoubleSide;
  }

  /* ---------- camera: a place to stand plus a window to look through, so walls always stay upright ---------- */
  const cam = new T.PerspectiveCamera(), view = { w: 1, h: 1 }; cam.matrixAutoUpdate = false;
  const area = { x: 0, y: 0, w: 1, h: 1 };
  function shoot(scene, s) {
    const a = area, asp = a.w / a.h, n = .05, hw = s.b * asp; cam.position.set(s.x, s.y, s.z); cam.updateMatrix(); cam.updateMatrixWorld(true); cam.matrixWorldInverse.copy(cam.matrixWorld).invert();
    cam.projectionMatrix.makePerspective((s.cx - hw) * n, (s.cx + hw) * n, (s.cy + s.b) * n, (s.cy - s.b) * n, n, 120); cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert();
    gl.setViewport(a.x, view.h - a.y - a.h, a.w, a.h); gl.setScissor(a.x, view.h - a.y - a.h, a.w, a.h); gl.setScissorTest(true); gl.clear(); gl.render(scene, cam);
  }
  const over = s => gl.render(s, cam);                            // draws on top of what is already in the same area
  const blend = (p, q, t) => Object.fromEntries(Object.keys(p).map(k => [k, mix(p[k], q[k], t)]));
  const asp = () => area.w / area.h;
  const shots = {
    out() { const D = 5, top = Y(0), bot = Y(1920), b = Math.min((top - bot) / 2, 1.63 / Math.min(asp(), .5625)) / D * .985; return { x: 0, y: 0, z: GATE + D, cx: 0, cy: (top + bot) / 2 / D, b }; },
    roofs() { const b = Math.min(.78, .55 / asp()), at = asp() > .9 ? .52 : .47; return { x: 0, y: 0, z: 0, cx: 0, cy: .486 - b + 2 * b * at, b }; },
    room(pan, t) { const b = Math.min(.545, .7 / asp()), a = b * asp(), cy = clamp(-.02, -.44 + b, .65 - b); return { x: 0, y: 0, z: -.9 * t, cx: pan * Math.max(0, .725 - a), cy, b: b * (1 - .03 * t) }; },
    lamps() { const b = Math.min(.225, .5 / asp()); return { x: 0, y: 0, z: 0, cx: 0, cy: -.435 + b, b }; }
  };

  /* ---------- the garland curtain, the close-ups, the road ---------- */
  let petals = null, shed = null, curtain = null, wallB = null, closeB = null, road = null; const touch = { on: 0, x: 0, y: 0, vx: 0 }, FOCUS = { mehendi: [0, -.14], haldi: [0, -.12], wedding: [-.16, -.12], brunch: [0, -.1] };
  const near = { key: "mehendi", c: 0 };
  async function festive() {
    const [f, w] = await Promise.all([get("flowers"), get("wall")]); curtain = makeCurtain(f); shed = makePetals(f); petals = makePetals(f); wallB = makeBackdrop(ARCH); wallB.u.whole.value = 1; wallB.u.map.value = w; wallB.u.pic.value.set(1400, 832); wallB.u.at.value.set(.78, .6); closeB = makeBackdrop(ARCH); closeB.u.pic.value.set(1080, 1120); api.dirty = 4;
  }

  /* ---------- state ---------- */
  const st = { p: 0, drag: null, knock: -1, walk: 0, stage: "door", pan: 0, panTo: 0, now: "dusk", next: "dusk", x: null, guests: 2 };
  let want = "dusk";
  async function setTime(n, quick) {
    if (want === n && !(quick && u.m.value < 1 && st.now !== n)) return; want = n; const sk = "sky-" + n.replace("crowd-", "");
    if (!pics[n] || !pics[sk]) { if (n !== "dusk") swap("dusk", "sky-dusk", quick); quick = false; try { await Promise.all([get(n), get(sk)]); } catch { return; } if (want !== n) return; }      // until it arrives: the empty courtyard, never another day's guests
    swap(n, sk, quick);
  }
  function swap(n, sk, quick) {
    if (st.next === n && u.m.value === 0 && st.now === n) return;
    if (u.m.value > .5) { u.A.value = u.B.value; u.sA.value = u.sB.value; st.now = st.next; }
    st.next = n; u.B.value = pics[n]; u.sB.value = pics[sk]; u.m.value = quick || STILL ? 1 : 0; api.dirty = 4;
  }
  const doorsTo = p => { const e = ease(clamp(p)); leaves.forEach(l => { l.rotation.y = -l.userData.s * e * 1.62; }); };
  function lamps(now, dt) { let busy = false; for (const l of lampList) { if (Math.abs(l.on - l.to) > .004) { l.on += (l.to - l.on) * (STILL ? 1 : 1 - Math.exp(-dt / 170)); busy = true; } else l.on = l.to;
      const w = STILL ? 1 : 1 + .07 * Math.sin(now / 90 + l.s * 7) + .05 * Math.sin(now / 47 + l.s * 3); l.o.visible = l.on > .01; l.f.scale.set(.62 * l.on, 1.24 * l.on * w, 1); l.g.scale.setScalar(4.6 * l.on * (.96 + .06 * w)); l.pool.material.opacity = .8 * l.on * w; } return busy; }

  const api = {
    dirty: 4, st, view, setTime, names, shots,
    size() { view.w = canvas.clientWidth; view.h = canvas.clientHeight; const d = Math.min(devicePixelRatio || 1, view.w < 900 ? 2 : 1.75); gl.setPixelRatio(d); gl.setSize(view.w, view.h, false); api.dirty = 4; },
    knock(now) { st.knock = now; },
    touch, throwAt(mood, x, y, w) { if (STILL || !petals) return; petals.burst(mood, x, y, w); api.dirty = 4; },
    places(list, hindi) { api.placeNames = [list, hindi]; road?.names(list, hindi); },
    guests(n) { guest.forEach((l, i) => l.to = i < n ? 1 : 0); api.dirty = 40; },
    hit(x, y) { // which photograph is under the finger
      const r = new T.Raycaster(); r.ray.origin.setFromMatrixPosition(cam.matrixWorld); r.ray.direction.set(x / view.w * 2 - 1, 1 - y / view.h * 2, .5).unproject(cam).sub(r.ray.origin).normalize(); return r.intersectObjects(prints.map(p => p.pic))[0]?.object.userData.i;
    },
    /* f: { stage, t 0..1 through it, area, i } */
    draw(f, now, dt) {
      Object.assign(area, { x: 0, y: f.shift || 0, w: view.w, h: innerHeight }, f.area); if (f.stage === "door") area.h = view.h; let busy = false;
      if (u.m.value < 1 && st.next !== st.now) { u.m.value = Math.min(1, u.m.value + dt / 950); busy = true; }
      else if (u.m.value >= 1 && st.now !== st.next) { u.A.value = u.B.value; u.sA.value = u.sB.value; u.m.value = 0; st.now = st.next; }
      const a0 = area, blank = c => { gl.setClearColor(c); gl.setViewport(a0.x, view.h - a0.y - a0.h, a0.w, a0.h); gl.setScissor(a0.x, view.h - a0.y - a0.h, a0.w, a0.h); gl.setScissorTest(true); gl.clear(); gl.setClearColor(0x16110d); };
      if (f.stage === "invite") {
        blank(0xe6d6bb); if (!curtain) return true; touch.on = Math.max(0, touch.on - dt); wallB.u.area.value.set(a0.w, a0.h); wallB.u.zoom.value = STILL ? 1 : 1.12 - .1 * f.t; over(wallB.scene);
        curtain.step(a0.w, a0.h, f.open, now, dt, touch, STILL, (x, y, c) => shed.drop(x, y, c)); curtain.sheet.uniforms.shade.value = 1; over(curtain.sheet.scene); curtain.sheet.uniforms.shade.value = 0; over(curtain.sheet.scene); shed.step(null, a0.w, a0.h, dt); over(shed.sheet.scene); touch.vx *= .8; return !STILL;
      }
      if (f.stage === "travel") { blank(0x0b0e1f); if (!road) return true; road.step(f.t, now, dt, STILL, asp()); shoot(road.scene, road.pose(road.at, asp(), STILL)); return !STILL; }
      if (f.stage === "photos") {
        if (!prints.length) { blank(0x16110d); return true; } const n = prints.length - 1, raw = clamp(f.t) * n, i = Math.min(n - 1, Math.floor(raw)), fr = raw - i, goal = (STILL ? Math.round(raw) : i + mix(fr, ease(ease(fr)), .8)) * PITCH, old = st.x ?? goal; st.x = STILL ? goal : old + (goal - old) * (1 - Math.exp(-dt / 90)); const v = (st.x - old) / Math.max(dt, 1) * 1000;
        for (const p of prints) { p.v += (-p.a * 38 - p.v * 2.6 - clamp(v, -6, 6) * 1.1) * Math.min(dt, 32) / 1000; p.a += p.v * Math.min(dt, 32) / 1000; if (STILL) p.a = 0; p.hang.rotation.z = p.a * .3; p.hang.rotation.y = p.a * .42; if (Math.abs(p.a) + Math.abs(p.v) > .004) busy = true; }
        if (Math.abs(goal - st.x) > .002) busy = true; const o = shots.out(), z = 4.5, q = z / 5; shoot(hall, { ...o, x: st.x, z, b: o.b / q, cy: o.cy / q }); return busy;
      }
      const inside = f.stage !== "door" && f.stage !== "end"; gate.visible = sill.visible = !inside; warm.visible = !inside; pathG.visible = f.stage === "end"; guestG.visible = f.stage === "reply" || f.stage === "end"; nameO.visible = false;
      let s; const D = nameO.userData;
      const stand = (rise, b) => { const a = area, z = -24, hw = b.b * asp(), top = (b.cy + b.b), base = (D.wide ? .548 : .478) + (D.hi ? .03 : 0), room = top - base - 68 / a.h * 2 * b.b, tw = Math.min(2 * hw * (D.wide ? .64 : .86), room * D.r), th = tw / D.r, y = base + th / 2; nameO.visible = rise > .01; nameO.scale.set(tw * 24, th * 24, 1); nameO.position.set(0, (y - (1 - rise) * (th + .12)) * 24, z); };
      if (f.stage === "door") {
        const w = ease(st.walk), a = shots.out(), b = shots.roofs(); s = blend(a, b, w); if (st.walk > 0 && st.walk < 1) { const dip = Math.sin(Math.PI * w); s.b *= 1 - .22 * dip; s.y += .03 * Math.sin(w * 18) * dip; } u.back.value = clamp((s.z - .1) / 1.4); doorsTo(st.p); stand(ease(clamp((st.walk - .62) / .38)), b);
        const kn = (now - st.knock) / 1000; hoop.rotation.x = -.06; if (st.knock > 0 && kn < .9) { hoop.rotation.x = -.06 - .75 * Math.abs(Math.sin(kn * Math.PI / .42)) * (kn < .84 ? 1 : 0); busy = true; } busy = busy || st.walk < 1;
      } else if (f.stage === "names") { const b = shots.roofs(), t = STILL ? 0 : f.t; u.back.value = 0; s = { ...b, z: -2.6 * ease(t), cy: b.cy - .3 * ease(t) }; s.cy = Math.max(s.cy, -.43 + s.b); stand(1 - ease(clamp((t - .28) / .6)), b); busy = busy || false; }
      else if (f.stage === "funcs") { st.pan += (st.panTo - st.pan) * (STILL ? 1 : 1 - Math.exp(-dt / 90)); if (Math.abs(st.pan - st.panTo) > .001) busy = true; u.back.value = 0; s = shots.room(st.pan, 0); const z = STILL ? .5 : ease(clamp(f.sub / .5)), [ax, ay] = FOCUS[f.key]; s.b *= 1 - .36 * z; const lim = Math.max(0, .725 - s.b * asp()); s.cx = clamp(mix(s.cx, ax + st.pan * .3, z), -lim, lim); s.cy = clamp(mix(s.cy, ay, z), Math.min(-.44 + s.b, .3), .65 - s.b); s.z = STILL ? 0 : -.5 * z; }
      else if (f.stage === "reply") { u.back.value = 0; s = shots.lamps(); busy = !STILL; }
      else { const w = ease(STILL ? 1 : clamp(f.t / .82)), a = shots.room(0, 0), b = shots.out(); a.b = Math.min(.48, .5 / asp()); a.cy = a.b - .3; s = blend(a, b, w); s.b *= 1 - .16 * Math.sin(Math.PI * w); u.back.value = clamp((s.z - .1) / 1.4); doorsTo(1); guestG.visible = true; busy = !STILL; }
      if (lamps(now, dt)) busy = true; shoot(yard, s);
      if (f.stage === "funcs" && closeB) { // the close-up opens through the door's arch, then the petals fall over both
        if (near.key !== f.key) { if (STILL || near.c < .02) { near.key = f.key; near.c = 0; } else near.c = Math.max(0, near.c - dt / 260); }
        else { const has = pics["close-" + near.key], to = !has ? 0 : STILL ? (f.sub > .55 ? 1 : 0) : f.near; if (!has && !coming["close-" + near.key]) get("close-" + near.key).catch(() => { }); near.c += (to - near.c) * (STILL ? 1 : 1 - Math.exp(-dt / 110)); if (Math.abs(near.c - to) < .002) near.c = to; }
        if (near.c > .002 && pics["close-" + near.key]) { const q = closeB.u, wide = asp() > 1; q.map.value = pics["close-" + near.key]; q.area.value.set(area.w, area.h); q.grow.value = near.c * near.c * (3.4 + Math.max(0, asp() - .7) * 3.4); q.whole.value = near.c > .995 ? 1 : 0; q.zoom.value = STILL ? 1 : 1.14 - .12 * clamp((f.sub - .5) * 2); q.at.value.set(.5 + st.pan * .22 + (near.key === "wedding" ? .08 : 0), wide ? .44 : .46); over(closeB.scene); }
        if (!STILL) { petals.step(f.key, area.w, area.h, dt); over(petals.sheet.scene); busy = true; }
      }
      return busy;
    },
    async rest() { // three pictures at a time, in the order a guest meets them
      const warmUp = async n => { gl.initTexture(await get(n)); await pause(30); }, fn = n => [() => Promise.all([warmUp("crowd-" + n), warmUp("sky-" + n)]), () => warmUp("close-" + n)];
      const makeWay = async () => { const cloth = await get("cloth"); road = makeRoad({ cloth, door, frameGeo: slim, jambGeo: jamb(.42), jambM, bowl, clay, glowT, flameT, tex, colonnade, pitch: PITCH, yard: pics.dusk }); if (api.placeNames) road.names(...api.placeNames); api.dirty = 4; };
      const hang = async () => { await buildHall(); prints.forEach(p => gl.initTexture(p.pic.material.map)); await gl.compileAsync(hall, cam); api.dirty = 4; }; let lost = null;
      const jobs = [festive, ...fn("mehendi"), ...fn("haldi"), makeWay, ...fn("wedding"), ...fn("brunch"), hang, () => warmUp("wedding")];
      await Promise.all([0, 1, 2].map(async () => { while (jobs.length) { const j = jobs.shift(); try { await j(); } catch (e) { if (j === hang) lost = e; else console.info("A picture did not load:", e?.message || e); } } })); if (lost) throw lost; },
    img: n => PHOTOS[n]
  };
  doorsTo(0); api.size(); return api;
}
