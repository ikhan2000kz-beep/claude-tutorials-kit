// МУЛЬТ: күн-кейіпкер бүкіл видеода бір — сахнадан сахнаға жүреді, фон жылжиды, позасы мен мимикасы өзгереді.
import React from "react";
import { AbsoluteFill, interpolateColors, useCurrentFrame, useVideoConfig } from "remotion";
import { Mark, ORDER, Sfx, Sound, Sub, W, WE, lin, mix, pop, scenePos, win } from "./base";

const K = "#2b2b2b"; // контур
const st = { stroke: K, strokeWidth: 9, strokeLinejoin: "round", strokeLinecap: "round" } as const;

// ---------- КЕЙІПКЕР (осыны ауыстырса — басқа кейіпкер шығады) ----------
/** қолдың ұшы денеге қатысты: [x, y]; smile 0..1; open — ауызы ашық; look [-1..1]; sleepy — көзі жұмулы */
export type Pose = { L: [number, number]; R: [number, number]; smile: number; open: number; look: number; sleepy: number };
export const Sun: React.FC<{ T: number; x: number; y: number; s?: number; pose: Pose; walk?: number; held?: React.ReactNode }> = ({ T, x, y, s = 1, pose, walk = 0, held }) => {
  const bob = Math.sin(T * 5.5) * 6 - Math.abs(Math.sin(T * 9)) * 34 * walk, sq = 1 + 0.018 * Math.sin(T * 5.5 + 1.4) + 0.03 * walk * Math.sin(T * 18);
  const blink = (T % 2.7) > 2.56 || pose.sleepy > 0.5 ? 0.08 : 1, tilt = Math.sin(T * 2.2) * 2.2 + walk * Math.sin(T * 9) * 6;
  const arm = (side: 1 | -1, h: [number, number]) => {
    const sx = side * 168, sy = 30, mx = (sx + h[0]) / 2 + side * 46, my = (sy + h[1]) / 2 + 44;
    return <g><path d={`M${sx} ${sy} Q${mx} ${my} ${h[0]} ${h[1]}`} fill="none" {...st} strokeWidth={17} />
      <circle cx={h[0]} cy={h[1]} r={33} fill="#fff" {...st} /><circle cx={h[0] - side * 27} cy={h[1] - 18} r={14} fill="#fff" {...st} strokeWidth={8} /></g>;
  };
  const leg = (side: 1 | -1) => {
    const ph = Math.sin(T * 9 + (side > 0 ? 0 : Math.PI)) * walk, fx = side * 70 + ph * 62, fy = 335 - Math.max(0, ph) * 34 - bob;
    return <g><path d={`M${side * 62} 150 Q${side * 82 + ph * 20} ${240 - bob / 2} ${fx} ${fy}`} fill="none" {...st} strokeWidth={17} />
      <path d={`M${fx - 22} ${fy + 26} q-4 -48 28 -46 q52 4 58 46 Z`} fill="#e8503a" {...st} /></g>;
  };
  const m = 46 + 26 * pose.smile, dip = mix(-10, 50, pose.smile);
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <ellipse cx={0} cy={368} rx={190} ry={22} fill="#000" opacity={0.14} />
      <g transform={`translate(0 ${bob})`}>
        {leg(-1)}{leg(1)}
        <g transform={`rotate(${tilt}) scale(${2 - sq} ${sq})`}>
          <g transform={`rotate(${T * 14})`}>{Array.from({ length: 12 }, (_, i) => <path key={i} transform={`rotate(${i * 30}) translate(0 ${-212 - 9 * Math.sin(T * 5 + i * 1.7)})`} d="M-34 16 Q0 -84 34 16 Z" fill="#ff9f2e" {...st} />)}</g>
          <circle r={190} fill="#ffd23f" {...st} strokeWidth={10} /><path d="M-128 -98 Q-84 -152 -20 -158" stroke="#fff3b8" strokeWidth={20} fill="none" strokeLinecap="round" />
          <ellipse cx={-118} cy={42} rx={32} ry={20} fill="#ff9d7a" /><ellipse cx={118} cy={42} rx={32} ry={20} fill="#ff9d7a" />
          {[-1, 1].map((q) => <g key={q} transform={`translate(${q * 62} -34) scale(1 ${blink})`}><ellipse rx={43} ry={56} fill="#fff" {...st} /><ellipse cx={pose.look * 17} cy={6} rx={23} ry={31} fill={K} /><circle cx={pose.look * 17 + 8} cy={-7} r={9} fill="#fff" /></g>)}
          {pose.open > 0.15 ? <g><path d={`M${-m} 56 Q0 ${56 + dip * 0.5} ${m} 56 Q${m * 0.8} ${76 + 74 * pose.open} 0 ${78 + 74 * pose.open} Q${-m * 0.8} ${76 + 74 * pose.open} ${-m} 56 Z`} fill="#8e2323" {...st} /><ellipse cx={0} cy={66 + 60 * pose.open} rx={m * 0.42} ry={15 * pose.open} fill="#ff7b7b" /></g>
            : <path d={`M${-m} 64 Q0 ${64 + dip} ${m} 64`} fill="none" {...st} strokeWidth={11} />}
        </g>
        {arm(-1, pose.L)}{arm(1, pose.R)}
        {held ? <g transform={`translate(${pose.R[0]} ${pose.R[1]})`}>{held}</g> : null}
      </g>
    </g>
  );
};
const POSES: Pose[] = [
  { L: [-270, -90], R: [270, -90], smile: 0.7, open: 0.75, look: 0, sleepy: 0 }, // таңғалу
  { L: [-250, 120], R: [34, 96], smile: 0.55, open: 0, look: 0.6, sleepy: 0 },   // «тсс»
  { L: [-262, -190], R: [262, -190], smile: 1, open: 0.9, look: 0, sleepy: 0 }, // қуану
  { L: [-190, 150], R: [232, 6], smile: 1, open: 0, look: 0.2, sleepy: 0 },      // шай ішу
  { L: [-200, 130], R: [282, -200], smile: 1, open: 0.8, look: 0, sleepy: 0 },   // қол бұлғау
];
const lerpPose = (a: Pose, b: Pose, f: number): Pose => ({ L: [mix(a.L[0], b.L[0], f), mix(a.L[1], b.L[1], f)], R: [mix(a.R[0], b.R[0], f), mix(a.R[1], b.R[1], f)], smile: mix(a.smile, b.smile, f), open: mix(a.open, b.open, f), look: mix(a.look, b.look, f), sleepy: 0 });

