import React from "react";
import { Easing, staticFile, continueRender, delayRender } from "remotion";
import { loadFont } from "@remotion/fonts";
import timing from "./timing.json";

// ---------- fonts ----------
const fontHandle = delayRender("fonts");
Promise.all([
  ...[
    ["Regular", 400],
    ["Medium", 500],
    ["SemiBold", 600],
    ["Bold", 700],
    ["ExtraBold", 800],
    ["Black", 900],
  ].map(([n, w]) =>
    loadFont({ family: "Inter", url: staticFile(`fonts/Inter-${n}.otf`), weight: String(w) }),
  ),
  loadFont({ family: "Caveat", url: staticFile("fonts/Caveat.ttf") }),
  loadFont({ family: "Mono", url: staticFile("fonts/JetBrainsMono.ttf") }),
  loadFont({ family: "Serif", url: staticFile("fonts/PTSerifBold.ttf") }),
]).then(() => continueRender(fontHandle));

// ---------- design tokens ----------
export const C = {
  ink: "#151515",
  grey: "#8a8a8f",
  faint: "#c9c9cd",
  accent: "#D97757",
  green: "#22A05A",
  blue: "#2F6FEB",
  card: "#ffffff",
};
export const FONT = "Inter, sans-serif";
export const SHADOW = "0 24px 60px rgba(20,20,30,0.10), 0 4px 14px rgba(20,20,30,0.06)";

// ---------- timing ----------
export type Word = { w: string; b: boolean; s: number; e: number };
export type Line = { scene: string; words: Word[]; s: number; e: number };
export const LINES = timing.lines as Line[];
export const DURATION = timing.duration as number;
export const HAS_VOICE = timing.voice as boolean;

export const SCENE_ORDER: string[] = [];
for (const l of LINES) if (!SCENE_ORDER.includes(l.scene)) SCENE_ORDER.push(l.scene);

export const sceneLines = (name: string) => LINES.filter((l) => l.scene === name);
export const sceneWords = (name: string) => sceneLines(name).flatMap((l) => l.words);
/** k-th word start of a scene (absolute seconds) */
export const W = (scene: string, k: number) => {
  const ws = sceneWords(scene);
  return ws[Math.min(k, ws.length - 1)].s;
};
export const WE = (scene: string, k: number) => {
  const ws = sceneWords(scene);
  return ws[Math.min(k, ws.length - 1)].e;
};
export const sceneWindow = (name: string): [number, number] => {
  const i = SCENE_ORDER.indexOf(name);
  const start = i === 0 ? 0 : sceneLines(name)[0].s - 0.2;
  const end = i === SCENE_ORDER.length - 1 ? DURATION : sceneLines(SCENE_ORDER[i + 1])[0].s - 0.2;
  return [start, end];
};

// ---------- easing helpers ----------
const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
const outExpo = Easing.bezier(0.16, 1, 0.3, 1);
const back = Easing.bezier(0.34, 1.75, 0.64, 1);
/** 0→1 from time a over dur, smooth */
export const ramp = (T: number, a: number, dur = 0.45) => outExpo(clamp01((T - a) / dur));
/** 0→1 with slight overshoot (pop) */
export const pop = (T: number, a: number, dur = 0.5) => back(clamp01((T - a) / dur));
export const lin = (T: number, a: number, b: number) => clamp01((T - a) / (b - a));
export const mix = (a: number, b: number, p: number) => a + (b - a) * p;

/** standard appear style: fade + rise + scale */
export const appear = (T: number, a: number, dist = 40): React.CSSProperties => {
  dist *= 1.8;
  const p = pop(T, a);
  const o = ramp(T, a, 0.3);
  return {
    opacity: o,
    // transform (not translate/scale) so it composes with centering `translate`
    transform: `translateY(${mix(dist, 0, p)}px) scale(${mix(0.8, 1, p)})`,
    filter: `blur(${mix(10, 0, o)}px)`,
  };
};

// ---------- components ----------
export const Background: React.FC = () => (
  <div
    style={{
      position: "absolute",
      inset: 0,
      background:
        "radial-gradient(ellipse 80% 60% at 50% 42%, #fbfbfc 0%, #f1f1f3 55%, #e3e3e7 100%)",
    }}
  />
);

export const Card: React.FC<{ style?: React.CSSProperties; children?: React.ReactNode; radius?: number }> = ({
  style,
  children,
  radius = 28,
}) => (
  <div
    style={{
      background: C.card,
      borderRadius: radius,
      boxShadow: SHADOW,
      overflow: "hidden",
      ...style,
    }}
  >
    {children}
  </div>
);

export const Asterisk: React.FC<{ size: number; color?: string }> = ({ size, color = C.accent }) => (
  <svg width={size} height={size} viewBox="-50 -50 100 100">
    {Array.from({ length: 12 }).map((_, i) => (
      <rect
        key={i}
        x={-5}
        y={-46}
        width={10}
        height={40}
        rx={5}
        fill={color}
        transform={`rotate(${i * 30 + (i % 2) * 6})`}
      />
    ))}
  </svg>
);

/** Claude icon tile + optional label, centered at (x,y) */
export const ClaudeIcon: React.FC<{ x?: number; y: number; label?: string; style?: React.CSSProperties }> = ({
  x = 540,
  y,
  label,
  style,
}) => (
  <div
    style={{
      position: "absolute",
      left: x,
      top: y,
      translate: "-50% -50%",
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      gap: 18,
      ...style,
    }}
  >
    <Card radius={34} style={{ width: 132, height: 132, display: "grid", placeItems: "center" }}>
      <Asterisk size={78} />
    </Card>
    {label ? (
      <div style={{ fontFamily: FONT, fontWeight: 700, fontSize: 36, color: C.ink, whiteSpace: "nowrap" }}>
        {label}
      </div>
    ) : null}
  </div>
);

