// ДРОН: 7 бөлшек. Жаңа зат керек болса, осы файлды үлгі етіп ал: PARTS-ты ауыстыр, engine.tsx-ке тиіспе.
// Өлшем: зат шамамен 2.5 бірлік ен; y — жоғары, +z — алды.
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { Model, V3, group, lathe, mesh, slab, std, tex } from "./engine";

const ACC = "#D97757";
const DARK = () => std("#2b2d33", 0.42, 0.25, { clearcoat: 0.5, clearcoatRoughness: 0.35 });
const BLACK = () => std("#121316", 0.35, 0.3);
const STEEL = () => std("#c9ccd2", 0.24, 1);
const box = (w: number, h: number, d: number, r = 0.03) => new RoundedBoxGeometry(w, h, d, 5, r);

// корпус контуры: алды жіңішке, арты кең
const hull = (k = 1) => {
  const s = new THREE.Shape(), p = (x: number, y: number): [number, number] => [x * k, y * k];
  s.moveTo(...p(0, 0.86));
  s.bezierCurveTo(...p(0.22, 0.86), ...p(0.34, 0.55), ...p(0.38, 0.2)); s.bezierCurveTo(...p(0.42, -0.1), ...p(0.4, -0.86), ...p(0, -0.86));
  s.bezierCurveTo(...p(-0.4, -0.86), ...p(-0.42, -0.1), ...p(-0.38, 0.2)); s.bezierCurveTo(...p(-0.34, 0.55), ...p(-0.22, 0.86), ...p(0, 0.86));
  return s;
};
const TIPS: V3[] = [[1.12, 0.2, 0.86], [-1.12, 0.2, 0.86], [1.12, 0.2, -0.86], [-1.12, 0.2, -0.86]];

