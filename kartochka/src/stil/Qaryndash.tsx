// ҚАРЫНДАШ: қолмен сызылған инфографика. Бүкіл видео — бір постер (1080×1920), камера бөліктен бөлікке жылжиды, соңында бәрі көрінеді.
import React from "react";
import { AbsoluteFill, Easing, Img, useCurrentFrame, useVideoConfig } from "remotion";
import { DUR, Mark, ORDER, Sfx, Sound, Sub, W, WE, lin, mix, win } from "./base";

const io = Easing.bezier(0.6, 0, 0.25, 1), [, a, b, c, e] = ORDER;
const INK = "#2b2c3a", RED = "#e2492f", BLUE = "#2f6fde", YEL = "#ffc22e", GRN = "#2f9b62";
type Pt = [number, number];
/** қарындаш дыбысының қаттылығы */ const PEN = 0.09;

// ---------- қолдың дірілі: әр сызық сәл қисық, 5 кадр сайын қайта сызылғандай «тірі» ----------
const rnd = (s: number, i: number) => { const v = Math.sin(s * 127.1 + i * 311.7) * 43758.5453; return (v - Math.floor(v)) * 2 - 1; };
const resample = (p: Pt[], step = 13): Pt[] => { const o: Pt[] = [p[0]]; for (let i = 1; i < p.length; i++) { const [x0, y0] = p[i - 1], [x1, y1] = p[i], n = Math.max(1, Math.round(Math.hypot(x1 - x0, y1 - y0) / step)); for (let k = 1; k <= n; k++) o.push([mix(x0, x1, k / n), mix(y0, y1, k / n)]); } return o; };
const path = (p: Pt[], seed: number, amp: number) => { const q = p.map(([x, y], i): Pt => { const j = i / 3, k = Math.floor(j), f = j - k; return [x + amp * mix(rnd(seed, k), rnd(seed, k + 1), f), y + amp * mix(rnd(seed + 9, k), rnd(seed + 9, k + 1), f)]; }); let d = `M${q[0][0].toFixed(1)} ${q[0][1].toFixed(1)}`; for (let i = 1; i < q.length; i++) d += `L${q[i][0].toFixed(1)} ${q[i][1].toFixed(1)}`; return d; };
const at = (p: Pt[], f: number): Pt => { const x = f * (p.length - 1), i = Math.min(p.length - 2, Math.floor(x)); return p.length < 2 ? p[0] : [mix(p[i][0], p[i + 1][0], x - i), mix(p[i][1], p[i + 1][1], x - i)]; };

// ---------- пішіндер ----------
const ln = (...p: Pt[]) => p;
const arc = (x: number, y: number, r: number, from = -100, sweep = 372): Pt[] => Array.from({ length: 40 }, (_, i) => { const g = (from + (sweep * i) / 39) * Math.PI / 180; return [x + Math.cos(g) * r, y + Math.sin(g) * r]; });
const rect = (x: number, y: number, w: number, H: number): Pt[] => [[x, y], [x + w, y - 3], [x + w + 2, y + H], [x - 2, y + H + 3], [x, y - 6]];
const fn = (f: (t: number) => Pt, n = 60): Pt[] => Array.from({ length: n }, (_, i) => f(i / (n - 1)));
const bend = (p: Pt, m: Pt, q: Pt) => fn((t) => [(1 - t) ** 2 * p[0] + 2 * t * (1 - t) * m[0] + t * t * q[0], (1 - t) ** 2 * p[1] + 2 * t * (1 - t) * m[1] + t * t * q[1]], 24);

