// 3D тұрғын үй: блоктар, аула, шатырдағы терраса — бәрі UY сипаттамасынан өзі құралады (data.ts). Мұнда өлшем метрмен.
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";

export type Wall = "brick" | "panel";
export type House = {
  blocks: { floors: number; wall: Wall; color: string; bays?: [number, number] }[]; // солдан оңға, 1–3 блок; bays — бір қабаттағы терезе саны [алды, бүйірі]
  trim: string;          // қабат арасындағы белдеу мен балкон түсі
  terrace: boolean;      // ең аласа блоктың шатырындағы терраса
  playground: string;    // балалар алаңының түсі
};
export const H = 3.1, H0 = 4.3, BAY = 3.6;
const rnd = (seed: number) => () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };

// ---------- суреттер (canvas) ----------
const canvas = (w: number, h: number, f: (g: CanvasRenderingContext2D) => void, rep = true) => {
  const c = document.createElement("canvas"); c.width = w; c.height = h; f(c.getContext("2d")!);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; if (rep) t.wrapS = t.wrapT = THREE.RepeatWrapping; return t;
};
const brick = () => canvas(512, 512, (g) => {
  const r = rnd(7); g.fillStyle = "#8f8a84"; g.fillRect(0, 0, 512, 512); const h = 512 / 24, w = 64;
  for (let y = 0; y < 24; y++) for (let x = -1; x < 8; x++) { const v = 205 + r() * 50, k = r(); g.fillStyle = `rgb(${v},${v * (0.93 + k * 0.06)},${v * (0.88 + k * 0.08)})`; g.fillRect(x * w + (y % 2) * 32 + 1.5, y * h + 1.5, w - 3, h - 3); }
});
const panel = () => canvas(512, 512, (g) => {
  const r = rnd(5); g.fillStyle = "#fff"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 5000; i++) { g.fillStyle = `rgba(0,0,0,${r() * 0.035})`; g.fillRect(r() * 512, r() * 512, 3, 3); }
  g.strokeStyle = "rgba(60,60,70,.32)"; g.lineWidth = 2; g.strokeRect(0, 0, 512, 256); g.strokeRect(0, 256, 512, 256);
});
const wood = () => canvas(512, 512, (g) => {
  const r = rnd(9); for (let i = 0; i < 16; i++) { const v = 190 + r() * 55; g.fillStyle = `rgb(${v},${v * 0.8},${v * 0.65})`; g.fillRect(0, i * 32, 512, 30); g.fillStyle = "#3b2519"; g.fillRect(0, i * 32 + 30, 512, 2); for (let k = 0; k < 14; k++) { g.fillStyle = `rgba(70,35,15,${r() * 0.16})`; g.fillRect(r() * 400, i * 32 + r() * 28, 60 + r() * 200, 1.5); } }
});
/** 2×2 бөлменің іші: перде, шам, жиһаз */
const rooms = () => canvas(1024, 1024, (g) => {
  const r = rnd(21);
  for (let q = 0; q < 4; q++) {
    const X = (q % 2) * 512, Y = (q >> 1) * 512; g.save(); g.beginPath(); g.rect(X, Y, 512, 512); g.clip(); g.translate(X, Y);
    const b = g.createLinearGradient(0, 0, 0, 512); b.addColorStop(0, "#ffeccb"); b.addColorStop(0.5, "#f7d199"); b.addColorStop(1, "#d9a062"); g.fillStyle = b; g.fillRect(0, 0, 512, 512);
    const l = g.createRadialGradient(256, 90, 5, 256, 90, 260); l.addColorStop(0, "#fff"); l.addColorStop(1, "rgba(255,240,200,0)"); g.fillStyle = l; g.fillRect(0, 0, 512, 512);
    g.fillStyle = "rgba(120,74,42,.55)"; g.fillRect(0, 430, 512, 82); // еден
    const F = (c: string, x: number, y: number, w: number, h: number, q2 = 10) => { g.fillStyle = c; g.beginPath(); g.roundRect(x, y, w, h, q2); g.fill(); };
    if (q === 0) { F("#8d6a55", 170, 340, 210, 60); F("#7a5a47", 155, 372, 240, 62); F("#d9763c", 190, 345, 44, 40, 8); F("#6b8a5a", 400, 250, 60, 120, 30); F("#5a4030", 418, 370, 24, 64, 4); }
    if (q === 1) { F("#6d4a35", 320, 170, 110, 262, 4); for (let i = 0; i < 4; i++) for (let k = 0; k < 5; k++) F(["#c98a4a", "#e8d9bd", "#87563b", "#b5b0a2"][(i + k) % 4], 330 + k * 19, 184 + i * 62, 14, 44, 2); F("#7c5b48", 120, 372, 150, 60); }
    if (q === 2) { F("#c6a87f", 150, 180, 170, 110, 4); F("#8fa9b0", 160, 190, 150, 90, 2); F("#775340", 110, 380, 250, 54); F("#efe6d6", 130, 356, 90, 34); }
    g.fillStyle = "#fffbe9"; g.beginPath(); g.moveTo(226, 96); g.lineTo(286, 96); g.lineTo(270, 66); g.lineTo(242, 66); g.fill();
    const cw = q === 3 ? 230 : 70 + r() * 60; for (const s of [0, 1]) for (let x = 0; x < cw; x += 12) { const v = 225 + 25 * Math.sin(x * 0.9); g.fillStyle = `rgba(${v},${v * 0.93},${v * 0.82},.9)`; g.fillRect(s ? 512 - x - 12 : x, 0, 12, 512); }
    g.restore();
  }
}, false);
const leaf = () => canvas(128, 128, (g) => {
  const r = rnd(31); for (let i = 0; i < 26; i++) { const v = 150 + r() * 105; g.fillStyle = `rgb(${v * 0.86},${v},${v * 0.6})`; g.save(); g.translate(18 + r() * 92, 18 + r() * 92); g.rotate(r() * 6.3); g.beginPath(); g.ellipse(0, 0, 15, 6.5, 0, 0, 7); g.fill(); g.restore(); }
}, false);
const noise2 = (seed: number) => {
  const r = rnd(seed), N = 256, a = Float32Array.from({ length: N * N }, () => r()), s = (x: number) => x * x * (3 - 2 * x);
  const n = (x: number, y: number) => { const i = Math.floor(x), j = Math.floor(y), u = s(x - i), v = s(y - j), g = (p: number, q: number) => a[(((q % N) + N) % N) * N + (((p % N) + N) % N)]; return (g(i, j) * (1 - u) + g(i + 1, j) * u) * (1 - v) + (g(i, j + 1) * (1 - u) + g(i + 1, j + 1) * u) * v; };
  return (x: number, y: number, o = 5) => { let k = 0, w = 0.5, f = 1; for (let i = 0; i < o; i++) { k += n(x * f, y * f) * w; w /= 2; f *= 2.03; } return k; };
};
export type Time = "day" | "dusk" | "night";
const SW = 2560, SH = SW / 4; // аспан суретінің ені мен көкжиегі
export const sky = (t: Time) => canvas(SW, SW / 2, (g) => {
  const S: Record<Time, [number, string][]> = {
    day: [[0, "#1f5fb4"], [0.28, "#4f93db"], [0.47, "#b9d9f2"], [0.5, "#d9e6ee"], [0.52, "#8fa08a"], [1, "#6b7a5c"]],
    dusk: [[0, "#14234d"], [0.25, "#2c4680"], [0.4, "#8a7ba4"], [0.47, "#f0a878"], [0.5, "#ffc58c"], [0.52, "#4b4350"], [1, "#2a2a30"]],
    night: [[0, "#030817"], [0.3, "#0a1b41"], [0.46, "#1c3a70"], [0.5, "#35548a"], [0.52, "#10151f"], [1, "#0a0d14"]],
  };
  const b = g.createLinearGradient(0, 0, 0, SW / 2); S[t].forEach(([k, c]) => b.addColorStop(k, c)); g.fillStyle = b; g.fillRect(0, 0, SW, SW / 2);
  if (t === "night") return;
  const im = g.getImageData(0, 0, SW, SH), f = noise2(11), d = im.data, C = t === "day" ? [255, 255, 255] : [255, 190, 160], D = t === "day" ? [170, 188, 212] : [104, 90, 134];
  for (let y = SH * 0.2; y < SH - 12; y++) { const el = ((SH - y) / SH) * Math.PI / 2, pr = 1 / (Math.sin(el) + 0.09), fade = Math.min(1, (y - SH * 0.2) / 90) * Math.min(1, (SH - 12 - y) / 70); for (let x = 0; x < SW; x++) { // бұлт: көкжиекке қарай жұқарады
    const a = (x / SW) * Math.PI * 2, u = Math.cos(a) * pr * 1.7 + 60, v = Math.sin(a) * pr * 1.7 + 60, n = f(u, v, 6), k = Math.min(1, Math.max(0, (n - 0.49) * 5.5)) * fade * 0.94; if (k <= 0) continue; const s = Math.min(1, Math.max(0, (n - 0.55) * 4.5)) * 0.65, i = (y * SW + x) * 4;
    for (let c = 0; c < 3; c++) d[i + c] = d[i + c] * (1 - k) + (C[c] * (1 - s) + D[c] * s) * k; } }
  g.putImageData(im, 0, 0);
}, false);

