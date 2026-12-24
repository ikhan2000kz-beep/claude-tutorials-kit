// Өз стилің: көрінісі stil.ts-тен, мазмұны film.ts-тен алынады. Бұл файлға тиіспе (жаңа белгі не өрнек қоспасаң).
import React from "react";
import { AbsoluteFill, Img, Sequence, continueRender, delayRender, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Audio } from "@remotion/media";
import { loadFont } from "@remotion/fonts";
import { icons } from "lucide-react";
import { lin, mix, pop, ramp } from "../ui";
import { STIL as S } from "./stil";
import { FILM } from "./film";
import timing from "./timing.json";
import type { Scene, Stil, Tone } from "./types";

// ---------- қаріптер ----------
const FILES: Record<Stil["head"], [string, string][]> = {
  Onest: [["Onest.ttf", "100 900"]], Montserrat: [["Montserrat.ttf", "100 900"]], Rubik: [["Rubik.ttf", "300 900"]], Oswald: [["Oswald.ttf", "200 700"]],
  Nunito: [["Nunito.ttf", "200 1000"]], Bitter: [["Bitter.ttf", "100 900"]], Lora: [["Lora.ttf", "400 700"]], Caveat: [["Caveat.ttf", "400 700"]], "PT Serif": [["PTSerifBold.ttf", "700"]],
  Inter: [["Inter-Regular.otf", "400"], ["Inter-SemiBold.otf", "600"], ["Inter-Bold.otf", "700"], ["Inter-ExtraBold.otf", "800"], ["Inter-Black.otf", "900"]],
};
const fonts = Promise.all([...new Set([S.head, S.body])].flatMap((f) => FILES[f].map(([u, w]) => loadFont({ family: f, url: staticFile(`fonts/${u}`), weight: w }))));
const Gate: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [ok, set] = React.useState(false), [h] = React.useState(() => delayRender("қаріптер"));
  React.useEffect(() => { fonts.then(() => { set(true); continueRender(h); }); }, [h]);
  return ok ? <>{children}</> : null;
};
let ctx: CanvasRenderingContext2D | null = null;
const plain = (s: string) => s.replace(/\*/g, ""), up = (s: string) => (S.upper ? s.toLocaleUpperCase("kk") : s);
/** жазуды еніне сыйғызады: ең ұзын жол maxW-ден аспайды */
const fit = (text: string, max: number, maxW: number, font: string = S.head, weight = S.headWeight) => {
  ctx ??= document.createElement("canvas").getContext("2d")!; ctx.font = `${weight} 100px "${font}"`;
  return Math.min(max, ...text.split("\n").map((l) => (maxW / Math.max(1, ctx!.measureText(l).width)) * 100));
};
/** ұзын тақырыпты өзі жолға бөледі: әр жол ≈ n әріптен аспайды */
const wrap = (t: string, n: number) => t.split("\n").map((l) => { const o: string[] = []; for (const w of l.split(" ")) { const k = o.length - 1; if (k >= 0 && plain(o[k] + " " + w).length <= n) o[k] += " " + w; else o.push(w); } return o.join("\n"); }).join("\n");

// ---------- түс ----------
const lum = (h: string) => { const c = [1, 3, 5].map((i) => { const v = parseInt(h.slice(i, i + 2), 16) / 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }); return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; };
const con = (a: string, b: string) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
/** осы түстің үстінде жақсы оқылатын түс */
const best = (bg: string, c: string[]) => c.reduce((a, b) => (con(b, bg) > con(a, bg) ? b : a));
const on = (bg: string, t: Tone, min = 3.1) => { const own = best(bg, [t[0], t[1]]); return con(own, bg) >= min ? own : best(bg, ["#ffffff", "#141414"]); };
const blend = (a: string, b: string, p: number) => "#" + [1, 3, 5].map((i) => Math.round(mix(parseInt(a.slice(i, i + 2), 16), parseInt(b.slice(i, i + 2), 16), p)).toString(16).padStart(2, "0")).join("");
const tone = (i: number): Tone => S.tones[(FILM[i].tone ?? i) % S.tones.length];

// ---------- уақыт ----------
type W = { w: string; b: boolean; s: number; e: number };
const LN = timing.lines as { scene: string; s: number; e: number; words: W[] }[], VOICE = timing.voice as boolean;
const need = (s: Scene) => { const n = plain([s.title, s.text ?? "", ...(s.items ?? []).map((x) => x[1]), s.button ?? ""].join(" ")).split(/\s+/).filter(Boolean).length; return s.sec ?? Math.min(8, Math.max(3.4, 2 + n * 0.36)); };
export const CUTS: number[] = []; let end = 0;
FILM.forEach((s, i) => { const l = LN.find((x) => x.scene === s.id); CUTS.push(i === 0 ? 0 : VOICE && l ? l.s - 0.35 : end); end = CUTS[i] + need(s); });
export const DUR = VOICE ? timing.duration + 0.6 : end + 0.6;
const till = (i: number) => (i + 1 < FILM.length ? CUTS[i + 1] : DUR + 1);
const CUT = 0.8, half = CUT / 2;

