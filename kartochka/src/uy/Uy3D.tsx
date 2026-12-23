// 3D үйдің түсірілімдері: камера, күн, түн, қабаттардың тұрғызылуы. Бір WebGL сахна барлық кадрға ортақ.
import React from "react";
import * as THREE from "three";
import { continueRender, delayRender } from "remotion";
import { House, Time, World, sky, world } from "./house";

/** fly — биіктен; build — қабаттар тұрғызылады; door — кіреберіс; roof — шатырдағы терраса; yard — балалар алаңы; rise — қасбетті бойлай көтерілу; night — шамдар жанады */
export type View = "fly" | "build" | "door" | "roof" | "yard" | "rise" | "night";
type V = [number, number, number];
type Shot3 = { time: Time; fov: number; a: [V, V]; b: [V, V]; box: [V, number]; lit: [number, number] }; // a → b: [камера, қарайтын нүкте]; box — көлеңке аймағы; lit — жанған терезелер үлесі
const io = (x: number) => { const k = Math.min(1, Math.max(0, x)); return k * k * (3 - 2 * k); };
const mix = (a: number, b: number, k: number) => a + (b - a) * k;

const shots = (w: World): Record<View, Shot3> => {
  const A = w.blk[0], L = w.low, P = w.play, D = w.door, top = Math.max(...w.blk.map((b) => b.top)), k = top / 48, q = Math.min(1.3, Math.max(0.62, k, w.blk.reduce((a, b) => a + b.w, 0) / 56)), fz = A.z + A.d / 2, S = w.sofa;
  return {
    fly: { time: "day", fov: 44, a: [[-78 * q, 84 * q + 14 * k, 128 * q], [1, 12 * k, 8]], b: [[-34 * q, 62 * q + 12 * k, 122 * q], [2, 14 * k, 8]], box: [[0, 10, 6], 62], lit: [0.12, 0.12] },
    build: { time: "day", fov: 54, a: [[-42 * q, 3.4, 98 * q], [1, 44 * q, 0]], b: [[-32 * q, 4.5, 93 * q], [1, 44 * q, 0]], box: [[0, 14, 6], 62], lit: [0, 0] },
    door: { time: "dusk", fov: 46, a: [[D.x + 8, 2.6, fz + 21], [D.x + 0.2, 1.6, fz]], b: [[D.x + 4.4, 2, fz + 14], [D.x, 0.7, fz]], box: [[D.x, 5, fz + 4], 22], lit: [0.7, 0.7] },
    roof: { time: "dusk", fov: 62, a: [[S.x + 10.2, S.y + 1.9, S.z + 1.5], [S.x - 0.6, S.y + 0.1, S.z - 1.2]], b: [[S.x + 7.9, S.y + 1.4, S.z + 1.1], [S.x - 0.6, S.y - 0.1, S.z - 1.2]], box: [[L.x, L.top, L.z], 18], lit: [0.55, 0.55] },
    yard: { time: "day", fov: 50, a: [[P.x - 13, 7, P.z + 18], [P.x + 0.6, 0.6, P.z - 1]], b: [[P.x - 5, 5, P.z + 18.5], [P.x + 0.8, 0.9, P.z - 1]], box: [[P.x, 4, P.z], 26], lit: [0.1, 0.1] },
    rise: { time: "dusk", fov: 50, a: [[A.x - 34, 8, fz + 44], [A.x + 9, 19 * k, 0]], b: [[A.x - 26, 36 * k, fz + 50], [A.x + 11, 25 * k, 0]], box: [[0, 14, 6], 60], lit: [0.35, 0.6] },
    night: { time: "night", fov: 50, a: [[-24 * q, 6, 86 * q], [0, 24 * q, 0]], b: [[-16 * q, 9, 100 * q], [1, 23 * q, 0]], box: [[0, 14, 6], 60], lit: [0.02, 0.78] },
  };
};