// ---------- жинағыш: бір материалдың бөлшектері бір торға бірігеді ----------
export class Bag {
  g: Record<string, THREE.BufferGeometry[]> = {};
  add(m: string, geo: THREE.BufferGeometry, x = 0, y = 0, z = 0, ry = 0, uv = true) {
    const a = geo.index ? geo.toNonIndexed() : geo; if (ry) a.rotateY(ry); a.translate(x, y, z); if (uv) worldUV(a); (this.g[m] ??= []).push(a); return a;
  }
  box(m: string, w: number, h: number, d: number, x: number, y: number, z: number, ry = 0) { return this.add(m, new THREE.BoxGeometry(w, h, d), x, y, z, ry); }
  soft(m: string, w: number, h: number, d: number, x: number, y: number, z: number, ry = 0, r = 0.09) { return this.add(m, new RoundedBoxGeometry(w, h, d, 3, r), x, y, z, ry); }
  done(M: Record<string, THREE.Material>, shadow = true) {
    const o = new THREE.Group();
    for (const k in this.g) { const m = new THREE.Mesh(mergeGeometries(this.g[k])!, M[k]); m.castShadow = shadow && !["glass", "rail", "room"].includes(k); m.receiveShadow = k !== "glass" && k !== "room"; if (k === "glass" || k === "rail") m.renderOrder = 12; if (k === "room") m.renderOrder = 4; o.add(m); }
    return o;
  }
}
const worldUV = (g: THREE.BufferGeometry) => {
  const p = g.attributes.position, n = g.attributes.normal, u = g.attributes.uv; if (!u) return;
  for (let i = 0; i < p.count; i++) { const ax = Math.abs(n.getX(i)), ay = Math.abs(n.getY(i)), az = Math.abs(n.getZ(i)); if (ay > ax && ay > az) u.setXY(i, p.getX(i) / 2, p.getZ(i) / 2); else u.setXY(i, (ax > az ? p.getZ(i) : p.getX(i)) / 2, p.getY(i) / 2); }
};

