// 3D ЖИНАЛУ: кез келген зат бөлшектен жиналады. Зат файлы (Dron.tsx сияқты) PARTS береді, қалғанын осы файл істейді:
// ілмек (дайын зат → бөлшектеп шашылады) → бөлшектер бір-бірлеп келіп орнына түседі → финал (айналады).
import React from "react";
import * as THREE from "three";
import { mergeVertices, toCreasedNormals } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { AbsoluteFill, Sequence, continueRender, delayRender, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Audio } from "@remotion/media";
import { FONT, INSTAGRAM, lin, mix, pop, ramp } from "../ui";

export type V3 = [number, number, number];
/** бір бөлшек: бірнеше данасы болса (4 қозғалтқыш) items-ке бәрін сал */
export type Part = {
  name: string;            // қазақша атауы
  note: string;            // бір жолдық түсініктеме
  items: { obj: () => THREE.Object3D; at: V3; from: V3 }[]; // at — орны, from — қай жақтан келеді (орнынан ауытқу)
  anchor: V3;              // көрсеткі ұшы (жиналған орны бойынша)
  side: "l" | "r";         // жазу қай жақта
  cam: Cam;                // осы бөлшектегі камера
};
/** az — айналу бұрышы (градус), el — биіктік бұрышы, d — қашықтық, y — қарайтын биіктік */
export type Cam = { az: number; el: number; d: number; y: number };
export type Model = {
  title: [string, string];       // ілмек: ақ/қара жол + түсті жол
  done: [string, string];        // финал жазуы
  parts: Part[];
  hero: Cam; final: Cam;         // ілмек пен финалдағы камера
  ground: number;                // еденнің биіктігі
  accent: string; bg: [string, string]; ink: string;
  spread?: number;               // ілмекте бөлшектер қаншалық ашылады (әдепкі 1.2)
  spin?: number;                 // ұшып келгенде айналуы: 1 — кәдімгі, 0 — айналмайды (үлкен, жазық бөлшекке)
  hook?: number; step?: number; end?: number;   // секунд: ілмек, бір бөлшек, финал
  live?: (o: { root: THREE.Group; part: (i: number) => THREE.Object3D[]; T: number; run: number }) => void; // қосымша қозғалыс (қалақ айналуы т.б.), run: 0..1 — қосылу деңгейі
  sfx?: (t: { final: number; dur: number }) => Sfx[];
};
export type Sfx = [number, string, number];

