import React from "react";
import {
  C,
  FONT,
  Card,
  ClaudeIcon,
  Connector,
  Pill,
  Tag,
  Asterisk,
  W,
  WE,
  ramp,
  pop,
  lin,
  mix,
  appear,
  SHADOW,
} from "./ui";
import * as A from "./art";

type S = { T: number };
const abs = (x: number, y: number, extra?: React.CSSProperties): React.CSSProperties => ({
  position: "absolute",
  left: x,
  top: y,
  ...extra,
});

/** Thumbnail card with art, centered at x,y */
const Thumb: React.FC<{
  x: number;
  y: number;
  w: number;
  h?: number;
  Art: React.FC<{ t?: number; hue?: number }>;
  t?: number;
  hue?: number;
  label?: string;
  labelP?: number;
  style?: React.CSSProperties;
  radius?: number;
}> = ({ x, y, w, h, Art, t, hue, label, labelP = 1, style, radius = 22 }) => {
  const hh = h ?? w * 0.625;
  return (
    <div style={abs(x - w / 2, y - hh / 2, { width: w, height: hh, ...style })}>
      <Card radius={radius} style={{ width: "100%", height: "100%", position: "relative" }}>
        <Art t={t} hue={hue} />
        {label ? (
          <Tag style={{ opacity: labelP, scale: String(mix(0.8, 1, labelP)), transformOrigin: "left bottom" }}>{label}</Tag>
        ) : null}
      </Card>
    </div>
  );
};

// ───────────── 1. HOOK: мультфильм тегін? ─────────────
export const Hook: React.FC<S> = ({ T }) => {
  const sc = "hook";
  const iconT = W(sc, 0);
  const blurBg = ramp(T, iconT, 0.5);
  return (
    <>
      <div
        style={{
          position: "absolute",
          inset: 0,
          filter: `blur(${blurBg * 6}px)`,
          opacity: mix(1, 0.45, blurBg),
          scale: String(mix(1.06, 0.96, lin(T, 0, 3))),
        }}
      >
        <Thumb x={420} y={600} w={460} Art={A.Marker} style={{ rotate: "-5deg", ...appear(T, 0.0) }} />
        <Thumb x={600} y={560} w={560} Art={A.OldCartoon} t={T} style={{ rotate: "3deg", ...appear(T, 0.15) }} />
      </div>
      <ClaudeIcon y={600} label="Claude" style={appear(T, iconT)} />
      <div style={abs(640, 470, { ...appear(T, W(sc, 3), 20) })}>
        <div
          style={{
            background: C.green,
            color: "#fff",
            fontFamily: FONT,
            fontWeight: 800,
            fontSize: 40,
            padding: "8px 18px",
            borderRadius: 14,
            rotate: "8deg",
            boxShadow: SHADOW,
          }}
        >
          0 ₸
        </div>
      </div>
    </>
  );
};

// ───────────── 2. Бір скилл ─────────────
export const Skill: React.FC<S> = ({ T }) => {
  const sc = "skill";
  const lineP = ramp(T, W(sc, 0), 0.5);
  return (
    <>
      <div style={{ position: "absolute", inset: 0, filter: "blur(6px)", opacity: 0.35 }}>
        <Thumb x={420} y={600} w={460} Art={A.Marker} style={{ rotate: "-5deg" }} />
        <Thumb x={600} y={560} w={560} Art={A.OldCartoon} t={T} style={{ rotate: "3deg" }} />
      </div>
      <ClaudeIcon y={600} label="Claude" />
      <div style={abs(640, 470)}>
        <div style={{ background: C.green, color: "#fff", fontFamily: FONT, fontWeight: 800, fontSize: 40, padding: "8px 18px", borderRadius: 14, rotate: "8deg" }}>
          0 ₸
        </div>
      </div>
      <Connector y1={720} y2={860} p={lineP} />
      <div style={abs(540, 920, { translate: "-50% -50%" })}>
        <div style={appear(T, W(sc, 2))}>
          <Pill style={{ fontSize: 40, padding: "20px 40px", borderRadius: 22 }}>
            <Asterisk size={40} /> 1 скилл
          </Pill>
        </div>
      </div>
    </>
  );
};