const frame = () => {
  const g = group(mesh(slab(hull(), 0.2, 0.05), DARK()), mesh(slab(hull(0.86), 0.03, 0.005), BLACK(), [0, 0.19, 0]));
  TIPS.forEach(([x, , z]) => {
    const a = new THREE.Vector2(Math.sign(x) * 0.3, Math.sign(z) * 0.36), b = new THREE.Vector2(x, z), len = a.distanceTo(b);
    const s = new THREE.Shape(); s.moveTo(0, -0.13); s.quadraticCurveTo(len * 0.5, -0.05, len, -0.075); s.lineTo(len, 0.075); s.quadraticCurveTo(len * 0.5, 0.05, 0, 0.13); s.closePath();
    const arm = mesh(slab(s, 0.12, 0.03), DARK(), [a.x, 0.05, a.y]); arm.rotation.y = -Math.atan2(b.y - a.y, b.x - a.x); g.add(arm);
    g.add(mesh(lathe([[0, 0.02], [0.13, 0.02], [0.17, 0.05], [0.175, 0.17], [0.15, 0.2], [0, 0.2]]), DARK(), [x, 0, z]));
    g.add(mesh(lathe([[0, -0.34], [0.035, -0.34], [0.05, -0.31], [0.06, 0.03], [0, 0.03]], 32), BLACK(), [x, 0, z]));
    g.add(mesh(new THREE.TorusGeometry(0.176, 0.011, 12, 64), std(ACC, 0.4), [x, 0.12, z], [Math.PI / 2, 0, 0]));
  });
  return g;
};
const motor = () => {
  const g = group(mesh(lathe([[0, 0], [0.12, 0], [0.12, 0.03], [0, 0.03]]), STEEL()));
  for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2; g.add(mesh(new THREE.CapsuleGeometry(0.018, 0.045, 6, 12), std("#c8763a", 0.3, 0.9), [Math.cos(a) * 0.092, 0.07, Math.sin(a) * 0.092])); }
  g.add(mesh(lathe([[0.118, 0.1], [0.128, 0.105], [0.128, 0.165], [0.1, 0.185], [0.045, 0.19], [0.03, 0.2], [0, 0.2]]), std("#3a3d45", 0.25, 0.9)));
  g.add(mesh(new THREE.TorusGeometry(0.127, 0.007, 10, 64), std(ACC, 0.35, 0.4), [0, 0.135, 0], [Math.PI / 2, 0, 0]), mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.1, 24), STEEL(), [0, 0.24, 0]));
  return g;
};
const board = () => {
  const t = tex(512, 800, (c) => {
    c.fillStyle = "#14694b"; c.fillRect(0, 0, 512, 800); c.strokeStyle = "#3fae7f"; c.lineWidth = 4;
    for (let i = 0; i < 26; i++) { const x = 30 + ((i * 97) % 450), y = 20 + ((i * 151) % 700), q = 40 + ((i * 37) % 90); c.beginPath(); c.moveTo(x, y); c.lineTo(x, y + q); c.lineTo(x + (i % 2 ? 50 : -50), y + q + 50); c.stroke(); c.fillStyle = "#e9c46a"; c.beginPath(); c.arc(x, y, 8, 0, 7); c.fill(); }
    c.fillStyle = "#e9c46a"; for (let i = 0; i < 18; i++) { c.fillRect(24 + i * 26, 768, 14, 26); c.fillRect(24 + i * 26, 6, 14, 26); }
  });
  const g = group(mesh(box(0.5, 0.03, 0.84, 0.012), std("#14694b", 0.5)));
  const top = mesh(new THREE.PlaneGeometry(0.49, 0.83), std("#ffffff", 0.45, 0.1, { map: t }), [0, 0.0165, 0], [-Math.PI / 2, 0, 0]); g.add(top);
  g.add(mesh(box(0.17, 0.035, 0.17, 0.008), BLACK(), [0, 0.03, 0.1]), mesh(box(0.1, 0.03, 0.1, 0.006), BLACK(), [-0.14, 0.03, -0.12]), mesh(box(0.13, 0.05, 0.09, 0.006), STEEL(), [0.12, 0.035, -0.24]), mesh(box(0.08, 0.028, 0.13, 0.006), BLACK(), [0.15, 0.03, 0.28]));
  for (let i = 0; i < 5; i++) g.add(mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.05, 20), i % 2 ? STEEL() : std(ACC, 0.4), [-0.18, 0.04, 0.06 + i * 0.065]));
  return g;
};
const battery = () => {
  const label = tex(512, 256, (c) => {
    c.fillStyle = ACC; c.fillRect(0, 0, 512, 256); c.fillStyle = "#fff"; c.font = "900 104px Inter"; c.textAlign = "center"; c.fillText("LiPo", 256, 122);
    for (let i = 0; i < 4; i++) { c.fillStyle = i < 3 ? "#fff" : "rgba(255,255,255,.4)"; c.fillRect(136 + i * 62, 162, 48, 40); }
  });
  const g = group(mesh(box(0.42, 0.17, 0.72, 0.035), std("#25272d", 0.4, 0.1)));
  g.add(mesh(new THREE.PlaneGeometry(0.36, 0.18), std("#fff", 0.5, 0, { map: label }), [0, 0.0865, 0.08], [-Math.PI / 2, 0, 0]));
  [-1, 1].forEach((d) => g.add(mesh(box(0.012, 0.06, 0.5, 0.005), std(ACC, 0.45), [d * 0.208, 0.01, 0])));
  g.add(mesh(box(0.13, 0.07, 0.06, 0.01), std("#e9b44c", 0.4), [0, 0, -0.38]));
  return g;
};
const cover = () => {
  const s = hull(0.8), g = group(mesh(slab(s, 0.34, 0.13, 14), std("#f1efec", 0.3, 0, { clearcoat: 1, clearcoatRoughness: 0.12 })));
  g.add(mesh(box(0.1, 0.012, 0.95, 0.006), std(ACC, 0.35), [0, 0.342, -0.02]));
  [-1, 1].forEach((d) => { for (let i = 0; i < 4; i++) g.add(mesh(box(0.13, 0.012, 0.026, 0.006), BLACK(), [d * 0.19, 0.342, -0.36 + i * 0.065])); });
  g.add(mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.014, 32), std("#7dffb0", 0.3, 0, { emissive: "#38e07f", emissiveIntensity: 1.6 }), [0, 0.35, -0.6]));
  return g;
};
const camera = () => {
  const g = group(mesh(box(0.34, 0.05, 0.12, 0.02), DARK(), [0, 0.17, -0.02]));
  [-1, 1].forEach((d) => g.add(mesh(box(0.04, 0.2, 0.1, 0.015), DARK(), [d * 0.17, 0.07, 0])));
  g.add(mesh(box(0.27, 0.2, 0.2, 0.05), std("#e9e7e4", 0.3, 0, { clearcoat: 1 }), [0, 0.02, 0.02]));
  const X: V3 = [Math.PI / 2, 0, 0];
  g.add(mesh(lathe([[0, 0], [0.088, 0], [0.09, 0.05], [0.075, 0.062], [0.07, 0.04], [0, 0.04]]), BLACK(), [0, 0.02, 0.11], X));
  g.add(mesh(new THREE.TorusGeometry(0.083, 0.007, 12, 64), std(ACC, 0.3, 0.3), [0, 0.02, 0.168]));
  g.add(mesh(new THREE.SphereGeometry(0.075, 48, 24, 0, Math.PI * 2, 0, 0.9), std("#1c2f6b", 0.04, 0.2, { clearcoat: 1, iridescence: 1, iridescenceIOR: 1.6 }), [0, 0.02, 0.108], X));
  return g;
};
const prop = (dir: number) => () => {
  const g = group(mesh(lathe([[0, 0], [0.05, 0], [0.052, 0.03], [0.03, 0.055], [0, 0.06]], 40), std(ACC, 0.35)));
  const n = 28, w = 6, pos: number[] = [], idx: number[] = [];
  for (let i = 0; i <= n; i++) for (let j = 0; j <= w; j++) { const u = i / n, v = j / w - 0.5, c = 0.05 + 0.085 * Math.sin(Math.PI * Math.min(1, u * 0.86 + 0.12)), a = mix(0.42, 0.12, u) * dir; pos.push(0.03 + u * 0.56, 0.03 - v * c * 1.5 * Math.sin(a) + 0.012 * (1 - 4 * v * v), v * c * 1.5 + dir * 0.03 * u * u); }
  for (let i = 0; i < n; i++) for (let j = 0; j < w; j++) { const a = i * (w + 1) + j, b = a + w + 1; idx.push(a, a + 1, b, b, a + 1, b + 1); }
  const geo = new THREE.BufferGeometry(); geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); geo.setIndex(idx); geo.computeVertexNormals();
  [0, Math.PI].forEach((r) => { const b = mesh(geo, std("#1b1c20", 0.35, 0.1, { side: THREE.DoubleSide }), [0, 0, 0], [0, r, 0]); b.name = "blade"; g.add(b); });
  const t = tex(512, 512, (c) => { for (let k = 0; k < 2; k++) { const q = c.createConicGradient(k * Math.PI, 256, 256); q.addColorStop(0, "rgba(30,31,36,.55)"); q.addColorStop(0.22, "rgba(30,31,36,.1)"); q.addColorStop(1, "rgba(30,31,36,0)"); c.fillStyle = q; c.beginPath(); c.arc(256, 256, 252, 0, 7); c.fill(); } c.strokeStyle = ACC; c.globalAlpha = 0.75; c.lineWidth = 6; c.beginPath(); c.arc(256, 256, 248, 0, 7); c.stroke(); });
  const d = mesh(new THREE.CircleGeometry(0.6, 64), new THREE.MeshBasicMaterial({ map: t, transparent: true, side: THREE.DoubleSide, depthWrite: false }), [0, 0.035, 0], [-Math.PI / 2, 0, 0]); d.name = "blur"; d.userData.noShadow = true; g.add(d);
  return g;
};
const mix = (a: number, b: number, p: number) => a + (b - a) * p;