export const materials = (h: House) => {
  const std = (o: THREE.MeshStandardMaterialParameters) => new THREE.MeshStandardMaterial(o), mat = (o: THREE.MeshLambertMaterialParameters) => new THREE.MeshLambertMaterial(o), T = { b: brick(), p: panel(), w: wood(), r: rooms(), l: leaf() };
  const M: Record<string, THREE.Material> = {
    trim: mat({ color: h.trim }), dark: std({ color: "#23262b", roughness: 0.45, metalness: 0.5 }), roof: mat({ color: "#6d6f73" }),
    glass: std({ color: "#7d8fa3", metalness: 1, roughness: 0.04, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }),
    rail: std({ color: "#bcd3de", metalness: 0.2, roughness: 0.05, transparent: true, opacity: 0.24, depthWrite: false, side: THREE.DoubleSide }),
    room: new THREE.MeshBasicMaterial({ map: T.r, vertexColors: true }), bronze: std({ color: "#a5683a", roughness: 0.42, metalness: 0.55 }), glow: new THREE.MeshBasicMaterial({ color: "#ffe6b8" }), lobby: new THREE.MeshBasicMaterial({ color: "#c98f55" }), slat: new THREE.MeshBasicMaterial({ color: "#a06a38" }), desk: new THREE.MeshBasicMaterial({ color: "#f3e3cb" }),
    deck: mat({ map: T.w, color: "#e6cdb8" }), timber: mat({ map: T.w, color: "#b08c70" }), cloth: mat({ color: "#efe9df" }), pillow: mat({ color: "#e2762f" }), stone: mat({ color: "#b9b2a8" }),
    p1: mat({ color: h.playground }), p2: mat({ color: "#33b3b5" }), p3: mat({ color: "#ffc247" }), car1: std({ color: "#dfe3e8", roughness: 0.25, metalness: 0.4 }), car2: std({ color: "#2b3a55", roughness: 0.25, metalness: 0.5 }), trunk: mat({ color: "#6a4d38" }), crane: mat({ color: "#f2b21b" }),
    leaf: new THREE.MeshLambertMaterial({ map: T.l, alphaTest: 0.45, side: THREE.DoubleSide, color: "#b4d67c" }), leaf2: new THREE.MeshLambertMaterial({ map: T.l, alphaTest: 0.45, side: THREE.DoubleSide, color: "#94c46c" }),
  };
  for (const k of ["leaf", "leaf2"]) M[k].onBeforeCompile = (s) => { s.fragmentShader = s.fragmentShader.replace("#include <normal_fragment_begin>", THREE.ShaderChunk.normal_fragment_begin.replace("gl_FrontFacing ? 1.0 : - 1.0", "1.0")); };
  h.blocks.forEach((b, i) => { M[`wall${i}`] = mat({ map: b.wall === "brick" ? T.b : T.p, color: b.color }); });
  return M;
};