// ───────────── 3. Repo card ─────────────
const GitHubMark: React.FC<{ size: number }> = ({ size }) => (
  <svg width={size} height={size} viewBox="0 0 16 16">
    <path
      fill="#111"
      d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0016 8c0-4.42-3.58-8-8-8z"
    />
  </svg>
);
const RepoCard: React.FC<{ style?: React.CSSProperties }> = ({ style }) => (
  <Card style={{ width: 900, padding: "40px 44px", ...style }}>
    <div style={{ display: "flex", alignItems: "center", gap: 16, fontFamily: FONT, fontSize: 42, fontWeight: 600, color: C.blue }}>
      <GitHubMark size={44} /> lemomo-ai / <b style={{ fontWeight: 800 }}>lemo-opuscar</b>
    </div>
    <div style={{ fontFamily: FONT, fontSize: 34, color: "#444", marginTop: 18, lineHeight: 1.3 }}>
      <b style={{ color: C.ink }}>99 стильдегі</b> анимациялық роликтер, кодпен жасалған
    </div>
    <div style={{ display: "flex", gap: 14, marginTop: 24, fontFamily: FONT, fontSize: 26, color: "#555" }}>
      {["★ тегін", "MIT", "скилл"].map((x) => (
        <span key={x} style={{ border: "2px solid #e3e3e6", borderRadius: 999, padding: "6px 18px" }}>
          {x}
        </span>
      ))}
    </div>
  </Card>
);

export const Repo: React.FC<S> = ({ T }) => {
  const sc = "repo";
  return (
    <>
      <ClaudeIcon y={600} label="Claude Code" style={appear(T, W(sc, 0) - 0.15, 20)} />
      <Connector y1={720} y2={860} p={ramp(T, W(sc, 1), 0.5)} />
      <div style={abs(540, 1010, { translate: "-50% -50%" })}>
        <RepoCard style={appear(T, W(sc, 2))} />
      </div>
    </>
  );
};

// ───────────── 4. 99 стиль санағыш ─────────────
export const Count: React.FC<S> = ({ T }) => {
  const sc = "count";
  const a = W(sc, 0);
  const p = lin(T, a, WE(sc, 2));
  const n = Math.round(99 * (1 - Math.pow(1 - p, 2.2)));
  const fadeRepo = ramp(T, a - 0.2, 0.4);
  return (
    <>
      <div style={{ position: "absolute", inset: 0, opacity: mix(1, 0, fadeRepo), filter: `blur(${fadeRepo * 10}px)` }}>
        <ClaudeIcon y={600} label="Claude Code" />
        <div style={abs(540, 1010, { translate: "-50% -50%" })}>
          <RepoCard />
        </div>
      </div>
      <div style={{ position: "absolute", inset: 0, opacity: 0.35 * fadeRepo, filter: "blur(3px) grayscale(1)" }}>
        <Thumb x={330} y={700} w={420} Art={A.Marker} />
        <Thumb x={760} y={700} w={420} Art={A.OldCartoon} t={T} />
        <Thumb x={330} y={1000} w={420} Art={A.Watercolor} />
        <Thumb x={760} y={1000} w={420} Art={A.Documentary} t={T} />
      </div>
      <div style={abs(540, 840, { translate: "-50% -50%", textAlign: "center", ...appear(T, a, 20) })}>
        <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 300, letterSpacing: -14, color: C.ink, lineHeight: 1 }}>{n}</div>
        <div style={{ fontFamily: FONT, fontWeight: 600, fontSize: 52, color: C.grey, marginTop: -6 }}>стиль</div>
      </div>
    </>
  );
};