export const times = (m: Model) => {
  const hook = m.hook ?? 3.4, step = m.step ?? 2.2, end = m.end ?? 4.6, n = m.parts.length;
  return { hook, step, n, start: (i: number) => hook + i * step, final: hook + n * step, dur: hook + n * step + end };
};
const smooth = (x: number) => x * x * (3 - 2 * x);
const HIT = 1.15;                // бөлшек басталғаннан кейін неше секундта орнына түседі
const camAt = (m: Model, T: number): Cam => {
  const t = times(m);
  const keys: [number, Cam][] = [[0, m.hero], [t.hook - 0.5, { ...m.hero, az: m.hero.az + 14, d: m.hero.d * 0.97 }]];
  m.parts.forEach((p, i) => { keys.push([t.start(i) + 0.55, p.cam], [t.start(i) + t.step - 0.25, { ...p.cam, az: p.cam.az + 7, d: p.cam.d * 0.965 }]); });
  keys.push([t.final + 0.9, m.final], [t.dur, { ...m.final, az: m.final.az + 40 }]);
  let k = 0;
  while (k < keys.length - 2 && T > keys[k + 1][0]) k++;
  const [a, A] = keys[k], [b, B] = keys[k + 1], x = lin(T, a, b), e = b - a > 1.5 ? x : smooth(x);
  return { az: mix(A.az, B.az, e), el: mix(A.el, B.el, e), d: mix(A.d, B.d, e), y: mix(A.y, B.y, e) };
};
const FOV = 30, ASPECT = 1080 / 1920;
const setCam = (c: THREE.PerspectiveCamera, m: Model, T: number) => {
  const k = camAt(m, T), az = (k.az * Math.PI) / 180, el = (k.el * Math.PI) / 180;
  c.position.set(Math.sin(az) * Math.cos(el) * k.d, k.y + Math.sin(el) * k.d, Math.cos(az) * Math.cos(el) * k.d);
  // орнына түскен сәттегі жеңіл діріл
  const t = times(m), i = Math.floor((T - t.hook) / t.step);
  if (i >= 0 && i < t.n) { const q = T - t.start(i) - HIT; if (q > 0 && q < 0.3) c.position.y += Math.sin(q * 60) * 0.018 * (1 - q / 0.3); }
  c.lookAt(0, k.y, 0); c.updateProjectionMatrix(); c.updateMatrixWorld();
};
/** бөлшектің орнынан ауытқуы: 0 — орнында, 1 — қасында ілініп тұр, >1 — алыста; vis — көрінуі */
const offset = (m: Model, i: number, j: number, T: number): { k: number; spin: number; vis: boolean } => {
  const t = times(m);
  if (T < t.hook) { // ілмек: бөлшектер қабат-қабат ашылып, ауада ілініп тұрады, сосын ұшып кетеді
    const x = 1 - Math.pow(1 - lin(T, 1.2, 1.9), 3), y = lin(T, t.hook - 0.4, t.hook); return { k: x * (0.1 + ((m.spread ?? 1.2) * i) / Math.max(1, m.parts.length - 1)) + y * y * 7, spin: 0, vis: y < 1 }; }
  const q = T - t.start(i) - j * Math.min(0.07, 0.42 / m.parts[i].items.length);
  if (q < 0) return { k: 9, spin: 0, vis: false };
  if (q < 0.6) { const e = 1 - Math.pow(1 - q / 0.6, 3); return { k: mix(5, 1, e), spin: (1 - e) * 1.6, vis: true }; }
  if (q < HIT - 0.22) return { k: 1 + Math.sin((q - 0.6) * 7) * 0.03, spin: 0, vis: true };
  if (q < HIT) { const x = lin(q, HIT - 0.22, HIT); return { k: 1 - x * x * x, spin: 0, vis: true }; }
  const b = q - HIT; return { k: b < 0.25 ? 0.05 * Math.sin((b / 0.25) * Math.PI) * (1 - b / 0.25) : 0, spin: 0, vis: true };
};

type Stage = { r: THREE.WebGLRenderer; scene: THREE.Scene; cam: THREE.PerspectiveCamera; root: THREE.Group; objs: THREE.Object3D[][]; ring: THREE.Mesh };
const build = (canvas: HTMLCanvasElement, m: Model): Stage => {
  const r = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, preserveDrawingBuffer: true });
  r.setPixelRatio(1); r.setSize(1080, 1920, false);
  r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 0.96;
  r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFShadowMap;
  const scene = new THREE.Scene(), pm = new THREE.PMREMGenerator(r);
  scene.environment = pm.fromScene(new RoomEnvironment(), 0.03).texture; scene.environmentIntensity = 0.75;
  const key = new THREE.DirectionalLight("#fff4e6", 2.3); key.position.set(2.6, 5.5, 3.2); key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048); key.shadow.radius = 7; key.shadow.bias = -0.0004; key.shadow.normalBias = 0.02;
  Object.assign(key.shadow.camera, { left: -3, right: 3, top: 3, bottom: -3, near: 1, far: 14 });
  const rim = new THREE.DirectionalLight("#cfe0ff", 1.5); rim.position.set(-4, 3, -4);
  scene.add(key, rim);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), new THREE.ShadowMaterial({ opacity: 0.17 }));
  floor.rotation.x = -Math.PI / 2; floor.position.y = m.ground; floor.receiveShadow = true; scene.add(floor);
  const ring = new THREE.Mesh(new THREE.RingGeometry(0.94, 1, 96), new THREE.MeshBasicMaterial({ color: m.accent, transparent: true, depthWrite: false }));
  ring.rotation.x = -Math.PI / 2; ring.position.y = m.ground + 0.004; scene.add(ring);
  const root = new THREE.Group(); scene.add(root);
  const objs = m.parts.map((p) => p.items.map((it) => {
    const g = new THREE.Group(); g.add(it.obj()); g.position.set(...it.at);
    g.traverse((o) => { if ((o as THREE.Mesh).isMesh) { o.castShadow = !o.userData.noShadow; o.receiveShadow = !o.userData.noShadow; } });
    root.add(g); return g;
  }));
  return { r, scene, cam: new THREE.PerspectiveCamera(FOV, ASPECT, 0.1, 60), root, objs, ring };
};
const draw = (s: Stage, m: Model, T: number) => {
  const t = times(m);
  m.parts.forEach((p, i) => p.items.forEach((it, j) => {
    const o = offset(m, i, j, T), g = s.objs[i][j];
    g.visible = o.vis; g.position.set(it.at[0] + it.from[0] * o.k, it.at[1] + it.from[1] * o.k, it.at[2] + it.from[2] * o.k);
    const sp = o.spin * (m.spin ?? 1); g.rotation.set(sp * 0.5, sp, sp * 0.3);
  }));
  const i = Math.floor((T - t.hook) / t.step), q = i >= 0 && i < t.n ? T - t.start(i) - HIT : -1;
  s.ring.visible = q > 0 && q < 0.6; s.ring.scale.setScalar(mix(0.6, 2.3, Math.sqrt(Math.max(0, q) / 0.6)));
  (s.ring.material as THREE.MeshBasicMaterial).opacity = 0.5 * (1 - q / 0.6);
  const run = T < t.hook ? 1 - lin(T, 0.8, 1.2) : smooth(lin(T, t.final + 0.1, t.final + 1.3));
  s.root.position.y = 0; s.root.rotation.set(0, 0, 0);
  m.live?.({ root: s.root, part: (k) => s.objs[k], T, run });
  setCam(s.cam, m, T); s.r.render(s.scene, s.cam);
};

