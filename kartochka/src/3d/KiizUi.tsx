// КИІЗ ҮЙ: 10 бөлшек, жиналу ретімен, әрқайсысы шынайы қозғалады (кереге жайылады, шаңырақ бақанмен көтеріледі, уық тесікке кіреді). Есік +z жақта (бұрыш 0).
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { Cam, Model, Sfx, V3, group, lathe, mesh, once, std, strip, tex } from "./engine";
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
const feltMat = (map: THREE.Texture) => std("#ffffff", 0.98, 0, { map, bumpMap: bump(), bumpScale: 2.2, side: THREE.DoubleSide });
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
const LW = C * S * R, LL = Math.hypot(KH - 0.03, LW);     // қанат жайылғанда ағаштың ені мен ұзындығы: жиналса биіктейді, жайылса аласарады
/** w-қанаттың торы; f: 0.1 — жиналған, 1 — толық жайылған */
const lattice = (w: number, f: number) => {
  const lo = A0 + (w / QN) * SPAN, hi = lo + SPAN / QN, geos: THREE.BufferGeometry[][] = [[], []], knots: THREE.Vector3[] = [], hy = Math.sqrt(LL * LL - (LW * f) ** 2) / (KH - 0.03), W = (a: number) => lo + (a - lo) * f;
  for (let k = -C; k <= HEADS / QN + C; k++) for (const d of [0, 1]) {
    const at = (t: number) => lo + (k + (d ? 1 - t : t) * C + 0.5) * S;
    const ts = [...Array(33)].map((_, i) => -0.02 + (i / 32) * 1.065).filter((t) => at(t) > lo - 0.004 && at(t) < hi + 0.004);
    if (ts.length < 5) continue;
    const y = (t: number) => 0.012 + t * (KH - 0.03) * hy;
    const pts = ts.filter((_, i) => i % 2 === 0 || i === ts.length - 1).map((t) => P(W(at(t)), wallR(t * KH) + (d ? 0.0075 : -0.0075), y(t)));
    geos[d].push(strip(pts, out, 0.021, 0.013));
    if (!d) for (let m = 0; m <= C * 2; m++) { const t = m / (C * 2), a = at(t); if (a > lo && a < hi) knots.push(P(W(a), wallR(t * KH) + 0.016, y(t))); }
  }
  return { a: mergeGeometries(geos[0]), b: mergeGeometries(geos[1]), knots, lo };
};
const kerege = (w: number) => () => {
  const L = lattice(w, 1), A = mesh(L.a, slatA()), B = mesh(L.b, slatB()), im = new THREE.InstancedMesh(new THREE.SphereGeometry(0.0085, 8, 6), std("#e9d3a4", 0.7), L.knots.length), g = group(A, B, im);
  im.frustumCulled = false; const put = (k: THREE.Vector3[]) => { k.forEach((p, i) => im.setMatrixAt(i, new THREE.Matrix4().setPosition(p))); im.instanceMatrix.needsUpdate = true; }; put(L.knots);
  // қанаттардың түйісуі — таңғыш таспа
  const tie = group(...(w ? [mesh(strip([0.03, 0.2, 0.4, 0.6].map((y) => P(L.lo, wallR(y) + 0.02, y)), out, 0.03, 0.004), bandM())] : [])); g.add(tie);
  let last = 1;
  g.userData.set = (f: number, tied: boolean) => { tie.visible = tied; if (f === last) return; last = f; const n = lattice(w, f); A.geometry.dispose(); B.geometry.dispose(); A.geometry = n.a; B.geometry = n.b; put(n.knots); };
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
  const rope = std("#efe0bd", 0.9); // босағаны керегеге таңған арқан
  [0.12, 0.33, 0.54].forEach((y) => [-1, 1].forEach((d) => { const t = group(...[-0.011, 0, 0.011].map((o) => mesh(new THREE.TorusGeometry(0.052, 0.0062, 8, 28).scale(1, 1, 0.9), rope, [d * (DX + 0.012), y + o, DZ - 0.008], [Math.PI / 2, 0, 0]))); t.name = "tie"; g.add(t); }));
  return g;
};