// ---------- блок ----------
export type Blk = { x: number; z: number; w: number; d: number; floors: number; top: number; f: THREE.Group[]; rooms: { m: THREE.Mesh; r: number[] }[] };
const block = (i: number, h: House, x0: number, z0: number, M: Record<string, THREE.Material>): Blk => {
  const b = h.blocks[i], [nx, nz] = b.bays ?? [5, 4], W = nx * BAY, D = nz * BAY + 0.8, wall = `wall${i}`, R = rnd(101 + i * 17), root: THREE.Group[] = [], rs: Blk["rooms"] = [], x = x0 + W / 2;
  const side = (k: number) => { const n = k % 2 ? nz : nx, off = k % 2 ? W / 2 : D / 2, a = (k * Math.PI) / 2; return { n, a, put: (u: number, o: number): [number, number] => [Math.sin(a) * (off + o) + Math.cos(a) * u, Math.cos(a) * (off + o) - Math.sin(a) * u] }; };
  const facade = (g: Bag, q: Bag, ground: boolean) => {
    const hh = ground ? H0 : H, y0 = ground ? 0.25 : 0.62, y1 = ground ? hh - 0.75 : hh - 0.38, pw = ground ? 0.32 : 0.52, T = 0.42;
    for (let k = 0; k < 4; k++) { const s = side(k), B = (m: string, w: number, hy: number, d: number, u: number, y: number, o: number) => { const [px, pz] = s.put(u, o); g.box(m, w, hy, d, px, y, pz, s.a); };
      for (let j = 0; j < s.n; j++) { const u = (j - (s.n - 1) / 2) * BAY, ww = BAY - pw * 2, yc = (y0 + y1) / 2, wh = y1 - y0;
        B(wall, pw, hh, T, u - BAY / 2 + pw / 2, hh / 2, -T / 2); B(wall, pw, hh, T, u + BAY / 2 - pw / 2, hh / 2, -T / 2); B(wall, ww, y0, T, u, y0 / 2, -T / 2); B(wall, ww, hh - y1, T, u, (hh + y1) / 2, -T / 2);
        const F = 0.075; for (const e of [-1, 1]) { B("dark", F, wh, 0.1, u + e * (ww / 2 - F / 2), yc, -0.26); B("dark", ww, F, 0.1, u, yc + e * (wh / 2 - F / 2), -0.26); } B("dark", F, wh, 0.09, u + (ground ? 0 : ww * 0.17), yc, -0.26); B("trim", ww + 0.1, 0.05, 0.16, u, y0 + 0.02, 0);
        const P = (bag: Bag, m: string, w: number, hy: number, y: number, o: number) => { const [px, pz] = s.put(u, o); return bag.add(m, new THREE.PlaneGeometry(w, hy), px, y, pz, s.a, false); };
        P(g, "glass", ww, wh, yc, -0.27); const pl = P(q, "room", BAY, hh, hh / 2, -1.15), c = Math.floor(R() * 4), uv = pl.attributes.uv; for (let v = 0; v < uv.count; v++) uv.setXY(v, (c % 2) * 0.5 + uv.getX(v) * 0.5, (c >> 1) * 0.5 + uv.getY(v) * 0.5); pl.setAttribute("color", new THREE.BufferAttribute(new Float32Array(uv.count * 3).fill(1), 3));
      } }
  };
  const typ = new Bag(), balc = new Bag(); facade(typ, new Bag(), false);
  for (const k of [0, 1, 2, 3]) { const s = side(k); for (let j = 0; j < s.n; j++) if ((j + k + i) % 3 === 1) { const u = (j - (s.n - 1) / 2) * BAY, B = (m: string, w: number, hy: number, d: number, du: number, y: number, o: number) => { const [px, pz] = s.put(u + du, o); balc.box(m, w, hy, d, px, y, pz, s.a); };
    B("trim", BAY - 0.3, 0.16, 1.35, 0, 0.02, 0.67); B("rail", BAY - 0.36, 0.95, 0.03, 0, 0.58, 1.3); for (const e of [-1, 1]) { B("rail", 0.03, 0.95, 1.28, e * (BAY / 2 - 0.19), 0.58, 0.66); B("dark", 0.05, 0.05, 1.32, e * (BAY / 2 - 0.19), 1.08, 0.66); } B("dark", BAY - 0.3, 0.05, 0.06, 0, 1.08, 1.3); } }
  const typG = typ.done(M), balG = balc.done(M);
  for (let f = 0; f <= b.floors; f++) {
    const G = new THREE.Group(), y = f === 0 ? 0 : H0 + (f - 1) * H; G.userData.y = y; G.position.set(x, y, z0);
    if (f < b.floors) {
      const g = new Bag(), q = new Bag(); if (f === 0) facade(g, q, true); else facade(new Bag(), q, false);
      if (f === 0) g.box("trim", W + 0.5, 0.3, D + 0.5, 0, H0 - 0.15, 0); else { G.add(...typG.clone().children); if (f > 1) G.add(...balG.clone().children); if (f % 3 === 0) g.box("trim", W + 0.24, 0.34, D + 0.24, 0, 0, 0); }
      g.box("roof", W - 0.9, 0.2, D - 0.9, 0, (f ? H : H0) - 0.1, 0);
      const rm = q.done(M, false).children[0] as THREE.Mesh; rs.push({ m: rm, r: Array.from({ length: rm.geometry.attributes.position.count / 6 }, () => R()) });
      G.add(...g.done(M).children, rm);
    } else {
      const g = new Bag(), p = 1.05; for (const e of [-1, 1]) { g.box(wall, W, p, 0.35, 0, p / 2, e * (D / 2 - 0.175)); g.box(wall, 0.35, p, D - 0.7, e * (W / 2 - 0.175), p / 2, 0); g.box("trim", W + 0.16, 0.12, 0.5, 0, p + 0.06, e * (D / 2 - 0.18)); g.box("trim", 0.5, 0.12, D - 0.6, e * (W / 2 - 0.18), p + 0.06, 0); }
      g.box("roof", W - 0.7, 0.16, D - 0.7, 0, 0.08, 0); G.add(...g.done(M).children);
    }
    root.push(G);
  }
  return { x, z: z0, w: W, d: D, floors: b.floors, top: H0 + (b.floors - 1) * H, f: root, rooms: rs };
};

// ---------- ағаш ----------
const treeGeo = (seed: number, R0: number, hy: number) => {
  const r = rnd(seed), L: THREE.BufferGeometry[] = [], blobs = Array.from({ length: 6 }, () => [(r() - 0.5) * R0 * 1.1, hy + (r() - 0.35) * R0 * 1.3, (r() - 0.5) * R0 * 1.1, R0 * (0.5 + r() * 0.35)]);
  for (const [bx, by, bz, br] of blobs) for (let i = 0; i < 44; i++) { const a = r() * 6.283, c = r() * 2 - 1, s = Math.sqrt(1 - c * c), k = br * (0.72 + r() * 0.34), n = new THREE.Vector3(Math.cos(a) * s, c, Math.sin(a) * s), q = new THREE.PlaneGeometry(1.1, 1.1); q.rotateX(r() * 6); q.rotateY(r() * 6); q.rotateZ(r() * 6); q.translate(bx + n.x * k, by + n.y * k * 0.85, bz + n.z * k); const N = q.attributes.normal; n.y += 0.35; n.normalize(); for (let v = 0; v < 4; v++) N.setXYZ(v, n.x, n.y, n.z); L.push(q); }
  return mergeGeometries(L)!;
};

