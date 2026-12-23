import React from "react";
import { AbsoluteFill, Audio, Easing, Img, OffthreadVideo, Sequence, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { FONT } from "../ui";
import { Uy3D, spot } from "../uy/Uy3D";
import { Ad, Shot, Timing } from "./types";

// Фотодан жарнама: әр фото — бір кадр, камера қозғалады, ауысулар музыканың соққысына түседі. Мазмұны data.ts ішінде. Фотоның орнына 3D үй де тұра алады (src/uy).
export const BEAT = 0.6;
const lin = (t: number, a: number, b: number) => interpolate(t, [a, b], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
const out = (t: number, a: number, d: number) => Easing.bezier(0.16, 1, 0.3, 1)(lin(t, a, a + d));
const io = (t: number, a: number, d: number) => Easing.bezier(0.76, 0, 0.24, 1)(lin(t, a, a + d));
const mix = (a: number, b: number, k: number) => a + (b - a) * k;

export const film = (AD: Ad, timing: Timing) => {
const LINES = timing.lines, VOICE = timing.voice;
type Ln = Timing["lines"][0];
const S = AD.shots.map((s) => ({ ...s, a: 0, z: 0 }));
S.reduce((t, s, i) => { // дауыс болса, кадрдың басы дауысқа байланады: script.txt ішіндегі [1], [2] … — кадр нөмірі
  const l = VOICE ? LINES.filter((x) => x.scene === String(i + 1)) : [], n = VOICE ? LINES.find((x) => Number(x.scene) > i + 1) : null;
  s.a = t; s.z = l.length ? (n ? n.s - 0.2 : l[l.length - 1].e + 1.6) : t + s.beats * BEAT; return s.z;
}, 0);
const DUR = S[S.length - 1].z;
const CUTS = S.map((s) => s.a);

// ---------- фото мен камера ----------
const Media: React.FC<{ s: Shot; t0: number; style?: React.CSSProperties }> = ({ s, t0, style }) => {
  const { fps } = useVideoConfig(), st: React.CSSProperties = { width: "100%", height: "100%", objectFit: "cover", objectPosition: s.pos ?? "50% 50%", display: "block", ...style };
  const img = s.img ?? "";
  return img.endsWith(".mp4") ? <Sequence from={Math.max(0, Math.round(t0 * fps))} layout="none"><OffthreadVideo muted src={staticFile(img)} style={st} /></Sequence> : <Img src={staticFile(img)} style={st} />;
};
const cam = (s: Shot, k: number) => {
  const m = s.move ?? "in", x = m === "left" ? mix(70, -70, k) : m === "right" ? mix(-70, 70, k) : 0, y = m === "up" ? mix(-90, 70, k) : m === "down" ? mix(70, -90, k) : mix(16, -16, k);
  const z = (m === "in" ? mix(1.06, 1.24, k) : m === "out" ? mix(1.26, 1.06, k) : 1.19) * (s.zoom ?? 1), r = m === "left" ? mix(0.7, -0.7, k) : m === "right" ? mix(-0.7, 0.7, k) : 0, [ox, oy] = s.focus ?? [0.5, 0.5];
  const at = (px: number, py: number) => { const a = (r * Math.PI) / 180, u = (px - ox) * 1080 * z, v = (py - oy) * 1920 * z; return [ox * 1080 + u * Math.cos(a) - v * Math.sin(a) + x, oy * 1920 + u * Math.sin(a) + v * Math.cos(a) + y]; };
  return { st: { transform: `translate(${x}px, ${y}px) scale(${z}) rotate(${r}deg)`, transformOrigin: `${ox * 100}% ${oy * 100}%` }, at };
};
const Photo: React.FC<{ s: (typeof S)[0]; T: number }> = ({ s, T }) => {
  const k = lin(T, s.a - 0.3, s.z + 0.3), c = cam(s, k), a = Math.max(0, s.a - 0.3);
  if (s.view && AD.house) return <AbsoluteFill style={{ background: AD.ink }}><Uy3D house={AD.house} view={s.view} t={T - s.a} p={lin(T, s.a, s.z)} /></AbsoluteFill>;
  if (s.fit === "card") return (
    <AbsoluteFill style={{ background: AD.ink }}>
      <Media s={s} t0={a} style={{ filter: "blur(38px) brightness(.62)", transform: "scale(1.25)" }} />
      <div style={{ position: "absolute", left: 60, right: 60, top: 420, height: 820, borderRadius: 48, overflow: "hidden", boxShadow: "0 50px 110px rgba(0,0,0,.5)", transform: `perspective(1600px) rotateY(${mix(-7, 6, k)}deg) rotateX(${mix(3, -2, k)}deg)` }}><Media s={s} t0={a} style={{ transform: `scale(${mix(1.03, 1.16, k)})` }} /></div>
    </AbsoluteFill>
  );
  return <AbsoluteFill style={{ background: AD.ink, overflow: "hidden" }}><AbsoluteFill style={c.st}><Media s={s} t0={a} /></AbsoluteFill></AbsoluteFill>;
};
const Shade: React.FC<{ s: Shot; T: number; a: number }> = ({ s, T, a }) => {
  const top = s.kind === "name";
  return (
    <>
      <AbsoluteFill style={{ background: AD.ink, opacity: s.dark ?? (s.kind === "numbers" ? 0.52 : s.kind === "price" ? 0.45 : s.kind === "cta" ? 0.12 : 0) }} />
      <AbsoluteFill style={{ background: top ? `linear-gradient(180deg, ${AD.ink}8c 0%, ${AD.ink}3c 34%, transparent 52%, transparent 62%, ${AD.ink}${VOICE ? "b0" : "40"} 84%, ${AD.ink}${VOICE ? "c0" : "66"} 100%)` : `linear-gradient(0deg, ${AD.ink}e6 0%, ${AD.ink}9c 24%, ${AD.ink}22 44%, transparent 56%, transparent 90%, ${AD.ink}44 100%)` }} />
      <AbsoluteFill style={{ background: `linear-gradient(105deg, transparent 38%, rgba(255,240,215,.22) 50%, transparent 62%)`, transform: `translateX(${mix(-1300, 1500, io(T, a + 0.1, 1.5))}px)`, mixBlendMode: "screen" }} />
    </>
  );
};

// ---------- жазулар ----------
const Big: React.FC<{ T: number; at: number; lines: string[]; size: number; center?: boolean }> = ({ T, at, lines, size, center }) => {
  let n = 0;
  return (
    <div style={{ fontSize: size, fontWeight: 900, letterSpacing: -size * 0.045, lineHeight: 1.02, textAlign: center ? "center" : "left" }}>
      {lines.map((l, i) => (
        <div key={i}>{l.split(" ").map((w, j) => {
          const k = out(T, at + n++ * 0.09, 0.75), c = w.replace(/\*/g, "");
          return <span key={j} style={{ display: "inline-block", overflow: "hidden", verticalAlign: "top", padding: "0.06em 0.05em 0.2em 0", margin: "-0.06em 0 -0.2em", marginRight: "0.17em" }}><span style={{ display: "inline-block", color: w.includes("*") ? AD.accent : "#fff", transform: `translateY(${mix(118, 0, k)}%) rotate(${mix(7, 0, k)}deg)`, transformOrigin: "0 100%" }}>{c}</span></span>;
        })}</div>
      ))}
    </div>
  );
};
const fit = (s: string, max: number, w = 960) => Math.min(max, w / (Math.max(...s.split("\n").map((x) => x.replace(/\*/g, "").length)) * 0.6));
const Small: React.FC<{ T: number; at: number; children: React.ReactNode; style?: React.CSSProperties }> = ({ T, at, children, style }) => {
  const k = out(T, at, 0.7);
  return <div style={{ fontSize: 46, fontWeight: 500, lineHeight: 1.25, color: "rgba(255,255,255,.92)", opacity: k, transform: `translateY(${mix(34, 0, k)}px)`, ...style }}>{children}</div>;
};
const Bar: React.FC<{ T: number; at: number; w?: number }> = ({ T, at, w = 130 }) => <div style={{ height: 9, width: w * out(T, at, 0.6), background: AD.accent, borderRadius: 9 }} />;

const LOW = VOICE ? 440 : 340;   // жазу астынан қанша жоғары: төменгі 300 px-ті Instagram батырмалары жабады; дауыс болса, субтитрге орын
const Pin: React.FC<{ s: (typeof S)[0]; T: number }> = ({ s, T }) => {
  const p3 = s.view && AD.house ? spot(AD.house, s.view, lin(T, s.a, s.z)) : null; if (!s.pin && !p3) return null;
  const k = lin(T, s.a - 0.3, s.z + 0.3), [x, y] = p3 ?? cam(s, k).at(...s.pin!);
  const o = out(T, s.a + 0.5, 0.45), l = io(T, s.a + 0.6, 0.5), y1 = 1920 - LOW - (s.small ? 80 : 0) - (s.text ?? []).length * fit((s.text ?? []).join("\n"), 140) * 1.02 - 92, r = ((T - s.a) % 1.2) / 1.2;
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
      {y < y1 - 90 ? <path d={`M${x} ${y + 26} L${x} ${y1 - 50} L88 ${y1 - 50} L88 ${y1}`} fill="none" stroke="#fff" strokeWidth={4} opacity={0.85} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - l} strokeLinejoin="round" /> : null}
      <circle cx={x} cy={y} r={22 + 50 * r} fill="none" stroke={AD.accent} strokeWidth={5} opacity={o * (1 - r)} />
      <circle cx={x} cy={y} r={24 * o} fill="#fff" /><circle cx={x} cy={y} r={13 * o} fill={AD.accent} />
    </svg>
  );
};

const Words: React.FC<{ s: (typeof S)[0]; i: number; T: number }> = ({ s, i, T }) => {
  const a = s.a + 0.12, t = s.text ?? [], j = t.join("\n"), low = LOW;
  if (s.kind === "hook") return <div style={{ position: "absolute", left: 70, right: 50, bottom: low + 40 }}><Bar T={T} at={a} /><div style={{ height: 34 }} /><Big T={T} at={a + 0.1} lines={t} size={fit(j, 150)} />{s.small ? <Small T={T} at={a + 0.6} style={{ marginTop: 26 }}>{s.small}</Small> : null}</div>;
  if (s.kind === "name") {
    const z = Math.min(300, 960 / (AD.brand.length * 0.73));
    return (
      <div style={{ position: "absolute", left: 40, right: 40, top: 300, textAlign: "center" }}>
        <div style={{ fontSize: z, fontWeight: 900, letterSpacing: -z * 0.03, lineHeight: 1, display: "flex", justifyContent: "center" }}>
          {[...AD.brand].map((c, q) => { const k = out(T, a + q * 0.06, 0.8); return <span key={q} style={{ display: "inline-block", whiteSpace: "pre", opacity: Math.min(1, k * 1.6), transform: `translateY(${mix(150, 0, k)}px) scaleY(${mix(1.7, 1, k)})`, transformOrigin: "50% 100%", textShadow: "0 18px 50px rgba(0,0,0,.35)" }}>{c}</span>; })}
        </div>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 26, marginTop: 30 }}><Bar T={T} at={a + 0.5} w={90} /><Small T={T} at={a + 0.5} style={{ fontSize: 52, fontWeight: 600 }}>{AD.tag}</Small><Bar T={T} at={a + 0.5} w={90} /></div>
      </div>
    );
  }
  if (s.kind === "benefit") {
    const n = S.slice(0, i + 1).filter((q) => q.kind === "benefit").length;
    return (
      <div style={{ position: "absolute", left: 70, right: 50, bottom: low }}>
        <div style={{ display: "flex", alignItems: "center", gap: 22, marginBottom: 20 }}><Small T={T} at={a} style={{ fontSize: 44, fontWeight: 800, color: "#fff", textShadow: "0 2px 16px rgba(8,12,22,.7)" }}>{`0${n}`}</Small><Bar T={T} at={a + 0.1} w={90} /></div>
        <Big T={T} at={a + 0.1} lines={t} size={fit(j, 140)} />{s.small ? <Small T={T} at={a + 0.45} style={{ marginTop: 22 }}>{s.small}</Small> : null}
      </div>
    );
  }
  if (s.kind === "numbers") return (
    <div style={{ position: "absolute", left: 80, right: 80, top: 380 }}>
      {(s.items ?? []).map(([v, l, u], q, all) => { const at = a + 0.1 + q * BEAT * 0.75, k = out(T, at, 0.9), h = 1080 / all.length; return (
        <div key={q} style={{ height: h, display: "flex", alignItems: "center", justifyContent: "space-between", borderTop: q ? `3px solid rgba(255,255,255,${0.28 * k})` : "none", opacity: Math.min(1, k * 1.5), transform: `translateX(${mix(q % 2 ? 160 : -160, 0, k)}px)` }}>
          <span style={{ fontSize: Math.min(250, h * 0.7), fontWeight: 900, letterSpacing: -12, lineHeight: 1, color: q === all.length - 1 ? AD.accent : "#fff", fontVariantNumeric: "tabular-nums" }}>{Math.round(v * k)}{u ?? ""}</span><span style={{ fontSize: 66, fontWeight: 700 }}>{l}</span>
        </div>); })}
    </div>
  );
  if (s.kind === "price") { const k = out(T, a + 0.35, 0.7); return (
    <div style={{ position: "absolute", left: 60, right: 60, top: 640, textAlign: "center" }}>
      <Big T={T} at={a} lines={t} size={fit(j, 104)} center />
      {s.old ? <div style={{ position: "relative", display: "inline-block", marginTop: 46, fontSize: 84, fontWeight: 700, color: "rgba(255,255,255,.72)", opacity: out(T, a + 0.2, 0.5) }}>{s.old}<div style={{ position: "absolute", left: -10, top: "52%", height: 9, borderRadius: 9, width: `calc(${io(T, a + 0.6, 0.4) * 100}% + 20px)`, background: AD.accent }} /></div> : null}
      <div style={{ marginTop: 34, background: AD.accent, color: AD.ink, borderRadius: 56, padding: "34px 30px 44px", fontSize: fit(s.price ?? "", 190, 860), fontWeight: 900, letterSpacing: -7, lineHeight: 1.05, transform: `scale(${mix(0.4, 1, k)}) rotate(${mix(-9, -2, k)}deg)`, opacity: Math.min(1, k * 2), boxShadow: "0 50px 110px rgba(0,0,0,.45)" }}>{s.price}</div>
      {s.small ? <Small T={T} at={a + 0.8} style={{ marginTop: 44 }}>{s.small}</Small> : null}
    </div>); }
  const b = out(T, a + 0.75, 0.7), pulse = 1 + 0.025 * Math.sin((T - s.a) * Math.PI * 2 / (BEAT * 2));
  return (
    <div style={{ position: "absolute", left: 60, right: 60, bottom: VOICE ? low : low - 40, textAlign: "center" }}>
      <Small T={T} at={a} style={{ fontSize: 60, fontWeight: 900, letterSpacing: 2, color: "#fff" }}>{AD.brand}</Small><div style={{ height: 22 }} />
      <Big T={T} at={a + 0.15} lines={t} size={fit(j, 160)} center />
      <div style={{ display: "inline-block", marginTop: 46, background: AD.accent, color: AD.ink, borderRadius: 999, padding: "30px 54px", fontSize: Math.min(54, 1500 / (s.small ?? "").length), fontWeight: 800, opacity: Math.min(1, b * 2), transform: `translateY(${mix(70, 0, b)}px) scale(${pulse})`, boxShadow: "0 30px 70px rgba(0,0,0,.4)" }}>{s.small}</div>
      <Small T={T} at={a + 1.1} style={{ marginTop: 34, fontSize: 44, fontWeight: 700 }}>{AD.contact}</Small>
      {AD.note ? <Small T={T} at={a + 1.3} style={{ marginTop: 14, fontSize: 28, color: "rgba(255,255,255,.66)" }}>{AD.note}</Small> : null}
    </div>
  );
};