const Canvas3D: React.FC<{ m: Model; T: number }> = ({ m, T }) => {
  const ref = React.useRef<HTMLCanvasElement>(null), st = React.useRef<Stage | null>(null);
  const [h] = React.useState(() => delayRender("3D сахна"));
  React.useLayoutEffect(() => {
    if (!ref.current) return;
    if (!st.current) st.current = build(ref.current, m);
    draw(st.current, m, T); continueRender(h);
  }, [T, m, h]);
  return <canvas ref={ref} width={1080} height={1920} style={{ position: "absolute", inset: 0 }} />;
};

// ---------- жазулар ----------
const project = (m: Model, T: number, p: V3): [number, number] => {
  const c = new THREE.PerspectiveCamera(FOV, ASPECT, 0.1, 60); setCam(c, m, T);
  const v = new THREE.Vector3(...p).project(c); return [((v.x + 1) / 2) * 1080, ((1 - v.y) / 2) * 1920];
};
const Label: React.FC<{ m: Model; i: number; T: number }> = ({ m, i, T }) => {
  const t = times(m), a = t.start(i) + 0.45, b = t.start(i) + t.step - 0.12, p = m.parts[i];
  if (T < a || T > b + 0.15) return null;
  const q = T - t.start(i), it = p.items[0], k = offset(m, i, 0, T).k;
  const [x, y] = project(m, T, [p.anchor[0] + it.from[0] * k, p.anchor[1] + it.from[1] * k, p.anchor[2] + it.from[2] * k]);
  const L = p.side === "l", lx = L ? 90 : 990, ly = 560, d = ramp(T, a, 0.45), o = 1 - lin(T, b, b + 0.15);
  const ex = L ? lx + 60 : lx - 60;
  return (
    <div style={{ opacity: o }}>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <path d={`M${ex} ${ly} L${ex} ${mix(ly, Math.max(ly + 40, y - Math.abs(x - ex) * 0.4), d)} L${mix(ex, x, d)} ${mix(ly, y, d)}`} fill="none" stroke={m.accent} strokeWidth={6} strokeLinejoin="round" strokeLinecap="round" />
        <circle cx={x} cy={y} r={13 * pop(T, a + 0.3, 0.3)} fill="#fff" stroke={m.accent} strokeWidth={7} />
        {q > HIT && q < HIT + 0.4 ? <circle cx={x} cy={y} r={mix(16, 90, (q - HIT) / 0.4)} fill="none" stroke={m.accent} strokeWidth={6} opacity={1 - (q - HIT) / 0.4} /> : null}
      </svg>
      <div style={{ position: "absolute", top: ly - 230, [L ? "left" : "right"]: 60, maxWidth: 880, background: "#fff", borderRadius: 44, padding: "30px 44px 32px", boxShadow: "0 24px 60px rgba(20,20,30,.16)", display: "flex", gap: 30, alignItems: "center", transform: `translateY(${mix(-50, 0, pop(T, a, 0.5))}px) scale(${mix(0.85, 1, pop(T, a, 0.5))})`, opacity: ramp(T, a, 0.2) }}>
        <div style={{ width: 104, height: 104, borderRadius: 32, background: m.accent, color: "#fff", fontSize: 62, fontWeight: 900, display: "grid", placeItems: "center", flex: "none" }}>{i + 1}</div>
        <div><div style={{ fontSize: 74, fontWeight: 900, letterSpacing: -3, lineHeight: 1.05, color: "#151515" }}>{p.name}</div><div style={{ fontSize: 42, fontWeight: 600, whiteSpace: "nowrap", color: "#66666c", marginTop: 8 }}>{p.note}</div></div>
      </div>
    </div>
  );
};
const Big: React.FC<{ T: number; a: number; b: number; l: [string, string]; m: Model }> = ({ T, a, b, l, m }) => {
  if (T < a || T > b) return null;
  return (
    <div style={{ position: "absolute", left: 40, right: 40, top: 250, textAlign: "center", fontSize: 132, fontWeight: 900, letterSpacing: -6, lineHeight: 1.03, color: m.ink, opacity: 1 - lin(T, b - 0.3, b) }}>
      {l.map((x, i) => <div key={i} style={{ color: i ? m.accent : m.ink, opacity: a ? ramp(T, a + i * 0.22, 0.25) : 1, transform: `translateY(${a ? mix(70, 0, pop(T, a + i * 0.22, 0.5)) : 0}px)` }}>{x}</div>)}
    </div>
  );
};

