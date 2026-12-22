// Үш стильге ортақ: уақыт (stil/timing.json), субтитр, дыбыс.
import React from "react";
import { Sequence, continueRender, delayRender, staticFile, useVideoConfig } from "remotion";
import { Audio } from "@remotion/media";
import { loadFont } from "@remotion/fonts";
import timing from "./timing.json";
import { INSTAGRAM, lin, mix, pop, ramp } from "../ui";
export { lin, mix, pop, ramp };

const fonts = Promise.all([
  loadFont({ family: "Rubik", url: staticFile("fonts/Rubik.ttf"), weight: "300 900" }),
  loadFont({ family: "Caveat", url: staticFile("fonts/Caveat.ttf"), weight: "400 700" }),
]);
/** қаріп жүктелгенше күтеді (жазудың енін дәл өлшеу үшін) */
export const FontGate: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [ok, set] = React.useState(false), [h] = React.useState(() => delayRender("қаріптер"));
  React.useEffect(() => { fonts.then(() => { set(true); continueRender(h); }); }, [h]);
  return ok ? <>{children}</> : null;
};

export type Word = { w: string; b: boolean; s: number; e: number };
export type Line = { scene: string; words: Word[]; s: number; e: number };
export const LINES = timing.lines as Line[];
export const DUR = timing.duration as number;
export const VOICE = timing.voice as boolean;
export const ORDER = [...new Set(LINES.map((l) => l.scene))];
export const words = (sc: string) => LINES.filter((l) => l.scene === sc).flatMap((l) => l.words);
/** сахнадағы k-сөздің басы / соңы (секунд) */
export const W = (sc: string, k: number) => { const w = words(sc); return w.length ? w[Math.min(k, w.length - 1)].s : 0; };
export const WE = (sc: string, k: number) => { const w = words(sc); return w.length ? w[Math.min(k, w.length - 1)].e : 0; };
/** сахнаның [басы, соңы] */
export const win = (sc: string): [number, number] => {
  const i = ORDER.indexOf(sc);
  return [i === 0 ? 0 : words(sc)[0].s - 0.25, i === ORDER.length - 1 ? DUR : words(ORDER[i + 1])[0].s - 0.25];
};
/** T сәтіндегі сахна нөмірі, бүтін емес: ауысу кезінде 0→1 аралығында жылжиды */
export const scenePos = (T: number, dur = 0.9) => {
  let p = 0;
  for (let i = 1; i < ORDER.length; i++) { const x = lin(T, win(ORDER[i])[0] - dur / 2, win(ORDER[i])[0] + dur / 2); p += x * x * (3 - 2 * x); }
  return p;
};

// ---------- субтитр (сөзбе-сөз) ----------
const CHUNKS: Word[][] = LINES.flatMap((l) => {
  const out: Word[][] = []; let cur: Word[] = [], n = 0;
  for (const w of l.words) { if (cur.length && n + w.w.length > 21) { out.push(cur); cur = []; n = 0; } cur.push(w); n += w.w.length + 1; }
  return cur.length ? [...out, cur] : out;
});
export const Sub: React.FC<{ T: number; top?: number; style?: React.CSSProperties; hot: React.CSSProperties }> = ({ T, top = 1470, style, hot }) => {
  let i = -1;
  CHUNKS.forEach((c, k) => { if (T >= c[0].s - 0.12) i = k; });
  if (i < 0) return null;
  const c = CHUNKS[i], next = CHUNKS[i + 1], end = next ? next[0].s - 0.12 : DUR;
  return (
    <div style={{ position: "absolute", left: 50, right: 50, top, textAlign: "center", fontSize: 80, lineHeight: 1.15, opacity: 1 - lin(T, end - 0.12, end), ...style }}>
      {c.map((w, k) => {
        const p = pop(T, w.s - 0.08, 0.3);
        return <span key={k} style={{ display: "inline-block", whiteSpace: "pre", opacity: ramp(T, w.s - 0.08, 0.15), transform: `translateY(${mix(26, 0, p)}px) scale(${mix(0.85, 1, p)})`, ...(w.b ? hot : {}) }}>{w.w}{k < c.length - 1 ? " " : ""}</span>;
      })}
    </div>
  );
};

export const Mark: React.FC<{ color?: string; font?: string }> = ({ color = "#77777c", font = "Inter" }) =>
  !INSTAGRAM ? null : <div style={{ position: "absolute", left: 0, right: 0, top: 1730, textAlign: "center", fontFamily: font, fontWeight: 600, fontSize: 36, color }}>{INSTAGRAM}</div>;

// ---------- дыбыс: [секунд, файл, көлем] ----------
export type Sfx = [number, string, number];
export const Sound: React.FC<{ sfx: Sfx[]; music?: number }> = ({ sfx, music = 0.45 }) => {
  const { fps } = useVideoConfig();
  return (
    <>
      {VOICE ? <Audio src={staticFile("voice.wav")} /> : null}
      <Audio src={staticFile("music.wav")} volume={(f) => (VOICE ? 0.12 : music) * Math.min(1, Math.max(0, (DUR - f / fps) / 1.2))} />
      {sfx.map(([t, f, v], i) => (
        <Sequence key={i} from={Math.max(0, Math.round(t * fps))} durationInFrames={Math.round(1.6 * fps)} layout="none">
          <Audio src={staticFile(`sfx/${f}.wav`)} volume={v} />
        </Sequence>
      ))}
    </>
  );
};