// ───────────── 5. Стильдер 2x2 → мозаика ─────────────
export const Styles: React.FC<S> = ({ T }) => {
  const sc = "styles";
  const items = [
    { Art: A.Marker, label: "Маркер тақтада", k: 1, x: 300, y: 720 },
    { Art: A.OldCartoon, label: "Ескі мультфильм", k: 4, x: 780, y: 720 },
    { Art: A.Watercolor, label: "Акварель", k: 6, x: 300, y: 1040 },
    { Art: A.Documentary, label: "Деректі фильм", k: 7, x: 780, y: 1040 },
  ];
  const mosaicT = W(sc, 10) - 0.1;
  const m = ramp(T, mosaicT, 0.8);
  const cols = 5,
    rows = 9,
    tw = 300,
    th = 188,
    gap = 22;
  return (
    <>
      <div style={{ position: "absolute", inset: 0, opacity: 1 - m, scale: String(mix(1, 0.55, m)), filter: `blur(${m * 8}px)` }}>
        {items.map((it, i) => {
          const on = ramp(T, W(sc, it.k) - 0.1, 0.4);
          return (
            <Thumb
              key={i}
              x={it.x}
              y={it.y}
              w={450}
              Art={it.Art}
              t={T}
              label={it.label}
              labelP={pop(T, W(sc, it.k))}
              style={{
                ...appear(T, W(sc, 0) - 0.1 + i * 0.06, 30),
                filter: `grayscale(${1 - on}) blur(${(1 - on) * 2}px)`,
                opacity: mix(0.45, 1, on) * ramp(T, W(sc, 0) - 0.1 + i * 0.06, 0.3),
              }}
            />
          );
        })}
      </div>
      {m > 0.001 ? (
        <div
          style={{
            position: "absolute",
            left: 540,
            top: 840,
            width: cols * (tw + gap),
            height: rows * (th + gap),
            translate: "-50% -50%",
            scale: String(mix(1.5, 0.82, ramp(T, mosaicT, 2.2))),
            rotate: "-6deg",
            opacity: m,
          }}
        >
          {Array.from({ length: cols * rows }).map((_, i) => {
            const Art = A.ALL_STYLES[(i * 5) % A.ALL_STYLES.length];
            const r = Math.floor(i / cols),
              c = i % cols;
            const d = Math.hypot(r - rows / 2, c - cols / 2) * 0.05;
            return (
              <div key={i} style={{ position: "absolute", left: c * (tw + gap), top: r * (th + gap), width: tw, height: th, ...appear(T, mosaicT + d, 20) }}>
                <Card radius={16} style={{ width: "100%", height: "100%" }}>
                  <Art t={T + i} hue={(i % 3) * 25} />
                </Card>
              </div>
            );
          })}
        </div>
      ) : null}
      {/* субтитр оқылсын: төменгі жағы ағарады */}
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: 1250,
          bottom: 0,
          opacity: m,
          background: "linear-gradient(to bottom, rgba(240,240,242,0) 0%, rgba(240,240,242,0.92) 30%, #efeff1 100%)",
        }}
      />
    </>
  );
};

// ───────────── 6. Таңдау → енгізу өрісі ─────────────
const Cursor: React.FC<{ x: number; y: number; press: number }> = ({ x, y, press }) => (
  <svg style={abs(x, y, { scale: String(1 - press * 0.15) })} width="56" height="56" viewBox="0 0 24 24">
    <path d="M4 2 L4 20 L9 15 L12.5 22 L15.5 20.6 L12 13.8 L19 13.8 Z" fill="#111" stroke="#fff" strokeWidth="1.5" />
  </svg>
);
const InputBox: React.FC<{ text: string; caret: boolean; placeholder?: string; style?: React.CSSProperties }> = ({
  text,
  caret,
  placeholder = "Идеяңды бір сөйлеммен жаз...",
  style,
}) => (
  <Card style={{ width: 920, padding: "34px 36px 26px", ...style }}>
    <div style={{ fontFamily: FONT, fontSize: 42, minHeight: 112, lineHeight: 1.3, color: text ? C.ink : "#a0a0a5" }}>
      {text || placeholder}
      {caret ? <span style={{ display: "inline-block", width: 4, height: 46, background: C.accent, verticalAlign: "middle", marginLeft: 4 }} /> : null}
    </div>
    <div style={{ display: "flex", alignItems: "center", gap: 16, marginTop: 20 }}>
      <div style={{ width: 52, height: 52, borderRadius: 999, border: "2px solid #e3e3e6", display: "grid", placeItems: "center", fontFamily: FONT, fontSize: 34, color: "#777" }}>+</div>
      <div style={{ display: "flex", alignItems: "center", gap: 12, border: "2px solid #ececef", borderRadius: 999, padding: "6px 18px 6px 8px", fontFamily: FONT, fontWeight: 600, fontSize: 28, color: C.ink }}>
        <div style={{ width: 60, height: 38, borderRadius: 8, overflow: "hidden" }}>
          <A.Watercolor />
        </div>
        Акварель
      </div>
      <div style={{ flex: 1 }} />
      <div style={{ fontFamily: FONT, fontSize: 26, color: "#9a9aa0" }}>Claude</div>
      <div style={{ width: 56, height: 56, borderRadius: 16, background: C.accent, display: "grid", placeItems: "center" }}>
        <svg width="28" height="28" viewBox="0 0 24 24">
          <path d="M12 20 V5 M5 11 L12 4 L19 11" stroke="#fff" strokeWidth="3" fill="none" strokeLinecap="round" />
        </svg>
      </div>
    </div>
  </Card>
);

