// КИІЗ ҮЙ: 10 бөлшек, жиналу ретімен. Есік +z жақта (бұрыш 0).
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { Model, Part, V3, group, lathe, mesh, once, std, strip, tex, times } from "./engine";
import { oyuRow } from "./oyu";

const R = 1.1, KH = 0.68, HS = 1.36, SR = 0.27;       // радиус, кереге биіктігі, шаңырақ биіктігі мен радиусы
const DOOR = 0.175, TAU = Math.PI * 2;                 // есік саңылауының жартысы (рад)
const RED = "#A8261C";                                 // басқұр, ши, баулардың қызылы
const OYU = "#A8261C";                                 // киіздегі оюлардың түсі: «оюды көк қыл» десе — осыны ауыстыр
type G = CanvasRenderingContext2D;
const P = (a: number, r: number, y: number) => new THREE.Vector3(Math.sin(a) * r, y, Math.cos(a) * r);
const out = (p: THREE.Vector3) => new THREE.Vector3(p.x, 0, p.z);
const wallR = (y: number) => R + 0.022 * Math.sin((Math.PI * Math.min(1, Math.max(0, y / KH))));   // кереге сәл дөңес
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
let sd = 7; const rnd = () => { sd = (sd * 16807) % 2147483647; return sd / 2147483647; };

// ---------- текстуралар ----------
const rep = (t: THREE.CanvasTexture, x: number, y = 1) => { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(x, y); return t; };
const grain = (base: string, dark: string) => rep(tex(1024, 128, (g) => {
  g.fillStyle = base; g.fillRect(0, 0, 1024, 128); g.strokeStyle = dark;
  for (let i = 0; i < 90; i++) { const y = rnd() * 128; g.globalAlpha = 0.08 + rnd() * 0.25; g.lineWidth = 0.6 + rnd() * 2.4; g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(340, y + rnd() * 14 - 7, 680, y + rnd() * 14 - 7, 1024, y); g.stroke(); }
}), 1.6);
const fibers = (g: G, w: number, h: number, n: number) => { for (let i = 0; i < n; i++) { const x = rnd() * w, y = rnd() * h, a = rnd() * TAU, l = 4 + rnd() * 12, v = rnd() > 0.5 ? "120,100,74" : "255,252,244"; g.strokeStyle = `rgba(${v},${0.06 + rnd() * 0.16})`; g.lineWidth = 0.8 + rnd() * 1.4; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + Math.cos(a) * l, y + Math.sin(a) * l, x + Math.cos(a + 1) * l, y + Math.sin(a + 1) * l); g.stroke(); } };
/** киіз: талшық + жұмсақ дақ; үстіне f сызады */
const felt = (w: number, h: number, base: string, f?: (g: G) => void) => tex(w, h, (g) => {
  g.fillStyle = base; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 60; i++) { const x = rnd() * w, y = rnd() * h, r = 40 + rnd() * 160, q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, `rgba(${rnd() > 0.5 ? "150,125,90" : "255,255,250"},.09)`); q.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = q; g.fillRect(x - r, y - r, 2 * r, 2 * r); }
  f?.(g); fibers(g, w, h, (w * h) / 260);
});
const bump = once(() => rep(tex(512, 512, (g) => { g.fillStyle = "#808080"; g.fillRect(0, 0, 512, 512); fibers(g, 512, 512, 5000); }), 5, 2));
const feltMat = (map: THREE.Texture) => std("#ffffff", 0.98, 0, { map, bumpMap: bump(), bumpScale: 2.2, side: THREE.DoubleSide, sheen: 0.12, sheenRoughness: 0.9, sheenColor: new THREE.Color("#fff6e4") });
/** өрме таспа (терме): ортада ою, екі шетінде жол */
const woven = (h: number, n: number) => rep(tex(1024, h, (g) => {
  g.fillStyle = RED; g.fillRect(0, 0, 1024, h);
  const b = h * 0.1; g.fillStyle = "#1f3a5f"; g.fillRect(0, 0, 1024, b); g.fillRect(0, h - b, 1024, b); g.fillStyle = "#e7bd62"; g.fillRect(0, b, 1024, b * 0.45); g.fillRect(0, h - b * 1.45, 1024, b * 0.45);
  const U = 1024 / n, c = h / 2, H = h * 0.3;
  for (let i = 0; i < n; i++) { const x = (i + 0.5) * U; [["#f3e6c8", 1], [RED, 0.68], ["#e7bd62", 0.36]].forEach(([col, k]) => { const q = k as number; g.fillStyle = col as string; g.beginPath(); g.moveTo(x, c - H * q); g.lineTo(x + U * 0.4 * q, c); g.lineTo(x, c + H * q); g.lineTo(x - U * 0.4 * q, c); g.fill(); }); g.fillStyle = "#f3e6c8"; [-1, 1].forEach((d) => { g.beginPath(); g.moveTo(x + U / 2, c); g.lineTo(x + U / 2 - U * 0.1, c + d * H); g.lineTo(x + U / 2 + U * 0.1, c + d * H); g.fill(); }); }
  g.fillStyle = "rgba(0,0,0,.13)"; for (let x = 0; x < 1024; x += 6) g.fillRect(x, 0, 2, h); g.fillStyle = "rgba(255,255,255,.06)"; for (let y = 0; y < h; y += 5) g.fillRect(0, y, 1024, 2);
}), 1);