// ---------- бүкіл сахна ----------
export type World = { root: THREE.Group; blk: Blk[]; low: Blk; crane: THREE.Group; swing: THREE.Object3D[]; ground: THREE.Mesh; glows: THREE.Group; bulbs: THREE.Mesh; door: THREE.Vector3; play: THREE.Vector3; sofa: THREE.Vector3; M: Record<string, THREE.Material> };
export const world = (h: House): World => {
  const M = materials(h), root = new THREE.Group(), WX = h.blocks.reduce((a, b) => a + (b.bays?.[0] ?? 5) * BAY, 0); let x = -WX / 2;
  const blk = h.blocks.map((b, i) => { const o = block(i, h, x, i === 1 ? -3 : i === 2 ? 1.5 : 0, M); x += o.w; o.f.forEach((g) => root.add(g)); return o; });
  const low = blk.reduce((a, b) => (b.floors < a.floors ? b : a)), A = blk[0], fz = A.z + A.d / 2, play = new THREE.Vector3(12, 0, fz + 21), door = new THREE.Vector3(A.x, 1.6, fz + 0.4);
  // жер: жоспар суреті
  const S = 200, px = 4096, map = canvas(px, px, (g) => {
    const r = rnd(77), k = px / S; g.fillStyle = "#6f8f46"; g.fillRect(0, 0, px, px);
    for (let i = 0; i < 90000; i++) { const v = r(); g.fillStyle = v < 0.5 ? `rgba(60,90,30,${r() * 0.32})` : `rgba(176,196,104,${r() * 0.26})`; g.fillRect(r() * px, r() * px, 2 + r() * 7, 2 + r() * 7); }
    g.setTransform(k, 0, 0, k, px / 2, px / 2);
    const pave = (X: number, Z: number, w: number, d: number, c = "#cfc4b3") => { g.fillStyle = c; g.fillRect(X, Z, w, d); g.strokeStyle = "rgba(90,76,60,.28)"; g.lineWidth = 0.035; for (let a = X; a <= X + w; a += 0.6) { g.beginPath(); g.moveTo(a, Z); g.lineTo(a, Z + d); g.stroke(); } for (let a = Z; a <= Z + d; a += 0.6) { g.beginPath(); g.moveTo(X, a); g.lineTo(X + w, a); g.stroke(); } };
    pave(-WX / 2 - 4, -14, WX + 8, fz + 19); pave(A.x - 3, fz, 6, 40); pave(-WX / 2 - 4, fz + 34, WX + 8, 3.5); g.lineWidth = 2.6; g.strokeStyle = "#cfc4b3"; g.beginPath(); g.arc(play.x, play.z, 11.5, 0, 7); g.stroke(); g.beginPath(); g.moveTo(A.x + 3, play.z); g.lineTo(play.x - 11, play.z); g.stroke();
    for (const [R1, c] of [[9, h.playground], [6, "#f1d6ae"], [2.6, h.playground]] as [number, string][]) { g.fillStyle = c; g.beginPath(); g.arc(play.x, play.z, R1, 0, 7); g.fill(); }
    for (let i = 0; i < 6000; i++) { const a = r() * 7, q = Math.sqrt(r()) * 9; g.fillStyle = `rgba(${r() < 0.5 ? "40,20,10" : "255,255,255"},.09)`; g.fillRect(play.x + Math.cos(a) * q, play.z + Math.sin(a) * q, 0.09, 0.09); }
    for (const [X, Z, w, d] of [[-100, fz + 40, 200, 11], [-WX / 2 - 22, -100, 10, 200], [WX / 2 + 12, -100, 10, 200], [-100, -34, 200, 10]]) { g.fillStyle = "#55585d"; g.fillRect(X, Z, w, d); g.strokeStyle = "#d8d2c6"; g.lineWidth = 0.35; g.strokeRect(X, Z, w, d); g.strokeStyle = "rgba(255,255,255,.75)"; g.lineWidth = 0.18; g.setLineDash([3, 4]); g.beginPath(); if (w > d) { g.moveTo(X, Z + d / 2); g.lineTo(X + w, Z + d / 2); } else { g.moveTo(X + w / 2, Z); g.lineTo(X + w / 2, Z + d); } g.stroke(); g.setLineDash([]); }
    for (const b of blk) for (let q = 0; q < 6; q++) { g.fillStyle = "rgba(20,16,12,.09)"; const e = 0.4 + q * 0.5; g.fillRect(b.x - b.w / 2 - e, b.z - b.d / 2 - e, b.w + e * 2, b.d + e * 2); }
  }, false);
  map.anisotropy = 16; const ground = new THREE.Mesh(new THREE.PlaneGeometry(S, S), new THREE.MeshLambertMaterial({ map })); ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; ground.renderOrder = 5; root.add(ground);
  const far = new THREE.Mesh(new THREE.CircleGeometry(900, 48), new THREE.MeshLambertMaterial({ color: "#73904e" })); far.rotation.x = -Math.PI / 2; far.position.y = -0.15; far.renderOrder = 6; root.add(far);
  // көрші үйлер
  const R = rnd(55), nb = new Bag(), city = canvas(256, 256, (g) => { g.fillStyle = "#d9d3ca"; g.fillRect(0, 0, 256, 256); const r = rnd(8); for (let a = 0; a < 4; a++) for (let b = 0; b < 4; b++) { g.fillStyle = r() < 0.3 ? "#a9b7c2" : "#6f8191"; g.fillRect(a * 64 + 14, b * 64 + 14, 36, 34); } });
  M.city = new THREE.MeshLambertMaterial({ map: city }); const cu = city; cu.repeat.set(0.16, 0.16);
  for (let i = 0; i < 46; i++) { const a = (i / 46) * 6.283 + R() * 0.1, d = 118 + R() * 150, X = Math.cos(a) * d, Z = Math.sin(a) * d; if (Z > 60 && Math.abs(X) < 70) continue; const hh = 14 + R() * 34; nb.box("city", 16 + R() * 26, hh, 14 + R() * 12, X, hh / 2, Z, Math.round(R() * 2) * 0.785); } root.add(nb.done(M));
  // кіреберіс
  const e = new Bag(), dx = A.x; e.box("dark", 7.4, 0.36, 3.4, dx, 3.75, fz + 1.7); e.box("bronze", 7.1, 0.06, 3.1, dx, 3.55, fz + 1.7); for (const s of [-1, 1]) { e.box("bronze", 0.28, 3.55, 0.28, dx + s * 3.3, 1.78, fz + 3); e.box("stone", 2.6, 0.7, 0.9, dx + s * 5.6, 0.35, fz + 3.1); e.box("bronze", 0.42, 3.5, 0.5, dx + s * 1.9, 1.75, fz + 0.1); }
  for (let i = 0; i < 5; i++) for (const q of [0.9, 2.4]) e.add("glow", new THREE.CylinderGeometry(0.13, 0.13, 0.05, 16), dx - 2.8 + i * 1.4, 3.51, fz + q); e.box("stone", 7.6, 0.16, 4, dx, 0.08, fz + 2); for (const s of [-0.12, 0.12]) e.box("glow", 0.05, 1.1, 0.06, dx + s, 1.35, fz - 0.12);
  // холл: ағаш қабырға, қабылдау үстелі, аспалы шамдар, қос есік
  e.box("lobby", 3.5, 3.4, 0.04, dx, 1.7, fz - 1.1); for (let i = 0; i < 13; i++) e.box("slat", 0.09, 3.4, 0.05, dx - 1.62 + i * 0.27, 1.7, fz - 1.06);
  e.box("desk", 1.9, 0.92, 0.3, dx + 0.45, 0.72, fz - 0.8); e.box("slat", 2.1, 0.07, 0.4, dx + 0.45, 1.2, fz - 0.8); e.box("glow", 1.9, 0.05, 0.32, dx + 0.45, 0.3, fz - 0.79);
  for (const k of [-0.15, 0.45, 1.05]) { e.box("dark", 0.02, 0.9, 0.02, dx + k, 2.75, fz - 0.8); e.add("glow", new THREE.SphereGeometry(0.13, 16, 12), dx + k, 2.25, fz - 0.8); }
  for (const s of [-1, 1]) { e.box("dark", 0.09, 2.5, 0.12, dx + s * 0.98, 1.42, fz - 0.2); e.box("dark", 0.09, 2.5, 0.12, dx + s * 0.05, 1.42, fz - 0.2); } e.box("dark", 2.05, 0.1, 0.12, dx, 2.7, fz - 0.2); root.add(e.done(M));
  // аула: алаң, орындық, шам
  const p = new Bag(), P = play, dome = (X: number, Z: number, r: number, m: string) => p.add(m, new THREE.SphereGeometry(r, 32, 14, 0, 6.2832, 0, 1.15), P.x + X, -r * 0.42, P.z + Z);
  dome(-5.2, -2.2, 2.4, "p2"); dome(-4.6, 2.6, 1.5, "p3"); dome(6.4, 1.6, 1.7, "p1");
  const bar = (m: string, a: THREE.Vector3, b: THREE.Vector3, r: number) => { const d = b.clone().sub(a), c = new THREE.CylinderGeometry(r, r, d.length(), 10); c.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize())); const m0 = a.clone().add(b).multiplyScalar(0.5); p.add(m, c, m0.x, m0.y, m0.z); }, V = (X: number, Y: number, Z: number) => new THREE.Vector3(P.x + X, Y, P.z + Z);
  for (const X of [0.2, 5.2]) { bar("p2", V(X, 0, 1.6), V(X, 2.9, 2.8), 0.08); bar("p2", V(X, 0, 4), V(X, 2.9, 2.8), 0.08); } bar("p2", V(0, 2.9, 2.8), V(5.4, 2.9, 2.8), 0.08);
  for (const [X, Z] of [[-0.6, -4.6], [1.2, -4.6], [-0.6, -2.8], [1.2, -2.8]]) bar("p3", V(X, 0, Z), V(X, 3.1, Z), 0.09); p.soft("p2", 2.1, 0.16, 2.1, P.x + 0.3, 1.7, P.z - 3.7); p.add("p1", new THREE.ConeGeometry(1.75, 1.1, 4, 1).rotateY(0.785), P.x + 0.3, 3.6, P.z - 3.7);
  { const s = new RoundedBoxGeometry(0.95, 0.12, 3.6, 3, 0.05); s.rotateX(0.5); p.add("p3", s, P.x + 0.3, 0.88, P.z - 1.15); for (const q of [-0.5, 0.5]) { const t = new RoundedBoxGeometry(0.08, 0.34, 3.6, 2, 0.03); t.rotateX(0.5); p.add("p3", t, P.x + 0.3 + q, 1.0, P.z - 1.15); } }
  for (const [X, Z, a] of [[A.x + 5.2, fz + 9, 1.57], [A.x + 5.2, fz + 26, 1.57], [A.x - 5.2, fz + 14, 1.57], [P.x, P.z + 13.4, 0]]) { p.soft("timber", 2.2, 0.12, 0.6, X, 0.48, Z, a, 0.04); for (const s of [-0.8, 0.8]) p.box("dark", 0.1, 0.45, 0.5, X + Math.cos(a) * s, 0.22, Z - Math.sin(a) * s, a); }
  for (const [X, Z] of [[A.x - 3.6, fz + 8], [A.x + 3.6, fz + 17], [A.x - 3.6, fz + 26], [P.x - 11, P.z + 9], [P.x + 11, P.z + 9], [P.x + 11, P.z - 9]]) { p.box("dark", 0.1, 3.8, 0.1, X, 1.9, Z); p.box("dark", 0.7, 0.08, 0.26, X + 0.25, 3.8, Z); p.box("glow", 0.5, 0.04, 0.2, X + 0.3, 3.75, Z); }
  for (const [X, Z, m, a] of [[-26, fz + 43, "car1", 0], [-4, fz + 48, "car2", 0], [20, fz + 43, "car1", 0], [WX / 2 + 15, 8, "car2", 1.57]] as [number, number, string, number][]) { p.soft(m, 4.4, 0.75, 1.8, X, 0.68, Z, a, 0.25); p.soft("dark", 2.4, 0.62, 1.6, X, 1.25, Z, a, 0.25); for (const s of [-1.4, 1.4]) for (const t of [-0.85, 0.85]) { const w = new THREE.CylinderGeometry(0.34, 0.34, 0.2, 16); w.rotateX(1.571); p.add("dark", w, X + Math.cos(a) * s + Math.sin(a) * t, 0.34, Z - Math.sin(a) * s + Math.cos(a) * t, a); } }
  root.add(p.done(M));
  const swing = [1.5, 3.8].map((X) => { const g = new THREE.Group(), b = new Bag(); g.position.set(P.x + X, 2.85, P.z + 2.8); for (const s of [-0.28, 0.28]) b.box("dark", 0.03, 2.1, 0.03, s, -1.05, 0); b.soft("p3", 0.75, 0.08, 0.34, 0, -2.1, 0, 0, 0.03); g.add(...b.done(M).children); root.add(g); return g; });
  // ағаштар мен бұталар
  const kinds = [treeGeo(3, 2.2, 5), treeGeo(19, 1.8, 4.2)], spots: [number, number, number][] = [];
  for (let i = 0; i < 8; i++) spots.push([-WX / 2 - 7 + R() * 2, fz + 3 + i * 4.6, 0.9 + R() * 0.4]); for (let i = 0; i < 7; i++) spots.push([WX / 2 + 5 + R() * 3, fz - 6 + i * 6, 0.9 + R() * 0.4]);
  for (const [X, Z] of [[A.x + 7.5, fz + 6.5], [A.x + 7, fz + 31], [A.x - 8, fz + 29], [P.x - 13.5, P.z - 8], [P.x + 14, P.z - 4], [P.x + 4, fz + 6.6], [P.x + 15, fz + 7], [A.x - 7.5, fz + 8]]) spots.push([X, Z, 0.8 + R() * 0.45]);
  for (let i = 0; i < 70; i++) { const a = R() * 6.283, d = 74 + R() * 60; if (Math.sin(a) * d > 30 && Math.abs(Math.cos(a) * d) < 75) continue; spots.push([Math.cos(a) * d, Math.sin(a) * d, 1 + R() * 0.7]); }
  const o = new THREE.Object3D(), put = (geo: THREE.BufferGeometry, m: THREE.Material, L: [number, number, number][], y = 0) => { const I = new THREE.InstancedMesh(geo, m, L.length); L.forEach(([X, Z, s], i) => { o.position.set(X, y, Z); o.rotation.set(0, i * 2.4, 0); o.scale.setScalar(s); o.updateMatrix(); I.setMatrixAt(i, o.matrix); }); I.castShadow = I.receiveShadow = true; I.frustumCulled = false; root.add(I); return I; };
  put(kinds[0], M.leaf, spots.filter((_, i) => i % 2)); put(kinds[1], M.leaf2, spots.filter((_, i) => !(i % 2))); put(new THREE.CylinderGeometry(0.09, 0.2, 5, 8).translate(0, 2.5, 0), M.trunk, spots);
  const bush: [number, number, number][] = []; for (let i = 0; i < 13; i++) bush.push([-WX / 2 + 2 + i * (WX / 13), fz + 5.6 + (R() - 0.5), 0.34]); for (let i = 0; i < 16; i++) { const a = (i / 16) * 6.283 + 0.2; bush.push([P.x + Math.cos(a) * 14, P.z + Math.sin(a) * 14, 0.3 + R() * 0.12]); }
  put(treeGeo(44, 1.6, 1.3), M.leaf, bush.filter(([X]) => Math.abs(X - A.x) > 3.6));
  // терраса
  const tb = new Bag(), t0 = low.top, L = low, sofa = new THREE.Vector3(L.x - 2.4, t0 + 0.9, L.z + 0.6), bulbs: THREE.BufferGeometry[] = [];
  if (h.terrace) { const y = t0 + 0.16; tb.box("deck", L.w - 1, 0.12, L.d - 1, L.x, y + 0.06, L.z);
    const X0 = L.x - 5, X1 = L.x + 3, Z0 = L.z - 3.4, Z1 = L.z + 3.4, py = y + 3.1; for (const X of [X0, X1]) for (const Z of [Z0, Z1]) tb.box("timber", 0.2, 3.1, 0.2, X, y + 1.55, Z); for (const Z of [Z0, Z1]) tb.box("timber", X1 - X0 + 0.8, 0.26, 0.16, L.x - 1, py, Z); for (let X = X0 - 0.2; X <= X1 + 0.2; X += 0.42) tb.box("timber", 0.08, 0.2, Z1 - Z0 + 0.9, X, py + 0.2, L.z);
    const so = (X: number, Z: number, w: number, a: number) => { const c = Math.cos(a), s = Math.sin(a), Q = (m: string, W: number, hh: number, D: number, u: number, yy: number, v: number, r = 0.1) => tb.soft(m, W, hh, D, X + c * u + s * v, y + yy, Z - s * u + c * v, a, r); Q("timber", w, 0.16, 1, 0, 0.25, 0, 0.04); const n = Math.round(w / 1); for (let i = 0; i < n; i++) { const u = -w / 2 + (i + 0.5) * (w / n); Q("cloth", w / n - 0.05, 0.28, 0.95, u, 0.46, 0); Q("cloth", w / n - 0.07, 0.52, 0.26, u, 0.8, -0.36); } Q("pillow", 0.46, 0.4, 0.17, -w / 2 + 0.4, 0.82, -0.12, 0.07); };
    so(L.x - 1, L.z - 2.4, 3.6, 0); so(L.x - 4, L.z + 0.2, 2.6, Math.PI / 2); so(L.x + 1.8, L.z + 0.4, 1.1, -Math.PI / 2); tb.soft("timber", 1.7, 0.1, 0.95, L.x - 1.1, y + 0.5, L.z, 0, 0.03); for (const a of [-0.65, 0.65]) tb.box("dark", 0.08, 0.36, 0.7, L.x - 1.1 + a, y + 0.3, L.z);
    for (const [a, b] of [[-1.4, 0.1], [-0.8, -0.15]]) tb.add("p1", new THREE.CylinderGeometry(0.06, 0.05, 0.13, 14), L.x + a, y + 0.62, L.z + b); tb.box("stone", L.w - 2.4, 0.7, 0.7, L.x, y + 0.42, L.z - L.d / 2 + 1);
    for (let k = 0; k < 4; k++) { const Z = Z0 + (k / 3) * (Z1 - Z0); for (let i = 0; i <= 14; i++) { const u = i / 14, s = new THREE.SphereGeometry(0.038, 10, 8); s.translate(X0 + (X1 - X0) * u, py - 0.12 - Math.sin(((u * 3) % 1) * Math.PI) * 0.34, Z); bulbs.push(s); } }
    const pots = put(treeGeo(61, 1.4, 1), M.leaf2, Array.from({ length: Math.floor((L.w - 3) / 1.1) }, (_, i) => [L.x - L.w / 2 + 1.9 + i * 1.1, L.z - L.d / 2 + 1, 0.34] as [number, number, number]), y + 0.6); pots.userData.deck = true;
  } else tb.box("roof", 4, 2.2, 3, L.x, t0 + 1.2, L.z);
  for (const b of blk) if (b !== low) { tb.box("trim", 5.5, 2.6, 4.2, b.x - 1, b.top + 1.4, b.z); tb.box("dark", 1.4, 1.1, 1.4, b.x + 4, b.top + 0.7, b.z + 1.5); }
  const deck = tb.done(M), top = blk.map((b) => b.f[b.f.length - 1]); void top; deck.userData.deck = true; root.add(deck);
  const bulb = new THREE.Mesh(bulbs.length ? mergeGeometries(bulbs)! : new THREE.SphereGeometry(0.01), new THREE.MeshBasicMaterial({ color: "#ffdf9e" })); root.add(bulb); bulb.userData.deck = true;
  // түнгі жарық дақтары
  const glows = new THREE.Group(), rad = canvas(128, 128, (g) => { const q = g.createRadialGradient(64, 64, 2, 64, 64, 64); q.addColorStop(0, "rgba(255,196,120,.9)"); q.addColorStop(0.4, "rgba(255,170,90,.32)"); q.addColorStop(1, "rgba(255,150,70,0)"); g.fillStyle = q; g.fillRect(0, 0, 128, 128); }, false), gm = new THREE.MeshBasicMaterial({ map: rad, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false });
  const gl = (X: number, Z: number, w: number, d: number, y = 0.05) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), gm); m.rotation.x = -Math.PI / 2; m.position.set(X, y, Z); m.renderOrder = 11; glows.add(m); };
  for (const b of blk) gl(b.x, b.z + b.d / 2 + 1.5, b.w * 1.5, 15); gl(dx, fz + 3, 13, 13); for (const [X, Z] of [[A.x - 3.3, fz + 8], [A.x + 3.9, fz + 17], [A.x - 3.3, fz + 26], [P.x - 10.7, P.z + 9], [P.x + 11.3, P.z + 9], [P.x + 11.3, P.z - 9]]) gl(X, Z, 11, 11); if (h.terrace) gl(L.x - 1, L.z, 13, 11, t0 + 0.31); root.add(glows);
  // кран
  const cr = new Bag(), cx = WX / 2 + 4, cz = -9, ch = Math.max(...blk.map((b) => b.top)) + 9, lat = (n: number, step: number, f: (i: number) => void) => { for (let i = 0; i < n; i++) f(i * step); };
  for (const a of [-0.8, 0.8]) for (const b of [-0.8, 0.8]) cr.box("crane", 0.2, ch, 0.2, cx + a, ch / 2, cz + b); lat(Math.floor(ch / 1.6), 1.6, (y) => { for (const s of [-0.8, 0.8]) { const g = new THREE.BoxGeometry(0.12, 2.25, 0.12); g.rotateZ(0.785 * Math.sign(((y / 1.6) % 2) - 0.5)); cr.add("crane", g, cx, y + 0.8, cz + s); const q = new THREE.BoxGeometry(0.12, 2.25, 0.12); q.rotateX(0.785 * Math.sign(((y / 1.6) % 2) - 0.5)); cr.add("crane", q, cx + s, y + 0.8, cz); } });
  const crane = new THREE.Group(), arm = new Bag(); for (const [y, z] of [[0, -0.6], [0, 0.6], [1.3, 0]]) arm.box("crane", 52, 0.18, 0.18, -15, y, z); lat(32, 1.6, (u) => { for (const z of [-0.3, 0.3]) { const g = new THREE.BoxGeometry(0.1, 1.9, 0.1); g.rotateZ(0.72 * Math.sign(((u / 1.6) % 2) - 0.5)); arm.add("crane", g, -40 + u, 0.65, z); } }); arm.box("stone", 3.4, 2.4, 1.8, 9.5, -0.9, 0); arm.box("trim", 1.8, 2, 1.8, -1.6, -1.3, 1); const am = arm.done(M); am.position.set(cx, ch, cz); am.name = "arm"; crane.add(cr.done(M), am); root.add(crane);
  return { root, blk, low, crane, swing, ground, glows, bulbs: bulb, door, play, sofa, M };
};
