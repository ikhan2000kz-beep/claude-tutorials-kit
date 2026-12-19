import React from "react";
import { AbsoluteFill, Sequence, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Audio } from "@remotion/media";
import { Background, Caption, Watermark, DURATION, HAS_VOICE, SCENE_ORDER, W, WE, sceneWindow, ramp, lin, mix, sceneWords, LINES } from "./ui";
import * as S from "./scenes";

const SCENES: Record<string, React.FC<{ T: number }>> = {
  hook: S.Hook,
  skill: S.Skill,
  repo: S.Repo,
  count: S.Count,
  styles: S.Styles,
  pick: S.Pick,
  type: S.TypeIt,
  work: S.Work,
  frames: S.Frames,
  own: S.Own,
  saved: S.Saved,
  cta: S.Cta,
};

// дыбыс эффектілері: [уақыт (сек), файл, көлем]
const sfx: [number, string, number][] = [];
const add = (t: number, f: string, v = 0.35) => sfx.push([Math.max(0, t), f, v]);
add(0.05, "whoosh", 0.4);
add(W("hook", 0), "switch", 0.3);
add(W("hook", 3), "ding", 0.18);
add(W("skill", 2), "mouse-click", 0.4);
add(W("repo", 2), "whoosh", 0.35);
add(W("count", 0), "switch", 0.25);
add(WE("count", 2), "ding", 0.15);
[1, 4, 6, 7].forEach((k) => add(W("styles", k), "mouse-click", 0.3));
add(W("styles", 10) - 0.1, "whoosh", 0.45);
add(W("pick", 1) + 0.15, "mouse-click", 0.5);
add(W("pick", 3) - 0.1, "whoosh", 0.3);
{
  const a = W("type", 1) - 0.1, b = WE("type", 99);
  for (let t = a; t < b; t += 0.13) add(t, "mouse-click", 0.08);
}
add(W("work", 0) - 0.2, "whoosh", 0.3);
[0, 2, 3, 5, 7].forEach((k) => add(W("work", 6 + k) + 0.1, "switch", 0.22));
add(W("frames", 0) - 0.2, "page-turn", 0.35);
add(W("frames", 2), "shutter-modern", 0.25);
add(W("frames", 8), "whip", 0.3);
add(W("frames", 11), "whip", 0.3);
add(W("own", 0) - 0.1, "whoosh", 0.3);
[7, 9, 11, 13].forEach((k) => add(W("own", k), "mouse-click", 0.3));
add(W("saved", 2), "ding", 0.18);
add(W("saved", 6) - 0.2, "whoosh", 0.3);
add(W("cta", 0) - 0.3, "whoosh", 0.3);
{
  const a = W("cta", 0) + 0.1, b = WE("cta", 1);
  for (let t = a; t < b; t += (b - a) / 7) add(t, "mouse-click", 0.12);
}
add(W("cta", 5) - 0.15, "ding", 0.2);

// элементтерді үлкейту (сахна бойынша)
const SCALE: Record<string, number> = {
  hook: 1.22, skill: 1.22, repo: 1.08, count: 1.2, styles: 1.06, pick: 1.06, type: 1.06,
  work: 1.06, frames: 1.02, own: 1.05, saved: 1.04, cta: 1.07,
};
// жуан сөзде камера «серпілісі»
const BOLD_T = LINES.flatMap((l) => l.words.filter((w) => w.b).map((w) => w.s));
const kick = (T: number) => {
  let k = 0;
  for (const s of BOLD_T) if (T >= s - 0.03 && T < s + 0.8) k += Math.exp(-(T - s) * 7) * Math.min(1, (T - s + 0.03) / 0.06);
  return 1 + 0.035 * Math.min(1.5, k);
};

SCENE_ORDER.slice(1).forEach((n) => add(sceneWindow(n)[0] - 0.15, "whoosh", 0.22));

export const Reel: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const T = frame / fps;
  const xf = 0.25;
  return (
    <AbsoluteFill style={{ background: "#eee" }}>
      <Background />
      {SCENE_ORDER.map((name) => {
        const [a, b] = sceneWindow(name);
        if (T < a - xf || T > b + xf) return null;
        const Comp = SCENES[name];
        const first = name === SCENE_ORDER[0];
        const pin = first ? 1 : ramp(T, a - xf, xf * 2);
        const pout = lin(T, b - xf, b + xf);
        const o = Math.min(pin, 1 - pout);
        // камера: баяу жақындау + кіргенде/шыққанда zoom-through + дірілсіз жылжу
        const drift = lin(T, a, b);
        const sc = (SCALE[name] ?? 1.1) * (1 + 0.04 * drift) * mix(0.82, 1, pin) * mix(1, 1.25, pout * pout) * kick(T);
        const blur = mix(14, 0, pin) + 16 * pout;
        const dy = Math.sin(T * 0.9) * 6 + mix(60, 0, pin) - 40 * pout;
        const rot = Math.sin(T * 0.6 + SCENE_ORDER.indexOf(name)) * 0.6;
        return (
          <AbsoluteFill
            key={name}
            style={{
              opacity: o,
              transformOrigin: "50% 42%",
              transform: `translateY(${dy}px) scale(${sc}) rotate(${rot}deg)`,
              filter: blur > 0.2 ? `blur(${blur}px)` : undefined,
            }}
          >
            <Comp T={T} />
          </AbsoluteFill>
        );
      })}
      <Caption T={T} />
      <Watermark />
      {/* аудио */}
      {HAS_VOICE ? <Audio src={staticFile("voice.wav")} /> : null}
      <Audio
        src={staticFile("music.wav")}
        volume={(f) => {
          const t = f / fps;
          const talking = sceneWords("cta").length && HAS_VOICE;
          const base = talking ? 0.10 : 0.22;
          return base * Math.min(1, (DURATION - t) / 1.5);
        }}
      />
      {sfx.map(([t, f, v], i) => (
        <Sequence key={i} from={Math.round(t * fps)} durationInFrames={Math.round(2 * fps)} layout="none">
          <Audio src={staticFile(`sfx/${f}.wav`)} volume={v} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