export const Pick: React.FC<S> = ({ T }) => {
  const sc = "pick";
  const grid = [A.Neon, A.Synth, A.Watercolor, A.Space, A.Fuji, A.Comic];
  const clickT = W(sc, 1) + 0.15;
  const toInput = W(sc, 3) - 0.1;
  const g = ramp(T, toInput, 0.5);
  const cur = ramp(T, W(sc, 0), clickT - W(sc, 0));
  const press = Math.max(0, 1 - Math.abs(T - clickT) / 0.12);
  const sel = ramp(T, clickT, 0.3);
  return (
    <>
      <div style={{ position: "absolute", inset: 0, opacity: 1 - g, filter: `blur(${g * 10}px)`, scale: String(mix(1, 0.9, g)) }}>
        {grid.map((Art, i) => {
          const x = i % 2 === 0 ? 300 : 780;
          const y = 560 + Math.floor(i / 2) * 290;
          const isSel = i === 2;
          return (
            <Thumb
              key={i}
              x={x}
              y={y}
              w={450}
              Art={Art}
              t={T}
              label={isSel ? "Акварель" : undefined}
              labelP={sel}
              style={{
                ...appear(T, W(sc, 0) - 0.3 + i * 0.05, 30),
                opacity: isSel ? 1 : mix(1, 0.4, sel),
                outline: isSel ? `${6 * sel}px solid ${C.accent}` : undefined,
                outlineOffset: 4,
                borderRadius: 26,
                scale: isSel ? String(1 + 0.04 * sel - 0.03 * press) : undefined,
              }}
            />
          );
        })}
        <Cursor x={mix(900, 330, cur)} y={mix(1300, 870, cur)} press={press} />
      </div>
      {g > 0.001 ? (
        <>
          <ClaudeIcon y={560} style={appear(T, toInput, 20)} />
          <Connector y1={630} y2={760} p={ramp(T, toInput + 0.1, 0.4)} />
          <div style={abs(540, 900, { translate: "-50% -50%" })}>
            <InputBox text="" caret={Math.floor(T * 2.2) % 2 === 0} style={appear(T, toInput + 0.2)} />
          </div>
        </>
      ) : null}
    </>
  );
};

// ───────────── 7. Мысал теру ─────────────
export const TypeIt: React.FC<S> = ({ T }) => {
  const sc = "type";
  const full = "Кофенің қалай өсетіні туралы 40 секундтық мультфильм, акварельмен";
  const p = lin(T, W(sc, 1) - 0.1, WE(sc, 99));
  const n = Math.round(full.length * p);
  return (
    <>
      <ClaudeIcon y={560} />
      <Connector y1={630} y2={760} p={1} />
      <div style={abs(540, 900, { translate: "-50% -50%" })}>
        <InputBox text={full.slice(0, n)} caret={p < 1 || Math.floor(T * 2.2) % 2 === 0} />
      </div>
    </>
  );
};

