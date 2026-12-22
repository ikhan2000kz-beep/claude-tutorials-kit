// ТАҚТА (Whiteboard): маркер сызады, камера тақта бойымен жылжиды, соңында бүкіл тақта көрінеді.
import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { Mark, ORDER, Sfx, Sound, W, lin, mix, scenePos, win } from "./base";

const INK = "#22262e", RED = "#e0452f", BLUE = "#2563c9", GREEN = "#1f9d57", ORANGE = "#f08a24";
/** Қадам: path (d) немесе жазу (text). a — басталу сәті, dur — ұзақтығы. Координаттар — тақта бойынша. */
type Step = { a: number; dur: number; c?: string; w?: number; o?: number; d?: string; text?: string; x?: number; y?: number; size?: number };

// ---- сызу құралдары ----
const circle = (x: number, y: number, r: number) => `M${x} ${y - r} C${x + r * 1.36} ${y - r * 1.02} ${x + r * 1.33} ${y + r * 1.03} ${x} ${y + r} C${x - r * 1.36} ${y + r * 1.0} ${x - r * 1.33} ${y - r} ${x + r * 0.12} ${y - r * 1.04}`;
const hatch = (x: number, y: number, w: number, h: number, n: number) => "M" + Array.from({ length: n + 1 }, (_, i) => `${x + (i % 2 ? w : 0)} ${y + (h * i) / n}`).join(" L");
const tick = (x: number, y: number, s = 1) => `M${x} ${y} l${22 * s} ${26 * s} l${46 * s} ${-64 * s}`;
/** қадамдарды a сәтінен бастап total секундқа кезекпен бөлу */
const seq = (a: number, total: number, items: Omit<Step, "a" | "dur">[]): Step[] => {
  const len = items.map((i) => (i.text ? i.text.length * (i.size ?? 100) * 0.42 : Math.max(120, measure(i.d!)[0] * 0.55)));
  const sum = len.reduce((p, c) => p + c, 0); let t = a;
  return items.map((i, k) => { const s = { ...i, a: t, dur: ((len[k] / sum) * total) * 0.92 } as Step; t += (len[k] / sum) * total; return s; });
};
const cache: Record<string, [number, (l: number) => DOMPoint]> = {};
const measure = (d: string) => {
  if (!cache[d]) { const p = document.createElementNS("http://www.w3.org/2000/svg", "path"); p.setAttribute("d", d); cache[d] = [p.getTotalLength(), (l) => p.getPointAtLength(l)]; }
  return cache[d];
};
const textW = (s: string, size: number) => { const c = document.createElement("canvas").getContext("2d")!; c.font = `700 ${size}px Caveat`; return c.measureText(s).width; };

// ---- тақта: 4 аймақ + ортадағы қорытынды ----
const X = 1240, Y = 2230;
const ZONE: [number, number][] = [[0, 0], [X, 0], [X, Y], [0, Y]];
const at = (z: number, d: string) => { // path-ты аймаққа жылжыту (тек M/L/C/S бас әріптері абсолют)
  const [ox, oy] = ZONE[z];
  return d.replace(/([MLCS])([^MLCSlcsmqaZz]+)/g, (_, k, n) => k + n.trim().split(/[\s,]+/).map((v: string, i: number) => +v + (i % 2 ? oy : ox)).join(" "));
};
/** жазу сыймаса — өзі кішірейеді */
const fit = (text: string, size: number, max: number) => size * Math.min(1, max / textW(text, size));
const tx = (z: number, text: string, x: number, y: number, size: number, c = INK) => ({ text, x: x + ZONE[z][0], y: y + ZONE[z][1], size: fit(text, size, 1010 - x), c });
const P = (z: number, d: string, c = INK, w = 11, o = 1) => ({ d: at(z, d), c, w, o });

