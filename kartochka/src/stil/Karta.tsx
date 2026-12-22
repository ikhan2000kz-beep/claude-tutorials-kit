// КАРТОЧКА: ақшыл фон, ақ карточкалар — kartochka стилі, сол мәтінмен.
import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { Background, C, Card, FONT, appear } from "../ui";
import { Mark, ORDER, Sfx, Sound, Sub, W, WE, lin, mix, pop, ramp, win } from "./base";

const F: React.CSSProperties = { fontFamily: FONT, color: C.ink };
const Mid: React.FC<{ y: number; children: React.ReactNode; style?: React.CSSProperties }> = ({ y, children, style }) => <div style={{ position: "absolute", left: 0, right: 0, top: y, display: "flex", justifyContent: "center", ...style }}>{children}</div>;
const Head: React.FC<{ T: number; n: number; t: number; children: React.ReactNode }> = ({ T, n, t, children }) => (
  <Mid y={300} style={appear(T, t)}><div style={{ ...F, display: "flex", alignItems: "center", gap: 30, fontWeight: 900, fontSize: 104, letterSpacing: -4 }}><span style={{ background: C.accent, color: "#fff", width: 120, height: 120, borderRadius: 34, display: "grid", placeItems: "center", fontSize: 76 }}>{n}</span>{children}</div></Mid>
);
const Clock: React.FC<{ min: number; size: number }> = ({ min, size }) => (
  <svg width={size} height={size} viewBox="-100 -100 200 200"><circle r={92} fill="#fff" stroke={C.ink} strokeWidth={9} />{Array.from({ length: 12 }, (_, i) => <line key={i} y1={-78} y2={i % 3 ? -70 : -62} transform={`rotate(${i * 30})`} stroke={C.ink} strokeWidth={6} strokeLinecap="round" />)}
    <line y2={-40} transform={`rotate(${min / 2})`} stroke={C.ink} strokeWidth={12} strokeLinecap="round" /><line y2={-62} transform={`rotate(${min * 6})`} stroke={C.accent} strokeWidth={8} strokeLinecap="round" /><circle r={8} fill={C.ink} /></svg>
);
const hhmm = (m: number) => `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(Math.round(m) % 60).padStart(2, "0")}`;