// ───────────── 8. Claude жұмыс істеп жатыр ─────────────
const Wave: React.FC<{ p: number; T: number }> = ({ p, T }) => (
  <div style={{ display: "flex", gap: 5, alignItems: "center", height: 44 }}>
    {Array.from({ length: 16 }).map((_, i) => (
      <div
        key={i}
        style={{ width: 6, borderRadius: 3, background: C.accent, height: 8 + p * (18 + 16 * Math.abs(Math.sin(i * 1.7 + T * 7))) }}
      />
    ))}
  </div>
);
export const Work: React.FC<S> = ({ T }) => {
  const sc = "work";
  // 2-жолдағы сөздер: Оқиғаны(0) жазады(1) озвучка(2) раскадровка(3) жасайды(4) музыка(5) мен(6) дыбыстарды(7)
  const off = 6; // 1-жол: Әрі қарай Claude бәрін өзі жасайды = 6 сөз
  const rows: { name: string; k: number; right: (p: number) => React.ReactNode }[] = [
    { name: "Оқиға", k: 0, right: () => <span>6 сахна</span> },
    { name: "Озвучка", k: 2, right: (p) => <Wave p={p} T={T} /> },
    {
      name: "Раскадровка",
      k: 3,
      right: () => (
        <div style={{ display: "flex", gap: 8 }}>
          {[A.Coffee, A.Watercolor, A.Fuji].map((Art, i) => (
            <div key={i} style={{ width: 66, height: 42, borderRadius: 6, overflow: "hidden" }}>
              <Art />
            </div>
          ))}
        </div>
      ),
    },
    { name: "Музыка", k: 5, right: () => <span>♪ өз трегі</span> },
    { name: "Дыбыстар", k: 7, right: () => <span>қадам, су, жел</span> },
  ];
  return (
    <div style={abs(540, 880, { translate: "-50% -50%", ...appear(T, W(sc, 0) - 0.2) })}>
      <Card style={{ width: 920, padding: "34px 44px 40px" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
          <div style={{ fontFamily: FONT, fontWeight: 700, fontSize: 24, letterSpacing: 3, color: "#9a9aa0" }}>
            CLAUDE CODE ЖҰМЫС ІСТЕП ЖАТЫР
          </div>
          <div style={{ rotate: `${T * 90}deg` }}>
            <Asterisk size={40} />
          </div>
        </div>
        {rows.map((r, i) => {
          const on = ramp(T, W(sc, off + r.k) - 0.05, 0.35);
          const chk = pop(T, W(sc, off + r.k) + 0.1, 0.4);
          return (
            <div
              key={i}
              style={{
                display: "flex",
                alignItems: "center",
                height: 96,
                borderTop: i ? "2px solid #f0f0f2" : undefined,
                fontFamily: FONT,
              }}
            >
              <div style={{ width: 56 }}>
                <svg width="36" height="36" viewBox="0 0 24 24" style={{ opacity: chk, scale: String(chk) }}>
                  <circle cx="12" cy="12" r="11" fill="#e8f6ee" />
                  <path d="M7 12.5 L10.5 16 L17 9" stroke={C.green} strokeWidth="2.6" fill="none" strokeLinecap="round" />
                </svg>
              </div>
              <div style={{ fontSize: 40, fontWeight: on > 0.5 ? 700 : 500, color: on > 0.5 ? C.ink : "#c4c4c8", flex: 1 }}>{r.name}</div>
              <div style={{ fontSize: 28, color: "#8a8a8f", opacity: mix(0.25, 1, on) }}>{r.right(on)}</div>
            </div>
          );
        })}
      </Card>
    </div>
  );
};

// ───────────── 9. Кадр-кадрымен, кодпен + нейросеть жоқ ─────────────
const Chip: React.FC<{ text: string; strike: number; style?: React.CSSProperties }> = ({ text, strike, style }) => (
  <div style={{ position: "relative", ...style }}>
    <Pill style={{ fontSize: 34, color: strike > 0.5 ? "#c0392b" : C.ink }}>{text}</Pill>
    <div
      style={{
        position: "absolute",
        left: 20,
        top: "50%",
        height: 5,
        borderRadius: 3,
        width: `calc((100% - 40px) * ${strike})`,
        background: "#c0392b",
      }}
    />
  </div>
);
export const Frames: React.FC<S> = ({ T }) => {
  const sc = "frames";
  const a = W(sc, 0) - 0.2;
  const total = 960;
  const p = lin(T, a, WE(sc, 99));
  const frame = Math.max(1, Math.round(total * p));
  const reveal = ramp(T, a, 1.2);
  // 2-жол: Ешқандай(5) видео(6) нейросеть(7) жоқ(8) ешқандай(9) сток(10) жоқ(11)
  return (
    <>
      <div style={abs(540, 700, { translate: "-50% -50%", ...appear(T, a) })}>
        <Card radius={24} style={{ width: 960, height: 600, position: "relative" }}>
          <div style={{ position: "absolute", inset: 0, clipPath: `inset(0 ${100 - reveal * 100}% 0 0)` }}>
            <A.Coffee t={T} />
          </div>
          <div style={{ position: "absolute", top: 0, bottom: 0, left: `${(p * 100) % 100}%`, width: 3, background: "#d9543f" }} />
        </Card>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: 16, fontFamily: FONT }}>
          <div style={{ fontSize: 28, color: "#8a8a8f" }}>
            кадр <b style={{ color: C.ink, fontVariantNumeric: "tabular-nums" }}>{String(frame).padStart(4, "0")}</b> / 0960
          </div>
          <div style={{ ...appear(T, W(sc, 1), 10), background: "#111", color: "#fff", fontWeight: 700, fontSize: 26, padding: "8px 18px", borderRadius: 10 }}>
            Кадр-кадрымен, кодпен
          </div>
        </div>
      </div>
      <div style={abs(540, 1180, { translate: "-50% -50%", ...appear(T, W(sc, 2), 20) })}>
        <div style={{ background: "#151517", borderRadius: 18, padding: "24px 34px", fontFamily: "Mono", fontSize: 30, lineHeight: 1.45, color: "#e6e6e6", boxShadow: SHADOW, width: 620 }}>
          <div>
            <span style={{ color: "#ff7b72" }}>for</span> (f = 0; f &lt; 960; f++)
          </div>
          <div>&nbsp;&nbsp;render(f / 24)</div>
          <div style={{ color: "#7d8590" }}>// видео генерациясыз</div>
        </div>
      </div>
      <div style={abs(540, 1330, { translate: "-50% -50%", display: "flex", gap: 24 })}>
        <Chip text="видео нейросеть" strike={ramp(T, W(sc, 8), 0.3)} style={appear(T, W(sc, 6) - 0.1, 15)} />
        <Chip text="сток" strike={ramp(T, W(sc, 11), 0.3)} style={appear(T, W(sc, 10) - 0.1, 15)} />
      </div>
    </>
  );
};