const steps = (): Step[] => {
  const S = (i: number) => win(ORDER[i])[0];
  const len = (i: number) => win(ORDER[i])[1] - S(i);
  const [h, a, b, c, e] = ORDER;
  return [
    // 0. ілмек
    ...seq(W(h, 0) - 0.3, 1.5, [tx(0, "Ерте тұрсаң,", 130, 480, 200), tx(0, "не өзгереді?", 130, 680, 210, RED)]),
    ...seq(W(h, 0) + 1.25, len(0) - 2, [
      P(0, circle(540, 1080, 225), INK, 13), P(0, "M350 870 C330 790 430 750 470 830", RED, 13), P(0, "M730 870 C750 790 650 750 610 830", RED, 13),
      P(0, "M540 1090 L540 940", INK, 14), P(0, "M540 1090 L640 1140", INK, 14), P(0, "M400 1270 L360 1330", INK, 13), P(0, "M680 1270 L720 1330", INK, 13),
      P(0, "M270 800 L215 750 M250 890 L180 880", ORANGE, 11), P(0, "M810 800 L865 750 M830 890 L900 880", ORANGE, 11),
    ]),
    // 1. тыныш
    ...seq(W(a, 0), 1.2, [P(1, circle(190, 420, 78), RED, 11), tx(1, "1", 165, 470, 150, RED), tx(1, "Таң тыныш", 310, 480, 200)]),
    ...seq(W(a, 0) + 1.3, len(1) - 2.0, [
      P(1, "M390 700 L690 700 L690 1230 L390 1230 L390 690", INK, 13), P(1, "M500 750 L580 750", INK, 9),
      P(1, "M455 1040 C470 1000 460 900 540 890 C620 900 610 1000 625 1040 L455 1040", BLUE, 11), P(1, "M515 1070 C525 1095 555 1095 565 1070", BLUE, 11),
      P(1, "M430 1120 L660 840", RED, 16), tx(1, "z", 760, 860, 130, BLUE), tx(1, "Z", 830, 780, 180, BLUE),
      tx(1, "ешкім алаңдатпайды", 170, 1390, 135),
    ]),
    // 2. уақыт
    ...seq(W(b, 0), 1.2, [P(2, circle(190, 420, 78), RED, 11), tx(2, "2", 160, 470, 150, RED), tx(2, "+1 сағат", 310, 480, 210)]),
    ...seq(W(b, 0) + 1.3, len(2) - 2.1, [
      P(2, circle(300, 850, 165), INK, 13), P(2, "M300 850 L300 730", INK, 12), P(2, "M300 850 L380 890", INK, 12),
      P(2, "M510 850 C590 800 640 810 700 845 M660 790 L706 848 L640 880", ORANGE, 13),
      P(2, "M740 700 L990 700 L990 990 L740 990 L740 692", INK, 11), P(2, "M740 770 L990 770", RED, 20), tx(2, "ай", 805, 920, 150),
      tx(2, "30 сағат!", 220, 1290, 250, GREEN), P(2, "M210 1340 C400 1310 640 1320 880 1335 M250 1380 C420 1355 620 1360 840 1372", GREEN, 11),
    ]),
    // 3. асықпай
    ...seq(W(c, 0), 1.2, [P(3, circle(190, 420, 78), RED, 11), tx(3, "3", 162, 470, 150, RED), tx(3, "Асықпайсың", 310, 480, 190)]),
    ...seq(W(c, 0) + 1.3, len(3) - 1.9, [
      P(3, hatch(180, 900, 270, 190, 9), ORANGE, 15, 0.35), P(3, "M170 850 L190 1080 C200 1130 430 1130 440 1080 L460 850 L165 850", INK, 13), P(3, "M455 900 C560 880 560 1040 445 1030", INK, 12),
      P(3, "M250 790 C220 750 280 730 250 680 M370 790 C340 750 400 730 370 680", BLUE, 10),
      P(3, tick(590, 800), GREEN, 13), tx(3, "таңғы ас", 700, 830, 115), P(3, tick(590, 960), GREEN, 13), tx(3, "жоспар", 700, 990, 115), P(3, tick(590, 1120), GREEN, 13), tx(3, "жаттығу", 700, 1150, 115),
    ]),
    // қорытынды — ортада, бүкіл тақта көрінеді
    ...seq(W(e, 0) + 0.55, Math.min(2.6, len(4) - 1.6), [
      { text: "Ертең 15 минут", x: 430, y: 1870, size: fit("Ертең 15 минут", 330, 1500), c: RED }, { text: "ерте тұрып көр!", x: 480, y: 2110, size: fit("ерте тұрып көр!", 300, 1400), c: RED },
      { d: "M190 1930 C170 1330 2170 1310 2180 1900 C2190 2500 210 2510 180 1890", c: ORANGE, w: 20 },
    ]),
  ];
};

const Marker: React.FC<{ x: number; y: number; c: string; s: number }> = ({ x, y, c, s }) => (
  <g transform={`translate(${x} ${y}) scale(${s}) rotate(32)`}>
    <g transform="translate(26 14)" opacity={0.13}><rect x={-34} y={-430} width={68} height={400} rx={26} /></g>
    <path d="M-9 0 L-14 -34 L14 -34 L9 -4 Z" fill={c} />
    <path d="M-14 -34 L-32 -84 L32 -84 L14 -34 Z" fill="#30343c" />
    <rect x={-34} y={-400} width={68} height={318} rx={14} fill="#fff" stroke="#c9ccd2" strokeWidth={3} />
    <rect x={-34} y={-330} width={68} height={150} fill={c} /><rect x={-34} y={-440} width={68} height={66} rx={18} fill={c} />
    <rect x={-24} y={-398} width={10} height={312} rx={5} fill="#fff" opacity={0.5} />
  </g>
);