// ---------- белгі: 200×200 шаршының ішінде, ортасы 100,100 ----------
const poly = (n: number, f: (k: number) => number, rot = 0) => Array.from({ length: n }, (_, k) => { const a = (k / n) * Math.PI * 2 - Math.PI / 2 + rot, r = f(k); return `${k ? "L" : "M"}${(100 + r * Math.cos(a)).toFixed(2)} ${(100 + r * Math.sin(a)).toFixed(2)}`; }).join("") + "Z";
const blob = (t: number) => { const N = 8, P = Array.from({ length: N }, (_, k) => { const a = (k / N) * Math.PI * 2, r = 86 + 6 * Math.sin(t * 1.3 + k * 2.1) + 4 * Math.sin(t * 0.8 + k * 3.7); return [100 + r * Math.cos(a), 100 + r * Math.sin(a)]; });
  const m = (a: number[], b: number[]) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; let d = ""; P.forEach((q, k) => { const c = m(q, P[(k + 1) % N]); if (!k) { const s = m(P[N - 1], q); d = `M${s[0].toFixed(1)} ${s[1].toFixed(1)}`; } d += `Q${q[0].toFixed(1)} ${q[1].toFixed(1)} ${c[0].toFixed(1)} ${c[1].toFixed(1)}`; }); return d + "Z"; };
const Shape: React.FC<{ T: number; c: string; d: string; bg: string; open?: boolean }> = ({ T, c, d, bg, open }) => {
  const r = T * 9;
  switch (S.symbol) {
    case "kun": return <><g transform={`rotate(${r} 100 100)`}>{Array.from({ length: 16 }, (_, k) => <rect key={k} x={96} y={2 + 3 * Math.sin(T * 3 + k * 1.7)} width={8} height={24} rx={4} fill={k % 2 ? d : c} transform={`rotate(${k * 22.5} 100 100)`} />)}</g><circle cx={100} cy={100} r={66} fill={c} /></>;
    case "shanyraq": return <><circle cx={100} cy={100} r={92} fill={c} /><g fill="none" stroke={d} strokeWidth={5} strokeLinecap="round" transform={`rotate(${r * 0.7} 100 100)`}><circle cx={100} cy={100} r={82} strokeWidth={4} />{[0, 90].map((a) => <g key={a} transform={`rotate(${a} 100 100)`}><path d="M100 19V181M79 21Q86 100 79 179M121 21Q114 100 121 179" /></g>)}</g>{open ? null : <circle cx={100} cy={100} r={60} fill={c} stroke={d} strokeWidth={4} />}</>;
    case "gul": return <><g transform={`rotate(${r} 100 100)`}>{Array.from({ length: 8 }, (_, k) => <ellipse key={k} cx={100} cy={38} rx={27} ry={36} fill={k % 2 ? d : c} transform={`rotate(${k * 45} 100 100)`} />)}</g><circle cx={100} cy={100} r={57} fill={c} stroke={bg} strokeWidth={5} /></>;
    case "juldyz": return <path d={poly(24, (k) => (k % 2 ? 76 : 97), T * 0.16)} fill={c} strokeLinejoin="round" stroke={c} strokeWidth={5} />;
    case "tabaq": return <><circle cx={100} cy={100} r={96} fill={c} />{[86, 77, 68].map((q) => <circle key={q} cx={100} cy={100} r={q} fill="none" stroke={bg} strokeOpacity={0.35} strokeWidth={1.6} />)}<path d="M100 8A92 92 0 0 1 178 52" transform={`rotate(${r * 4} 100 100)`} fill="none" stroke={bg} strokeOpacity={0.5} strokeWidth={5} strokeLinecap="round" /><circle cx={100} cy={100} r={59} fill={c} /></>;
    case "sharshy": return <><rect x={22} y={22} width={156} height={156} rx={S.radius * 0.6} fill={d} transform={`rotate(${r * 0.8 + 14} 100 100)`} /><rect x={28} y={28} width={144} height={144} rx={S.radius * 0.55} fill={c} transform={`rotate(${Math.sin(T * 0.9) * 4 - 3} 100 100)`} /></>;
    case "jurek": return <path transform={`translate(100 104) scale(${1 + 0.035 * Math.max(0, Math.sin(T * 6)) ** 6}) translate(-100 -104)`} d="M100 184C40 140 8 108 8 66 8 34 32 14 58 14 77 14 92 24 100 40 108 24 123 14 142 14 168 14 192 34 192 66 192 108 160 140 100 184Z" fill={c} />;
    case "logo": return <image href={staticFile(S.logo ?? "")} x={8} y={8} width={184} height={184} />;
    default: return <path d={blob(T)} fill={c} />;
  }
};
const Face: React.FC<{ T: number; c: string }> = ({ T, c }) => {
  const b = T % 3.1, eye = b < 0.16 ? Math.abs(b / 0.08 - 1) : 1, look = Math.sin(T * 0.9) * 3.5;
  return <g transform={`translate(${look} 0)`}>{[-20, 20].map((x) => <ellipse key={x} cx={100 + x} cy={92} rx={6} ry={Math.max(0.9, 9 * eye)} fill={c} />)}<path d={`M82 110Q100 ${128 + 3 * Math.sin(T * 2)} 118 110`} stroke={c} strokeWidth={5.5} fill="none" strokeLinecap="round" /></g>;
};