// ───────────── 10. Өз стилің ─────────────
const Play: React.FC = () => (
  <div style={{ position: "absolute", inset: 0, display: "grid", placeItems: "center" }}>
    <div style={{ width: 56, height: 56, borderRadius: 999, background: "rgba(255,255,255,.9)", display: "grid", placeItems: "center" }}>
      <svg width="22" height="22" viewBox="0 0 24 24">
        <path d="M7 4 L20 12 L7 20z" fill="#111" />
      </svg>
    </div>
  </div>
);
const Label: React.FC<{ children: React.ReactNode; style?: React.CSSProperties }> = ({ children, style }) => (
  <div style={{ ...style }}>
    <Pill style={{ fontSize: 26, padding: "8px 20px", borderRadius: 12 }}>{children}</Pill>
  </div>
);
export const Own: React.FC<S> = ({ T }) => {
  const sc = "own";
  // 1-жол: Өз(0) стиліңді(1) де(2) жасауға(3) болады(4)
  // 2-жол: Ұнайтын(5) бірнеше(6) сурет(7) не(8) видео(9) өз(10) түстеріңді(11) және(12) логотипіңді(13) жібересің(14)
  const pics = [A.Fuji, A.PinkSun, A.Comic];
  return (
    <>
      <div style={abs(540, 330, { translate: "-50% -50%", fontFamily: FONT, fontSize: 76, letterSpacing: -2, color: C.ink, ...appear(T, W(sc, 0) - 0.1, 20) })}>
        Өз <b style={{ fontWeight: 800 }}>стилің.</b>
      </div>
      <Label style={abs(70, 470, appear(T, W(sc, 7) - 0.15, 10))}>Ұнайтын суреттер</Label>
      {pics.map((Art, i) => (
        <Thumb key={i} x={225 + i * 315} y={680} w={290} Art={Art} t={T} radius={16} style={{ rotate: `${(i - 1) * 3}deg`, ...appear(T, W(sc, 7) + i * 0.1, 30) }} />
      ))}
      <Label style={abs(540, 860, appear(T, W(sc, 9) - 0.15, 10))}>Ұнайтын видеолар</Label>
      {[A.Synth, A.Neon].map((Art, i) => (
        <div key={i} style={abs(330 + i * 320, 960, { width: 290, height: 182, ...appear(T, W(sc, 9) + i * 0.1, 30) })}>
          <Card radius={16} style={{ width: "100%", height: "100%", position: "relative" }}>
            <Art t={T} />
            <Play />
          </Card>
        </div>
      ))}
      <div style={abs(70, 1180, appear(T, W(sc, 11) - 0.1, 20))}>
        <Card style={{ width: 640, padding: "22px 30px" }}>
          <div style={{ fontFamily: FONT, fontWeight: 700, fontSize: 20, letterSpacing: 3, color: "#9a9aa0" }}>СЕНІҢ БРЕНДІҢ</div>
          <div style={{ display: "flex", gap: 14, marginTop: 14, alignItems: "center" }}>
            {["#151515", "#f4efe6", "#D97757", "#2e6b4f", "#e8c25a"].map((c, i) => (
              <div key={i} style={{ width: 62, height: 62, borderRadius: 14, background: c, border: "2px solid #eee", ...appear(T, W(sc, 11) + i * 0.07, 10) }} />
            ))}
            <div style={{ display: "flex", alignItems: "center", gap: 14, marginLeft: 14, ...appear(T, W(sc, 13) - 0.1, 10) }}>
              <div style={{ fontFamily: FONT, fontWeight: 700, fontSize: 48 }}>Aa</div>
              <div style={{ width: 56, height: 56, borderRadius: 999, background: "#151515", display: "grid", placeItems: "center" }}>
                <Asterisk size={30} color="#e8c25a" />
              </div>
            </div>
          </div>
        </Card>
      </div>
    </>
  );
};