// ---------- сызылатын заттар ----------
type It = { k: "s" | "h" | "x"; p: Pt[]; c: string; w: number; sz: number; s?: string; clip?: string; dash?: boolean; a: number; z: number };
/** сызық */ const S = (p: Pt[], col = INK, sz = 4, dash = false): It => { const q = resample(p); return { k: "s", p: q, c: col, sz, dash, w: 40 + q.length * 5, a: 0, z: 0 }; };
/** қарындашпен бояу: пішін ішін штрихтайды */ const H = (shape: Pt[], col: string, gap = 9): It => { const xs = shape.map((q) => q[0]), ys = shape.map((q) => q[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys), sk = (y1 - y0) * 0.6, p: Pt[] = []; for (let x = x0 - sk, i = 0; x < x1 + gap; x += gap, i++) p.push(...((i % 2 ? [[x, y1 + 4], [x + sk, y0 - 4]] : [[x + sk, y0 - 4], [x, y1 + 4]]) as Pt[])); return { k: "h", p, c: col, sz: gap * 0.7, w: 110 + (x1 - x0) * 0.6, clip: `M${shape.map((q) => q.join(" ")).join("L")}Z`, a: 0, z: 0 }; };
/** қолжазба */ const X = (s: string, x: number, y: number, sz: number, col = INK): It => ({ k: "x", p: [[x, y - sz * 0.2], [x + s.length * sz * 0.43, y - sz * 0.2]], c: col, sz, s, w: 60 + s.length * 26, a: 0, z: 0 });
/** [басы, соңы] аралығында кезекпен сызады */ const seq = (t0: number, t1: number, l: It[]): It[] => { const sum = l.reduce((n, i) => n + i.w, 0); let t = t0; return l.map((i) => { const z = t + ((t1 - t0) * i.w) / sum, r = { ...i, a: t, z }; t = z; return r; }); };
const badge = (n: string, x: number, y: number) => [S(arc(x, y, 31), RED, 5), X(n, x - 13, y + 19, 60, RED)];
const arrow = (p: Pt, m: Pt, q: Pt, col = "#8a8894"): It[] => { const g = Math.atan2(q[1] - m[1], q[0] - m[0]), w = (d: number): Pt => [q[0] - Math.cos(g + d) * 22, q[1] - Math.sin(g + d) * 22]; return [S(bend(p, m, q), col, 4, true), S(ln(w(0.55), q, w(-0.55)), col, 4)]; };
const clockFace = (x: number, y: number, r: number) => [0, 90, 180, 270].map((g) => { const q = (g * Math.PI) / 180; return S(ln([x + Math.cos(q) * r * 0.8, y + Math.sin(q) * r * 0.8], [x + Math.cos(q) * r * 0.95, y + Math.sin(q) * r * 0.95]), INK, 4); });

const [sa, sb, sc, se] = [a, b, c, e].map((n) => win(n)[0]), last = WE(e, 6);
const ITEMS: It[] = [
  ...seq(0.05, 0.85, [X("Ерте тұрсаң,", 66, 240, 118)]),
  ...seq(0.9, 1.6, [X("не өзгереді?", 70, 345, 112, RED), S(bend([74, 372], [300, 352], [560, 368]), YEL, 9)]),
  ...seq(1.65, 2.75, [S(arc(870, 275, 98), INK, 5), H(arc(870, 275, 94), YEL, 11), S(arc(803, 172, 32, 150, 180), RED, 6), S(arc(937, 172, 32, 210, 180), RED, 6), S(ln([870, 205], [870, 275], [870, 322]), INK, 7), S(ln([806, 352], [784, 384]), INK, 6), S(ln([934, 352], [956, 384]), INK, 6)]),
  ...seq(sa - 0.2, sa + 0.1, arrow([300, 392], [268, 418], [276, 466])),
  ...seq(sa + 0.15, W(a, 2) + 0.1, [...badge("1", 98, 512), X("Таң тыныш", 146, 534, 72)]),
  ...seq(W(a, 2) + 0.12, W(a, 4) + 0.1, [X("күндіз", 78, 605, 42), S(fn((t) => [78 + t * 410, 668 + (Math.floor(t * 59) % 2 ? 1 : -1) * (14 + 32 * Math.abs(Math.sin(t * 9)))], 60), RED, 5), X("таңда", 78, 762, 42), S(fn((t) => [78 + t * 410, 800 + Math.sin(t * 14) * 5], 40), GRN, 6)]),
  ...seq(W(a, 4) + 0.12, W(a, 4) + 0.75, [X("ешкім алаңдатпайды", 96, 868, 44, GRN)]),
  ...seq(sb - 0.25, sb + 0.05, [S(rect(48, 456, 466, 440), "#8a8894", 3), ...arrow([470, 440], [540, 372], [618, 448])]),
  ...seq(sb + 0.15, W(b, 3), [...badge("2", 610, 512), X("+1 сағат", 658, 534, 72)]),
  ...seq(W(b, 3), W(b, 5) - 0.1, [X("1 сағат × 30 күн", 600, 610, 54)]),
  ...seq(W(b, 5) - 0.05, W(b, 6) + 0.1, [X("= 30 сағат", 604, 706, 100, BLUE), S(bend([612, 734], [800, 718], [1000, 732]), YEL, 9)]),
  ...seq(W(b, 6) + 0.15, Math.min(WE(b, 7) + 0.9, sc - 0.32), [S(arc(692, 838, 78), INK, 5), H(arc(692, 838, 75), BLUE, 10), ...clockFace(692, 838, 78), X("1 тәулік", 630, 968, 50), X("+", 786, 858, 70, RED), S(arc(908, 838, 78), INK, 5), H([[908, 838], ...arc(908, 838, 75, -90, 90)], BLUE, 10), ...clockFace(908, 838, 78), X("6 сағат", 850, 968, 50)]),
  ...seq(sc - 0.25, sc + 0.05, [S(rect(560, 456, 470, 540), "#8a8894", 3), ...arrow([600, 1008], [560, 1040], [478, 1004])]),
  ...seq(sc + 0.15, W(c, 1) + 0.15, [...badge("3", 98, 990), X("Асықпайсың", 146, 1012, 72)]),
  ...seq(W(c, 1) + 0.18, Math.min(WE(c, 3) + 0.75, se - 0.32), [S(ln([104, 1070], [104, 1372]), INK, 5), H(arc(104, 1098, 17), RED, 6), S(arc(104, 1098, 18), INK, 4), X("06:00", 140, 1112, 44, "#77788a"), X("таңғы ас", 242, 1114, 50), S(ln([432, 1078], [440, 1118], [472, 1118], [480, 1078], [430, 1078]), BLUE, 5), S(arc(484, 1096, 12, -90, 180), BLUE, 4), H(arc(104, 1212, 17), YEL, 6), S(arc(104, 1212, 18), INK, 4), X("06:30", 140, 1226, 44, "#77788a"), X("жоспар", 242, 1228, 50), S(rect(430, 1186, 46, 54), BLUE, 5), S(ln([440, 1204], [466, 1204]), BLUE, 3), S(ln([440, 1220], [466, 1220]), BLUE, 3), H(arc(104, 1326, 17), GRN, 6), S(arc(104, 1326, 18), INK, 4), X("07:00", 140, 1340, 44, "#77788a"), X("жаттығу", 242, 1342, 50), S(ln([438, 1326], [482, 1326]), BLUE, 6), S(ln([434, 1304], [434, 1348]), BLUE, 9), S(ln([486, 1304], [486, 1348]), BLUE, 9)]),
  ...seq(se - 0.25, se + 0.05, [S(rect(48, 934, 466, 466), "#8a8894", 3), ...arrow([500, 1416], [560, 1476], [640, 1412])]),
  ...seq(se + 0.12, W(e, 1) + 0.05, [X("Ертең", 604, 1106, 76)]),
  ...seq(W(e, 1) + 0.08, WE(e, 3) + 0.05, [H([[590, 1128], [1000, 1120], [1006, 1226], [596, 1232]], YEL, 14), X("15 минут", 610, 1212, 106, RED)]),
  ...seq(W(e, 4) - 0.05, last + 0.1, [X("ерте тұрып көр!", 610, 1294, 64)]),
  ...seq(last + 0.15, last + 0.75, [X("айына +7,5 сағат", 612, 1370, 56, GRN), S(rect(560, 1034, 470, 366), RED, 5)]),
];

// ---------- камера: [уақыт, x, y, үлкейту] ----------
const CAM = [[0, 385, 300, 1.52], [1.35, 385, 300, 1.56], [2.0, 800, 270, 1.75], [sa - 0.3, 800, 270, 1.8], [sa + 0.45, 285, 665, 2.0], [sb - 0.35, 285, 675, 2.08], [sb + 0.4, 795, 700, 1.98], [sc - 0.35, 795, 730, 2.05], [sc + 0.4, 285, 1150, 1.98], [se - 0.35, 285, 1170, 2.06], [se + 0.4, 795, 1200, 2.0], [last + 0.7, 795, 1215, 2.06], [last + 1.6, 540, 790, 1], [DUR + 1, 540, 790, 1.03]];
const cam = (T: number) => { let i = 0; while (i < CAM.length - 2 && T >= CAM[i + 1][0]) i++; const A = CAM[i], B = CAM[i + 1], long = B[3] > A[3] && Math.hypot(B[1] - A[1], B[2] - A[2]) < 40, f = lin(T, A[0], B[0]), p = long ? f : io(f); return [mix(A[1], B[1], p), mix(A[2], B[2], p), mix(A[3], B[3], p) - (long ? 0 : 0.22 * Math.sin(Math.PI * p) * (i < CAM.length - 3 ? 1 : 0))]; };

const Draw: React.FC<{ i: It; n: number; T: number; boil: number }> = ({ i, n, T, boil }) => {
  const f = lin(T, i.a, i.z); if (f <= 0) return null;
  const sd = n * 3.7 + boil;
  if (i.k === "x") return <g><clipPath id={`x${n}`}><rect x={i.p[0][0] - 30} y={i.p[0][1] - i.sz * 1.2} width={(i.p[1][0] - i.p[0][0]) * 1.35 * f + 30 + (f === 1 ? 200 : 0)} height={i.sz * 2.2} /></clipPath><g clipPath={`url(#x${n})`}><text x={i.p[0][0]} y={i.p[0][1] + i.sz * 0.2} transform={`translate(${rnd(sd, 1) * 0.7} ${rnd(sd, 2) * 0.7}) rotate(${rnd(sd, 3) * 0.18} ${i.p[0][0]} ${i.p[0][1]})`} fontFamily="Caveat" fontWeight={700} fontSize={i.sz} fill={i.c}>{i.s}</text></g></g>;
  const L = { fill: "none", stroke: i.c, strokeLinecap: "round" as const, strokeLinejoin: "round" as const }, dash = { pathLength: 1, strokeDasharray: "1 2", strokeDashoffset: 1 - f };
  if (i.k === "h") return <g clipPath={`url(#h${n})`}><clipPath id={`h${n}`}><path d={i.clip} /></clipPath><path d={path(i.p, sd, 2.5)} {...L} {...dash} strokeWidth={i.sz} opacity={0.72} /></g>;
  if (i.dash) return <path d={path(i.p.slice(0, Math.max(2, Math.ceil(i.p.length * f))), sd, 1)} {...L} strokeWidth={i.sz} strokeDasharray="14 13" />;
  return <g><path d={path(i.p, sd, 1.5)} {...L} {...dash} strokeWidth={i.sz} opacity={0.92} /><path d={path(i.p, sd + 50, 2.6)} {...L} {...dash} strokeWidth={i.sz * 0.4} opacity={0.55} /></g>;
};
const Pencil: React.FC<{ T: number; s: number }> = ({ T, s }) => {
  let n = 0; ITEMS.forEach((i, k) => { if (T >= i.a) n = k; });
  const i = ITEMS[n], nx = ITEMS[n + 1], pos = (o: It, f: number): Pt => { const [x, y] = at(o.p, f); return o.k === "x" ? [x, y + Math.sin(f * (o.s ?? "").length * 5) * o.sz * 0.2] : [x, y]; };
  let [x, y] = pos(i, lin(T, i.a, i.z)); if (T > i.z && nx) { const p = io(lin(T, i.z, nx.a)), [u, v] = pos(nx, 0); x = mix(x, u, p); y = mix(y, v, p) - 24 * Math.sin(Math.PI * p); }
  const out = io(lin(T, ITEMS[ITEMS.length - 1].z, ITEMS[ITEMS.length - 1].z + 0.6)), col = i.c === INK || i.c.startsWith("#8") || i.c.startsWith("#7") ? "#3a3b4a" : i.c;
  return <g transform={`translate(${x + out * 900} ${y + out * 500}) scale(${1.4 / s}) rotate(${32 + Math.sin(T * 17) * 2.5})`}><path d="M10 -4L52 -150L52 -430H8L-18 -150Z" fill="#000" opacity={0.1} transform="translate(26 14)" /><path d="M0 0L-24 -62H24Z" fill="#f0cf9e" /><path d="M0 0L-9 -23H9Z" fill={col} /><path d="M-24 -62Q-16 -74 -8 -62Q0 -74 8 -62Q16 -74 24 -62V-330H-24Z" fill={col} /><path d="M-8 -62Q0 -74 8 -62V-330H-8Z" fill="#fff" opacity={0.28} /><path d="M-24 -330H24V-362H-24Z" fill="#c9ccd6" /><path d="M-24 -362H24V-392Q24 -408 8 -408H-8Q-24 -408 -24 -392Z" fill="#f08a8f" /></g>;
};
const GRAIN = `data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1920"><filter id="n"><feTurbulence type="fractalNoise" baseFrequency=".7" numOctaves="3"/><feColorMatrix type="saturate" values="0"/><feComponentTransfer><feFuncA type="linear" slope="0" intercept="1"/></feComponentTransfer></filter><rect width="1080" height="1920" filter="url(#n)"/></svg>')}`;

export const Qaryndash: React.FC = () => {
  const fr = useCurrentFrame(), T = fr / useVideoConfig().fps, boil = Math.floor(fr / 5) % 3, [x, y, s] = cam(T);
  const sfx: Sfx[] = [[last + 0.8, "whoosh", 0.35], [last + 1.5, "ding", 0.45]];
  ITEMS.filter((i) => i.w > 100).forEach((i, k) => { if (i.k !== "s" || k % 2 === 0) sfx.push([i.a, "marker", (i.k === "h" ? 1 : 0.75) * PEN]); });
  [sa, sb, sc, se].forEach((t) => sfx.push([t - 0.35, "whoosh", 0.22]));
  return (
    <AbsoluteFill style={{ background: "#fbf6e9", overflow: "hidden" }}>
      <svg viewBox="0 0 1080 1920" width={1080} height={1920}>
        <g transform={`translate(540 800) rotate(${Math.sin(T * 0.6) * 0.5}) scale(${s}) translate(${-x} ${-y})`}>
          <defs><pattern id="grid" width={36} height={36} patternUnits="userSpaceOnUse"><path d="M36 0H0V36" fill="none" stroke="#9db8d6" strokeWidth={1.1} opacity={0.42} /></pattern></defs>
          <rect x={-1080} y={-1080} width={3240} height={4320} fill="url(#grid)" /><path d="M24 -1080V3240" stroke="#e58c86" strokeWidth={2} opacity={0.5} />
          {ITEMS.map((i, n) => <Draw key={n} i={i} n={n} T={T} boil={boil} />)}
          <Pencil T={T} s={s} />
        </g>
      </svg>
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 480, background: "linear-gradient(transparent, #fbf6e9 32%)" }} />
      <Sub T={T} top={1540} style={{ fontFamily: "Caveat", fontWeight: 700, fontSize: 98, color: INK }} hot={{ color: RED }} />
      <Mark color="#8a8894" />
      <Img src={GRAIN} style={{ position: "absolute", inset: 0, width: 1080, height: 1920, opacity: 0.09, mixBlendMode: "multiply" }} />
      <Sound sfx={sfx} music={0.45} />
    </AbsoluteFill>
  );
};