// ---------- пішіндер ----------
/** a0..a1 бұрыш аралығындағы айналма бет: prof(v) — [радиус, биіктік], v 0 — төмен, 1 — жоғары; uv: u — айнала (толық шеңберде rep рет) */
const shell = (a0: number, a1: number, prof: (v: number, a: number) => [number, number], nv: number, uRep: number) => {
  const nu = Math.ceil(((a1 - a0) / TAU) * 256), pos: number[] = [], uv: number[] = [], idx: number[] = [];
  for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) { const a = lerp(a0, a1, i / nu), [r, y] = prof(j / nv, a); pos.push(Math.sin(a) * r, y, Math.cos(a) * r); uv.push((a / TAU) * uRep, j / nv); }
  for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const k = i * (nv + 1) + j; idx.push(k, k + nv + 1, k + 1, k + 1, k + nv + 1, k + nv + 2); }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); return g;
};
/** уықтың иіні: шаңырақтан түзу түсіп, керегеге жақын жерде иіледі. u 0 — шаңырақ, 1 — кереге */
const ROOF = new THREE.CatmullRomCurve3([[SR + 0.02, HS], [lerp(SR, R * 0.93, 0.5), lerp(HS, KH + 0.15, 0.5) + 0.035], [R * 0.925, KH + 0.155], [R * 0.995, KH + 0.03], [R + 0.012, KH - 0.13]].map(([r, y]) => new THREE.Vector3(r, y, 0)), false, "centripetal");
/** төбе беті, сыртқа k-ға ығысқан */
const roof = (u: number, k: number): [number, number] => { const p = ROOF.getPoint(u), t = ROOF.getTangent(u); return [p.x - t.y * k, p.y + t.x * k]; };