// 3. Шаңырақ: тоғын (шеңбер), уық кіретін қаламдықтар, айқас күлдіреуіш; бақан — уақытша тірек
const shanyraq = () => {
  const dark = std("#ffffff", 0.5, 0, { map: grain("#8a3219", "#35100a"), clearcoat: 0.25 }), g = group(), all = group(g);
  const c = (x: number, y: number): [number, number] => [SR + x, y];
  g.add(mesh(lathe([c(-0.03, -0.03), c(0.022, -0.036), c(0.034, -0.02), c(0.034, 0.022), c(0.02, 0.036), c(-0.024, 0.034), c(-0.034, 0.02), c(-0.034, -0.02), c(-0.03, -0.03)], 128), dark, [0, HS, 0]));
  [-0.028, 0.03].forEach((y) => g.add(mesh(new THREE.TorusGeometry(SR + 0.03, 0.0045, 8, 128), std("#d9a441", 0.4, 0.3), [0, HS + y, 0], [Math.PI / 2, 0, 0])));
  const holes = new THREE.InstancedMesh(new THREE.BoxGeometry(0.0135, 0.0135, 0.01), std("#180704", 1), HEADS + 4); for (let i = 0; i < HEADS + 4; i++) { const a = uyqA(i); holes.setMatrixAt(i, new THREE.Matrix4().makeRotationY(a).setPosition(P(a, SR + 0.032, HS))); } g.add(holes);
  const arcs: THREE.BufferGeometry[] = [];
  for (const ax of [0, 1]) for (const o of [-0.075, 0, 0.075]) { const L = Math.sqrt(SR * SR - o * o); arcs.push(strip([...Array(17)].map((_, i) => { const u = -1 + i / 8, y = HS + 0.02 + (1 - u * u) * 0.12 + ax * 0.012; return ax ? new THREE.Vector3(o, y, u * L) : new THREE.Vector3(u * L, y, o); }), () => new THREE.Vector3(0, 1, 0), 0.02, 0.014)); }
  g.add(mesh(mergeGeometries(arcs), dark));
  const b = group(mesh(new THREE.CylinderGeometry(0.014, 0.018, HS - 0.02, 16), std("#ffffff", 0.7, 0, { map: grain("#b98a55", "#5d3c1c") }), [0, HS / 2, 0])); [-1, 1].forEach((d) => b.add(mesh(new THREE.CylinderGeometry(0.009, 0.012, 0.14, 12), std("#b98a55", 0.7), [d * 0.03, HS + 0.045, 0], [0, 0, -d * 0.42]))); all.add(b);
  return all;
};

// 4. Уық: қаламы шаңыраққа кіреді, иіні иілген, қары керегенің басына байланады
const uyqA = (i: number) => (i < HEADS ? A0 + (i + 0.5) * S : -A0 + ((i - HEADS + 0.5) / 4) * 2 * A0);
const uyqM = once(() => std("#ffffff", 0.55, 0, { map: grain("#a5441f", "#4a150a") }));
const tieM = once(() => std("#f0e2c2", 0.9)), NU = HEADS + 4;
/** i-уық: топсасы — шаңырақтағы тесік (қаламы), төменгі ұшы керегенің басына түседі */
const uyq = (i: number) => () => {
  const dr = i >= HEADS, V = (r: number, y: number) => new THREE.Vector3(0, y - HS, r - SR);
  const pts = [...Array(19)].map((_, k) => V(...roof((k / 18) * (dr ? 0.8 : 1), -0.004))); pts.unshift(V(SR + 0.004, HS + 0.004));
  const pole = mesh(strip(pts, (_, k) => { const [r1, y1] = roof(Math.min(1, k / 19), 0), [r2, y2] = roof(Math.min(1, k / 19), 0.1); return new THREE.Vector3(0, y2 - y1, r2 - r1); }, (u) => lerp(0.013, 0.026, Math.min(1, u * 2)), (u) => lerp(0.013, 0.019, Math.min(1, u * 2))), uyqM());
  const g = group(pole), box = group(g); g.position.set(0, HS, SR); box.rotation.y = uyqA(i); box.name = "uyq";
  const ties = dr ? [] : [KH - 0.03, KH - 0.045, KH - 0.06].map((y) => mesh(new THREE.TorusGeometry(0.019, 0.0042, 6, 14), tieM(), [0, y, R + 0.008], [Math.PI / 2, 0, 0])); if (ties.length) box.add(...ties);
  return group(box);
};

// 5. Басқұр: өрме жолақ, кереге басын айнала тартады
const roll = (r: number, h: number, m: THREE.Material) => { const o = mesh(new THREE.CylinderGeometry(1, 1, h, 28), m); o.userData.r = r; o.visible = false; return o; };
/** айналма таспаны орамнан жазу: f 0..1; back — кері бағытта */
const unroll = (o: THREE.Object3D, f: number, a0: number, a1: number, r: number, y: number, back = false) => {
  const sh = o.children[0] as THREE.Mesh, ro = o.children[1] as THREE.Mesh, N = sh.geometry.index!.count, per = N / Math.ceil(((a1 - a0) / TAU) * 256), n = Math.round((N / per) * f) * per;
  sh.visible = n > 0; sh.geometry.setDrawRange(back ? N - n : 0, n); ro.visible = f < 1;
  const q = lerp(ro.userData.r, 0.012, f), a = back ? lerp(a1, a0, f) : lerp(a0, a1, f); ro.position.copy(P(a, r + q, y)); ro.scale.set(q, 1, q); ro.rotation.y = a - ((back ? -1 : 1) * f * (a1 - a0) * r) / Math.max(q, 0.02);
};
const BQ: [number, number] = [A0 - 0.015, TAU - A0 + 0.015];
const basqur = () => { const m = std("#ffffff", 0.92, 0, { map: woven(160, 9), side: THREE.DoubleSide }); return group(mesh(shell(...BQ, (v) => [R + 0.034, KH - 0.125 + v * 0.085], 2, 9), m), roll(0.06, 0.085, m)); };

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
  const h = SPAN / 2, m = std("#ffffff", 0.85, 0, { map: t, side: THREE.DoubleSide }); return group(mesh(shell(A0 + k * h, A0 + (k + 1) * h, (v) => [wallR(v * KH) + 0.034, v * (KH - 0.138)], 6, 5), m), roll(0.085, KH - 0.138, m));
};

