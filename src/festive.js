/* Flowers, petals, turmeric and sparks, plus the three new places: the garland curtain, the close-ups and the road of lamps. */
import * as T from "three";
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), mix = (a, b, t) => a + (b - a) * t, ease = t => t * t * (3 - 2 * t), rnd = (a, b) => a + Math.random() * (b - a);
export const CELL = { orange: 0, yellow: 1, jasmine: 2, rose: 3, petal: 4, leaf: 5, powder: 6, spark: 7 };

/* one drawing call for a few hundred flowers; positions are in screen pixels, y downwards */
export function makeSheet(map, max) {
  const g = new T.InstancedBufferGeometry(); g.setAttribute("position", new T.Float32BufferAttribute([-.5, -.5, 0, .5, -.5, 0, .5, .5, 0, -.5, .5, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]);
  const box = new T.InstancedBufferAttribute(new Float32Array(max * 4), 4), look = new T.InstancedBufferAttribute(new Float32Array(max * 4), 4); box.setUsage(T.DynamicDrawUsage); look.setUsage(T.DynamicDrawUsage); g.setAttribute("box", box); g.setAttribute("look", look);
  const uniforms = { map: { value: map }, size: { value: new T.Vector2(1, 1) }, shade: { value: 0 } };
  const m = new T.ShaderMaterial({ uniforms, side: T.DoubleSide, transparent: true, depthTest: false, depthWrite: false, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor,
    vertexShader: `attribute vec4 box, look; uniform vec2 size; uniform float shade; varying vec2 v; varying vec3 k; void main(){ float c = cos(look.x), s = sin(look.x); vec2 q = position.xy * box.zw; q = vec2(q.x * c - q.y * s, q.x * s + q.y * c) + box.xy + shade * vec2(9., 13.); gl_Position = vec4(q.x / size.x * 2. - 1., 1. - q.y / size.y * 2., 0., 1.); v = position.xy + .5; k = look.yzw; }`,
    fragmentShader: `precision highp float; uniform sampler2D map; uniform float shade; varying vec2 v; varying vec3 k; void main(){ vec2 d = v - .5; float r = length(d) * 2.;
      if (k.x > 5.5) { if (shade > .5) discard; if (k.x < 6.5) { float a = pow(max(0., 1. - r), 1.6) * k.y; gl_FragColor = vec4(vec3(.95, .68, .1) * k.z * a, a); } else { float a = max(0., 1. - r); gl_FragColor = vec4(vec3(1., .62, .22) * (a * a + 2. * pow(a, 6.)) * k.y, 0.); } return; }
      vec2 c = vec2(mod(k.x, 3.), floor(k.x / 3.)); vec4 t = texture2D(map, vec2((c.x + .02 + v.x * .96) / 3., 1. - (c.y + .02 + v.y * .96) / 2.)); float a = t.a * k.y; if (shade > .5) { a *= .2; gl_FragColor = vec4(vec3(.23, .13, .06) * a, a); return; } gl_FragColor = vec4(t.rgb * k.z * a, a); }` });
  const mesh = new T.Mesh(g, m), scene = new T.Scene(); mesh.frustumCulled = false; scene.add(mesh); let n = 0;
  return { scene, uniforms, reset() { n = 0; }, put(x, y, w, h, rot, cell, alpha = 1, light = 1) { if (n >= max) return; box.array.set([x, y, w, h], n * 4); look.array.set([rot, cell, alpha, light], n * 4); n++; }, done(w, h) { g.instanceCount = n; box.needsUpdate = look.needsUpdate = true; uniforms.size.value.set(w, h); return n; } };
}

/* things that fall and fly */
const MOOD = { // what drifts by itself, and what a tap throws
  mehendi: { rate: 3, air: ["rose", "rose", "petal"], hand: ["rose", "rose", "petal", "orange"], n: 26 },
  haldi: { rate: 5, air: ["petal", "petal", "petal", "yellow"], hand: ["petal", "petal", "yellow", "orange"], n: 20, powder: 16 },
  wedding: { rate: 4, air: ["rose"], hand: ["rose", "rose", "rose", "jasmine"], n: 32, sparks: 14 },
  brunch: { rate: 1.2, air: ["jasmine", "leaf"], hand: ["jasmine", "leaf", "petal"], n: 18 }
};
export function makePetals(map) {
  const sheet = makeSheet(map, 240), all = []; let due = 0, was = "";
  const add = o => { if (all.length > 230) all.shift(); all.push({ vx: 0, vy: 0, r: rnd(0, 6.3), vr: rnd(-2, 2), f: rnd(0, 6.3), vf: rnd(2, 6), age: 0, life: 9, g: 0, drag: .9, ...o }); };
  return {
    sheet, all, clear() { all.length = 0; },
    burst(mood, x, y, w) { const m = MOOD[mood], u = Math.min(w, 620) / 390; for (let i = 0; i < m.n; i++) { const a = rnd(-2.75, -.4), v = rnd(140, 520) * u; add({ c: m.hand[i % m.hand.length], x: x + rnd(-14, 14), y: y + rnd(-10, 10), vx: Math.cos(a) * v, vy: Math.sin(a) * v, s: rnd(13, 26) * u, g: 520 * u, drag: 1.7, vr: rnd(-6, 6), life: 5 }); }
      for (let i = 0; i < (m.powder || 0); i++) { const a = rnd(0, 6.3), v = rnd(30, 330) * u; add({ c: "powder", x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v * .7 - 60, s: rnd(70, 190) * u, g: 20, drag: 3.4, grow: 1.1, life: rnd(1.1, 2.2), vr: 0 }); }
      for (let i = 0; i < (m.sparks || 0); i++) add({ c: "spark", x: x + rnd(-30, 30), y, vx: rnd(-60, 60), vy: rnd(-330, -120), s: rnd(5, 11), g: -30, drag: .8, life: rnd(1, 2.2) }); },
    drop(x, y, c = "petal") { add({ c, x, y, vx: rnd(-30, 30), vy: rnd(0, 60), s: rnd(12, 20), g: 160, drag: 1.4 }); },
    step(mood, w, h, dt) { const m = MOOD[mood], s = dt / 1000; if (m) { if (was !== mood) { for (const p of all) p.life = Math.min(p.life, p.age + .7); was = mood; } due += m.rate * s * clamp(w / 390, 1, 1.8); while (due > 1) { due--; const u = clamp(w / 390, 1, 1.5); add({ c: m.air[Math.random() * m.air.length | 0], x: rnd(-.05, 1.05) * w, y: -20, vx: rnd(-14, 26), vy: rnd(40, 80), s: rnd(11, 21) * u, g: 34, drag: .55, life: 14 }); if (m.sparks) add({ c: "spark", x: w * rnd(.4, .62), y: h * rnd(.72, .95), vx: rnd(-16, 16), vy: rnd(-120, -60), s: rnd(4, 8), g: -12, drag: .3, life: rnd(1.6, 3) }); } }
      sheet.reset(); for (let i = all.length - 1; i >= 0; i--) { const p = all[i]; p.age += s; if (p.age > p.life || p.y > h + 40 || p.y < -260) { all.splice(i, 1); continue; } const k = Math.exp(-p.drag * s); p.vx = p.vx * k + Math.sin(p.age * 1.7 + p.f) * 24 * s; p.vy = p.vy * k + p.g * s; p.x += p.vx * s; p.y += p.vy * s; p.r += p.vr * s; if (p.grow) p.s += p.s * p.grow * s; }
      for (const p of all) { const out = clamp((p.life - p.age) / .7), soft = p.c === "powder", flip = CELL[p.c] < 3 || soft || p.c === "spark" ? 1 : .35 + .65 * Math.abs(Math.cos(p.f + p.age * p.vf)); sheet.put(p.x, p.y, p.s, p.s * flip, p.r, CELL[p.c], soft ? .4 * out * clamp(p.age * 12) : out, soft ? .9 + .16 * Math.sin(p.f) : .72 + .28 * flip); }
      sheet.done(w, h); return all.length > 0; }
  };
}

/* the marigold curtain: real strings with weight, lifted like a theatre curtain into the shape of the haveli's arch */
export function makeCurtain(map) {
  const sheet = makeSheet(map, 1500); let S = [], W = 0, H = 0, open = 0, size = 30;
  function build(w, h) {
    W = w; H = h; const wide = w > 899; size = wide ? 38 : 31; const step = size * .62, n = wide ? Math.ceil(w / 62) | 1 : 11, count = Math.ceil(h * 1.08 / step); S = [];
    for (let i = 0; i < n; i++) { const u = i / (n - 1), x = u * w, kind = [0, 1, 2, 1][i % 4], q = []; for (let j = 0; j < count; j++) { const c = j > count - 4 ? "jasmine" : kind === 0 ? "orange" : kind === 1 ? (j % 7 === 6 ? "jasmine" : "yellow") : (j % 5 === 4 ? "yellow" : "orange"); q.push({ x, y: j * step, v: 0, c: CELL[c], s: size * rnd(.94, 1.1) * (c === "jasmine" ? .8 : 1), r: rnd(0, 6.3), l: rnd(.9, 1.04) }); } S.push({ u, x, q, step, len: step * (count - 1), f: rnd(0, 6), lag: rnd(0, .16) }); }
  }
  const target = s => { const e = Math.abs(s.u * 2 - 1), wide = W > 899, short = H * (wide ? .1 : .075); return mix(short + (s.u * 97 % .035) * H, H * (wide ? .84 : .66), Math.pow(e, wide ? 7 : 15)); };
  return {
    sheet, busy: 0,
    step(w, h, t, now, dt, touch, still, shed) {
      if (w !== W || Math.abs(h - H) > 90) build(w, h); H = h; open = still ? 1 : open + (t - open) * (1 - Math.exp(-dt / 120)); const k = still ? 0 : Math.max(1, Math.round(dt / 16.7)), d = 1 / 60;
      for (const s of S) { const up = ease(clamp((open - s.lag * (1 - Math.abs(s.u * 2 - 1))) / .84)), top = mix(12, target(s) - s.len, up), q = s.q;
        const y0 = s.y ?? top, y1 = still || Math.abs(top - y0) > h * .9 ? top : y0 + clamp(top - y0, -46 * k, 46 * k), kick = (y1 - y0) * .06 * Math.sin(s.f * 9); s.y = y1;      // a string under its own weight: each flower is pulled towards its neighbours, so strings sway but never knot
        const j0 = Math.max(0, Math.ceil((-s.step * 2 - y1) / s.step)), m = q.length - 1;
        for (let j = 0; j <= Math.min(j0, m); j++) { q[j].x = s.x; q[j].v = 0; }
        for (let c = 0; c < k; c++) { const wind = Math.sin(now / 1500 + s.f + s.u * 5) * 30 + Math.sin(now / 610 + s.f * 2) * 16;
          for (let j = j0 + 1; j <= m; j++) { const p = q[j], low = (m - j) / (m - j0 + 1), T = 260 + 640 * low; let f = T * (q[j - 1].x - p.x) + (j < m ? T * (q[j + 1].x - p.x) : 0) - (p.x - s.x) * 1.6 - p.v * 1.5 + wind + kick * (1 - low) * 60;
            if (touch.on > 0) { const X = p.x - touch.x, Y = p.y - touch.y, D = X * X + Y * Y, R = 80; if (D < R * R) { const g = 1 - Math.sqrt(D) / R; f += clamp(touch.vx, -30, 30) * g * 420 + Math.sign(X || 1) * g * 900; if (Math.abs(touch.vx) > 7 && Math.random() < .012) shed(p.x, p.y, Math.random() < .3 ? "leaf" : "petal"); } }
            p.v += f * d; }
          for (let j = j0 + 1; j <= m; j++) { const p = q[j]; p.v = clamp(p.v, -1100, 1100); p.x += p.v * d; const X = p.x - q[j - 1].x, L = s.step * .8; if (Math.abs(X) > L) { p.x = q[j - 1].x + Math.sign(X) * L; p.v *= .6; } } }
        for (let j = 0; j <= m; j++) { const X = j ? q[j].x - q[j - 1].x : 0; q[j].y = j ? q[j - 1].y + Math.sqrt(Math.max(.1, s.step * s.step - X * X)) : y1; } }
      sheet.reset(); const order = [...S].sort((a, b) => (a.f - b.f)); for (const s of order) { const end = s.q.at(-1), pre = s.q.at(-2), a = Math.atan2(end.y - pre.y, end.x - pre.x) - Math.PI / 2; if (end.y > -60 && end.y < h + 60) for (const v of [-.42, .42, 0]) sheet.put(end.x + Math.sin(-a - v) * 24, end.y + Math.cos(a + v) * 24, 44, 44, a - v, CELL.leaf); for (const p of s.q) if (p.y > -40 && p.y < h + 40) sheet.put(p.x, p.y, p.s, p.s, p.r + (p.x - s.x) * .004, p.c, 1, p.l); }
      sheet.done(w, h);
    }
  };
}

/* flat pictures that fill their area: the wall behind the garlands, and the close-ups opening through the door's arch */
export function makeBackdrop(arch) {
  const c = document.createElement("canvas"); c.width = c.height = 1024; const g = c.getContext("2d"); g.fillStyle = "#000"; g.fillRect(0, 0, 1024, 1024); const xs = arch.map(p => p[0]), ys = arch.map(p => p[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys), k = 960 / (y1 - y0);
  g.fillStyle = "#fff"; g.filter = "blur(2px)"; g.beginPath(); arch.forEach(([x, y], i) => g[i ? "lineTo" : "moveTo"](512 + (x - (x0 + x1) / 2) * k, 32 + (y - y0) * k)); g.fill(); const shape = new T.CanvasTexture(c);
  const u = { map: { value: null }, shape: { value: shape }, area: { value: new T.Vector2(1, 1) }, pic: { value: new T.Vector2(1, 1) }, grow: { value: 0 }, zoom: { value: 1 }, at: { value: new T.Vector2(.5, .5) }, whole: { value: 0 } };
  const m = new T.ShaderMaterial({ uniforms: u, transparent: true, depthTest: false, depthWrite: false, vertexShader: "varying vec2 v; void main(){ v = position.xy + .5; gl_Position = vec4(position.xy * 2., 0., 1.); }",
    fragmentShader: `precision highp float; varying vec2 v; uniform sampler2D map, shape; uniform vec2 area, pic, at; uniform float grow, zoom, whole; void main(){ float A = area.x / area.y, P = pic.x / pic.y; vec2 s = A > P ? vec2(1., P / A) : vec2(A / P, 1.); s /= zoom; vec2 o = clamp(vec2(at.x, 1. - at.y), s * .5, 1. - s * .5); vec3 c = texture2D(map, o + (v - .5) * s).rgb; float a = 1.;
      if (whole < .5) { vec2 q = (v - vec2(.5, .42)) * vec2(A, 1.) / max(grow, .001) + vec2(.5, .42); float e = q.x < 0. || q.x > 1. || q.y < 0. || q.y > 1. ? 0. : texture2D(shape, q).r; float w = clamp(fwidth(e) * .8, .02, .5); a = smoothstep(.5 - w, .5 + w, e); float rim = smoothstep(.02, .5, e); if (a < .99) { c = mix(vec3(.06, .04, .03), c, a); a = max(a, rim * .5); } } gl_FragColor = vec4(c, a); }` });
  const mesh = new T.Mesh(new T.PlaneGeometry(1, 1), m), scene = new T.Scene(); mesh.frustumCulled = false; scene.add(mesh); return { scene, u };
}

/* the road: printed indigo cloth at night, two trails of lamps, and the haveli's gate where they meet */
export function makeRoad({ cloth, door, frameGeo, jambGeo, jambM, bowl, clay, glowT, flameT, tex, colonnade, pitch, yard }) {
  const scene = new T.Scene(); scene.background = new T.Color(0x0b0e1f); const V = (x, y, z) => new T.Vector3(x, y, z); cloth.wrapS = cloth.wrapT = T.MirroredRepeatWrapping;
  const gz = -15, trails = [[V(-4.4, 0, 1.2), V(-4.9, 0, -4), V(-.7, 0, -7), V(-.9, 0, -11.5), V(-.1, 0, gz + 1)], [V(9.2, 0, -5), V(6, 0, -8.6), V(3.6, 0, -8.4), V(.9, 0, -11), V(.12, 0, gz + 1)]].map(p => new T.CatmullRomCurve3(p));
  const spots = []; trails.forEach((c, k) => { const n = k ? 17 : 22; for (let i = 0; i < n; i++) { const p = c.getPointAt(i / (n - 1) * .97), q = c.getTangentAt(i / (n - 1) * .97); const s = i % 2 ? .2 : -.2; spots.push({ k, u: i / (n - 1), p: V(p.x - q.z * s, 0, p.z + q.x * s) }); } });
  for (const x of [-1.15, 1.15]) for (let i = 0; i < 2; i++) spots.push({ k: 2, u: .5, p: V(x * (1 + i * .55), 0, gz + .5 + i * .5) });
  const lamp = spots.map(s => new T.Vector4(s.p.x, s.p.z, 0, 0));
  const fm = new T.ShaderMaterial({ uniforms: { map: { value: cloth }, L: { value: lamp } }, vertexShader: "varying vec3 p; void main(){ vec4 q = modelMatrix * vec4(position, 1.); p = q.xyz; gl_Position = projectionMatrix * viewMatrix * q; }",
    fragmentShader: `precision highp float; varying vec3 p; uniform sampler2D map; uniform vec4 L[${lamp.length}]; void main(){ vec3 c = texture2D(map, p.xz * .3).rgb; float l = 0.; for (int i = 0; i < ${lamp.length}; i++) { vec2 d = p.xz - L[i].xy; l += L[i].z / (1. + dot(d, d) * 7.); } float far = smoothstep(9., -17., p.z); vec3 cold = c * vec3(.3, .36, .56); vec3 o = cold + c * vec3(1.5, .8, .36) * min(l, 1.5) + vec3(.2, .075, .015) * min(l, 1.4); o = mix(o, vec3(.043, .055, .122), smoothstep(-15., -28., p.z)); gl_FragColor = vec4(o, 1.); }` });
  const floor = new T.Mesh(new T.PlaneGeometry(80, 60), fm); floor.rotation.x = -Math.PI / 2; floor.position.z = -12; scene.add(floor);
  const add = map => new T.SpriteMaterial({ map, blending: T.AdditiveBlending, depthWrite: false, transparent: true });
  const L = spots.map((s, i) => { const o = new T.Group(), b = new T.Mesh(bowl, clay), f = new T.Sprite(add(flameT)), g = new T.Sprite(add(glowT)); f.center.set(.5, .06); f.position.set(0, .36, .5); g.position.set(0, .9, .5); o.add(b, g, f); o.scale.setScalar(.15); o.position.copy(s.p); scene.add(o); return { ...s, o, f, g, on: 0, i, r: Math.random() * 9 }; });
  const view = yard.clone(); view.repeat.set(.3, .73); view.offset.set(.35, .13); view.needsUpdate = true;
  const gate = new T.Group(), leaves = new T.MeshBasicMaterial({ map: door, color: new T.Color(.86, .74, .66) }); gate.add(new T.Mesh(frameGeo, leaves), new T.Mesh(jambGeo, jambM)); const inside = new T.Mesh(new T.PlaneGeometry(2.86, 5.2), new T.MeshBasicMaterial({ map: view })); inside.position.set(0, 1.1, -.45); gate.add(inside); colonnade(gate, 0, 0, 5, [.82, .66, .5, .34, .2], true); for (const s of [-1, 1]) for (let i = 1; i < 6; i++) { const g = new T.Mesh(new T.PlaneGeometry(2.7, 4.4), new T.MeshBasicMaterial({ map: glowT, blending: T.AdditiveBlending, transparent: true, depthWrite: false, opacity: .62 - i * .1 })); g.position.set(s * i * pitch, -.5, -.24); gate.add(g); } gate.position.set(0, 1.5, gz); scene.add(gate);
  const wash = new T.Mesh(new T.PlaneGeometry(8, 8), new T.MeshBasicMaterial({ map: glowT, blending: T.AdditiveBlending, transparent: true, depthWrite: false, opacity: .5 })); wash.position.set(0, .7, gz + .5); scene.add(wash);
  const sp = []; for (let i = 0; i < 260; i++) sp.push((Math.random() - .5) * 90, 3 + Math.pow(Math.random(), 1.4) * 40, -40); const sg = new T.BufferGeometry(); sg.setAttribute("position", new T.Float32BufferAttribute(sp, 3)); scene.add(new T.Points(sg, new T.PointsMaterial({ color: 0xcfd6f2, size: 1.6, sizeAttenuation: false, transparent: true, opacity: .55 })));
  /* a folded invitation, flying in from Mumbai */
  const pg = new T.BufferGeometry(); pg.setAttribute("position", new T.Float32BufferAttribute([0, 0, -.62, -.44, .06, .42, -.05, 0, .42, 0, 0, -.62, .05, 0, .42, .44, .06, .42, 0, 0, -.62, -.05, 0, .42, 0, -.17, .42, 0, 0, -.62, 0, -.17, .42, .05, 0, .42], 3)); pg.setAttribute("color", new T.Float32BufferAttribute([[1, .95, .86], [.93, .85, .73], [.62, .52, .42], [.72, .6, .48]].flatMap(c => [...c, ...c, ...c]), 3)); const plane = new T.Mesh(pg, new T.MeshBasicMaterial({ vertexColors: true, side: T.DoubleSide })); scene.add(plane);
  const planeWay = new T.CatmullRomCurve3([V(-5.4, 1.1, 1.5), V(-3.4, 1.75, -3), V(-1.2, 2, -7.4), V(.4, 1.35, -11.6), V(0, 1, gz + .4)]), low = V(0, 0, 0);
  /* a small night train from Delhi */
  const side = tex((() => { const c = document.createElement("canvas"); c.width = 256; c.height = 64; const g = c.getContext("2d"); g.fillStyle = "#7d2b20"; g.fillRect(0, 0, 256, 64); g.fillStyle = "#d9b86a"; g.fillRect(0, 44, 256, 4); g.fillStyle = "#ffd98a"; for (let i = 0; i < 7; i++) g.fillRect(12 + i * 34, 14, 24, 20); return c; })()), end = new T.MeshBasicMaterial({ color: 0x4c1a14 }), roof = new T.MeshBasicMaterial({ color: 0x5b4632 }), sideM = new T.MeshBasicMaterial({ map: side });
  const cars = [0, 1, 2, 3, 4].map(i => { const m = new T.Mesh(new T.BoxGeometry(.2, .24, .8), [sideM, sideM, roof, end, end, end]); scene.add(m); return m; }), beam = new T.Sprite(add(glowT)); beam.scale.setScalar(1.1); scene.add(beam);
  const labels = [0, 1].map(i => { const m = new T.Mesh(new T.PlaneGeometry(1, 1), new T.MeshBasicMaterial({ transparent: true, depthWrite: false })); m.renderOrder = 7; scene.add(m); return m; });
  const where = [[-4.1, .85, .6, .56], [7, .95, -7.4, .74]];
  return {
    scene, at: 0,
    names(list, hindi) { list.slice(0, 2).forEach((t, i) => { const c = document.createElement("canvas"), g = c.getContext("2d"), f = `500 150px ${hindi ? '"Tiro Devanagari Hindi"' : '"Bodoni Moda"'}`; g.font = f; c.width = Math.ceil(g.measureText(t).width) + 60; c.height = 230; g.font = f; g.textAlign = "center"; g.textBaseline = "middle"; g.fillStyle = "#fbe9c6"; g.shadowColor = "rgba(8,8,20,.9)"; g.shadowBlur = 16; g.fillText(t, c.width / 2, 118); g.shadowBlur = 0; g.fillText(t, c.width / 2, 118); const m = labels[i], h = where[i][3]; m.material.map?.dispose(); m.material.map = tex(c); m.material.needsUpdate = true; m.scale.set(h * c.width / c.height, h, 1); m.position.set(...where[i].slice(0, 3)); }); },
    /* t 0..1 through the section: title, air, train, rooms, whom to call */
    pose(t, asp, still) {
      const wide = asp > 1, k = wide ? [ // x, y, z, half-height of the window, where the centre looks
        [-3.1, 1.5, 6.6, .62, .12, -.12], [-3.0, 1.7, 2.6, .6, .3, -.12], [4.6, 1.75, -1.2, .6, .16, -.12], [0, 1.45, -7.6, .5, 0, .06], [1.4, 3.1, 1.6, .62, 0, -.14]] : [[-3.9, 1.5, 6.6, .62, .12, -.12], [-3.2, 1.7, 2.6, .6, .3, -.12], [5.9, 1.75, -.6, .6, -.05, -.12], [0, 1.45, -7.6, .5, 0, .06], [.5, 3.1, 1.6, .62, 0, -.14]];
      const f = clamp(t * 5 - .5, 0, 4), i = Math.min(3, Math.floor(f)), g = still ? Math.round(f - i) : ease(clamp((f - i - .18) / .64)), a = k[i], b = k[i + 1], p = a.map((v, n) => mix(v, b[n], g));
      const bb = p[3] * (wide ? .82 : 1.12), hw = bb * asp; return { x: p[0], y: p[1], z: p[2], b: bb, cx: p[4] * .4 - (wide ? hw * .3 : 0), cy: p[5] - (wide ? .02 : bb * .26) };
    },
    step(t, now, dt, still, asp) {
      this.at = still ? t : this.at + (t - this.at) * (1 - Math.exp(-dt / 140)); const q = this.at, air = clamp((q - .1) / .34), rail = clamp((q - .38) / .24);
      for (const l of L) { const lit = l.k === 2 ? (q > .5 ? 1 : 0) : l.k === 0 ? (air > l.u * .94 ? 1 : 0) : (rail > l.u * .94 ? 1 : 0), first = l.k < 2 && l.u < .06 ? 1 : 0, to = Math.max(lit, first); l.on += (to - l.on) * (still ? 1 : 1 - Math.exp(-dt / 130)); const w = still ? 1 : 1 + .08 * Math.sin(now / 90 + l.r * 7) + .05 * Math.sin(now / 47 + l.r); l.f.visible = l.g.visible = l.on > .01; l.f.scale.set(.62 * l.on, 1.24 * l.on * w, 1); l.g.scale.setScalar(4.6 * l.on * w); lamp[l.i].z = .62 * l.on * w; }
      plane.visible = air > 0 && air < 1; if (plane.visible) { const e = air, p = planeWay.getPointAt(e); plane.position.copy(p); planeWay.getPointAt(Math.min(1, e + .02), low); plane.lookAt(2 * p.x - low.x, 2 * p.y - low.y, 2 * p.z - low.z); plane.rotateZ(Math.sin(now / 700) * .16 + (planeWay.getTangentAt(e).x) * -.35); }
      cars.forEach((c, i) => { const u = rail * 1.3 - i * .052; c.visible = u > .002 && u < .93; if (c.visible) { const p = trails[1].getPointAt(u), d = trails[1].getTangentAt(u); c.position.set(p.x, .17, p.z); c.rotation.y = Math.atan2(d.x, d.z); if (!i) beam.position.set(p.x + d.x * .5, .2, p.z + d.z * .5); } if (!i) beam.visible = c.visible; });
      const eye = this.pose(q, asp, still); labels.forEach((m, i) => { const d = eye.z - m.position.z; m.material.opacity = clamp((d - 3.4) / 1.6); m.visible = m.material.opacity > .01; });
      wash.material.opacity = .22 + .4 * clamp((q - .5) / .15);
    }
  };
}