// 1. Кереге: 6 қанат, әр түйісуі көкпен (қайыс) көктелген, басы айыр болып шығып тұрады
const A0 = DOOR + 0.02, SPAN = TAU - 2 * A0, HEADS = 60, S = SPAN / HEADS, C = 4, QN = 6;
const slatA = once(() => std("#ffffff", 0.62, 0, { map: grain("#8f3b22", "#3f130a") })), slatB = once(() => std("#ffffff", 0.55, 0, { map: grain("#a84a2a", "#4a180c") })), bandM = once(() => std("#ffffff", 0.9, 0, { map: rep(woven(64, 14), 3) }));
const kerege = (w: number) => () => {
  const lo = A0 + (w / QN) * SPAN, hi = lo + SPAN / QN, geos: THREE.BufferGeometry[][] = [[], []], knots: THREE.Vector3[] = [];
  for (let k = -C; k <= HEADS / QN + C; k++) for (const d of [0, 1]) {
    const at = (t: number) => lo + (k + (d ? 1 - t : t) * C + 0.5) * S;
    const ts = [...Array(33)].map((_, i) => -0.02 + (i / 32) * 1.065).filter((t) => at(t) > lo - 0.004 && at(t) < hi + 0.004);
    if (ts.length < 5) continue;
    const pts = ts.filter((_, i) => i % 2 === 0 || i === ts.length - 1).map((t) => P(at(t), wallR(t * KH) + (d ? 0.0075 : -0.0075), 0.012 + t * (KH - 0.03)));
    geos[d].push(strip(pts, out, 0.021, 0.013));
    if (!d) for (let m = 0; m <= C * 2; m++) { const t = m / (C * 2), a = at(t); if (a > lo && a < hi) knots.push(P(a, wallR(t * KH) + 0.016, 0.012 + t * (KH - 0.03))); }
  }
  const g = group(mesh(mergeGeometries(geos[0]), slatA()), mesh(mergeGeometries(geos[1]), slatB()));
  const im = new THREE.InstancedMesh(new THREE.SphereGeometry(0.0085, 8, 6), std("#e9d3a4", 0.7), knots.length); knots.forEach((p, i) => im.setMatrixAt(i, new THREE.Matrix4().setPosition(p))); g.add(im);
  // қанаттардың түйісуі — таңғыш таспа
  if (w) g.add(mesh(strip([0.03, 0.2, 0.4, 0.6].map((y) => P(lo, wallR(y) + 0.02, y)), out, 0.03, 0.004), bandM()));
  return g;
};

// 2. Есік: босаға, маңдайша, табалдырық, ою салынған сықырлауық
const DX = R * Math.sin(DOOR), DZ = R * Math.cos(DOOR);
const door = () => {
  const wood = std("#ffffff", 0.5, 0, { map: grain("#9c4a26", "#43160a"), clearcoat: 0.25 }), g = group(), W = 2 * DX, H = KH + 0.02;
  const bx = (w: number, h: number, d: number, at: V3) => g.add(mesh(new RoundedBoxGeometry(w, h, d, 4, 0.008), wood, at));
  [-1, 1].forEach((d) => bx(0.05, H, 0.07, [d * (DX - 0.01), H / 2, DZ])); bx(W + 0.08, 0.055, 0.08, [0, H + 0.02, DZ]); bx(W + 0.03, 0.035, 0.09, [0, 0.018, DZ]);
  const lw = DX - 0.04, lh = H - 0.05;
  const t = tex(384, 1024, (c) => {
    c.fillStyle = "#a4502a"; c.fillRect(0, 0, 384, 1024); c.strokeStyle = "#4a180c"; for (let i = 0; i < 60; i++) { const x = rnd() * 384; c.globalAlpha = 0.1 + rnd() * 0.2; c.lineWidth = 1 + rnd() * 2; c.beginPath(); c.moveTo(x, 0); c.lineTo(x + rnd() * 10 - 5, 1024); c.stroke(); } c.globalAlpha = 1;
    c.strokeStyle = "#e3b458"; c.lineWidth = 7; c.strokeRect(16, 16, 352, 992);
    [[44, 260], [336, 352], [720, 260]].forEach(([y, h], i) => { c.fillStyle = i === 1 ? "#7c2114" : "#8b2c19"; c.fillRect(44, y, 296, h); c.strokeStyle = "#e3b458"; c.lineWidth = 5; c.strokeRect(44, y, 296, h); c.save(); c.beginPath(); c.rect(48, y + 4, 288, h - 8); c.clip(); c.translate(192 - 296 / 2, 0); oyuRow(c, y + (h - 172) / 2, 172, 296, "#f0c869"); c.restore(); });
  });
  [-1, 1].forEach((d) => { g.add(mesh(new RoundedBoxGeometry(lw - 0.006, lh, 0.028, 3, 0.006), wood, [(d * lw) / 2, lh / 2 + 0.035, DZ - 0.005])); g.add(mesh(new THREE.PlaneGeometry(lw - 0.02, lh - 0.014), std("#ffffff", 0.45, 0, { map: t, clearcoat: 0.35 }), [(d * lw) / 2, lh / 2 + 0.035, DZ + 0.0095])); g.add(mesh(new THREE.TorusGeometry(0.014, 0.003, 8, 24), std("#d8b25a", 0.3, 1), [d * 0.022, lh * 0.5, DZ + 0.017])); });
  return g;
};