// 7. Туырлық: 4 киіз, төменгі және жоғарғы жиегінде ою; есіктің түрулі киізі
const tuyT = once(() => rep(felt(2048, 512, "#ddd0b4", (g) => { [[352, 128], [62, 128]].forEach(([y, h]) => { g.fillStyle = OYU; g.fillRect(0, y - 12, 2048, 5); g.fillRect(0, y + h + 7, 2048, 5); oyuRow(g, y, h, 2048, OYU); }); }), 1));
const tuyrlyq = (k: number) => () => {
  const t = tuyT();
  const h = (SPAN + 0.06) / 4, a0 = A0 - 0.03 + k * h, a1 = a0 + h + (k < 3 ? 0.035 : 0), y1 = KH + 0.01, ed = (a: number) => Math.exp(-(((a - A0) / 0.05) ** 2)) + Math.exp(-(((a - TAU + A0) / 0.05) ** 2));
  const g = group(mesh(shell(a0, a1, (v, a) => { const y = v * y1, gr = [0.2, 0.46].reduce((s, b) => s + Math.exp(-(((y - b) / 0.03) ** 2)), 0); return [wallR(y) + 0.052 - 0.006 * ed(a) - 0.02 * v ** 8 + 0.004 * Math.sin(a * 26) * (1 - v * 0.6) + (k % 2) * 0.006 - 0.007 * gr + 0.012 * (1 - v) ** 4, y]; }, 28, 4), feltMat(t)));
  return g;
};

/** есіктің түрулі киізі */
const doorFelt = () => { const g = group(); const f = feltMat(felt(256, 256, "#d6c8a8")); g.add(mesh(new THREE.CylinderGeometry(0.043, 0.043, 2 * DX + 0.12, 32), f, [0, KH + 0.075, DZ + 0.115], [0, 0, Math.PI / 2])); [-1, 1].forEach((d) => { g.add(mesh(new THREE.TorusGeometry(0.0455, 0.005, 8, 32), std(OYU, 0.8), [d * 0.12, KH + 0.075, DZ + 0.115], [0, Math.PI / 2, 0])); g.add(mesh(new THREE.TorusGeometry(0.024, 0.005, 6, 40), std("#c9ab77", 0.9), [d * (DX + 0.0605), KH + 0.075, DZ + 0.115], [0, Math.PI / 2, 0])); }); return g; };

// 8. Үзік: екі бөлік, уықтың ізі сәл білінеді, етегі туырлықты жауып тұрады
const UZ = (u: number, a: number): [number, number] => { const [r, y] = roof(0.05 + u * 0.9, 0.03); return [r + 0.058 * u ** 5, y - 0.0045 * (0.5 - 0.5 * Math.cos(a * 60)) * Math.sin(Math.PI * u) - 0.012 * u ** 8]; };
const uzT = once(() => rep(felt(2048, 1024, "#e0d4ba", (g) => { g.fillStyle = OYU; g.fillRect(0, 996, 2048, 8); for (let x = 0; x < 2048; x += 32) { g.beginPath(); g.moveTo(x, 992); g.lineTo(x + 16, 962); g.lineTo(x + 32, 992); g.fill(); } oyuRow(g, 806, 120, 2048, OYU); g.fillRect(0, 942, 2048, 5); g.fillRect(0, 790, 2048, 5); g.fillStyle = "rgba(90,70,45,.25)"; for (let y = 0; y < 780; y += 22) g.fillRect(1022, y, 3, 12); }), 1));
const uzik = (k: number) => () => {
  const t = uzT();
  return mesh(shell(k * Math.PI - Math.PI / 2 - 0.02, k * Math.PI + Math.PI / 2 + 0.02, (v, a) => { const [r, y] = UZ(1 - v, a); return [r + k * 0.004, y + k * 0.004]; }, 40, 4), feltMat(t));
};

// 9. Бау: өрме таспалар — төбеде айқасады, қабырғаны айнала тартады
const bau = () => {
  const bauT = rep(tex(256, 64, (g) => { g.fillStyle = "#7d1a12"; g.fillRect(0, 0, 256, 64); g.fillStyle = "#e9cf97"; g.fillRect(0, 5, 256, 5); g.fillRect(0, 54, 256, 5); for (let x = 0; x < 256; x += 64) { g.beginPath(); g.moveTo(x + 32, 18); g.lineTo(x + 48, 32); g.lineTo(x + 32, 46); g.lineTo(x + 16, 32); g.fill(); } }), 9);
  const geos: THREE.BufferGeometry[] = [], nrm = (p: THREE.Vector3) => new THREE.Vector3(p.x, 0.9, p.z);
  for (const d of [1, -1]) for (let j = 0; j < 6; j++) { const a0 = (j / 6) * TAU - d * 0.36; geos.push(strip([...Array(41)].map((_, i) => { const u = i / 40, a = a0 + d * 0.72 * u, [r, y] = UZ(0.03 + u * 0.97, 0); return P(a, r + 0.007, y + 0.008); }).concat([...Array(8)].map((_, i) => { const q = (i + 1) / 8; return P(a0 + d * (0.72 + 0.1 * q), lerp(R + 0.105, wallR(0.46) + 0.066, Math.sqrt(q)), lerp(UZ(1, 0)[1], 0.455, q)); })), nrm, 0.03, 0.005)); }
  for (const y of [0.2, 0.46]) geos.push(strip([...Array(161)].map((_, i) => P(lerp(A0, TAU - A0, i / 160), wallR(y) + 0.058, y)), out, 0.03, 0.005));
  const m = std("#ffffff", 0.9, 0, { map: bauT }); return group(...geos.map((x) => mesh(x, m)));
};