// ---------- ЗАТТАР ----------
const Clock: React.FC<{ x: number; y: number; r: number; min: number; ring?: number; T: number }> = ({ x, y, r, min, ring = 0, T }) => (
  <g transform={`translate(${x} ${y}) rotate(${ring * 9 * Math.sin(T * 42)}) scale(${r / 100})`}>
    <path d="M-60 85 L-82 122 M60 85 L82 122" {...st} strokeWidth={14} /><path d="M-88 -62 A44 44 0 0 1 -24 -104 Z" fill="#e8503a" {...st} /><path d="M88 -62 A44 44 0 0 0 24 -104 Z" fill="#e8503a" {...st} />
    <circle r={100} fill="#4db6e8" {...st} /><circle r={78} fill="#fff" {...st} strokeWidth={7} />
    {Array.from({ length: 12 }, (_, i) => <line key={i} x1={0} y1={-68} x2={0} y2={-58} transform={`rotate(${i * 30})`} stroke={K} strokeWidth={6} />)}
    <line x1={0} y1={0} x2={0} y2={-34} transform={`rotate(${min / 2})`} {...st} strokeWidth={11} /><line x1={0} y1={0} x2={0} y2={-54} transform={`rotate(${min * 6})`} {...st} strokeWidth={8} /><circle r={7} fill={K} />
  </g>
);
const House: React.FC<{ x: number; w: number; h: number; c: string; seed: number }> = ({ x, w, h, c, seed }) => (
  <g transform={`translate(${x} ${1330 - h})`}><path d={`M-18 0 L${w / 2} -110 L${w + 18} 0 Z`} fill="#8a5a9e" {...st} /><rect width={w} height={h + 20} fill={c} {...st} />
    {Array.from({ length: Math.floor(h / 170) * 2 }, (_, i) => <g key={i} transform={`translate(${w * (i % 2 ? 0.58 : 0.14)} ${50 + Math.floor(i / 2) * 160})`}><rect width={w * 0.28} height={94} rx={8} fill={(i + seed) % 5 === 0 ? "#ffe58a" : "#4b4a7a"} {...st} strokeWidth={7} /></g>)}</g>
);
const Tree: React.FC<{ x: number; y: number; s: number; T: number }> = ({ x, y, s, T }) => <g transform={`translate(${x} ${y}) scale(${s}) rotate(${Math.sin(T * 1.6 + x) * 1.6})`}><rect x={-14} y={-90} width={28} height={100} fill="#9a6a3f" {...st} /><path d="M-86 -110 q-30 -70 40 -92 q10 -66 66 -46 q66 -8 60 62 q46 62 -26 84 q-80 26 -140 -8" fill="#4fae5b" {...st} /></g>;
const Cloud: React.FC<{ x: number; y: number; s: number }> = ({ x, y, s }) => <path transform={`translate(${x} ${y}) scale(${s})`} d="M-120 40 q-56 -4 -44 -52 q12 -38 58 -30 q22 -62 88 -44 q36 -34 78 6 q60 -8 62 44 q34 50 -28 76 Z" fill="#fff" {...st} strokeWidth={8} />;
const Big: React.FC<{ children: React.ReactNode; p: number; y: number; size: number; c?: string }> = ({ children, p, y, size, c = "#fff" }) => (
  <div style={{ position: "absolute", left: 0, right: 0, top: y, textAlign: "center", fontFamily: "Rubik", fontWeight: 900, fontSize: size, lineHeight: 1.02, color: c, WebkitTextStroke: `${size * 0.13}px ${K}`, paintOrder: "stroke fill", textShadow: `0 ${size * 0.07}px 0 ${K}`, opacity: p > 0 ? 1 : 0, transform: `scale(${Math.max(0.01, p)}) rotate(${(1 - p) * -8}deg)` }}>{children}</div>
);