// 3. Шаңырақ: тоғын (шеңбер), уық кіретін қаламдықтар, айқас күлдіреуіш; бақан — уақытша тірек
const shanyraq = () => {
  const dark = std("#ffffff", 0.5, 0, { map: grain("#8a3219", "#35100a"), clearcoat: 0.25 }), g = group();
  const c = (x: number, y: number): [number, number] => [SR + x, y];
  g.add(mesh(lathe([c(-0.03, -0.03), c(0.022, -0.036), c(0.034, -0.02), c(0.034, 0.022), c(0.02, 0.036), c(-0.024, 0.034), c(-0.034, 0.02), c(-0.034, -0.02), c(-0.03, -0.03)], 128), dark, [0, HS, 0]));
  [-0.028, 0.03].forEach((y) => g.add(mesh(new THREE.TorusGeometry(SR + 0.03, 0.0045, 8, 128), std("#d9a441", 0.4, 0.3), [0, HS + y, 0], [Math.PI / 2, 0, 0])));
  const holes = new THREE.InstancedMesh(new THREE.BoxGeometry(0.0135, 0.0135, 0.01), std("#180704", 1), HEADS + 4); for (let i = 0; i < HEADS + 4; i++) { const a = uyqA(i); holes.setMatrixAt(i, new THREE.Matrix4().makeRotationY(a).setPosition(P(a, SR + 0.032, HS))); } g.add(holes);
  const arcs: THREE.BufferGeometry[] = [];
  for (const ax of [0, 1]) for (const o of [-0.075, 0, 0.075]) { const L = Math.sqrt(SR * SR - o * o); arcs.push(strip([...Array(17)].map((_, i) => { const u = -1 + i / 8, y = HS + 0.02 + (1 - u * u) * 0.12 + ax * 0.012; return ax ? new THREE.Vector3(o, y, u * L) : new THREE.Vector3(u * L, y, o); }), () => new THREE.Vector3(0, 1, 0), 0.02, 0.014)); }
  g.add(mesh(mergeGeometries(arcs), dark));
  const b = group(mesh(new THREE.CylinderGeometry(0.014, 0.018, HS - 0.02, 16), std("#ffffff", 0.7, 0, { map: grain("#b98a55", "#5d3c1c") }), [0, HS / 2, 0])); [-1, 1].forEach((d) => b.add(mesh(new THREE.CylinderGeometry(0.009, 0.012, 0.14, 12), std("#b98a55", 0.7), [d * 0.03, HS + 0.045, 0], [0, 0, -d * 0.42]))); b.name = "baqan"; g.add(b);
  return g;
};