export const DRON: Model = {
  title: ["Дрон қалай", "жиналады?"], done: ["Дайын!", "Ұшамыз"],
  ground: -0.34, accent: ACC, ink: "#151515", bg: ["#fbfbfc", "#dedee3"],
  hero: { az: 32, el: 20, d: 12.6, y: 1 }, final: { az: 24, el: 15, d: 12.4, y: 0.85 },
  parts: [
    { name: "Рама", note: "бәрін ұстап тұрады", side: "l", anchor: [-0.7, 0.14, 0.62], cam: { az: 32, el: 34, d: 10, y: 0.3 }, items: [{ obj: frame, at: [0, 0, 0], from: [0, 0.75, 0] }] },
    { name: "Қозғалтқыш", note: "қалақты айналдырады, 4 дана", side: "r", anchor: [1.12, 0.36, 0.86], cam: { az: 40, el: 30, d: 9.6, y: 0.35 }, items: TIPS.map((p) => ({ obj: motor, at: p, from: [0, 0.6, 0] as V3 })) },
    { name: "Басқару платасы", note: "дронның «миы»", side: "l", anchor: [-0.12, 0.27, 0.12], cam: { az: 24, el: 46, d: 8.6, y: 0.3 }, items: [{ obj: board, at: [0, 0.235, 0], from: [0, 0.7, 0] }] },
    { name: "Батарея", note: "қуат береді", side: "r", anchor: [0.16, 0.42, 0.1], cam: { az: 36, el: 38, d: 8.6, y: 0.3 }, items: [{ obj: battery, at: [0, 0.35, -0.08], from: [0, 0.7, -0.2] }] },
    { name: "Қақпақ", note: "жаңбыр мен шаңнан қорғайды", side: "l", anchor: [-0.18, 0.5, 0.2], cam: { az: 42, el: 28, d: 9, y: 0.35 }, items: [{ obj: cover, at: [0, 0.2, 0], from: [0, 0.8, 0] }] },
    { name: "Камера", note: "аспаннан түсіреді", side: "r", anchor: [0.1, 0.05, 1.05], cam: { az: 16, el: 16, d: 7.4, y: 0.4 }, items: [{ obj: camera, at: [0, -0.02, 0.9], from: [0, 0, 0.8] }] },
    { name: "Қалақтар", note: "ауаны итеріп, көтереді, 4 дана", side: "l", anchor: [-1.12, 0.5, 0.86], cam: { az: 34, el: 28, d: 11, y: 0.5 }, items: TIPS.map(([x, y, z], i) => ({ obj: prop(i === 0 || i === 3 ? 1 : -1), at: [x, y + 0.23, z] as V3, from: [x * 0.25, 0.65, z * 0.25] as V3 })) },
  ],
  // қалақ айналады, финалда дрон көтеріледі
  live: ({ root, part, T, run }) => {
    part(6).forEach((g, i) => {
      const o = g.children[0], d = i === 0 || i === 3 ? 1 : -1; o.rotation.y = i * 0.8 + d * (T * 2 + run * T * 38);
      o.children.forEach((c) => { if (c.name === "blade") c.visible = run < 0.75; if (c.name === "blur") { c.visible = run > 0.25; ((c as THREE.Mesh).material as THREE.MeshBasicMaterial).opacity = run; } });
    });
    const up = T < 3 ? run * 0.3 : run * run * 0.62;
    root.position.y = up + Math.sin(T * 2.4) * 0.03 * run; root.rotation.z = Math.sin(T * 1.7) * 0.05 * run; root.rotation.x = Math.sin(T * 1.3) * 0.04 * run;
  },
  sfx: ({ final }) => [[final + 0.1, "motor", 0.35]],
};