// 10. Түндік: төрт бұрышты киіз, алдыңғы жағы түріліп қойылған — жарық түсіп, түтін шығады
const tundik = () => {
  const t = felt(1024, 1024, "#d9ccb0", (g) => { g.strokeStyle = OYU; g.lineWidth = 12; g.strokeRect(26, 26, 972, 972); g.lineWidth = 5; g.strokeRect(50, 50, 924, 924); oyuRow(g, 70, 110, 1024, OYU); });
  const W = 0.92, top = (r: number) => (r < SR + 0.03 ? HS + 0.05 + 0.12 * (1 - (r / (SR + 0.03)) ** 2) : 0);
  const Y = (x: number, z: number) => { const r = Math.hypot(x, z); if (r < SR + 0.03) return top(r); let lo = 0, hi = 1; for (let i = 0; i < 18; i++) { const m = (lo + hi) / 2; if (UZ(m, 0)[0] < r) lo = m; else hi = m; } return Math.max(HS + 0.05 - (r - SR - 0.03) * 1.1, UZ(lo, 0)[1] + 0.02); };
  const n = 40, W2 = W / 2, m = feltMat(t);
  const sheet = (o: THREE.Mesh, z0: number, z1: number, lift: number) => { const p = o.geometry.getAttribute("position"), uv = o.geometry.getAttribute("uv"); for (let i = 0; i < p.count; i++) { const x = ((i % (n + 1)) / n - 0.5) * W, v = 1 - Math.floor(i / (n + 1)) / n, z = lerp(z0, z1, v); p.setXYZ(i, x, Y(x, z) + lift + 0.004 * Math.sin(x * 40), z); uv.setXY(i, x / W + 0.5, lift ? 1 - v * 0.28 : 1 - (z1 - z) / W); } p.needsUpdate = uv.needsUpdate = true; o.geometry.computeVertexNormals(); o.geometry.computeBoundingSphere(); };
  const lo = mesh(new THREE.PlaneGeometry(1, 1, n, n), m), hi = mesh(new THREE.PlaneGeometry(1, 1, n, n), m), edge = mesh(new THREE.BufferGeometry(), m), ropes = mesh(new THREE.BufferGeometry(), std("#c9ab77", 0.95)), g = group(lo, hi, edge, ropes);
  let last = "";
  /** s: 0 — артқы жақта, 1 — орнында; o: 0 — жабық, 1 — алдыңғы жағы түрулі; b: арқан тартылды ма */
  g.userData.set = (s: number, o: number, b: boolean) => {
    ropes.visible = b; const key = `${s}|${o}`; if (key === last) return; last = key;
    const back = -W2 - (1 - s) * 0.42, z1 = lerp(back + 0.1 + 0.82 * s, 0.06, o), fold = (W2 - 0.06) * 0.6 * o; hi.visible = o > 0.02;
    sheet(lo, back, z1, 0); if (hi.visible) sheet(hi, z1 - fold, z1, 0.016);
    edge.geometry.dispose(); edge.geometry = strip([...Array(25)].map((_, i) => { const x = lerp(-W2, W2, i / 24); return new THREE.Vector3(x, Y(x, z1) + 0.01 * o, z1 + 0.002); }), () => new THREE.Vector3(0, 0, 1), 0.008 + 0.014 * o, 0.006 + 0.008 * o);
    ropes.geometry.dispose(); ropes.geometry = mergeGeometries([[-W2, back], [W2, back], [W2, z1 - 0.02], [-W2, z1 - 0.02]].map(([x0, z0]) => { const L = Math.hypot(x0, z0); return strip([...Array(22)].map((_, i) => { const k = 1 + (i / 21) * ((R + 0.05) / L - 1), x = x0 * k, z = z0 * k; return new THREE.Vector3(x, Y(x, z) + 0.006, z); }), (p) => new THREE.Vector3(p.x, 0.9, p.z), 0.016, 0.005); }));
  };
  g.userData.set(1, 1, true); return g;
};