// жылдамдық: 3D сәл кіші өлшеммен салынып, үлкейтіледі; көлеңке 4 нүктеден алынады
const RW = 864, RH = 1536;
THREE.ShaderChunk.shadowmap_pars_fragment = THREE.ShaderChunk.shadowmap_pars_fragment.replace(/#elif defined\( SHADOWMAP_TYPE_PCF_SOFT \)[\s\S]*?#elif defined\( SHADOWMAP_TYPE_VSM \)/, `#elif defined( SHADOWMAP_TYPE_PCF_SOFT )
			vec2 tx = vec2( 1.0 ) / shadowMapSize, uu = shadowCoord.xy * shadowMapSize - 0.5, ff = fract( uu ), bb = ( floor( uu ) + 0.5 ) * tx;
			shadow = mix( mix( texture2DCompare( shadowMap, bb, shadowCoord.z ), texture2DCompare( shadowMap, bb + vec2( tx.x, 0.0 ), shadowCoord.z ), ff.x ), mix( texture2DCompare( shadowMap, bb + vec2( 0.0, tx.y ), shadowCoord.z ), texture2DCompare( shadowMap, bb + tx, shadowCoord.z ), ff.x ), ff.y );
		#elif defined( SHADOWMAP_TYPE_VSM )`);

type Stage = { r: THREE.WebGLRenderer; scene: THREE.Scene; cam: THREE.PerspectiveCamera; w: World; sh: Record<View, Shot3>; sun: THREE.DirectionalLight; hemi: THREE.HemisphereLight; dome: THREE.Mesh; sky: Record<Time, THREE.Texture>; env: Record<Time, THREE.Texture>; key: string; lit: string; last: string };
let stage: Stage | null = null;
const LIGHT: Record<Time, { sun: string; i: number; dir: V; env: number; hemi: [string, string, number]; exp: number; fog: string; room: number }> = {
  day: { sun: "#fff0d8", i: 3.3, dir: [-0.62, 0.92, 0.78], env: 0.75, hemi: ["#e4efff", "#a3a583", 1.55], exp: 0.92, fog: "#c3d8ea", room: 0.34 },
  dusk: { sun: "#ffc9a0", i: 1.5, dir: [-0.8, 0.5, 0.75], env: 1.15, hemi: ["#cdd3ee", "#a8948a", 2.2], exp: 1.12, fog: "#b7a3b4", room: 0.52 },
  night: { sun: "#9db8ff", i: 0.75, dir: [0.6, 0.8, 0.8], env: 1.5, hemi: ["#5f80cc", "#454050", 2], exp: 1.2, fog: "#1a2f58", room: 0.74 },
};
const setup = (h: House): Stage => {
  const r = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true }); r.setPixelRatio(1); r.setSize(RW, RH, false);
  r.toneMapping = THREE.ACESFilmicToneMapping; r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap; r.shadowMap.autoUpdate = false;
  const scene = new THREE.Scene(), w = world(h), pm = new THREE.PMREMGenerator(r), S = {} as Stage["sky"], E = {} as Stage["env"];
  (["day", "dusk", "night"] as Time[]).forEach((t) => { S[t] = sky(t); S[t].mapping = THREE.EquirectangularReflectionMapping; E[t] = pm.fromEquirectangular(S[t]).texture; });
  const sun = new THREE.DirectionalLight(); sun.castShadow = true; sun.shadow.mapSize.set(2560, 2560); sun.shadow.bias = -0.0003; sun.shadow.normalBias = 0.06; sun.shadow.radius = 3; const hemi = new THREE.HemisphereLight();
  const dome = new THREE.Mesh(new THREE.SphereGeometry(1000, 48, 32), new THREE.MeshBasicMaterial({ side: THREE.BackSide, fog: false, toneMapped: false }));
  { const q: number[] = [], z = (i: number, k: number) => { const v = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453; return v - Math.floor(v); }; for (let i = 0; i < 1400; i++) { const a = z(i, 1) * 6.283, y = 0.08 + z(i, 2) * 0.9, c = Math.sqrt(1 - y * y); q.push(Math.cos(a) * c * 980, y * 980, Math.sin(a) * c * 980); } const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(q, 3)); const st = new THREE.Points(g, new THREE.PointsMaterial({ color: "#cfdcff", size: 3, sizeAttenuation: false, fog: false, transparent: true, opacity: 0.75 })); st.name = "stars"; scene.add(st); }
  dome.renderOrder = 9; scene.add(sun, sun.target, hemi, dome, w.root); // алысы соңынан салынады: жабылып қалған нүкте есептелмейді
  scene.fog = new THREE.Fog("#fff", 170, 620);
  return { r, scene, cam: new THREE.PerspectiveCamera(40, 1080 / 1920, 0.2, 2200), w, sh: shots(w), sun, hemi, dome, sky: S, env: E, key: "", lit: "", last: "" };
};
const setCam = (c: THREE.PerspectiveCamera, s: Shot3, p: number) => {
  const k = mix(p, io(p), 0.35), q = (i: 0 | 1, j: number) => mix(s.a[i][j], s.b[i][j], k);
  c.fov = s.fov; c.position.set(q(0, 0), q(0, 1), q(0, 2)); c.lookAt(q(1, 0), q(1, 1), q(1, 2)); c.updateProjectionMatrix(); c.updateMatrixWorld();
};
/** қабаттың құлап түсуі: q — басталғаннан бергі секунд */
const fall = (q: number) => (q < 0 ? null : q < 0.42 ? 26 * Math.pow(1 - q / 0.42, 2.2) : q < 0.6 ? 0.35 * Math.sin(((q - 0.42) / 0.18) * Math.PI) : 0);
export const BUILD = 2.5; // қабаттар осынша секундта тұрғызылады
const render = (st: Stage, v: View, t: number, p: number) => {
  const id = `${v}|${t}|${p}`; if (id === st.last) return; st.last = id; // ауысуда бір кадр бірнеше рет салынбасын
  const { w, r, scene } = st, s = st.sh[v], L = LIGHT[s.time], growing = v === "build", key = growing ? `build${t}` : v;
  if (key !== st.key) {
    const mx = Math.max(...w.blk.map((b) => b.floors));
    w.blk.forEach((b, i) => b.f.forEach((g, f) => { const y = growing ? fall(t - 0.05 - i * 0.07 - (f / mx) * (BUILD - 0.65)) : 0; g.visible = y !== null; g.position.y = g.userData.y + (y ?? 0); }));
    const roofOn = !growing || t > BUILD + 0.1; w.root.children.forEach((o) => { if (o.userData.deck) o.visible = roofOn; });
    w.crane.visible = growing; const arm = w.crane.getObjectByName("arm"); if (arm) arm.rotation.y = -0.5 + t * 0.12;
    scene.environment = st.env[s.time]; scene.environmentIntensity = L.env; (st.dome.material as THREE.MeshBasicMaterial).map = st.sky[s.time]; (st.dome.material as THREE.MeshBasicMaterial).needsUpdate = true; (scene.fog as THREE.Fog).color.set(L.fog);
    st.sun.color.set(L.sun); st.sun.intensity = L.i; st.hemi.color.set(L.hemi[0]); st.hemi.groundColor.set(L.hemi[1]); st.hemi.intensity = L.hemi[2]; r.toneMappingExposure = L.exp;
    const [c, R] = s.box, d = new THREE.Vector3(...L.dir).normalize().multiplyScalar(140); st.sun.target.position.set(...c); st.sun.position.set(...c).add(d); st.sun.target.updateMatrixWorld(); Object.assign(st.sun.shadow.camera, { left: -R, right: R, top: R, bottom: -R, near: 10, far: 300 }); st.sun.shadow.camera.updateProjectionMatrix(); st.sun.shadow.normalBias = R / 900;
    w.glows.visible = s.time !== "day"; scene.getObjectByName("stars")!.visible = s.time === "night"; (w.glows.children[0] as THREE.Mesh<THREE.PlaneGeometry, THREE.MeshBasicMaterial>).material.opacity = s.time === "night" ? 0.75 : 0.42; w.bulbs.visible = w.bulbs.visible && s.time !== "day";
    const gm = w.M.glass as THREE.MeshStandardMaterial; gm.envMap = st.env[s.time]; gm.envMapIntensity = s.time === "day" ? 0.8 : s.time === "dusk" ? 0.6 : 0.3;
    r.shadowMap.needsUpdate = true; st.key = key;
  }
  // терезелер
  const k = v === "night" ? mix(s.lit[0], s.lit[1], io((t - 0.15) / 1.9)) : mix(s.lit[0], s.lit[1], p), lk = `${v}${k.toFixed(3)}`;
  if (lk !== st.lit) {
    st.lit = lk; const on = L.room, off = s.time === "day" ? [0.13, 0.16, 0.2] : [0.05, 0.065, 0.1];
    w.blk.forEach((b) => b.rooms.forEach(({ m, r: q }, f) => { const c = m.geometry.attributes.color as THREE.BufferAttribute, a = c.array as Float32Array; q.forEach((x, i) => { const lit = f === 0 ? s.time !== "day" : x < k, e = lit ? on * (0.72 + ((x * 97) % 1) * 0.42) * (f === 0 ? 0.85 : 1) : 1, col = lit ? [e, e * (0.74 + ((x * 31) % 1) * 0.14), e * (0.44 + ((x * 53) % 1) * 0.26)] : off; for (let n = 0; n < 6; n++) a.set(col, (i * 6 + n) * 3); }); c.needsUpdate = true; }));
  }
  w.swing.forEach((g, i) => { g.rotation.x = Math.sin(t * 2.6 + i * 1.7) * 0.42; });
  setCam(st.cam, s, p); r.render(scene, st.cam);
};
/** 3D нүктенің кадрдағы орны (көрсеткі үшін) */
export const spot = (h: House, v: View, p: number): [number, number] | null => {
  stage ??= setup(h); const w = stage.w, at = v === "door" ? w.door : v === "roof" ? w.sofa : v === "yard" ? w.play.clone().add(new THREE.Vector3(0.3, 2.6, -3.7)) : null; if (!at) return null;
  const c = new THREE.PerspectiveCamera(40, 1080 / 1920, 0.2, 2200); setCam(c, stage.sh[v], p); const q = at.clone().project(c); return [((q.x + 1) / 2) * 1080, ((1 - q.y) / 2) * 1920];
};
export const Uy3D: React.FC<{ house: House; view: View; t: number; p: number }> = ({ house, view, t, p }) => {
  const ref = React.useRef<HTMLCanvasElement>(null), glow = React.useRef<HTMLCanvasElement>(null), [h] = React.useState(() => delayRender("3D үй", { timeoutInMilliseconds: 110000 })), dark = view !== "fly" && view !== "build" && view !== "yard";
  React.useLayoutEffect(() => {
    stage ??= setup(house); render(stage, view, Math.max(0, t), Math.min(1, Math.max(0, p)));
    const c = ref.current!.getContext("2d")!; c.imageSmoothingQuality = "high"; c.drawImage(stage.r.domElement, 0, 0, 1080, 1920); const g = glow.current?.getContext("2d"); if (g) g.drawImage(stage.r.domElement, 0, 0, 270, 480);
    continueRender(h);
  }, [house, view, t, p, h]);
  const full: React.CSSProperties = { position: "absolute", inset: 0, width: "100%", height: "100%" };
  return <><canvas ref={ref} width={1080} height={1920} style={full} />{dark ? <canvas ref={glow} width={270} height={480} style={{ ...full, filter: "brightness(.62) contrast(2.1) blur(20px)", mixBlendMode: "screen", opacity: 0.5 }} /> : null}</>;
};