// ───────────── 11. Жаңа стиль сақталды ─────────────
export const Saved: React.FC<S> = ({ T }) => {
  const sc = "saved";
  // Claude(0) солардан(1) жаңа(2) стиль(3) құрастырады(4) кейінгі(5) барлық(6) видеоларды(7) сол(8) стильде(9) жасайсың(10)
  return (
    <>
      <ClaudeIcon y={420} style={appear(T, W(sc, 0) - 0.2, 20)} />
      <Connector y1={490} y2={600} p={ramp(T, W(sc, 1), 0.4)} />
      <div style={abs(540, 660, { translate: "-50% -50%", ...appear(T, W(sc, 2)) })}>
        <Card style={{ width: 700, padding: "24px 34px", border: `3px solid ${C.accent}`, display: "flex", gap: 22, alignItems: "center" }}>
          <Asterisk size={44} />
          <div style={{ fontFamily: FONT }}>
            <div style={{ fontSize: 40, fontWeight: 800, color: C.ink }}>Сенің стилің</div>
            <div style={{ fontSize: 26, color: "#8a8a8f" }}>сақталды · әр роликке</div>
          </div>
        </Card>
      </div>
      {[0, 1, 2].map((i) => {
        const chk = pop(T, W(sc, 10) + i * 0.12, 0.4);
        return (
          <div key={i} style={abs(80 + i * 320, 820, { width: 280, height: 400, rotate: `${(i - 1) * 4}deg`, ...appear(T, W(sc, 6) + i * 0.15 - 0.2, 40) })}>
            <Card radius={20} style={{ width: "100%", height: "100%", position: "relative", border: i === 1 ? `4px solid ${C.green}` : `4px solid ${C.accent}` }}>
              <A.PinkSun variant={i} />
              <Tag light>
                <span style={{ color: C.green, opacity: chk, marginRight: 6 }}>✓</span>ролик {i + 1}
              </Tag>
            </Card>
          </div>
        );
      })}
    </>
  );
};