/** vertical connector line that draws from y1 to y2 */
export const Connector: React.FC<{ y1: number; y2: number; p: number; x?: number }> = ({ y1, y2, p, x = 540 }) => (
  <div
    style={{
      position: "absolute",
      left: x - 2,
      top: y1,
      width: 4,
      height: (y2 - y1) * p,
      background: "#2a2a2a",
      borderRadius: 2,
    }}
  />
);

export const Pill: React.FC<{ children: React.ReactNode; style?: React.CSSProperties }> = ({ children, style }) => (
  <div
    style={{
      background: "#fff",
      borderRadius: 999,
      padding: "14px 30px",
      boxShadow: SHADOW,
      fontFamily: FONT,
      fontWeight: 700,
      fontSize: 34,
      color: C.ink,
      display: "inline-flex",
      alignItems: "center",
      gap: 14,
      whiteSpace: "nowrap",
      ...style,
    }}
  >
    {children}
  </div>
);

/** dark label tag like "Акварель" sitting on a thumbnail */
export const Tag: React.FC<{ children: React.ReactNode; style?: React.CSSProperties; light?: boolean }> = ({
  children,
  style,
  light,
}) => (
  <div
    style={{
      position: "absolute",
      left: 14,
      bottom: 14,
      background: light ? "#fff" : "#111",
      color: light ? "#111" : "#fff",
      fontFamily: FONT,
      fontWeight: 700,
      fontSize: 24,
      padding: "8px 16px",
      borderRadius: 10,
      whiteSpace: "nowrap",
      ...style,
    }}
  >
    {children}
  </div>
);

// ---------- word-by-word caption ----------
const chunkLine = (words: Word[], maxChars = 24) => {
  const chunks: Word[][] = [];
  let cur: Word[] = [];
  let len = 0;
  for (const w of words) {
    if (cur.length && len + w.w.length + 1 > maxChars) {
      chunks.push(cur);
      cur = [];
      len = 0;
    }
    cur.push(w);
    len += w.w.length + 1;
  }
  if (cur.length) chunks.push(cur);
  return chunks;
};
const CHUNKS: Word[][] = LINES.flatMap((l) => chunkLine(l.words));

export const Caption: React.FC<{ T: number }> = ({ T }) => {
  // active chunk = last chunk whose first word started (minus lead) ; hide in long silences
  const lead = 0.12;
  let idx = -1;
  for (let i = 0; i < CHUNKS.length; i++) if (T >= CHUNKS[i][0].s - lead) idx = i;
  if (idx < 0) return null;
  const chunk = CHUNKS[idx];
  const last = chunk[chunk.length - 1];
  const next = CHUNKS[idx + 1];
  const hideAt = next ? Math.min(next[0].s - lead, last.e + 1.2) : last.e + 1.5;
  const fadeOut = 1 - lin(T, hideAt - 0.15, hideAt);
  if (fadeOut <= 0) return null;
  const inP = ramp(T, chunk[0].s - lead, 0.25);
  return (
    <div
      style={{
        position: "absolute",
        left: 60,
        right: 60,
        top: 1460,
        textAlign: "center",
        fontFamily: FONT,
        fontSize: 74,
        lineHeight: 1.2,
        letterSpacing: -1,
        opacity: fadeOut,
        translate: `0px ${mix(16, 0, inP)}px`,
      }}
    >
      {chunk.map((w, i) => {
        const on = ramp(T, w.s - 0.05, 0.18);
        const punch = w.b && T >= w.s - 0.05 ? 1 - pop(T, w.s - 0.05, 0.35) : 0;
        return (
          <span
            key={i}
            style={{
              display: "inline-block",
              whiteSpace: "pre",
              transform: `scale(${1 + punch * 0.35}) translateY(${punch * -10}px)`,
              color: w.b && on > 0.5 && T < w.e + 0.25 ? C.accent : undefined,
              fontWeight: w.b ? 800 : 500,
              ...(w.b && on > 0.5 && T < w.e + 0.25 ? {} : { color: w.b ? C.ink : "#3a3a3e" }),
              opacity: mix(0.18, 1, on),
              filter: `blur(${mix(3, 0, on)}px)`,
            }}
          >
            {w.w}
            {i < chunk.length - 1 ? " " : ""}
          </span>
        );
      })}
    </div>
  );
};

// ---------- Instagram белгісі ----------
export const INSTAGRAM = ""; // мысалы "@my_instagram"
export const Watermark: React.FC<{ top?: number }> = ({ top = 1735 }) =>
  !INSTAGRAM ? null : (
  <div
    style={{
      position: "absolute",
      left: 0,
      right: 0,
      top,
      display: "flex",
      justifyContent: "center",
      alignItems: "center",
      gap: 12,
      fontFamily: FONT,
      fontWeight: 600,
      fontSize: 36,
      color: "#6f6f75",
      opacity: 0.75,
    }}
  >
    <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="#6f6f75" strokeWidth="2">
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.3" cy="6.7" r="1" fill="#6f6f75" stroke="none" />
    </svg>
    {INSTAGRAM}
  </div>
);
