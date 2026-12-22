// БУРГЕР: екінші мысал — қабат-қабат жиналатын тағам. Бәрі айналма денеден (lathe) және тор беттен жасалған.
import * as THREE from "three";
import { Cam, Model, Part, V3, group, lathe, mesh, std } from "./engine";

const BUN = () => std("#d98a3d", 0.42, 0, { clearcoat: 0.45, clearcoatRoughness: 0.35 });
/** шеті толқынды жұқа қабат (салат) */
const wavy = (r: number, amp: number, waves: number, mat: THREE.Material) => {
  const geo = new THREE.RingGeometry(0.01, r, 160, 24), p = geo.getAttribute("position");
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getY(i), a = Math.atan2(z, x), q = Math.hypot(x, z) / r, k = 1 + 0.05 * Math.sin(a * 5) * q; p.setXYZ(i, x * k, Math.pow(q, 5) * amp * (Math.sin(a * waves) + 0.5 * Math.sin(a * (waves * 1.7) + 1)) - 0.05 * q * q, z * k); }
  geo.computeVertexNormals(); return mesh(geo, mat);
};
const bottom = () => group(mesh(lathe([[0, 0], [0.86, 0], [0.96, 0.05], [1, 0.14], [0.98, 0.24], [0.94, 0.27]]), BUN()), mesh(lathe([[0.95, 0.265], [0.9, 0.285], [0, 0.285]]), std("#f6ddb0", 0.8)));
const lettuce = () => wavy(1.14, 0.09, 13, std("#4f9a28", 0.45, 0, { side: THREE.DoubleSide, clearcoat: 0.3 }));
const patty = () => {
  const g = lathe([[0, 0], [0.9, 0], [1.0, 0.05], [1.03, 0.13], [0.99, 0.22], [0.88, 0.26], [0, 0.26]], 128), p = g.getAttribute("position");
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), n = 0.012 * (Math.sin(x * 31 + y * 17) + Math.sin(z * 37 - y * 23) + Math.sin((x + z) * 53)); p.setXYZ(i, x * (1 + n), y + n * 0.7, z * (1 + n)); }
  g.computeVertexNormals(); return mesh(g, std("#5a2f1c", 0.75));
};
const cheese = () => {
  const n = 40, w = 1.86, geo = new THREE.PlaneGeometry(w, w, n, n), p = geo.getAttribute("position");
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getY(i), d = Math.max(0, Math.hypot(x, z) - 1.02); p.setXYZ(i, x * (1 - d * 0.3), -d * 1.5, z * (1 - d * 0.3)); }
  geo.computeVertexNormals(); return mesh(geo, std("#ffa200", 0.32, 0, { side: THREE.DoubleSide, clearcoat: 0.4 }));
};
const tomato = () => group(mesh(lathe([[0, 0], [0.42, 0], [0.46, 0.03], [0.46, 0.07], [0.42, 0.1], [0, 0.1]]), std("#c92a1c", 0.25, 0, { clearcoat: 0.8 })));
const top = () => {
  const g = group(mesh(lathe([[0, 0], [0.9, 0], [0.99, 0.05], [1.02, 0.14], [0.98, 0.3], [0.84, 0.48], [0.6, 0.62], [0.32, 0.69], [0, 0.71]], 96), BUN()));
  for (let i = 0; i < 70; i++) { const a = i * 2.39996, q = Math.sqrt((i + 0.5) / 70) * 0.8, y = 0.71 * Math.sqrt(Math.max(0, 1 - Math.pow(q / 1.03, 2.3))) + 0.004, m = mesh(new THREE.SphereGeometry(0.034, 14, 10), std("#fbeecb", 0.5), [Math.cos(a) * q, y, Math.sin(a) * q], [0, a * 3, 0]); m.scale.set(1.35, 0.5, 0.8); g.add(m); }
  return g;
};
const CAM = (az: number, y: number): Cam => ({ az, el: 20, d: 8.4, y });
const UP: V3 = [0, 0.9, 0];
const P = (name: string, note: string, side: "l" | "r", obj: () => THREE.Object3D, y: number, ax: number, i: number): Part => ({ name, note, side, anchor: [ax, y + 0.06, 0.8], cam: CAM(20 + i * 9, 0.6), items: [{ obj, at: [0, y, 0], from: UP }] });

export const BURGER: Model = {
  title: ["Бургер қалай", "жиналады?"], done: ["Дайын!", "Ас болсын"],
  ground: 0, accent: "#E2572B", ink: "#2a1a12", bg: ["#fff8ec", "#f1dcc0"],
  hero: { az: 20, el: 16, d: 11.6, y: 1.5 }, final: { az: 80, el: 14, d: 10, y: 1.1 },
  parts: [
    P("Астыңғы тоқаш", "бәрін ұстап тұрады", "l", bottom, 0, -0.5, 0), P("Салат", "қытырлақ, балғын", "r", lettuce, 0.36, 0.4, 1), P("Котлет", "сиыр еті", "l", patty, 0.38, -0.5, 2), P("Ірімшік", "ыстық етке еріп түседі", "r", cheese, 0.672, 0.4, 3),
    { name: "Қызанақ", note: "3 тілім", side: "l", anchor: [-0.4, 0.72, 0.6], cam: CAM(56, 0.6), items: [0, 1, 2].map((k) => ({ obj: tomato, at: [Math.cos(k * 2.09 + 0.5) * 0.44, 0.685 + k * 0.012, Math.sin(k * 2.09 + 0.5) * 0.44] as V3, from: UP })) },
    P("Үстіңгі тоқаш", "күнжіт себілген", "r", top, 0.8, 0.3, 5),
  ],
};