// 4. Уық: қаламы шаңыраққа кіреді, иіні иілген, қары керегенің басына байланады
const uyqA = (i: number) => (i < HEADS ? A0 + (i + 0.5) * S : -A0 + ((i - HEADS + 0.5) / 4) * 2 * A0);
const uyqM = once(() => std("#ffffff", 0.55, 0, { map: grain("#a5441f", "#4a150a") }));
const uyq = (q: number) => () => {
  const a: THREE.BufferGeometry[] = [], ties: THREE.BufferGeometry[] = [];
  for (let i = 0; i < HEADS + 4; i++) { if (i % 16 !== q) continue; const an = uyqA(i), dr = i >= HEADS;
    const pts = [...Array(19)].map((_, k) => { const u = (k / 18) * (dr ? 0.8 : 1), [r, y] = roof(u, -0.004); return P(an, r, y); }); pts.unshift(P(an, SR + 0.004, HS + 0.004));
    a.push(strip(pts, (p, k) => { const [r1, y1] = roof(Math.min(1, k / 19), 0), [r2, y2] = roof(Math.min(1, k / 19), 0.1); return P(an, r2 - r1, y2 - y1); }, (u) => lerp(0.013, 0.026, Math.min(1, u * 2)), (u) => lerp(0.013, 0.019, Math.min(1, u * 2))));
    if (!dr) for (const y of [KH - 0.03, KH - 0.045, KH - 0.06]) ties.push(new THREE.TorusGeometry(0.019, 0.0042, 6, 14).rotateX(Math.PI / 2).translate(...(P(an, R + 0.008, y).toArray() as V3))); }
  const g = group(mesh(mergeGeometries(a), uyqM())); if (ties.length) g.add(mesh(mergeGeometries(ties), std("#f0e2c2", 0.9))); return g;
};

// 5. Басқұр: өрме жолақ, кереге басын айнала тартады
const basqur = () => mesh(shell(A0 - 0.015, TAU - A0 + 0.015, (v) => [R + 0.034, KH - 0.125 + v * 0.085], 2, 9), std("#ffffff", 0.92, 0, { map: woven(160, 9), side: THREE.DoubleSide }));

// 6. Ши: жүнмен оралған шым ши
const shiT = once(() => rep(tex(1024, 512, (g) => {
    g.fillStyle = "#dcc68e"; g.fillRect(0, 0, 1024, 512);
    const cols = [RED, "#1f4f7d", "#d9952b", "#2c6a45"];
    for (let i = 0; i < 4; i++) { const x = (i + 0.5) * 256; [[1, cols[i]], [0.78, "#efe0b8"], [0.6, cols[(i + 1) % 4]], [0.34, "#efe0b8"], [0.18, cols[i]]].forEach(([q, c]) => { const z = q as number; g.fillStyle = c as string; g.beginPath(); g.moveTo(x, 256 - 215 * z); g.lineTo(x + 124 * z, 256); g.lineTo(x, 256 + 215 * z); g.lineTo(x - 124 * z, 256); g.fill(); }); [-1, 1].forEach((d) => { g.fillStyle = cols[(i + 2) % 4]; g.beginPath(); g.moveTo(x + 128, 256 + d * 215); g.lineTo(x + 158, 256 + d * 130); g.lineTo(x + 98, 256 + d * 130); g.fill(); }); }
    for (let x = 0; x < 1024; x += 5) { g.fillStyle = "rgba(50,30,10,.26)"; g.fillRect(x, 0, 1.4, 512); g.fillStyle = "rgba(255,245,215,.2)"; g.fillRect(x + 2, 0, 1.4, 512); }
    g.fillStyle = "#7a5b2c"; [30, 256, 480].forEach((y) => { for (let x = 0; x < 1024; x += 10) g.fillRect(x, y, 6, 3); });
  }), 1));
const shi = (k: number) => () => {
  const t = shiT();
  const h = SPAN / 2; return mesh(shell(A0 + k * h, A0 + (k + 1) * h, (v) => [wallR(v * KH) + 0.034, v * (KH - 0.138)], 6, 5), std("#ffffff", 0.85, 0, { map: t, side: THREE.DoubleSide }));
};