const Time: React.FC<{ T: number; from: number; to: number; a: number; b: number; y: number }> = ({ T, from, to, a, b, y }) => {
  const m = mix(from, to, ramp(T, a, b - a));
  return <Mid y={y} style={appear(T, a - 0.45)}><Card radius={64} style={{ width: 720, padding: "64px 0 48px", display: "flex", flexDirection: "column", alignItems: "center", gap: 22 }}><Clock min={m} size={360} /><div style={{ ...F, fontWeight: 900, fontSize: 170, letterSpacing: -8, fontVariantNumeric: "tabular-nums", color: T > b - 0.2 ? C.accent : C.ink }}>{hhmm(m)}</div></Card></Mid>;
};
const S0: React.FC<{ T: number }> = ({ T }) => <><Mid y={260} style={appear(T, W("hook", 0) - 0.1)}><div style={{ ...F, fontWeight: 900, fontSize: 132, letterSpacing: -6 }}>Ерте тұрсаң</div></Mid><Time T={T} from={420} to={360} a={W("hook", 1)} b={WE("hook", 3)} y={500} /></>;
const S1: React.FC<{ T: number }> = ({ T }) => (
  <><Head T={T} n={1} t={W("tynysh", 0) - 0.1}>Таң тыныш</Head>
    {["Хабарлама", "Қоңырау", "Лента"].map((x, i) => { const t = W("tynysh", 1) + i * 0.16, off = ramp(T, W("tynysh", 3) + i * 0.22, 0.4); return (
      <Mid key={x} y={560 + i * 210} style={appear(T, t)}><Card radius={44} style={{ width: 800, height: 172, display: "flex", alignItems: "center", gap: 34, padding: "0 44px", boxSizing: "border-box", opacity: mix(1, 0.55, off), transform: `scale(${mix(1, 0.94, off)})` }}>
        <svg width={92} height={92} viewBox="0 0 92 92"><rect width={92} height={92} rx={26} fill={off > 0.5 ? "#d5d5da" : ["#2F6FEB", "#22A05A", "#D97757"][i]} />{i === 0 ? <path d="M24 28 h44 v30 h-26 l-12 12 v-12 h-6 Z" fill="#fff" /> : i === 1 ? <path d="M30 24 l10 2 3 14 -7 6 q5 10 14 14 l6 -7 14 3 2 10 q-4 8 -14 6 q-28 -6 -34 -34 q-1 -10 6 -14 Z" fill="#fff" /> : <><rect x={25} y={25} width={42} height={18} rx={6} fill="#fff" /><rect x={25} y={50} width={42} height={18} rx={6} fill="#fff" /></>}</svg>
        <div style={{ ...F, fontWeight: 800, fontSize: 60, letterSpacing: -2, flex: 1, position: "relative" }}><span style={{ position: "relative" }}>{x}<span style={{ position: "absolute", left: -6, top: "54%", height: 8, borderRadius: 4, background: C.accent, width: `calc(${off * 100}% + ${off * 12}px)` }} /></span></div>
        <div style={{ ...F, fontWeight: 700, fontSize: 36, color: C.grey, opacity: off }}>өшік</div></Card></Mid>); })}</>
);
const S2: React.FC<{ T: number }> = ({ T }) => {
  const n = Math.round(30 * lin(T, W("uaqyt", 5), WE("uaqyt", 7)));
  return <><Head T={T} n={2} t={W("uaqyt", 0) - 0.1}>+1 сағат</Head>
    <Mid y={540} style={appear(T, W("uaqyt", 1))}><Card radius={56} style={{ width: 860, padding: 50, boxSizing: "border-box" }}>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(10, 1fr)", gap: 16 }}>{Array.from({ length: 30 }, (_, i) => <div key={i} style={{ height: 62, borderRadius: 18, background: i < n ? C.accent : "#ececf0", transform: `scale(${i < n ? 1 + 0.25 * (1 - lin(n, i, i + 3)) : 1})` }} />)}</div>
      <div style={{ ...F, marginTop: 44, display: "flex", alignItems: "baseline", justifyContent: "center", gap: 26, fontWeight: 900, letterSpacing: -8, fontSize: 230, lineHeight: 1, fontVariantNumeric: "tabular-nums" }}>{n}<span style={{ fontSize: 86, letterSpacing: -3, color: C.grey, fontWeight: 800 }}>сағат / ай</span></div></Card></Mid></>;
};
const S3: React.FC<{ T: number }> = ({ T }) => (
  <><Head T={T} n={3} t={W("asyqpa", 0) - 0.1}>Асықпайсың</Head>
    <Mid y={550} style={appear(T, W("asyqpa", 1) - 0.1)}><Card radius={56} style={{ width: 820, padding: "36px 56px", boxSizing: "border-box" }}>{[["06:00", "Таңғы ас"], ["06:30", "Жоспар"], ["07:00", "Жаттығу"]].map(([t, x], i) => { const a = [W("asyqpa", 1), W("asyqpa", 2), WE("asyqpa", 3)][i] + 0.2, p = pop(T, a, 0.4); return (
      <div key={x} style={{ ...F, display: "flex", alignItems: "center", gap: 36, height: 182, borderTop: i ? "3px solid #eeeef1" : undefined }}><div style={{ width: 84, height: 84, borderRadius: 28, background: p > 0.05 ? C.green : "#ececf0", display: "grid", placeItems: "center", transform: `scale(${mix(0.86, 1, p)})` }}><svg width={50} height={50} viewBox="0 0 50 50"><path d="M10 26 L21 37 L41 13" fill="none" stroke="#fff" strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={50} strokeDashoffset={50 * (1 - lin(T, a, a + 0.25))} /></svg></div><span style={{ fontWeight: 800, fontSize: 66, letterSpacing: -2, flex: 1 }}>{x}</span><span style={{ fontWeight: 600, fontSize: 46, color: C.grey }}>{t}</span></div>); })}</Card></Mid></>
);
const S4: React.FC<{ T: number }> = ({ T }) => <><Mid y={260} style={appear(T, W("cta", 0) - 0.1)}><div style={{ ...F, fontWeight: 900, fontSize: 116, letterSpacing: -5 }}>Ертең <span style={{ color: C.accent }}>−15 минут</span></div></Mid><Time T={T} from={420} to={405} a={W("cta", 1)} b={WE("cta", 5)} y={500} /></>;
const SC: Record<string, React.FC<{ T: number }>> = { hook: S0, tynysh: S1, uaqyt: S2, asyqpa: S3, cta: S4 };

export const Karta: React.FC = () => {
  const T = useCurrentFrame() / useVideoConfig().fps;
  const sfx: Sfx[] = [[0.05, "whoosh", 0.35], [WE("hook", 3), "ding", 0.25], [WE("uaqyt", 7), "ding", 0.3], [WE("cta", 5), "ding", 0.3]];
  ORDER.slice(1).forEach((n) => sfx.push([win(n)[0] - 0.2, "whoosh", 0.35]));
  [0, 1, 2].forEach((i) => sfx.push([W("tynysh", 3) + i * 0.22, "switch", 0.4], [[W("asyqpa", 1), W("asyqpa", 2), WE("asyqpa", 3)][i] + 0.2, "mouse-click", 0.45]));
  for (let t = W("uaqyt", 5); t < WE("uaqyt", 7); t += 0.09) sfx.push([t, "mouse-click", 0.12]);
  return (
    <AbsoluteFill><Background />
      {ORDER.map((n, i) => {
        const [a, b] = win(n), x = 0.25; if (T < a - x || T > b + x) return null;
        const p = i ? ramp(T, a - x, x * 2) : 1, q = i === ORDER.length - 1 ? 0 : lin(T, b - x, b + x), Cmp = SC[n], bl = mix(14, 0, p) + 16 * q;
        return <AbsoluteFill key={n} style={{ opacity: Math.min(p, 1 - q), transformOrigin: "50% 42%", transform: `translateY(${mix(70, 0, p) - 40 * q}px) scale(${mix(0.82, 1, p) * mix(1, 1.25, q * q) * (1.03 + 0.04 * lin(T, a, b))})`, filter: bl > 0.2 ? `blur(${bl}px)` : undefined }}><Cmp T={T} /></AbsoluteFill>;
      })}
      <Sub T={T} style={{ fontFamily: FONT, fontWeight: 500, letterSpacing: -1, color: "#3a3a3e", fontSize: 76 }} hot={{ color: C.accent, fontWeight: 800 }} />
      <Mark /><Sound sfx={sfx} />
    </AbsoluteFill>
  );
};