export const Mult: React.FC = () => {
  const T = useCurrentFrame() / useVideoConfig().fps;
  const [h, a, b, c, e] = ORDER;
  const pos = scenePos(T, 1.1), i = Math.min(3, Math.floor(pos)), f = pos - i, walk = Math.sin(Math.PI * f);
  const pose = { ...lerpPose(POSES[i], POSES[i + 1], f) };
  if (pos > 3.5) { pose.R = [282 + 44 * Math.sin(T * 9), -200 + 14 * Math.cos(T * 9)]; }
  if (Math.round(pos) === 2 && walk < 0.4) { const j = Math.sin(T * 8) * 18; pose.L = [pose.L[0], pose.L[1] + j]; pose.R = [pose.R[0], pose.R[1] - j]; }
  const cam = pos * 1300, sky = (k: number) => interpolateColors(pos, [0, 1, 2, 3, 4], [["#3b3f86", "#6f6bb8", "#ffb199", "#8fd3ff", "#6cc6ff"], ["#f59a86", "#ffb9a0", "#ffe3b0", "#e4f6ff", "#d8f2ff"]][k]);
  const show = (n: number) => Math.abs(pos - n) < 1;
  const ox = (n: number) => n * 1300 - cam;
  const out = (sc: string) => sc === e ? 1 : 1 - lin(T, win(sc)[1] - 0.45, win(sc)[1] - 0.15);
  const P = (t: number, sc: string) => pop(T, t, 0.45) * out(sc);
  const days = Math.round(30 * lin(T, W(b, 5), WE(b, 7)));
  const ring = pos < 0.5 ? (Math.sin(T * 3.1) > -0.3 ? 1 : 0) : 0;
  const sfx: Sfx[] = [[0.1, "whoosh", 0.35], [W(h, 0), "ding", 0.25], [W(h, 3), "switch", 0.4], [W(a, 0), "switch", 0.4], [W(b, 0), "switch", 0.4], [W(b, 5), "ding", 0.25], [WE(b, 7), "ding", 0.35], [W(c, 0), "switch", 0.4], [W(c, 1), "mouse-click", 0.4], [W(c, 2), "mouse-click", 0.4], [WE(c, 3), "mouse-click", 0.4], [W(e, 1), "ding", 0.3], [WE(e, 6), "switch", 0.4]];
  ORDER.slice(1).forEach((n) => { sfx.push([win(n)[0] - 0.45, "whoosh", 0.35]); [0, 0.35, 0.7].forEach((d) => sfx.push([win(n)[0] - 0.4 + d, "switch", 0.13])); });
  const checks = ["Таңғы ас", "Жоспар", "Жаттығу"];
  return (
    <AbsoluteFill style={{ background: `linear-gradient(${sky(0)}, ${sky(1)} 72%)` }}>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute" }}>
        {Array.from({ length: 26 }, (_, k) => <circle key={k} cx={(k * 397) % 1080} cy={60 + ((k * 211) % 760)} r={4 + (k % 3) * 2} fill="#fff" opacity={Math.max(0, 1 - pos) * (0.5 + 0.5 * Math.sin(T * 3 + k))} />)}
        {[0, 1, 2, 3].map((k) => <Cloud key={k} x={((k * 470 - cam * 0.25 + T * 14 + 4000) % 1700) - 250} y={[700, 820, 760, 860, 690, 800][k]} s={[0.8, 1, 0.65, 0.75, 0.9, 0.6][k]} />)}
        {/* алыс таулар мен төбелер — параллакс */}
        <path transform={`translate(${-cam * 0.35} 0)`} d={"M-200 1500 " + Array.from({ length: 12 }, (_, k) => `L${k * 300 - 100} ${k % 2 ? 1190 : 900 + (k % 3) * 60}`).join(" ") + " L3500 1500 Z"} fill={interpolateColors(pos, [0, 2, 4], ["#5a5aa6", "#c98bb5", "#8fb7dd"])} {...st} />
        <path transform={`translate(${-cam * 0.6} 0)`} d={"M-400 1600 " + Array.from({ length: 10 }, (_, k) => `Q${k * 520 - 140} ${1010 + (k % 2) * 90} ${k * 520 + 120} 1330`).join(" ") + " L5200 1700 Z"} fill={interpolateColors(pos, [0, 2, 4], ["#3f7f6b", "#6fb56b", "#7fcf6a"])} {...st} />
        {show(1) ? <g transform={`translate(${ox(1)} 0)`}><House x={-60} w={250} h={470} c="#f6b28b" seed={1} /><House x={215} w={200} h={330} c="#f7e19b" seed={3} /><House x={690} w={210} h={370} c="#c9b6f2" seed={2} /><House x={920} w={250} h={500} c="#9fd9c4" seed={4} />
          {[0, 1, 2].map((k) => { const u = (T * 0.55 + k / 3) % 1; return <text key={k} x={860 + u * 90} y={900 - u * 230} fontFamily="Rubik" fontWeight={900} fontSize={50 + u * 70} fill="#fff" stroke={K} strokeWidth={14} paintOrder="stroke" opacity={Math.sin(Math.PI * u)}>Z</text>; })}</g> : null}
        <path transform={`translate(${-(cam % 400)} 0)`} d="M-100 1330 Q150 1300 400 1325 T900 1322 T1400 1326 T1900 1330 L1900 1990 L-100 1990 Z" fill="#74c365" {...st} />
        {Array.from({ length: 16 }, (_, k) => <path key={k} d="M-16 0 q4 -26 -8 -36 M0 0 v-46 M16 0 q-4 -26 8 -36" transform={`translate(${((k * 233 - cam + 8000) % 1500) - 150} ${1440 + ((k * 97) % 380)})`} stroke="#3c8f43" strokeWidth={8} fill="none" strokeLinecap="round" />)}
        {[0, 2, 3, 4].map((n) => show(n) ? <g key={n} transform={`translate(${ox(n)} 0)`}><Tree x={n === 0 ? 930 : 110} y={1350} s={1.15} T={T} />{n === 4 ? <Tree x={990} y={1345} s={0.9} T={T} /> : null}</g> : null)}
        {show(0) ? <Clock x={ox(0) + 210} y={1180} r={pop(T, 0.15) * 145} min={360} ring={ring} T={T} /> : null}
        {show(4) ? <Clock x={ox(4) + 215} y={1210} r={125} min={mix(420, 405, lin(T, W(e, 1), WE(e, 3)))} T={T} /> : null}
        <Sun T={T} x={mix([620, 540, 540, 280, 600][i], [620, 540, 540, 280, 600][i + 1], f)} y={1060} s={mix([1.06, 0.98, 0.98, 0.9, 1.06][i], [1.06, 0.98, 0.98, 0.9, 1.06][i + 1], f)} pose={pose} walk={walk}
          held={Math.abs(pos - 3) < 0.35 ? <g transform="translate(16 -20)"><path d="M-46 -44 H46 L38 36 Q0 52 -38 36 Z" fill="#fff" {...st} /><path d="M44 -26 q44 4 -4 44" fill="none" {...st} />{[-16, 16].map((k) => <path key={k} d={`M${k} -62 q${12 * Math.sin(T * 4 + k)} -24 0 -46`} stroke="#fff" strokeWidth={9} fill="none" strokeLinecap="round" />)}</g> : null} />
      </svg>
      <Big p={P(W(h, 0) - 0.1, h)} y={190} size={150}>Ерте тұрсаң</Big>
      <Big p={P(W(h, 3) - 0.1, h)} y={360} size={150} c="#ffd23f">не өзгереді?</Big>
      <Big p={P(W(a, 0) - 0.1, a)} y={170} size={92} c="#ffd23f">№1</Big>
      <Big p={P(W(a, 1), a)} y={280} size={165}>Таң тыныш</Big>
      <Big p={P(W(b, 0) - 0.1, b)} y={170} size={92} c="#ffd23f">№2</Big>
      <Big p={P(W(b, 1), b) * (1 - lin(T, W(b, 5) - 0.3, W(b, 5) - 0.1))} y={280} size={165}>+1 сағат</Big>
      <Big p={P(W(b, 5), b) * (1 + 0.12 * Math.sin(Math.PI * lin(T, WE(b, 7), WE(b, 7) + 0.35)))} y={265} size={250} c="#7dff9a">+{days}</Big>
      <Big p={P(W(b, 5) + 0.1, b)} y={540} size={92}>сағат айына</Big>
      <Big p={P(W(c, 0) - 0.1, c)} y={170} size={92} c="#ffd23f">№3</Big>
      <Big p={P(W(c, 1), c)} y={285} size={136}>Асықпайсың</Big>
      {checks.map((x, k) => { const t = [W(c, 1), W(c, 2), WE(c, 3)][k], p = P(t + 0.15, c); return (
        <div key={x} style={{ position: "absolute", left: 640, top: 690 + k * 170, width: 405, height: 132, background: "#fff", border: `9px solid ${K}`, borderRadius: 34, boxShadow: `0 12px 0 ${K}`, display: "flex", alignItems: "center", gap: 20, padding: "0 22px", boxSizing: "border-box", fontFamily: "Rubik", fontWeight: 800, fontSize: 47, color: K, opacity: p > 0 ? 1 : 0, transform: `scale(${Math.max(0.01, p)})` }}>
          <svg width={62} height={62} viewBox="0 0 62 62"><rect x={5} y={5} width={52} height={52} rx={14} fill="#3ccf6e" stroke={K} strokeWidth={7} /><path d="M17 32 L28 43 L46 19" fill="none" stroke="#fff" strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={60} strokeDashoffset={60 * (1 - lin(T, t + 0.35, t + 0.6))} /></svg>{x}</div>); })}
      <Big p={P(W(e, 0), e)} y={190} size={120}>Ертең</Big>
      <Big p={pop(T, W(e, 1), 0.45)} y={320} size={185} c="#ffd23f">15 минут</Big>
      <Big p={pop(T, W(e, 4), 0.45)} y={525} size={120}>ерте тұр!</Big>
      <Sub T={T} top={1490} style={{ fontFamily: "Rubik", fontWeight: 800, fontSize: 72, color: "#fff", WebkitTextStroke: `13px ${K}`, paintOrder: "stroke fill" }} hot={{ color: "#ffd23f" }} />
      <Mark color={K} font="Rubik" />
      <AbsoluteFill style={{ background: K, opacity: 1 - lin(T, 0, 0.12) }} />
      <Sound sfx={sfx} />
    </AbsoluteFill>
  );
};