// ---------- қозғалыс ----------
const X = (q: number, a: number, d: number) => { const x = Math.min(1, Math.max(0, (q - a) / d)); return x * x * (3 - 2 * x); };   // a-секундтан бастап d секунд ішінде 0 → 1
const outX = (q: number, a: number, d: number) => 1 - Math.pow(1 - Math.min(1, Math.max(0, (q - a) / d)), 3);
type O = THREE.Object3D; const top = (o: O) => o.children[0];   // items топтың ішінде тұр
const ties = (o: O, f: (i: number) => boolean) => { let i = 0; o.traverse((x) => { if (x.name === "tie") x.visible = f(i++); }); };
// кереге: жиналған қанат тұр → бірінен соң бірі гармошкадай жайылады → түйіскен жері байланады
const kOpen = (w: number) => 1.7 + w * 0.62, K_LEN = 1.5;
const aKerege = (o: O[], q: number) => o.forEach((g, w) => { const e = outX(q, 0.15 + w * 0.1, 0.6); g.visible = q > 0.15 + w * 0.1; g.position.set(0, (1 - e) * 1.6, 0); top(g).userData.set(lerp(0.09, 1, X(q, kOpen(w), K_LEN)), q > kOpen(w) + K_LEN - 0.1); });
const aDoor = ([g]: O[], q: number) => { g.position.set(0, 0.1 * (1 - X(q, 1, 0.35)), 0.95 * (1 - outX(q, 0.1, 1.1))); ties(g, (i) => q > 3.1 + i * 0.2); };
const aBasqur = ([g]: O[], q: number) => unroll(top(g), X(q, 0.7, 3.2), ...BQ, R + 0.034, KH - 0.0825);
// бақан: табаны жерде сырғып, шаңырақты ортаға тіреп көтереді
const LIFT = 1.9, B0 = 0.95;
const baqan = (b: O, h: number, x: number) => { const az = 0.42, f = P(az, x, 0), d = new THREE.Vector3(0, h, 0).sub(f), l = d.length(); b.position.copy(f); b.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); b.scale.set(1, l / HS, 1); };
let baqanOut = 0;  // 1 — бақан алынды (уық бөлігі басқарады)
const aShan = ([g]: O[], q: number) => {
  const [ring, b] = top(g).children, u = X(q, LIFT, 2.7), h = lerp(0.1, HS, u);
  ring.position.set(0, h - HS + 1.9 * (1 - outX(q, 0.05, 1)), 0); ring.rotation.set(0.1 * Math.sin(u * Math.PI) * Math.cos(q * 2), 0, 0.09 * Math.sin(u * Math.PI));
  b.visible = q > 1.1 && q < 99; if (b.visible) { baqan(b, h, B0 * Math.sqrt(1 - ((h - 0.1) / (HS - 0.1)) ** 2)); b.position.y += 1.2 * (1 - outX(q, 1.1, 0.6)); } baqanOut = 0;
};
// уық: біріншісі баяу көрсетіледі (тесікке кіреді → түседі → байланады), қалғаны айналдыра
const U1 = 3, U_REST = 6.1;
const aUyq = (o: O[], q: number) => {
  o.forEach((g, i) => {
    const box = top(g).children[0], pole = box.children[0], j = (i - U1 + NU) % NU, a = j ? U_REST + (j / NU) * 2.3 : 0.35, inn = j ? outX(q, a, 0.4) : X(q, 0.35, 1.7), dn = j ? X(q, a + 0.3, 0.35) : X(q, 2.9, 1), tq = j ? a + 0.6 : 4.2;
    g.visible = q > a; const ph = lerp(-0.62, 0, dn), s = (1 - inn) * (j ? 0.5 : 0.75); pole.rotation.x = ph;
    const [r1, y1] = [Math.cos(-0.62 - 0.72), Math.sin(0.62 - 0.72)]; pole.position.set(0, HS + s * y1 * 0.4, SR + s * Math.abs(r1) * 4 * 0.25 + s * 0.6);
    box.children.slice(1).forEach((t, k) => { t.visible = q > tq + (j ? 0 : k * 0.28); });
  });
  const e = X(q, 9.1, 0.9); baqanOut = q >= 99 ? 1 : e;
};
const aShi = (o: O[], q: number) => o.forEach((g, k) => unroll(top(g), X(q, 0.6, 3), A0 + (k * SPAN) / 2, A0 + ((k + 1) * SPAN) / 2, R + 0.04, (KH - 0.138) / 2, !!k));
/** киізді қабырғаға орау: b 0 — жазық, 1 — толық оралған */
const base = (m: THREE.Mesh) => (m.userData.p ??= (m.geometry.getAttribute("position").array as Float32Array).slice()) as Float32Array;
const wrap = (g: O, k: number, b: number, off: number, rise: number) => {
  const m = top(g).children[0] as THREE.Mesh, B = base(m), p = m.geometry.getAttribute("position"), am = A0 + ((k + 0.5) / 4) * SPAN, key = `${b}|${off}|${rise}`; if (m.userData.k === key) return; m.userData.k = key;
  for (let i = 0; i < p.count; i++) { const x = B[i * 3], y = B[i * 3 + 1], z = B[i * 3 + 2]; if (b > 0.999) { p.setXYZ(i, x, y, z); continue; } let d = Math.atan2(x, z) - am; d -= TAU * Math.round(d / TAU); const r = Math.hypot(x, z), rho = r / Math.max(0.04, b), a = (r * d) / rho, X1 = rho * Math.sin(a), Z1 = r - rho * (1 - Math.cos(a)) + off; p.setXYZ(i, X1 * Math.cos(am) + Z1 * Math.sin(am), y + rise, -X1 * Math.sin(am) + Z1 * Math.cos(am)); }
  p.needsUpdate = true; m.geometry.computeVertexNormals(); m.geometry.computeBoundingSphere();
};
const tuyAt = [2.1, 0.4, 1.0, 3.0];
const aTuy = (o: O[], q: number) => o.forEach((g, k) => { const a = tuyAt[k]; g.visible = q > a; wrap(g, k, X(q, a + 0.35, 1), 0.62 * (1 - X(q, a, 1)), 0.25 * (1 - X(q, a, 0.9))); });
/** киіз есіктің маңдайшасынан асып өткенде сәл көтеріледі, әйтпесе ағаш киізді тесіп шығады */
const overDoor = (a: number, y: number) => X(-Math.abs(a), -0.44, 0.2) * X(-Math.abs(y - 0.72), -0.13, 0.08);
/** үзік: етектен жоғары қарай тартылып жабылады; push: 1 — есіктің үстінде көтеріңкі, 0 — орнында */
const pull = (g: O, k: number, f: number, push: number) => {
  const m = top(g) as THREE.Mesh, p = m.geometry.getAttribute("position"), uv = m.geometry.getAttribute("uv"), key = `${f}|${push}`; if (m.userData.k === key) return; m.userData.k = key; const B = base(m), hem = UZ(1, 0);
  for (let i = 0; i < p.count; i++) { const x = B[i * 3], y = B[i * 3 + 1], z = B[i * 3 + 2]; if (f > 0.999) { const h = 1 + (push * 0.05 * overDoor(Math.atan2(x, z), y)) / R; p.setXYZ(i, x * h, y, z * h); continue; }
    const u = 1 - uv.getY(i), e = X(f * 1.5 - u * 0.5, 0, 1), w = lerp(1 + 0.42 * u, u, e), a = Math.atan2(x, z), [r, yy] = w <= 1 ? UZ(w, a) : [hem[0] + 0.02 * Math.sin((w - 1) * 22), hem[1] - (w - 1) * 1.05], rr = r + k * 0.004 + push * 0.05 * overDoor(a, yy); p.setXYZ(i, Math.sin(a) * rr, yy + k * 0.004, Math.cos(a) * rr); }
  p.needsUpdate = true; m.geometry.computeVertexNormals(); m.geometry.computeBoundingSphere();
};
const aUzik = (o: O[], q: number) => { [1, 0].forEach((k, j) => { const a = 0.35 + j * 1.5; o[k].visible = q > a; o[k].position.y = 0; pull(o[k], k, X(q, a + 0.2, 1.9), k ? 0 : 1 - X(q, 4, 0.4)); }); const e = outX(q, 3.7, 0.7); o[2].visible = q > 3.7; o[2].position.set(0, 0.5 * (1 - e), 0.35 * (1 - e)); };
const aBau = ([g]: O[], q: number) => top(g).children.forEach((m, j) => { const x = m as THREE.Mesh, N = x.geometry.index!.count, f = j < 12 ? X(q, 0.5 + (j % 6) * 0.22 + (j > 5 ? 1.5 : 0), 0.9) : X(q, 3.6 + (j - 12) * 0.35, 1.1); x.visible = f > 0; x.geometry.setDrawRange(0, f >= 1 ? N : Math.round(((N - 12) / 24) * f) * 24); });
const aTun = ([g]: O[], q: number) => top(g).userData.set(X(q, 0.4, 1.9), X(q, 4.4, 1.3), q > 2.5);