// ---------- ауысулар: төрт түрі кезекпен ----------
const X = 0.5;
const Layer: React.FC<{ i: number; T: number }> = ({ i, T }) => {
  const s = S[i], next = S[i + 1];
  if (T < s.a - X / 2 && i) return null;
  if (next && T > next.a + X / 2) return null;
  const k = i ? io(T, s.a - X / 2, X) : 1, type = (i - 1) % 4, q = next ? io(T, next.a - X / 2, X) : 0, nt = i % 4;
  const leave: React.CSSProperties = q <= 0 ? {} : nt === 0 ? { transform: `scale(${1 + q * 0.7})`, filter: `blur(${q * 14}px)` } : nt === 2 ? { transform: `translateX(${-q * 70}%)` } : { transform: `scale(${1 + q * 0.06})`, filter: `brightness(${1 - q * 0.5})` };
  const tw = lin(T, (next?.a ?? 1e9) - X / 2, (next?.a ?? 1e9) - X / 2 + 0.2);
  const pic = <><Photo s={s} T={T} /><Shade s={s} T={T} a={s.a} /></>;
  const over = <AbsoluteFill style={{ opacity: 1 - tw }}>{s.kind === "benefit" && s.fit !== "card" ? <Pin s={s} T={T} /> : null}<Words s={s} i={i} T={T} /></AbsoluteFill>;
  if (k >= 1 || !i) return <AbsoluteFill style={leave}>{pic}{over}</AbsoluteFill>;
  if (type === 0) return <AbsoluteFill style={{ opacity: Math.min(1, k * 1.6), transform: `scale(${mix(1.5, 1, k)})`, filter: `blur(${(1 - k) * 12}px)` }}>{pic}{over}</AbsoluteFill>;
  if (type === 1) return <>{[0, 1, 2, 3, 4].map((n) => { const e = io(T, s.a - X / 2 + n * 0.05, X - 0.2); return <AbsoluteFill key={n} style={{ clipPath: `inset(0 ${80 - n * 20 - 0.1}% 0 ${n * 20 - 0.1}%)`, transform: `translateY(${(n % 2 ? 1 : -1) * (1 - e) * 100}%)` }}>{pic}</AbsoluteFill>; })}</>;
  if (type === 2) return <AbsoluteFill style={{ transform: `translateX(${(1 - k) * 100}%)`, boxShadow: "-40px 0 90px rgba(0,0,0,.45)" }}>{pic}{over}</AbsoluteFill>;
  return <AbsoluteFill style={{ clipPath: `inset(${(1 - k) * 42}% ${(1 - k) * 38}% round ${(1 - k) * 90}px)` }}>{pic}{over}</AbsoluteFill>;
};