// 7. Туырлық: 4 киіз, төменгі және жоғарғы жиегінде ою; есіктің түрулі киізі
const tuyT = once(() => rep(felt(2048, 512, "#ddd0b4", (g) => { [[352, 128], [62, 128]].forEach(([y, h]) => { g.fillStyle = OYU; g.fillRect(0, y - 12, 2048, 5); g.fillRect(0, y + h + 7, 2048, 5); oyuRow(g, y, h, 2048, OYU); }); }), 1));
const tuyrlyq = (k: number) => () => {
  const t = tuyT();
  const h = (SPAN + 0.06) / 4, a0 = A0 - 0.03 + k * h, a1 = a0 + h + (k < 3 ? 0.035 : 0), y1 = KH + 0.01, ed = (a: number) => Math.exp(-(((a - A0) / 0.05) ** 2)) + Math.exp(-(((a - TAU + A0) / 0.05) ** 2));
  const g = group(mesh(shell(a0, a1, (v, a) => { const y = v * y1, gr = [0.2, 0.46].reduce((s, b) => s + Math.exp(-(((y - b) / 0.03) ** 2)), 0); return [wallR(y) + 0.052 - 0.006 * ed(a) - 0.02 * v ** 8 + 0.004 * Math.sin(a * 26) * (1 - v * 0.6) + (k % 2) * 0.006 - 0.007 * gr + 0.012 * (1 - v) ** 4, y]; }, 28, 4), feltMat(t)));
  if (!k) { const f = feltMat(felt(256, 256, "#d6c8a8")); g.add(mesh(new THREE.CylinderGeometry(0.043, 0.043, 2 * DX + 0.12, 32), f, [0, KH + 0.075, DZ + 0.115], [0, 0, Math.PI / 2])); [-1, 1].forEach((d) => { g.add(mesh(new THREE.TorusGeometry(0.0455, 0.005, 8, 32), std(OYU, 0.8), [d * 0.12, KH + 0.075, DZ + 0.115], [0, Math.PI / 2, 0])); g.add(mesh(new THREE.TorusGeometry(0.024, 0.005, 6, 40), std("#c9ab77", 0.9), [d * (DX + 0.0605), KH + 0.075, DZ + 0.115], [0, Math.PI / 2, 0])); }); }
  return g;
};

// 8. Үзік: екі бөлік, уықтың ізі сәл білінеді, етегі туырлықты жауып тұрады
const UZ = (u: number, a: number): [number, number] => { const [r, y] = roof(0.05 + u * 0.9, 0.03); return [r + 0.058 * u ** 5, y - 0.0045 * (0.5 - 0.5 * Math.cos(a * 60)) * Math.sin(Math.PI * u) - 0.012 * u ** 8]; };
const uzT = once(() => rep(felt(2048, 1024, "#e0d4ba", (g) => { g.fillStyle = OYU; g.fillRect(0, 996, 2048, 8); for (let x = 0; x < 2048; x += 32) { g.beginPath(); g.moveTo(x, 992); g.lineTo(x + 16, 962); g.lineTo(x + 32, 992); g.fill(); } oyuRow(g, 806, 120, 2048, OYU); g.fillRect(0, 942, 2048, 5); g.fillRect(0, 790, 2048, 5); g.fillStyle = "rgba(90,70,45,.25)"; for (let y = 0; y < 780; y += 22) g.fillRect(1022, y, 3, 12); }), 1));
const uzik = (k: number) => () => {
  const t = uzT();
  return mesh(shell(k * Math.PI - Math.PI / 2 - 0.02, k * Math.PI + Math.PI / 2 + 0.02, (v, a) => { const [r, y] = UZ(1 - v, a); return [r + k * 0.004, y + k * 0.004]; }, 40, 4), feltMat(t));
};