export const Taqta: React.FC = () => {
  const T = useCurrentFrame() / useVideoConfig().fps;
  const list = React.useMemo(steps, []);
  // камера: аймақтан аймаққа, соңында — бүкіл тақта
  const p = scenePos(T, 1.0), i = Math.min(3, Math.floor(p)), f = p - i;
  const cam = [...ZONE.map(([x, y]) => [x + 540, y + 900, 0.98]), [1160, 1960, 0.445]];
  const A = cam[i], B = cam[Math.min(4, i + 1)];
  const cx = mix(A[0], B[0], f), cy = mix(A[1], B[1], f), z = (mix(A[2], B[2], f) - (i < 3 ? 0.12 * Math.sin(Math.PI * f) : 0)) * (1 + 0.012 * Math.sin(T * 0.8));
  // маркердің ұшы
  let tip: [number, number] = [540, 900], col = INK, on = 1;
  const pt = (s: Step, q: number): [number, number] => {
    if (s.d) { const [L, g] = measure(s.d); const o = g(L * q); return [o.x, o.y]; }
    const w = textW(s.text!, s.size!); return [s.x! + w * q, s.y! - s.size! * (0.22 + 0.2 * Math.sin(q * s.text!.length * 5.2))];
  };
  const k = list.reduce((r, s, n) => (T >= s.a ? n : r), 0), cur = list[k], q = lin(T, cur.a, cur.a + cur.dur);
  tip = pt(cur, q); col = cur.c ?? INK;
  if (q >= 1) {
    const nx = list[k + 1];
    if (nx) { const t0 = cur.a + cur.dur, u = lin(T, Math.max(t0, nx.a - 0.45), nx.a), e = u * u * (3 - 2 * u), n = pt(nx, 0); tip = [mix(tip[0], n[0], e), mix(tip[1], n[1], e)]; if (e > 0.5) col = nx.c ?? INK; }
    else on = 1 - lin(T, cur.a + cur.dur + 0.1, cur.a + cur.dur + 0.5);
  }
  const sfx: Sfx[] = [];
  list.forEach((s) => { for (let t = s.a; t < s.a + s.dur - 0.12; t += 0.42) sfx.push([t, "marker", 0.16]); });
  ORDER.slice(1).forEach((n) => sfx.push([win(n)[0] - 0.35, "whoosh", 0.3]));
  return (
    <AbsoluteFill style={{ background: "radial-gradient(ellipse 90% 70% at 45% 35%, #ffffff, #f4f6f7 60%, #dfe3e6)" }}>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920">
        <defs><filter id="ink" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency="0.012" numOctaves="1" seed="4" /><feDisplacementMap in="SourceGraphic" scale="10" /></filter></defs>
        <g transform={`translate(540 ${950}) scale(${z}) translate(${-cx} ${-cy})`}>
          <g filter="url(#ink)" strokeLinecap="round" strokeLinejoin="round">
            {list.map((s, n) => {
              if (T < s.a) return null;
              const r = lin(T, s.a, s.a + s.dur);
              if (s.d) { const L = measure(s.d)[0]; return <path key={n} d={s.d} fill="none" stroke={s.c} strokeWidth={s.w} opacity={s.o} strokeDasharray={`${L} ${L + 50}`} strokeDashoffset={L * (1 - r)} />; }
              const w = textW(s.text!, s.size!);
              return <g key={n}><clipPath id={`c${n}`}><rect x={s.x! - 20} y={s.y! - s.size! * 1.1} width={(w + 30 + s.size! * 0.3) * r} height={s.size! * 1.6} /></clipPath><text clipPath={`url(#c${n})`} x={s.x} y={s.y} fontFamily="Caveat" fontWeight={700} fontSize={s.size} fill={s.c}>{s.text}</text></g>;
            })}
          </g>
          {on > 0 ? <g opacity={on}><Marker x={tip[0]} y={tip[1]} c={col} s={mix(1, 1 / z, 0.7)} /></g> : null}
        </g>
      </svg>
      <Mark />
      <Sound sfx={sfx} />
    </AbsoluteFill>
  );
};