const Sub: React.FC<{ T: number }> = ({ T }) => {
  if (!VOICE) return null;
  const all = LINES.flatMap((l) => { const g: Ln["words"][] = []; l.words.forEach((w) => { const c = g[g.length - 1]; if (c && c.map((x) => x.w).join(" ").length + w.w.length < 22 && !/[.!?]$/.test(c[c.length - 1].w)) c.push(w); else g.push([w]); }); return g; });
  const c = all.find((g, i) => T >= g[0].s - 0.05 && T < Math.min(all[i + 1]?.[0].s ?? 1e9, g[g.length - 1].e + 0.6));
  return c ? <div style={{ position: "absolute", left: 60, right: 60, bottom: 325, textAlign: "center", fontSize: 50, fontWeight: 700, textShadow: "0 4px 22px rgba(0,0,0,.8)" }}>{c.map((w, i) => <span key={i} style={{ opacity: T >= w.s - 0.05 ? 1 : 0.4, color: T >= w.s - 0.05 && T < w.e + 0.05 ? AD.accent : "#fff" }}>{w.w} </span>)}</div> : null;
};

const Film: React.FC = () => {
  const { fps } = useVideoConfig(), T = useCurrentFrame() / fps;
  const sfx: [number, string, number][] = [
    ...CUTS.slice(1).map((c, i): [number, string, number] => [c - 0.28, i % 2 ? "whip" : "whoosh", 0.42]),
    ...S.filter((s) => s.kind === "benefit" && (s.pin || s.view)).map((s): [number, string, number] => [s.a + 0.5, "switch", 0.32]),
    ...S.filter((s) => s.view === "build").flatMap((s) => [0.45, 0.78, 1.1, 1.42, 1.75, 2.05, 2.4].map((q, i): [number, string, number] => [s.a + q, i % 2 ? "snap" : "marker", 0.34])),
    ...S.filter((s) => s.kind === "numbers").flatMap((s) => (s.items ?? []).map((_, q): [number, string, number] => [s.a + 0.22 + q * BEAT * 0.75, "switch", 0.4])),
    ...S.filter((s) => s.kind === "price" || s.kind === "cta").map((s): [number, string, number] => [s.a + (s.kind === "price" ? 0.5 : 0.9), "ding", 0.3]),
  ];
  return (
    <AbsoluteFill style={{ background: AD.ink, color: "#fff", fontFamily: FONT, overflow: "hidden" }}>
      {S.map((_, i) => <Layer key={i} i={i} T={T} />)}
      <AbsoluteFill style={{ boxShadow: "inset 0 0 200px rgba(0,0,0,.24)" }} />
      <Sub T={T} />
      <AbsoluteFill style={{ background: AD.ink, opacity: (1 - lin(T, 0, 0.25)) * 0.9 + lin(T, DUR - 0.25, DUR) }} />
      <Audio src={staticFile("music.wav")} volume={(f) => (VOICE ? 0.22 : 0.8) * Math.min(1, Math.max(0, (DUR - f / fps) / 0.9))} />
      {VOICE ? <Audio src={staticFile("voice.wav")} /> : null}
      {sfx.map(([t, f, v], i) => <Sequence key={i} from={Math.max(0, Math.round(t * fps))} durationInFrames={Math.round(1.6 * fps)} layout="none"><Audio src={staticFile(`sfx/${f}.wav`)} volume={VOICE ? v * 0.6 : v} /></Sequence>)}
    </AbsoluteFill>
  );
};
/** обложка: бірінші фото + ілмек жазу */
const Cover: React.FC = () => {
  const s = S[0], b = S.find((x) => x.view === "build"); // 3D үйдің обложкасы: аспан фонында ірі аты
  return <AbsoluteFill style={{ background: AD.ink, color: "#fff", fontFamily: FONT, overflow: "hidden" }}>{b ? <Photo s={b} T={b.a + 3.2} /> : <Photo s={s} T={s.a + 1} />}<Shade s={s} T={s.a - 1} a={s.a} /><div style={{ position: "absolute", top: b ? 300 : 250, left: 60, right: 60, textAlign: "center", fontSize: b ? Math.min(200, 960 / (AD.brand.length * 0.73)) : 76, fontWeight: 900, letterSpacing: b ? -4 : 3, textShadow: "0 8px 40px rgba(8,14,30,.45)" }}>{AD.brand}</div><Words s={s} i={0} T={s.a + 4} /></AbsoluteFill>;
};
return { Film, Cover, DUR, CUTS };
};