// 9. Бау: өрме таспалар — төбеде айқасады, қабырғаны айнала тартады
const bau = () => {
  const geos: THREE.BufferGeometry[] = [], nrm = (p: THREE.Vector3) => new THREE.Vector3(p.x, 0.9, p.z);
  for (const d of [1, -1]) for (let j = 0; j < 6; j++) { const a0 = (j / 6) * TAU - d * 0.36; geos.push(strip([...Array(41)].map((_, i) => { const u = i / 40, a = a0 + d * 0.72 * u, [r, y] = UZ(0.03 + u * 0.97, 0); return P(a, r + 0.007, y + 0.008); }).concat([...Array(8)].map((_, i) => { const q = (i + 1) / 8; return P(a0 + d * (0.72 + 0.1 * q), lerp(R + 0.105, wallR(0.46) + 0.066, Math.sqrt(q)), lerp(UZ(1, 0)[1], 0.455, q)); })), nrm, 0.026, 0.004)); }
  for (const y of [0.2, 0.46]) geos.push(strip([...Array(161)].map((_, i) => P(lerp(A0, TAU - A0, i / 160), wallR(y) + 0.058, y)), out, 0.026, 0.004));
  return mesh(mergeGeometries(geos), std("#ffffff", 0.9, 0, { map: rep(woven(96, 16), 2.2) }));
};

// 10. Түндік: төрт бұрышты киіз, алдыңғы жағы түріліп қойылған — жарық түсіп, түтін шығады
const tundik = () => {
  const t = felt(1024, 1024, "#d9ccb0", (g) => { g.strokeStyle = OYU; g.lineWidth = 12; g.strokeRect(26, 26, 972, 972); g.lineWidth = 5; g.strokeRect(50, 50, 924, 924); oyuRow(g, 70, 110, 1024, OYU); });
  const W = 0.92, top = (r: number) => (r < SR + 0.03 ? HS + 0.05 + 0.12 * (1 - (r / (SR + 0.03)) ** 2) : 0);
  const Y = (x: number, z: number) => { const r = Math.hypot(x, z); if (r < SR + 0.03) return top(r); let lo = 0, hi = 1; for (let i = 0; i < 18; i++) { const m = (lo + hi) / 2; if (UZ(m, 0)[0] < r) lo = m; else hi = m; } return Math.max(HS + 0.05 - (r - SR - 0.03) * 1.1, UZ(lo, 0)[1] + 0.02); };
  const sheet = (z0: number, z1: number, lift: number) => { const n = 40, pg = new THREE.PlaneGeometry(1, 1, n, n), p = pg.getAttribute("position"); for (let i = 0; i < p.count; i++) { const x = p.getX(i) * W, z = lerp(z0, z1, p.getY(i) + 0.5); p.setXYZ(i, x, Y(x, z) + lift + 0.004 * Math.sin(x * 40), z); } pg.computeVertexNormals(); return pg; };
  const m = feltMat(t), g = group(mesh(sheet(-W / 2, 0.06, 0), m), mesh(sheet(-0.2, 0.06, 0.016), m));
  g.add(mesh(strip([...Array(25)].map((_, i) => { const x = lerp(-W / 2, W / 2, i / 24); return new THREE.Vector3(x, Y(x, 0.06) + 0.01, 0.062); }), () => new THREE.Vector3(0, 0, 1), 0.022, 0.014), m));
  const rope: THREE.BufferGeometry[] = []; [[-1, -1], [1, -1], [1, 0.12], [-1, 0.12]].forEach(([sx, sz]) => { const x0 = (sx * W) / 2, z0 = sz < 0 ? -W / 2 : 0.04, L = Math.hypot(x0, z0); rope.push(strip([...Array(22)].map((_, i) => { const k = 1 + (i / 21) * ((R + 0.05) / L - 1), x = x0 * k, z = z0 * k; return new THREE.Vector3(x, Y(x, z) + 0.006, z); }), (p) => new THREE.Vector3(p.x, 0.9, p.z), 0.016, 0.005)); });
  g.add(mesh(mergeGeometries(rope), std("#c9ab77", 0.95))); return g;
};