// ---------- фондағы өрнек ----------
const wave = (y: number, amp: number, len: number, ph: number, bottom = 1980) => { let d = `M-40 ${bottom}V${y}`; for (let x = -40; x <= 1120; x += 40) d += `L${x} ${(y + amp * Math.sin((x / len) * Math.PI * 2 + ph)).toFixed(1)}`; return d + `V${bottom}Z`; };
const spark = (x: number, y: number, r: number) => `M${x} ${y - r}Q${x + r * 0.14} ${y - r * 0.14} ${x + r} ${y}Q${x + r * 0.14} ${y + r * 0.14} ${x} ${y + r}Q${x - r * 0.14} ${y + r * 0.14} ${x - r} ${y}Q${x - r * 0.14} ${y - r * 0.14} ${x} ${y - r}Z`;
const horn = "M0 -46C16 -30 14 -12 0 -6C-14 -12 -16 -30 0 -46ZM0 8C10 -18 40 -28 50 -6C56 12 40 26 28 18C20 12 26 0 34 4M0 8C-10 -18 -40 -28 -50 -6C-56 12 -40 26 -28 18C-20 12 -26 0 -34 4M0 8V40";
const Decor: React.FC<{ T: number; t: Tone }> = ({ T, t: [bg, ink, c, d] }) => {
  const soft = blend(bg, ink, 0.12);
  switch (S.decor) {
    case "tolqyn": return <><path d={wave(1600, 26, 760, T * 0.9)} fill={blend(bg, d, 0.55)} /><path d={wave(1690, 30, 620, -T * 1.1 + 1)} fill={d} /><path d={wave(1790, 24, 700, T * 1.3 + 2)} fill={c} /></>;
    case "saule": return <g transform="translate(540 700)">{Array.from({ length: 18 }, (_, k) => <path key={k} d="M0 0L-150 -1700H150Z" fill={soft} opacity={0.55} transform={`rotate(${k * 20 + T * 3})`} />)}</g>;
    case "nukte": return <g fill={soft}>{Array.from({ length: 13 * 23 }, (_, k) => { const x = (k % 13) * 90, y = Math.floor(k / 13) * 90 - ((T * 14) % 90); return <circle key={k} cx={x} cy={y} r={5 + 3 * Math.sin(T * 1.4 + x * 0.006 + y * 0.005)} />; })}</g>;
    case "tor": return <g stroke={soft} strokeWidth={2.5}>{Array.from({ length: 13 }, (_, k) => <path key={k} d={`M${k * 90} 0V1920`} />)}{Array.from({ length: 23 }, (_, k) => <path key={`h${k}`} d={`M0 ${k * 90 - ((T * 14) % 90)}H1080`} />)}</g>;
    case "oyu": return <>{[96, 1824].map((y, r) => <g key={y}><rect x={0} y={r ? y - 78 : 0} width={1080} height={174} fill={c} />{Array.from({ length: 11 }, (_, k) => <g key={k} transform={`translate(${((k * 132 + (r ? -T : T) * 22) % 1452 + 1452) % 1452 - 132} ${r ? y + 10 : y - 8}) scale(${r ? 1 : -1} ${r ? 1.05 : -1.05})`}><path d={horn} fill="none" stroke={on(c, [bg, ink, c, d])} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" /></g>)}</g>)}</>;
    case "juldyzsha": return <>{[[110, 200, 34], [950, 170, 44], [540, 120, 20], [1036, 560, 20], [40, 640, 24], [40, 1010, 18], [1042, 1250, 18], [130, 1830, 34], [900, 1800, 46], [700, 1870, 18]].map(([x, y, r], k) => <path key={k} d={spark(x, y + Math.sin(T + k) * 10, r * (0.8 + 0.3 * Math.sin(T * 2.2 + k * 1.9)))} fill={k % 2 ? c : d} />)}</>;
    default: return null;
  }
};

// ---------- сахна ауысуы: жаңа фон қалай жабады (p: 0→1) ----------
const cutPath = (p: number, T: number, x: number, y: number): string => {
  const e = p * p * (3 - 2 * p);
  switch (S.cut) {
    case "tolqyn": return wave(mix(2060, -140, e), 70 * (1 - Math.abs(2 * p - 1)) + 10, 820, T * 5);
    case "shenber": { const r = e * 1750; return `M${x - r} ${y}A${r} ${r} 0 1 0 ${x + r} ${y}A${r} ${r} 0 1 0 ${x - r} ${y}Z`; }
    case "syrgu": { const k = mix(1360, -280, e); return `M${k + 140} 0H1400V1920H${k - 140}Z`; }
    case "jolaq": return Array.from({ length: 6 }, (_, k) => { const q = Math.max(0, Math.min(1, p * 1.9 - k * 0.18)), h = q * q * (3 - 2 * q) * 1920; return k % 2 ? `M${k * 180} 0h181v${h}h-181Z` : `M${k * 180} 1920h181v${-h}h-181Z`; }).join("");
    default: { const w = 540 * e, h = 960 * e; return `M${540 - w} ${960 - h}H${540 + w}V${960 + h}H${540 - w}Z`; }
  }
};

// ---------- жазу ----------
type Tk = { w: string; b: boolean; k: number };
const lines = (t: string): Tk[][] => { let k = 0, on_ = false; return t.split("\n").map((l) => l.split(" ").filter(Boolean).map((w) => { const st = w.startsWith("*") || on_, m = (w.match(/\*/g) ?? []).length; if (m % 2) on_ = !on_; return { w: up(w.replace(/\*/g, "")), b: st || m > 0, k: k++ }; }).reduce<Tk[]>((a, x) => { const z = a[a.length - 1]; if (S.hl !== "tus" && z?.b && x.b) z.w += "\u00a0" + x.w; else a.push(x); return a; }, [])); };
const Head: React.FC<{ T: number; at: number; out: number; text: string; size: number; t: Tone; align?: "left" | "center"; lh?: number }> = ({ T, at, out, text, size, t, align = S.align === "sol" ? "left" : "center", lh = S.hl === "boyau" ? 1.22 : 1.08 }) => {
  const o = 1 - lin(T, out - 0.3, out), [, ink, , d] = t, acc = con(d, t[0]) >= 3 ? d : con(t[2], t[0]) >= 3 ? t[2] : ink, box = d, L = lines(text);
  let ch = 0; const total = L.flat().reduce((a, x) => a + x.w.length + 1, 0), shown = Math.floor((T - at) * Math.max(16, total / 1.3));
  return (
    <div style={{ fontFamily: S.head, fontWeight: S.headWeight, fontSize: size, lineHeight: lh, letterSpacing: S.head === "Caveat" ? 0 : "-0.025em", color: ink, textAlign: align, opacity: o, transform: `translateY(${(1 - o) * -46}px)` }}>
      {L.map((l, i) => (
        <div key={i} style={{ whiteSpace: "nowrap" }}>
          {l.map((x, j) => {
            const a = at + x.k * 0.075, p = ramp(T, a, 0.6), q = pop(T, a, 0.55), hp = ramp(T, a + 0.28, 0.5), mark = x.b && S.hl === "boyau";
            const st: React.CSSProperties = { display: "inline-block", position: "relative", color: x.b ? (S.hl === "tus" ? acc : mark ? on(box, t) : ink) : ink, padding: mark ? "0 .16em" : 0 };
            let inner: React.ReactNode = x.w, tr = "", op = 1, bl = 0;
            if (S.letters === "koterilu") tr = `translateY(${(1 - p) * 112}%) rotate(${(1 - p) * 5}deg)`;
            else if (S.letters === "zum") { tr = `scale(${mix(1.9, 1, p)})`; op = lin(T, a, a + 0.2); bl = (1 - p) * 14; }
            else if (S.letters === "syrgu") { tr = `translateX(${(1 - p) * (i % 2 ? 620 : -620)}px) skewX(${(1 - p) * (i % 2 ? 14 : -14)}deg)`; op = lin(T, a, a + 0.12); }
            else if (S.letters === "tusu") inner = [...x.w].map((c, m) => { const b = a + m * 0.028, r = pop(T, b, 0.6); return <span key={m} style={{ display: "inline-block", transform: `translateY(${(1 - r) * -190}px) rotate(${(1 - r) * (m % 2 ? 24 : -24)}deg)`, opacity: lin(T, b, b + 0.14) }}>{c}</span>; });
            else { const from = ch; ch += x.w.length + 1; inner = [...x.w].map((c, m) => <span key={m} style={{ opacity: from + m < shown ? 1 : 0 }}>{c}</span>); }
            const vis = S.letters === "teru" ? lin(T, at + (ch / Math.max(16, total / 1.3)), at + (ch / Math.max(16, total / 1.3)) + 0.3) : hp;
            return (
              <span key={j} style={{ display: "inline-block", marginRight: j < l.length - 1 ? "0.24em" : 0, position: "relative", ...(S.letters === "koterilu" && T < a + 0.7 ? { overflow: "hidden", padding: "0.16em 0.05em", margin: `-0.16em ${j < l.length - 1 ? "0.19em" : "-0.05em"} -0.16em -0.05em` } : {}) }}>
                {mark ? <span style={{ position: "absolute", inset: "0.06em 0 -0.02em", background: box, borderRadius: Math.min(S.radius, 26) * 0.6, transform: `scaleX(${vis}) rotate(-1deg)`, transformOrigin: "0 50%" }} /> : null}
                {x.b && S.hl === "syzyq" ? <svg viewBox="0 0 100 12" preserveAspectRatio="none" style={{ position: "absolute", left: 0, width: "100%", height: "0.17em", bottom: "-0.07em", overflow: "visible", clipPath: `inset(-60% ${(1 - vis) * 104 - 4}% -60% -4%)` }}><path d="M2 8Q26 1 50 6T98 4" fill="none" stroke={acc} strokeLinecap="round" vectorEffect="non-scaling-stroke" style={{ strokeWidth: size * 0.075 }} /></svg> : null}
                <span style={{ ...st, transform: `${tr} ${S.letters === "tusu" && x.b ? `scale(${mix(0.9, 1, q)})` : ""}`, opacity: op, filter: bl > 0.3 ? `blur(${bl}px)` : undefined }}>{inner}</span>
              </span>
            );
          })}
        </div>
      ))}
    </div>
  );
};
const Small: React.FC<{ T: number; at: number; out: number; text: string; c: string; size?: number; align?: "left" | "center"; w?: number }> = ({ T, at, out, text, c, size = 50, align = S.align === "sol" ? "left" : "center", w }) => (
  <div style={{ fontFamily: S.body, fontWeight: S.body === "PT Serif" ? 700 : S.body === "Caveat" ? 600 : 500, fontSize: S.body === "Caveat" ? size * 1.25 : S.body === "Oswald" ? size * 1.1 : size, lineHeight: 1.32, color: c, textAlign: align, maxWidth: w, textWrap: "balance", opacity: ramp(T, at, 0.5) * (1 - lin(T, out - 0.3, out)), transform: `translateY(${(1 - ramp(T, at, 0.6)) * 44}px)` }}>{plain(text)}</div>
);
const box = (t: Tone, fill = t[2]): React.CSSProperties => {
  const [bg, ink] = t, r = S.radius;
  if (S.panel === "syzyq") return { border: `5px solid ${ink}`, borderRadius: r, color: ink };
  if (S.panel === "stiker") return { background: fill, border: `5px solid ${ink}`, borderRadius: r, boxShadow: `10px 10px 0 ${ink}`, color: on(fill, t, 4.5) };
  if (S.panel === "aynek") return { background: `${lum(bg) > 0.4 ? "#ffffff" : "#ffffff"}${lum(bg) > 0.4 ? "b8" : "24"}`, border: `2px solid ${lum(bg) > 0.4 ? "#ffffff" : "#ffffff55"}`, borderRadius: r, boxShadow: "0 24px 60px #00000022", color: ink };
  return { background: fill, borderRadius: r, color: on(fill, t, 4.5) };
};
const Ico: React.FC<{ n: Scene["icon"]; s: number; c: string; w?: number }> = ({ n, s, c, w = 1.7 }) => { const I = icons[n as keyof typeof icons] ?? icons.Sparkles; return <I size={s} color={c} strokeWidth={w} style={{ display: "block" }} />; };

// ---------- белгінің әр сахнадағы орны: [x, y, өлшемі, бұрылуы] ----------
const pose = (i: number): [number, number, number, number] => {
  const s = FILM[i], k = (s.n ?? i) % 3, L = S.align === "sol";
  switch (s.kind) {
    case "title": return [L ? 640 : 540, 610, 820, 0];
    case "point": return L ? [k === 1 ? 650 : k === 2 ? 430 : 600, 650, 800, k === 1 ? 10 : -10] : [540, 650, 840, k ? 8 : -8];
    case "list": return L ? [872, 340, 330, 14] : [540, 345, 270, 8];
    case "number": return [540, 740, 1000, -8];
    case "photo": return [540, 670, 900, 6];
    case "quote": return [L ? 300 : 540, 500, 470, -12];
    default: return [540, 560, 640, 0];
  }
};
const at = (T: number) => { let i = 0; CUTS.forEach((c, k) => { if (T >= c) i = k; }); return i; };
const Symbol_: React.FC<{ T: number }> = ({ T }) => {
  const i = at(T + half), now = pose(i), was = i ? pose(i - 1) : null, p = i ? ramp(T, CUTS[i] - half, 1.05) : pop(T, 0.05, 0.8);
  const [x, y, z, r] = was ? now.map((v, k) => mix(was[k], v, p)) : [now[0], now[1], now[2] * p, mix(-70, now[3], p)];
  const t = tone(i), pt = i ? tone(i - 1) : t, q = i ? lin(T, CUTS[i] - half * 0.4, CUTS[i] + half * 0.6) : 1, c = blend(pt[2], t[2], q), d = blend(pt[3], t[3], q), bg = blend(pt[0], t[0], q), s = FILM[i];
  const inIco = pop(T, CUTS[i] + 0.12, 0.6), squash = i ? 1 + 0.09 * Math.sin(Math.min(1, lin(T, CUTS[i] - half, CUTS[i] + 0.75)) * Math.PI * 3) * (1 - lin(T, CUTS[i], CUTS[i] + 0.8)) : 1, bob = Math.sin(T * 1.7) * 9, ic = on(c, t);
  return (
    <div style={{ position: "absolute", left: x - z / 2, top: y - z / 2 + bob, width: z, height: z, transform: `rotate(${r + Math.sin(T * 1.1) * 2.4}deg) scale(${squash}, ${2 - squash})` }}>
      <svg viewBox="0 0 200 200" style={{ position: "absolute", inset: 0, overflow: "visible" }}><Shape T={T} c={c} d={d} bg={bg} open={!S.face && !s.icon && !s.img && s.kind !== "number"} />{S.face && !s.icon && !s.img && s.kind !== "number" && S.symbol !== "logo" ? <Face T={T} c={ic} /> : null}</svg>
      <div style={{ position: "absolute", inset: 0, display: "grid", placeItems: "center", transform: `rotate(${-r - Math.sin(T * 1.1) * 2.4}deg)` }}>
        {s.icon && !s.img && s.kind !== "number" ? <div style={{ transform: `scale(${inIco}) rotate(${(1 - inIco) * -60 + Math.sin(T * 2.3) * 4}deg)` }}><Ico n={s.icon} s={z * 0.36} c={ic} /></div> : null}
        {s.kind === "photo" && s.img ? <div style={{ width: z * 0.8, height: z * 0.8, borderRadius: S.symbol === "sharshy" ? S.radius * 2 : "50%", overflow: "hidden", border: `10px solid ${bg}`, transform: `scale(${inIco})` }}><Img src={staticFile(s.img)} style={{ width: "100%", height: "100%", objectFit: "cover", transform: `scale(${1.08 + 0.02 * (T - CUTS[i])})` }} /></div> : null}
        {s.kind === "number" ? <div style={{ textAlign: "center", color: ic, fontFamily: S.head, fontWeight: S.headWeight, lineHeight: 1, letterSpacing: "-0.03em", transform: `scale(${inIco})` }}><div style={{ fontSize: fit(String(s.value ?? 0), 330, z * 0.52) }}>{Math.round((s.value ?? 0) * ramp(T, CUTS[i] + 0.1, 1.5)).toLocaleString("ru")}</div>{s.unit ? <div style={{ fontSize: fit(s.unit, 84, z * 0.5), marginTop: 14, letterSpacing: 0 }}>{up(s.unit)}</div> : null}</div> : null}
      </div>
    </div>
  );
};

// ---------- сахнаның жазуы ----------
const Body: React.FC<{ T: number; i: number }> = ({ T, i }) => {
  const s = FILM[i], t = tone(i), a = CUTS[i] + (i ? 0.12 : 0.45), out = till(i) - 0.1, L = S.align === "sol", x = 84, w = 1080 - x * 2;
  if (T < CUTS[i] - 0.05 || T > out + 0.05) return null;
  const H = (txt: string, max: number, n: number, y: number, h: number, extra?: React.ReactNode) => { const q = wrap(txt, n), k = q.split("\n").length, z = Math.min(fit(up(plain(q)), max, w * 0.97), h / k / 1.08);
    return <div style={{ position: "absolute", left: x, right: x, top: y }}><Head T={T} at={a} out={out} text={q} size={z} t={t} />{extra}</div>; };
  const sm = (d: number) => (s.text && !VOICE ? <div style={{ marginTop: 30, display: "flex", justifyContent: L ? "flex-start" : "center" }}><Small T={T} at={a + d} out={out} text={s.text} c={blend(t[1], t[0], 0.16)} w={820} /></div> : null);
  if (s.kind === "title") return H(s.title, 176, 17, 1070, VOICE ? 390 : 500, sm(0.7));
  if (s.kind === "quote") return H(s.title, 160, 15, 820, VOICE ? 600 : 700, sm(0.9));
  if (s.kind === "number" || s.kind === "photo") return H(s.title, 124, 18, s.kind === "photo" ? 1180 : 1270, 270, sm(0.6));
  if (s.kind === "point") {
    const b = pop(T, a - 0.05, 0.5), left = L ? ((s.n ?? i) % 3 === 2 ? 1080 - x - 170 : x) : 130, o = 1 - lin(T, out - 0.3, out);
    return <>{s.n ? <div style={{ position: "absolute", left, top: 225, width: 170, height: 170, display: "grid", placeItems: "center", fontFamily: S.head, fontWeight: S.headWeight, fontSize: 104, lineHeight: 1, opacity: Math.min(1, b) * o, transform: `scale(${b}) rotate(${(1 - b) * -40 - 6}deg)`, ...box(t, t[3]) }}>{s.n}</div> : null}{H(s.title, 146, 15, 1130, 330, sm(0.55))}</>;
  }
  if (s.kind === "list") return <><div style={{ position: "absolute", left: x, right: x, top: L ? 235 : 510 }}><Head T={T} at={a} out={out} text={wrap(s.title, L ? 12 : 17)} size={Math.min(fit(up(plain(wrap(s.title, L ? 12 : 17))), 132, L ? 590 : w * 0.97), 260 / wrap(s.title, L ? 12 : 17).split("\n").length / 1.08)} t={t} /></div><div style={{ position: "absolute", left: x, right: x, top: (L ? 610 : 770) + Math.max(0, 4 - (s.items ?? []).length) * 40, display: "grid", gap: 30 }}>{(s.items ?? []).map(([ic, tx], k) => { const q = pop(T, a + 0.5 + k * 0.32, 0.6), st = box(t, k % 2 ? t[3] : t[2]), o = 1 - lin(T, out - 0.3, out); return <div key={k} style={{ display: "flex", alignItems: "center", gap: 34, padding: "34px 40px", fontFamily: S.body, fontWeight: 600, fontSize: fit(tx, 62, 640, S.body, 600), lineHeight: 1.15, opacity: Math.min(1, Math.max(0, q)) * o, transform: `translateX(${(1 - q) * 260}px) rotate(${(1 - q) * 5}deg)`, ...st }}><Ico n={ic} s={96} c={st.color as string} />{tx}</div>; })}</div></>;
  const bt = pop(T, a + 0.75, 0.6), pulse = 1 + 0.025 * Math.max(0, Math.sin((T - a) * 4)), q = wrap(s.title, 15), k = q.split("\n").length;
  return <div style={{ position: "absolute", left: x, right: x, top: 960, display: "grid", justifyItems: "center", gap: 46 }}><Head T={T} at={a} out={out} text={q} size={Math.min(fit(up(plain(q)), 156, w * 0.97), 350 / k / 1.08)} t={t} align="center" />{s.button ? <div style={{ padding: "34px 64px", fontFamily: S.body, fontWeight: 700, fontSize: fit(s.button, 62, 700, S.body, 700), lineHeight: 1.1, opacity: Math.min(1, Math.max(0, bt)), transform: `scale(${bt * pulse})`, ...box(t, t[3]) }}>{plain(s.button)}</div> : null}{s.text && !VOICE ? <Small T={T} at={a + 1} out={out} text={s.text} c={t[1]} size={46} align="center" /> : null}</div>;
};

// ---------- субтитр (тек дауыс болса) ----------
const CH: W[][] = LN.flatMap((l) => { const o: W[][] = []; let c: W[] = [], n = 0; for (const w of l.words) { if (c.length && n + w.w.length > 22) { o.push(c); c = []; n = 0; } c.push(w); n += w.w.length + 1; } if (c.length === 1 && o.length && o[o.length - 1].length > 2) c.unshift(o[o.length - 1].pop()!); return c.length ? [...o, c] : o; });
const Sub: React.FC<{ T: number }> = ({ T }) => { let i = -1; CH.forEach((c, k) => { if (T >= c[0].s - 0.1) i = k; }); if (!VOICE || i < 0 || T > (CH[i + 1]?.[0].s ?? DUR) - 0.08) return null; const t = tone(at(T)), fg = on(t[1], t, 4.5);
  return <div style={{ position: "absolute", left: 60, right: 60, top: 1500, textAlign: "center" }}><span style={{ display: "inline-block", background: t[1], color: fg, borderRadius: Math.min(S.radius, 30), padding: "14px 30px", fontFamily: S.body, fontWeight: 700, fontSize: 58, lineHeight: 1.2 }}>{CH[i].map((w, k) => <span key={k} style={{ opacity: T >= w.s - 0.05 ? 1 : 0.42 }}>{w.w}{k < CH[i].length - 1 ? " " : ""}</span>)}</span></div>; };

const GRAIN = `url("data:image/svg+xml,${encodeURIComponent("<svg xmlns='http://www.w3.org/2000/svg' width='300' height='300'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='.8' numOctaves='2' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 .3  0 0 0 0 .25  0 0 0 0 .2  0 0 0 1.1 -.42'/></filter><rect width='300' height='300' filter='url(#n)'/></svg>")}")`;
const Film: React.FC = () => {
  const { fps } = useVideoConfig(), T = useCurrentFrame() / fps, i = at(T), nx = i + 1 < FILM.length ? i + 1 : -1, inn = i && T < CUTS[i] + half ? i : nx > 0 && T > CUTS[nx] - half ? nx : -1, base = inn > 0 ? inn - 1 : i;
  const p = inn > 0 ? lin(T, CUTS[inn] - half, CUTS[inn] + half) : 0, [sx, sy] = pose(Math.max(0, base)), punch = inn > 0 ? Math.sin(p * Math.PI) * (S.cut === "zum" ? 0.12 : 0.03) : 0, z = 1.014 + punch + 0.012 * Math.sin(T * 0.5);
  const lag = (d: number) => Math.max(0, Math.min(1, p * 1.22 - d));
  return (
    <AbsoluteFill style={{ background: tone(base)[0], overflow: "hidden" }}>
      <AbsoluteFill style={{ transform: `scale(${z})` }}>
        <svg viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>
          <rect width={1080} height={1920} fill={tone(base)[0]} /><Decor T={T} t={tone(base)} />
          {inn > 0 ? <><path d={cutPath(lag(0), T, sx, sy)} fill={tone(inn)[3]} /><path d={cutPath(lag(0.1), T, sx, sy)} fill={tone(inn)[2]} /><clipPath id="c"><path d={cutPath(lag(0.2), T, sx, sy)} /></clipPath><g clipPath="url(#c)"><rect width={1080} height={1920} fill={tone(inn)[0]} /><Decor T={T} t={tone(inn)} /></g></> : null}
        </svg>
        <Symbol_ T={T} />
        {FILM.map((_, k) => <Body key={k} T={T} i={k} />)}
        <Sub T={T} />
      </AbsoluteFill>
      {S.grain ? <AbsoluteFill style={{ backgroundImage: GRAIN, opacity: 0.55, mixBlendMode: "multiply" }} /> : null}
      {S.mark ? <div style={{ position: "absolute", left: 0, right: 0, top: 1682, textAlign: "center" }}><span style={{ fontFamily: S.body, fontWeight: 600, fontSize: 36, color: S.decor === "tolqyn" ? on(tone(at(T))[3], tone(at(T))) : blend(tone(at(T))[1], tone(at(T))[0], 0.25) }}>{S.mark}</span></div> : null}
    </AbsoluteFill>
  );
};
const Dybys: React.FC = () => { const { fps } = useVideoConfig(), fx: [number, string, number][] = [[0.1, "whoosh", 0.3]];
  FILM.forEach((s, i) => { if (i) fx.push([CUTS[i] - half, i % 2 ? "whoosh" : "page-turn", 0.42]); if (s.kind === "point" || s.kind === "photo") fx.push([CUTS[i] + 0.14, "switch", 0.4]); if (s.kind === "list") (s.items ?? []).forEach((_, k) => fx.push([CUTS[i] + 0.64 + k * 0.32, "mouse-click", 0.35])); if (s.kind === "number") fx.push([CUTS[i] + 1.5, "ding", 0.3]); if (s.kind === "cta") fx.push([CUTS[i] + 0.9, "ding", 0.35]); });
  return <>{VOICE ? <Audio src={staticFile("voice.wav")} /> : null}<Audio src={staticFile("music.wav")} volume={(f) => (VOICE ? 0.13 : 0.5) * Math.min(1, Math.max(0, (DUR - f / fps) / 1.2))} />{fx.map(([t, f, v], i) => <Sequence key={i} from={Math.max(0, Math.round(t * fps))} durationInFrames={Math.round(1.6 * fps)} layout="none"><Audio src={staticFile(`sfx/${f}.wav`)} volume={v} /></Sequence>)}</>; };
export const Oz: React.FC = () => <><Gate><Film /></Gate><Dybys /></>;

export const OzCover: React.FC = () => <Gate><Cover /></Gate>;
const Cover: React.FC = () => { const t = tone(0), q = wrap(FILM[0].title, 13), k = q.split("\n").length;
  return <AbsoluteFill style={{ background: t[0] }}><svg viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}><Decor T={2} t={t} /></svg><svg viewBox="0 0 200 200" style={{ position: "absolute", left: 200, top: 330, width: 680, height: 680, overflow: "visible" }}><Shape T={2} c={t[2]} d={t[3]} bg={t[0]} open={!S.face} />{S.face && S.symbol !== "logo" ? <Face T={2} c={on(t[2], t)} /> : null}</svg><div style={{ position: "absolute", left: 70, right: 70, top: 1050 }}><Head T={99} at={0} out={999} text={q} size={Math.min(fit(up(plain(q)), 170, 900), 500 / k / 1.08)} t={t} align="center" /></div>{S.grain ? <AbsoluteFill style={{ backgroundImage: GRAIN, opacity: 0.55, mixBlendMode: "multiply" }} /> : null}</AbsoluteFill>; };