// ───────────── 12. CTA: СЭНДВИЧ ─────────────
export const Cta: React.FC<S> = ({ T }) => {
  const sc = "cta";
  // Комментарийге(0) «СЭНДВИЧ»(1) деп(2) жаз(3) —(4) сілтеме(5) мен(6) орнату(7) нұсқаулығын(8) жіберемін(9)
  const word = "СЭНДВИЧ";
  const tp = lin(T, W(sc, 0) + 0.1, WE(sc, 1));
  const typed = word.slice(0, Math.round(word.length * tp));
  const dm = W(sc, 5) - 0.15;
  return (
    <>
      <div style={abs(540, 520, { translate: "-50% -50%", width: 900, height: 420, ...appear(T, W(sc, 0) - 0.3, 30) })}>
        <Thumb x={250} y={210} w={400} Art={A.Coffee} t={T} style={{ rotate: "-8deg" }} />
        <Thumb x={700} y={200} w={400} Art={A.OldCartoon} t={T} style={{ rotate: "8deg" }} />
        <Thumb x={460} y={190} w={520} Art={A.Watercolor} />
      </div>
      <div style={abs(540, 860, { translate: "-50% -50%", ...appear(T, W(sc, 0) - 0.2, 20) })}>
        <Card radius={999} style={{ width: 900, height: 120, display: "flex", alignItems: "center", padding: "0 30px", gap: 22 }}>
          <div style={{ width: 70, height: 70, borderRadius: 999, background: "conic-gradient(#feda75,#fa7e1e,#d62976,#962fbf,#4f5bd5,#feda75)" }} />
          <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 48, color: C.ink, flex: 1 }}>
            {typed}
            <span style={{ display: "inline-block", width: 4, height: 50, background: C.ink, verticalAlign: "middle", marginLeft: 3, opacity: Math.floor(T * 2.2) % 2 }} />
          </div>
          <div style={{ fontFamily: FONT, fontWeight: 700, fontSize: 32, color: tp >= 1 ? "#1f8bff" : "#a9cfff" }}>Жариялау</div>
        </Card>
      </div>
      <div style={abs(540, 1110, { translate: "-50% -50%", ...appear(T, dm, 20) })}>
        <Card style={{ width: 760, padding: "22px 34px 18px" }}>
          <div style={{ fontFamily: FONT, fontWeight: 700, fontSize: 22, letterSpacing: 3, color: "#9a9aa0", marginBottom: 6 }}>ДИРЕКТКЕ</div>
          {[
            { icon: "link", text: "Скиллге сілтеме", k: 5 },
            { icon: "doc", text: "Орнату нұсқаулығы", k: 8 },
          ].map((r, i) => {
            const on = ramp(T, W(sc, r.k) - 0.05, 0.3);
            return (
              <div key={i} style={{ display: "flex", alignItems: "center", gap: 18, height: 80, borderTop: i ? "2px solid #f0f0f2" : undefined, fontFamily: FONT, fontSize: 38, fontWeight: on > 0.5 ? 700 : 500, color: on > 0.5 ? C.ink : "#c4c4c8" }}>
                <svg width="38" height="38" viewBox="0 0 24 24" style={{ opacity: mix(0.4, 1, on) }} fill="none" stroke={C.blue} strokeWidth="2" strokeLinecap="round">
                  {r.icon === "link" ? (
                    <path d="M10 14 a4 4 0 0 0 5.7 0 l3-3 a4 4 0 0 0 -5.7 -5.7 l-1 1 M14 10 a4 4 0 0 0 -5.7 0 l-3 3 a4 4 0 0 0 5.7 5.7 l1 -1" />
                  ) : (
                    <path d="M6 3 h8 l4 4 v14 h-12z M14 3 v4 h4 M9 12 h6 M9 16 h6" />
                  )}
                </svg>
                {r.text}
              </div>
            );
          })}
        </Card>
      </div>
    </>
  );
};