const c = (az: number, el: number, d: number, y: number) => ({ az, el, d, y });
const one = (obj: () => THREE.Object3D, from: V3): Part["items"] => [{ obj, at: [0, 0, 0], from }];
export const KIIZ_UI: Model = {
  title: ["Киіз үй қалай", "тігіледі?"], done: ["Киіз үй", "дайын!"], spin: 0, spread: 0.6,
  ground: 0, accent: "#B5321F", ink: "#2b1c12", bg: ["#fbf4e6", "#e4d2b2"], step: 2.1, end: 5,
  hero: c(20, 14, 9.6, 0.95), final: c(-18, 13, 9.4, 0.85),
  parts: [
    { name: "Кереге", note: "жиналмалы тор, 6 қанат", side: "l", anchor: P(-0.75, R, 0.42).toArray() as V3, cam: c(18, 24, 8.6, 0.6), items: [...Array(QN)].map((_, w) => ({ obj: kerege(w), at: [0, 0, 0] as V3, from: P(A0 + ((w + 0.5) / QN) * SPAN, 0.55, 0).toArray() as V3 })) },
    { name: "Есік", note: "сықырлауық, ою салынған", side: "r", anchor: [0.08, 0.42, DZ + 0.02], cam: c(12, 12, 6.8, 0.6), items: one(door, [0, 0, 0.75]) },
    { name: "Шаңырақ", note: "бақанмен көтеріледі", side: "l", anchor: [-0.18, HS + 0.03, 0.2], cam: c(22, 24, 8.8, 0.75), items: one(shanyraq, [0, 0.7, 0]) },
    { name: "Уық", note: "бір ұшы шаңыраққа кіреді", side: "r", anchor: P(0.55, 0.72, 1.07).toArray() as V3, cam: c(26, 24, 8.8, 0.7), items: [...Array(16)].map((_, q) => ({ obj: uyq(q), at: [0, 0, 0] as V3, from: [0, 0.75, 0] as V3 })) },
    { name: "Басқұр", note: "кереге мен уықты бекітеді", side: "l", anchor: P(-0.3, R + 0.034, KH - 0.08).toArray() as V3, cam: c(8, 14, 8, 0.72), items: one(basqur, [0, 0.8, 0]) },
    { name: "Ши", note: "жүнмен оралған тоқыма", side: "r", anchor: P(0.6, R + 0.05, 0.3).toArray() as V3, cam: c(16, 14, 7.6, 0.75), items: [0, 1].map((k) => ({ obj: shi(k), at: [0, 0, 0] as V3, from: [k ? -0.8 : 0.8, 0, 0] as V3 })) },
    { name: "Туырлық", note: "қабырғаны жабатын киіз", side: "l", anchor: P(-0.5, R + 0.075, 0.33).toArray() as V3, cam: c(-6, 14, 8.4, 0.8), items: [0, 1, 2, 3].map((k) => ({ obj: tuyrlyq(k), at: [0, 0, 0] as V3, from: P(A0 + ((k + 0.5) / 4) * SPAN, 0.7, 0).toArray() as V3 })) },
    { name: "Үзік", note: "төбені жабатын киіз", side: "r", anchor: P(0.45, 0.76, 1.13).toArray() as V3, cam: c(12, 22, 8.6, 0.85), items: [0, 1].map((k) => ({ obj: uzik(k), at: [0, 0, 0] as V3, from: [0, 0.75, k ? -0.35 : 0.35] as V3 })) },
    { name: "Бау", note: "киізді тартып байлайды", side: "l", anchor: P(-0.35, 0.86, 1.0).toArray() as V3, cam: c(-8, 20, 7.8, 0.85), items: one(bau, [0, 0.7, 0]) },
    { name: "Түндік", note: "шаңырақты жабады", side: "r", anchor: [0.2, HS + 0.07, -0.02], cam: c(20, 30, 8.2, 0.8), items: one(tundik, [0, 0.6, 0]) },
  ],
  // бақан: шаңырақты уық бекігенше ғана ұстап тұрады
  live: ({ part, T }) => { const t = times(KIIZ_UI), e = t.start(4) - 0.25; part(2)[0].traverse((o) => { if (o.name === "baqan") { o.visible = T >= t.hook && T < e + 0.25; o.scale.set(1, Math.max(0.01, 1 - Math.max(0, T - e) / 0.25), 1); } }); },
};