export const Assembly: React.FC<{ m: Model; still?: boolean }> = ({ m, still }) => {
  const { fps } = useVideoConfig(), now = useFrameTime(), T = still ? 0.6 : now, t = times(m);
  const n = Math.max(0, Math.min(t.n, Math.floor((T - t.hook - HIT) / t.step) + 1));
  const sfx: Sfx[] = [
    [1.15, "whoosh", 0.45], [t.hook - 0.45, "whip", 0.45],
    ...m.parts.flatMap((_, i): Sfx[] => [[t.start(i), "whoosh", 0.32], [t.start(i) + HIT - 0.03, "snap", 0.75]]),
    [t.final + 0.2, "ding", 0.4], ...(m.sfx?.({ final: t.final, dur: t.dur }) ?? []),
  ];
  return (
    <AbsoluteFill style={{ background: `radial-gradient(ellipse 95% 60% at 50% 52%, ${m.bg[0]}, ${m.bg[1]})`, fontFamily: FONT }}>
      <Canvas3D m={m} T={T} />
      <Big T={T} a={0} b={still ? 99 : t.hook - 0.1} l={m.title} m={m} />
      {m.parts.map((_, i) => <Label key={i} m={m} i={i} T={T} />)}
      <Big T={T} a={t.final + 0.5} b={t.dur + 1} l={m.done} m={m} />
      <div style={{ position: "absolute", left: 90, right: 90, top: 1610, display: "flex", gap: 14, opacity: still ? 0 : ramp(T, t.hook, 0.4) * (1 - lin(T, t.final + 0.2, t.final + 0.6)) }}>
        {m.parts.map((_, i) => <div key={i} style={{ flex: 1, height: 16, borderRadius: 8, background: i < n ? m.accent : "rgba(20,20,30,.13)", transform: `scaleY(${1 + 0.9 * (i === n - 1 ? 1 - lin(T - t.start(i) - HIT, 0, 0.35) : 0)})` }} />)}
      </div>
      {INSTAGRAM ? <div style={{ position: "absolute", left: 0, right: 0, top: 1700, textAlign: "center", fontSize: 38, fontWeight: 600, color: "#77777c" }}>{INSTAGRAM}</div> : null}
      {still ? null : <Audio src={staticFile("music.wav")} volume={(f) => 0.42 * Math.min(1, Math.max(0, (t.dur - f / fps) / 1.2))} />}
      {still ? null : sfx.map(([s, f, v], i) => <Sequence key={i} from={Math.max(0, Math.round(s * fps))} durationInFrames={Math.round((f === "motor" ? 5 : 1.6) * fps)} layout="none"><Audio src={staticFile(`sfx/${f}.wav`)} volume={v} /></Sequence>)}
    </AbsoluteFill>
  );
};
const useFrameTime = () => useCurrentFrame() / useVideoConfig().fps;