const c = (az: number, el: number, d: number, y: number, x = 0, z = 0): Cam => ({ az, el, d, y, x, z });
const it = (...o: (() => THREE.Object3D)[]) => o.map((obj) => ({ obj, at: [0, 0, 0] as V3 }));
const from = (f: V3) => (x: { obj: () => THREE.Object3D; at: V3 }) => ({ ...x, from: f });
const ring = (n: number, r: number) => (x: { obj: () => THREE.Object3D; at: V3 }, i: number) => ({ ...x, from: P(A0 + ((i + 0.5) / n) * SPAN, r, 0).toArray() as V3 });
const v = (p: THREE.Vector3) => p.toArray() as V3, seq = (n: number, a: number, d: number, f: string, k: number): Sfx[] => [...Array(n)].map((_, i) => [a + i * d, f, k]);
export const KIIZ_UI: Model = {
  title: ["Киіз үй қалай", "тігіледі?"], done: ["Киіз үй", "дайын!"], spin: 0, spread: 0.6, fast: true, sfxTrack: "foley/kiiz-ui.mp3",
  ground: 0, accent: "#B5321F", ink: "#2b1c12", bg: ["#fbf4e6", "#e4d2b2"],
  hero: c(20, 14, 9.6, 0.95), final: c(-18, 13, 9.4, 0.85),
  hook: 16.4, factAt: 2.8, factDur: 4.4, open: [7.4, 11.4], end: 6,
  facts: [
    { h: "Көшпелілердің үйі", t: "Оны жинап, көлікке тиеп, басқа жерде қайта тігуге болады." },
    { h: "3 бөліктен тұрады", t: "Ағаш сүйегі, киіз жабуы және байлайтын бау-басқұры." },
    { h: "Әлемдік мұра", t: "Киіз үй жасау өнері 2014 жылы ЮНЕСКО тізіміне енді." },
  ],
  parts: [
    { name: "Кереге", note: "қабырғаның ағаш торы", side: "l", anchor: v(P(-0.75, R, 0.42)), cam: c(18, 24, 9.03, 0.42), dur: 9.4, done: 3.2, anim: aKerege,
      say: [[0.5, "Жиналған кереге гармошкадай жайылады."], [4.9, "6 қанат бір-біріне байланып, дөңгелек қабырға болады."]],
      cams: [[0.3, c(38, 20, 6.05, 0.28, 0.42, 0.3)], [2.6, c(34, 20, 6.26, 0.28, 0.42, 0.3)], [6, c(16, 25, 9.24, 0.4)], [9.2, c(8, 24, 8.82, 0.4)]],
      sfx: [[0.1, "whoosh", 0.3], ...seq(6, 0.65, 0.1, "snap", 0.3), ...seq(16, 1.9, 0.26, "snap", 0.12), [6.4, "snap", 0.6]], items: it(...[...Array(QN)].map((_, w) => kerege(w))).map(ring(QN, 0.55)) },
    { name: "Есік", note: "сықырлауық деп аталады", side: "r", anchor: [0.08, 0.42, DZ + 0.02], cam: c(12, 12, 7.34, 0.46), dur: 6.4, done: 1.3, anim: aDoor,
      say: [[0.4, "Керегенің екі шетінің арасына қойылады."], [3, "Босағасы керегеге арқанмен таңылады."]],
      cams: [[0.8, c(14, 14, 7.56, 0.41)], [2.6, c(12, 12, 7.13, 0.41)], [3.6, c(16, 10, 5.15, 0.33, 0, 0.7)], [6.1, c(22, 10, 4.93, 0.33, 0, 0.7)]],
      sfx: [[0.1, "whoosh", 0.3], [1.3, "snap", 0.7], ...seq(6, 3.1, 0.2, "snap", 0.3)], items: it(door).map(from([0, 0, 0.75])) },
    { name: "Басқұр", note: "өрілген жалпақ таспа", side: "l", anchor: v(P(-0.45, R + 0.034, KH - 0.08)), cam: c(8, 14, 8.4, 0.5), dur: 6.6, done: 3.8, anim: aBasqur,
      say: [[0.4, "Керегенің басын айнала тартып байлайды."], [3.4, "Сонда қабырға сыртқа жайылып кетпейді."]],
      cams: [[0.9, c(30, 20, 8.19, 0.35)], [6.4, c(2, 20, 8.4, 0.4)]], sfx: [[0.7, "whoosh", 0.3], [2.2, "whoosh", 0.25], [3.85, "snap", 0.6]], items: it(basqur).map(from([0, 0.8, 0])) },
    { name: "Шаңырақ", note: "төбедегі ағаш шеңбер", side: "r", anchor: [0.2, HS + 0.03, 0.18], cam: c(22, 24, 9.24, 0.52), dur: 8.2, done: 4.7, anim: aShan,
      say: [[0.4, "Оны бақан деген ұзын ағашпен ортаға көтереді."], [4.4, "Уықтар бекігенше бақан астынан тіреп тұрады."]],
      cams: [[0.8, c(14, 34, 8.82, 0.3)], [2, c(16, 32, 8.61, 0.3)], [4.8, c(22, 22, 9.24, 0.55)], [8, c(28, 20, 9.03, 0.58)]], sfx: [[0.05, "whoosh", 0.3], [0.95, "snap", 0.5], [1.1, "whoosh", 0.22], [2, "whoosh", 0.4], [4.6, "snap", 0.75]], items: it(shanyraq).map(from([0, 0.7, 0])) },
    { name: "Уық", note: "төбенің иілген ағаштары", side: "l", anchor: v(P(uyqA(U1), 0.98, 0.84)), cam: c(26, 24, 9.24, 0.52), dur: 11.4, done: 1.9, anim: aUyq,
      say: [[0.4, "Үшкір ұшы шаңырақтың тесігіне кіреді."], [3, "Төменгі ұшы керегенің басына байланады."], [6, "Қалғаны да солай қойылады."], [8.6, "Енді шаңырақ өзі тұрады, бақанды алып тастайды."]],
      cams: [[0.5, c(62, 20, 4.48, 1.11, 0.15, 0.2)], [2.6, c(58, 18, 4.26, 1.11, 0.15, 0.2)], [4, c(54, 16, 3.2, 0.68, 0.5, 0.82)], [5.7, c(50, 16, 3.1, 0.68, 0.5, 0.82)], [7, c(30, 24, 9.24, 0.52)], [11.2, c(16, 20, 9.03, 0.52)]],
      sfx: [[0.3, "whoosh", 0.3], [2, "snap", 0.7], [3.9, "snap", 0.5], ...seq(3, 4.25, 0.28, "snap", 0.35), ...seq(22, 6.7, 0.108, "snap", 0.2), [9.2, "whoosh", 0.4]], items: it(...[...Array(NU)].map((_, i) => uyq(i))).map(from([0, 0.75, 0])) },
    { name: "Ши", note: "жүнмен оралған тоқыма", side: "r", anchor: v(P(0.6, R + 0.05, 0.3)), cam: c(16, 14, 8.4, 0.55), dur: 6.6, done: 2.2, anim: aShi,
      say: [[0.4, "Орамнан жазып, керегенің сыртынан жаяды."], [3.5, "Жел мен шаңнан қорғайды, үйге сән береді."]], cams: [[0.9, c(4, 16, 8.82, 0.55)], [6.4, c(18, 14, 8.4, 0.55)]],
      sfx: [[0.6, "whoosh", 0.35], [1.9, "whoosh", 0.25], [3.6, "snap", 0.5]], items: it(shi(0), shi(1)).map((x, k) => ({ ...x, from: [k ? -0.8 : 0.8, 0, 0] as V3 })) },
    { name: "Туырлық", note: "қабырғаны жабатын киіз", side: "l", anchor: v(P(-0.5, R + 0.075, 0.33)), cam: c(-6, 14, 8.82, 0.6), dur: 7.4, done: 4.1, anim: aTuy,
      say: [[0.4, "4 бөлек киіз қабырғаны айнала орайды."], [4, "Үйді қыста жылы, жазда салқын ұстайды."]], cams: [[0.8, c(30, 18, 9.24, 0.58)], [3.4, c(6, 16, 9.24, 0.58)], [7.2, c(-6, 14, 8.82, 0.58)]],
      sfx: [0.4, 1, 2.1, 3].flatMap((a): Sfx[] => [[a, "whoosh", 0.28], [a + 1.3, "page-turn", 0.35]]), items: it(...[0, 1, 2, 3].map(tuyrlyq)).map(ring(4, 0.7)) },
    { name: "Үзік", note: "төбені жабатын киіз", side: "r", anchor: v(P(0.45, 0.76, 1.13)), cam: c(12, 22, 9.03, 0.65), dur: 7.6, done: 3.9, anim: aUzik,
      say: [[0.4, "Төменнен жоғары тартып, уықтың үстіне жабады."], [4.1, "Етегі туырлықты жауып, жаңбыр ішке кірмейді."]], cams: [[0.8, c(-4, 24, 9.24, 0.6)], [4, c(8, 22, 9.13, 0.6)], [7.4, c(16, 18, 8.82, 0.6)]],
      sfx: [[0.4, "whoosh", 0.35], [1.9, "whoosh", 0.35], [3.8, "page-turn", 0.4], [4.9, "snap", 0.4]], items: it(uzik(0), uzik(1), doorFelt).map((x, k) => ({ ...x, from: [0, 0.75, k === 1 ? -0.35 : 0.35] as V3 })) },
    { name: "Бау", note: "киізді ұстайтын таспа", side: "l", anchor: v(P(0, UZ(0.515, 0)[0] + 0.01, UZ(0.515, 0)[1] + 0.01)), cam: c(-8, 20, 8.61, 0.62), dur: 6.8, done: 3.2, anim: aBau,
      say: [[0.4, "Киіздің үстінен айқастырып тартып байлайды."], [3.6, "Жел соқса да, киіз орнынан қозғалмайды."]], cams: [[0.9, c(14, 24, 8.82, 0.62)], [6.6, c(-10, 18, 8.82, 0.62)]],
      sfx: [[0.4, "whoosh", 0.3], [1.9, "whoosh", 0.3], [3.4, "snap", 0.5], [5, "snap", 0.5]], items: it(bau).map(from([0, 0.7, 0])) },
    { name: "Түндік", note: "шаңырақтың жабуы", side: "r", anchor: [0.2, HS + 0.09, -0.06], cam: c(20, 30, 8.82, 0.6), dur: 8.2, done: 2.4, anim: aTun,
      say: [[0.4, "Түнде және жаңбырда шаңырақты жауып қояды."], [4.2, "Күндіз түріп қояды: жарық түседі, түтін шығады."]], cams: [[0.9, c(26, 32, 8.9, 0.72)], [4, c(20, 32, 8.5, 0.74)], [8, c(8, 27, 8.7, 0.72)]],
      sfx: [[0.4, "whoosh", 0.35], [2.4, "snap", 0.5], [4.4, "page-turn", 0.4], [5.7, "snap", 0.4]], items: it(tundik).map(from([0, 0.6, 0])) },
  ],
  // бақан уықтар бекігенше тұрады, сосын еңкейтіп алып кетеді
  live: ({ part, T }) => { const b = top(part(3)[0]).children[1], s0 = 16.4 + 9.4 + 6.4 + 6.6 + 8.2, q = T - s0; if (q >= 0 && q < 11.4) { const e = baqanOut; b.visible = e < 1; baqan(b, HS * (1 - 0.35 * e) - 0.0001, 0.75 * e); b.position.y -= 0.02 * e; b.traverse((o) => { const m = (o as THREE.Mesh).material as THREE.Material; if (m) { m.transparent = true; m.opacity = 1 - e * e; } }); } else if (q < 0) b.traverse((o) => { const m = (o as THREE.Mesh).material as THREE.Material; if (m) m.opacity = 1; }); },
};