// ---------- бөлшек құрастыруға көмек ----------
export const std = (color: string, rough = 0.5, metal = 0, x: THREE.MeshPhysicalMaterialParameters = {}) => new THREE.MeshPhysicalMaterial({ color, roughness: rough, metalness: metal, ...x });
/** бірнеше денені бір топқа жинау */
export const group = (...o: THREE.Object3D[]) => { const g = new THREE.Group(); if (o.length) g.add(...o); return g; };
export const mesh = (geo: THREE.BufferGeometry, mat: THREE.Material, at: V3 = [0, 0, 0], rot: V3 = [0, 0, 0]) => { const o = new THREE.Mesh(geo, mat); o.position.set(...at); o.rotation.set(...rot); return o; };
/** айналма дене: [радиус, биіктік] нүктелері */
export const lathe = (pts: [number, number][], seg = 64) => new THREE.LatheGeometry(pts.map(([x, y]) => new THREE.Vector2(x, y)), seg);
/** жоғарыдан қарағандағы контур (x,z) → қалыңдығы h, жиегі дөңгелек дене; түбі y=0 */
export const slab = (shape: THREE.Shape, h: number, bevel = 0.02, seg = 5) => {
  const g = new THREE.ExtrudeGeometry(shape, { depth: Math.max(0.001, h - bevel * 2), bevelEnabled: bevel > 0, bevelSize: bevel, bevelThickness: bevel, bevelSegments: seg, curveSegments: 32 });
  g.rotateX(-Math.PI / 2); g.translate(0, bevel, 0); g.deleteAttribute("uv"); g.deleteAttribute("normal"); return toCreasedNormals(mergeVertices(g, 1e-4), 0.7);
};
/** таспа-таяқ: нүктелер бойымен жүретін жалпақ дене. n — сыртқа қараған бағыт, w — ені, th — қалыңдығы (нүкте бойынша өзгере алады) */
export const strip = (pts: THREE.Vector3[], n: (p: THREE.Vector3, i: number) => THREE.Vector3, w: number | ((u: number) => number), th: number | ((u: number) => number)) => {
  const pos: number[] = [], uv: number[] = [], idx: number[] = [], L = pts.length - 1, val = (v: number | ((u: number) => number), u: number) => (typeof v === "number" ? v : v(u));
  let len = 0;
  // төрт бет бөлек: жиегі айқын көрінсін
  const ring = pts.map((p, i) => {
    if (i) len += p.distanceTo(pts[i - 1]);
    const t = pts[Math.min(L, i + 1)].clone().sub(pts[Math.max(0, i - 1)]).normalize(), up = n(p, i).clone().normalize(), sd = t.clone().cross(up).normalize(), o = sd.clone().cross(t).normalize(), u = i / L, a = val(w, u) / 2, b = val(th, u) / 2;
    const c = (x: number, y: number) => p.clone().addScaledVector(sd, x * a).addScaledVector(o, y * b);
    return { c: [c(-1, 1), c(1, 1), c(1, -1), c(-1, -1)], len };
  });
  for (let f = 0; f < 4; f++) { const b0 = pos.length / 3; ring.forEach((q) => { const A = q.c[f], B = q.c[(f + 1) % 4]; pos.push(A.x, A.y, A.z, B.x, B.y, B.z); uv.push(q.len, 0, q.len, 1); }); for (let i = 0; i < L; i++) { const k = b0 + i * 2; idx.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); } }
  [0, L].forEach((i) => { const b0 = pos.length / 3; ring[i].c.forEach((v) => { pos.push(v.x, v.y, v.z); uv.push(0, 0); }); idx.push(b0, b0 + 1, b0 + 2, b0, b0 + 2, b0 + 3); });
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); return g;
};
/** бір текстураны бірнеше бөлшек ортақ қолдансын: ауыр суретті бір рет сал */
export const once = <T,>(f: () => T) => { let v: T | undefined; return () => (v ??= f()); };
/** жазуы/суреті бар текстура */
export const tex = (w: number, h: number, f: (g: CanvasRenderingContext2D) => void) => {
  const c = document.createElement("canvas"); c.width = w; c.height = h; f(c.getContext("2d")!);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
};
