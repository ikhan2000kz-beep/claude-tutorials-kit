// Мысал «стиль» суреттері — бәрі кодпен салынған (сток жоқ).
import React, { useId } from "react";

const uid = () => useId().replace(/[^a-zA-Z0-9]/g, "");

type ArtProps = { w?: number; h?: number; t?: number; hue?: number };
const Svg: React.FC<{ children: React.ReactNode; vb?: string; hue?: number }> = ({
  children,
  vb = "0 0 320 200",
  hue = 0,
}) => (
  <svg
    viewBox={vb}
    width="100%"
    height="100%"
    preserveAspectRatio="xMidYMid slice"
    style={{ display: "block", filter: hue ? `hue-rotate(${hue}deg)` : undefined }}
  >
    {children}
  </svg>
);

/** Маркер тақтада */
export const Marker: React.FC<ArtProps> = ({ hue }) => (
  <Svg hue={hue}>
    <rect width="320" height="200" fill="#f6f3ec" />
    <g stroke="#2b2b2b" strokeWidth="2.2" fill="none" strokeLinecap="round">
      <circle cx="58" cy="52" r="24" />
      <path d="M58 36 V52 L70 60" />
      <circle cx="232" cy="52" r="24" stroke="#d24b3e" />
      <path d="M232 36 V52 L222 62" stroke="#d24b3e" />
      <path d="M24 120 H296" />
      {Array.from({ length: 14 }).map((_, i) => (
        <path key={i} d={`M${34 + i * 19} 113 V127`} />
      ))}
      <path d="M150 96 l44 -40 l8 8 l-44 40 z" stroke="#d24b3e" />
      <path d="M40 160 q30 -16 60 0 t60 0" />
    </g>
    <text x="34" y="105" fontFamily="Caveat" fontSize="20" fill="#2b2b2b">
      ground
    </text>
    <text x="196" y="150" fontFamily="Caveat" fontSize="18" fill="#d24b3e">
      first week
    </text>
  </Svg>
);

/** Ескі мультфильм (ақ-қара кесе кейіпкер) */
export const OldCartoon: React.FC<ArtProps> = ({ t = 0 }) => {
  const id = uid();
  const bob = Math.sin(t * 6) * 3;
  return (
    <Svg>
      <defs>
        <radialGradient id={`v${id}`} cx="50%" cy="50%" r="70%">
          <stop offset="55%" stopColor="#000" stopOpacity="0" />
          <stop offset="100%" stopColor="#000" stopOpacity="0.85" />
        </radialGradient>
      </defs>
      <rect width="320" height="200" fill="#bdbdbd" />
      {Array.from({ length: 6 }).map((_, i) => (
        <rect key={i} x={i * 56} y="0" width="52" height="120" fill="#a7a7a7" stroke="#8f8f8f" />
      ))}
      <rect y="120" width="320" height="80" fill="#9a9a9a" />
      <g transform={`translate(0 ${bob})`}>
        <path d="M120 90 h80 l-8 70 h-64 z" fill="#fff" stroke="#111" strokeWidth="4" />
        <path d="M200 105 q26 4 18 28 q-6 14 -22 10" fill="none" stroke="#111" strokeWidth="4" />
        <ellipse cx="146" cy="118" rx="8" ry="12" fill="#111" />
        <ellipse cx="174" cy="118" rx="8" ry="12" fill="#111" />
        <circle cx="148" cy="114" r="3" fill="#fff" />
        <circle cx="176" cy="114" r="3" fill="#fff" />
        <path d="M146 138 q14 12 28 0" fill="none" stroke="#111" strokeWidth="4" strokeLinecap="round" />
        <path d="M122 110 q-30 -20 -26 -48" fill="none" stroke="#111" strokeWidth="4" />
        <path d="M198 110 q30 -20 26 -48" fill="none" stroke="#111" strokeWidth="4" />
        <circle cx="96" cy="60" r="9" fill="#fff" stroke="#111" strokeWidth="3" />
        <circle cx="224" cy="60" r="9" fill="#fff" stroke="#111" strokeWidth="3" />
        <path d="M160 70 c-10 -14 -26 -2 -14 10 l14 12 l14 -12 c12 -12 -4 -24 -14 -10z" fill="#fff" stroke="#111" strokeWidth="3" />
        <ellipse cx="160" cy="88" rx="34" ry="8" fill="#111" />
      </g>
      <rect width="320" height="200" fill={`url(#v${id})`} />
      <path d={`M${80 + ((t * 97) % 160)} 0 v200`} stroke="#fff" strokeOpacity="0.25" />
    </Svg>
  );
};

/** Акварель (саванна, акация, күн) */
export const Watercolor: React.FC<ArtProps> = ({ hue }) => {
  const id = uid();
  return (
    <Svg hue={hue}>
      <defs>
        <filter id={`wc${id}`}>
          <feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves="3" seed="4" />
          <feDisplacementMap in="SourceGraphic" scale="9" />
          <feGaussianBlur stdDeviation="1.2" />
        </filter>
        <linearGradient id={`sky${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#f3e9d6" />
          <stop offset="1" stopColor="#ecd6b4" />
        </linearGradient>
      </defs>
      <rect width="320" height="200" fill={`url(#sky${id})`} />
      <g filter={`url(#wc${id})`}>
        <circle cx="246" cy="58" r="20" fill="#e0664f" opacity="0.85" />
        <path d="M0 132 q60 -30 120 -6 t120 -10 t80 4 v84 h-320z" fill="#c9b7a0" opacity="0.7" />
        <path d="M0 150 q80 -18 160 0 t160 -6 v56 h-320z" fill="#d7a77a" opacity="0.75" />
        <path d="M0 170 h320 v30 h-320z" fill="#c58f62" opacity="0.6" />
        {[
          [70, 120, 1],
          [150, 128, 0.8],
          [220, 118, 1.1],
        ].map(([x, y, s], i) => (
          <g key={i} transform={`translate(${x} ${y}) scale(${s})`}>
            <path d="M0 0 v28" stroke="#6b5a43" strokeWidth="3" />
            <path d="M0 6 l-10 -8 M0 10 l9 -9" stroke="#6b5a43" strokeWidth="2" />
            <ellipse cx="0" cy="-6" rx="26" ry="8" fill="#7d8c5c" opacity="0.85" />
          </g>
        ))}
      </g>
      <text x="16" y="24" fontFamily="Serif" fontSize="11" fill="#6b5a43" opacity="0.8">
        Eucalypt woodland
      </text>
    </Svg>
  );
};

/** Деректі фильм (қараңғы мұхит, ай, кит) */
export const Documentary: React.FC<ArtProps> = ({ t = 0 }) => {
  const id = uid();
  return (
    <Svg>
      <defs>
        <linearGradient id={`d${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#0d1420" />
          <stop offset="0.6" stopColor="#172235" />
          <stop offset="1" stopColor="#0a0f18" />
        </linearGradient>
      </defs>
      <rect width="320" height="200" fill={`url(#d${id})`} />
      <circle cx="240" cy="54" r="16" fill="#e9e6d8" opacity="0.9" />
      <path d="M0 120 H320" stroke="#3b4a63" />
      <path d="M200 124 h80" stroke="#e9e6d8" strokeOpacity="0.35" strokeWidth="2" />
      <path
        d={`M${60 + t * 4} 150 q40 -26 90 -6 q10 -10 24 -14 q-6 12 -2 22 q-60 22 -112 -2z`}
        fill="#2d3a50"
      />
      <text x="20" y="40" fontFamily="Serif" fontSize="15" fill="#e9e6d8">
        Catching the Moon
      </text>
      <text x="20" y="56" fontFamily="Inter" fontSize="8" fill="#8a96aa" letterSpacing="2">
        A DOCUMENTARY
      </text>
    </Svg>
  );
};

/** Пиксель-арт */
export const Pixel: React.FC<ArtProps> = ({ hue }) => {
  const cells: React.ReactNode[] = [];
  const W = 32,
    H = 20;
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) {
      let c = y < 12 ? (y < 4 ? "#2a3a7a" : y < 8 ? "#3a4f9a" : "#5a6fc0") : y < 14 ? "#3d8a3d" : "#2c6b2c";
      if (x >= 12 && x <= 19 && y >= 8 && y <= 13) c = "#e8d6a8";
      if (y >= 5 && y <= 7 && x >= 11 + (7 - y) && x <= 20 - (7 - y)) c = "#c0392b";
      if (x >= 15 && x <= 16 && y >= 11 && y <= 13) c = "#6b3e1e";
      if ((x * 7 + y * 13) % 23 === 0 && y < 6) c = "#fff";
      cells.push(<rect key={`${x}-${y}`} x={x * 10} y={y * 10} width="10" height="10" fill={c} />);
    }
  return <Svg hue={hue}>{cells}</Svg>;
};

/** Неон аниме */
export const Neon: React.FC<ArtProps> = ({ t = 0, hue }) => {
  const id = uid();
  return (
    <Svg hue={hue}>
      <defs>
        <linearGradient id={`n${id}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#1b0f3a" />
          <stop offset="1" stopColor="#3a1050" />
        </linearGradient>
      </defs>
      <rect width="320" height="200" fill={`url(#n${id})`} />
      {[30, 60, 90, 140, 170].map((y, i) => (
        <path
          key={i}
          d={`M${-100 + ((t * 120 + i * 70) % 420)} ${y} h120`}
          stroke={i % 2 ? "#ff4fd8" : "#3ef0ff"}
          strokeWidth="3"
          opacity="0.8"
        />
      ))}
      <circle cx="160" cy="92" r="34" fill="#2a1d4d" stroke="#ff4fd8" strokeWidth="2" />
      <path d="M118 200 q42 -80 84 0z" fill="#2a1d4d" stroke="#3ef0ff" strokeWidth="2" />
      <path d="M128 80 q32 -40 64 0 q-10 -6 -32 -2 q-20 -4 -32 2z" fill="#5b3cc4" />
    </Svg>
  );
};

/** Укиё-э Фудзи */
export const Fuji: React.FC<ArtProps> = ({ hue }) => (
  <Svg hue={hue}>
    <rect width="320" height="200" fill="#efe4cc" />
    <circle cx="250" cy="50" r="18" fill="#d9543f" />
    <path d="M40 160 L160 50 L280 160z" fill="#2c4a7a" />
    <path d="M128 80 L160 50 L192 80 l-10 8 l-10 -6 l-12 8 l-12 -8 l-10 6z" fill="#fff" />
    <path d="M0 160 q40 -14 80 0 t80 0 t80 0 t80 0 v40 h-320z" fill="#3b6ea5" />
    <path d="M0 176 q40 -10 80 0 t80 0 t80 0 t80 0" stroke="#fff" fill="none" strokeWidth="2" />
  </Svg>
);

/** Синтвейв қала */
export const Synth: React.FC<ArtProps> = ({ hue }) => {
  const id = uid();
  return (
    <Svg hue={hue}>
      <defs>
        <linearGradient id={`s${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#2b1055" />
          <stop offset="0.6" stopColor="#d53a9d" />
          <stop offset="1" stopColor="#f6a04d" />
        </linearGradient>
      </defs>
      <rect width="320" height="200" fill={`url(#s${id})`} />
      <circle cx="160" cy="120" r="44" fill="#ffd36e" opacity="0.9" />
      {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((i) => (
        <rect key={i} x={i * 34} y={110 - ((i * 37) % 60)} width="26" height={100} fill="#1a0b33" />
      ))}
      <rect y="160" width="320" height="40" fill="#1a0b33" />
    </Svg>
  );
};

/** Бор тақта */
export const Chalk: React.FC<ArtProps> = () => (
  <Svg>
    <rect width="320" height="200" fill="#24443a" />
    <rect x="6" y="6" width="308" height="188" fill="none" stroke="#7a5a3a" strokeWidth="8" />
    <g fill="none" stroke="#f1f1e6" strokeWidth="2" opacity="0.9" strokeLinecap="round">
      <path d="M40 140 q50 -90 100 0 t100 0" />
      <path d="M30 150 H290 M40 40 V160" />
    </g>
    <text x="180" y="60" fontFamily="Caveat" fontSize="26" fill="#f1f1e6">
      E = mc²
    </text>
  </Svg>
);

/** Чертёж */
export const Blueprint: React.FC<ArtProps> = ({ t = 0 }) => (
  <Svg>
    <rect width="320" height="200" fill="#1f4f9a" />
    {Array.from({ length: 17 }).map((_, i) => (
      <path key={`v${i}`} d={`M${i * 20} 0 V200`} stroke="#fff" strokeOpacity="0.12" />
    ))}
    {Array.from({ length: 11 }).map((_, i) => (
      <path key={`h${i}`} d={`M0 ${i * 20} H320`} stroke="#fff" strokeOpacity="0.12" />
    ))}
    <g transform={`translate(160 100) rotate(${t * 40})`} fill="none" stroke="#fff" strokeWidth="2">
      <circle r="34" />
      <circle r="12" />
      {Array.from({ length: 10 }).map((_, i) => (
        <rect key={i} x="-5" y="-44" width="10" height="12" transform={`rotate(${i * 36})`} />
      ))}
    </g>
  </Svg>
);

/** Ғарыш */
export const Space: React.FC<ArtProps> = ({ hue }) => (
  <Svg hue={hue}>
    <rect width="320" height="200" fill="#070a1a" />
    {Array.from({ length: 40 }).map((_, i) => (
      <circle key={i} cx={(i * 73) % 320} cy={(i * 41) % 200} r={(i % 3) * 0.6 + 0.4} fill="#fff" />
    ))}
    <circle cx="200" cy="110" r="46" fill="#d98b4a" />
    <ellipse cx="200" cy="110" rx="80" ry="14" fill="none" stroke="#f1d3a8" strokeWidth="4" />
    <text x="18" y="180" fontFamily="Serif" fontSize="14" fill="#cfd6ff">
      The Long Way Down
    </text>
  </Svg>
);

/** Қағаз аппликация */
export const PaperCut: React.FC<ArtProps> = ({ hue }) => (
  <Svg hue={hue}>
    <rect width="320" height="200" fill="#fbe3c8" />
    <circle cx="90" cy="60" r="22" fill="#f29e4c" />
    {[
      ["#e07a5f", 110],
      ["#81b29a", 135],
      ["#3d405b", 160],
    ].map(([c, y], i) => (
      <path
        key={i}
        d={`M0 ${y} q50 -30 100 0 t100 0 t120 -10 v${200 - Number(y) + 20} h-320z`}
        fill={String(c)}
        style={{ filter: "drop-shadow(0 -2px 2px rgba(0,0,0,.2))" }}
      />
    ))}
  </Svg>
);

/** Инфографика */
export const Infographic: React.FC<ArtProps> = ({ t = 1 }) => (
  <Svg>
    <rect width="320" height="200" fill="#ffffff" />
    <text x="18" y="30" fontFamily="Inter" fontWeight="800" fontSize="20" fill="#111">
      $1,298.0
    </text>
    {[40, 70, 55, 95, 80, 120, 110, 140].map((v, i) => (
      <rect key={i} x={24 + i * 35} y={180 - v * Math.min(1, t)} width="22" height={v * Math.min(1, t)} fill={i === 7 ? "#2F6FEB" : "#c9d6f5"} rx="3" />
    ))}
  </Svg>
);

/** Комикс */
export const Comic: React.FC<ArtProps> = ({ hue }) => {
  const id = uid();
  return (
    <Svg hue={hue}>
      <defs>
        <pattern id={`dot${id}`} width="8" height="8" patternUnits="userSpaceOnUse">
          <circle cx="4" cy="4" r="2" fill="#e0a800" />
        </pattern>
      </defs>
      <rect width="320" height="200" fill="#ffd23f" />
      <rect width="320" height="200" fill={`url(#dot${id})`} />
      <path d="M160 30 l14 30 l32 -10 l-16 28 l30 16 l-34 6 l6 32 l-26 -20 l-24 22 l2 -32 l-34 -4 l28 -18 l-18 -28 l32 10z" fill="#ff3b3b" stroke="#111" strokeWidth="3" />
      <text x="160" y="104" textAnchor="middle" fontFamily="Inter" fontWeight="900" fontSize="26" fill="#fff" stroke="#111" strokeWidth="1.5">
        WOW!
      </text>
    </Svg>
  );
};

/** Қызғылт күн (өз стилі нәтижесі) — вертикаль */
export const PinkSun: React.FC<ArtProps & { variant?: number }> = ({ variant = 0 }) => {
  const id = uid();
  return (
    <svg viewBox="0 0 200 280" width="100%" height="100%" preserveAspectRatio="xMidYMid slice" style={{ display: "block" }}>
      <defs>
        <linearGradient id={`p${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fff3a6" />
          <stop offset="1" stopColor="#ffd84a" />
        </linearGradient>
      </defs>
      <rect width="200" height="280" fill={`url(#p${id})`} />
      {Array.from({ length: 6 }).map((_, i) => (
        <rect key={i} y={20 + i * 14} width="200" height="5" fill="#fff" opacity="0.5" />
      ))}
      <circle cx={100 + (variant - 1) * 24} cy="130" r={58 + variant * 6} fill="#f2389b" />
      <path d="M0 190 h200 v90 h-200z" fill="#2f9e5b" />
      <path d="M0 200 q50 -10 100 0 t100 0" stroke="#1c6b3c" strokeWidth="6" fill="none" />
      <path d="M0 240 h200 v40 h-200z" fill="#3456b5" />
      <g transform={`translate(${60 + variant * 22} 178)`}>
        <circle cx="0" cy="30" r="16" fill="none" stroke="#222" strokeWidth="4" />
        <circle cx="46" cy="30" r="16" fill="none" stroke="#222" strokeWidth="4" />
        <path d="M0 30 l18 -24 h22 l6 24 M18 6 l10 24" stroke="#d7263d" strokeWidth="4" fill="none" />
        <circle cx="26" cy="-22" r="8" fill="#5a2d82" />
        <path d="M26 -14 l-4 22 l12 10" stroke="#5a2d82" strokeWidth="6" fill="none" strokeLinecap="round" />
      </g>
    </svg>
  );
};

/** Кофе — «From Cherry to Cup» акварель кадры (үлкен) */
export const Coffee: React.FC<ArtProps> = ({ t = 0 }) => {
  const id = uid();
  const steam = (k: number) => `M${262 + k * 10} 120 q-8 -12 0 -24 t0 -24`;
  return (
    <Svg>
      <defs>
        <filter id={`cw${id}`}>
          <feTurbulence type="fractalNoise" baseFrequency="0.04" numOctaves="3" seed="7" />
          <feDisplacementMap in="SourceGraphic" scale="5" />
        </filter>
      </defs>
      <rect width="320" height="200" fill="#f4ecdc" />
      <text x="14" y="26" fontFamily="Caveat" fontSize="22" fill="#3a2a1a">
        From
      </text>
      <text x="52" y="26" fontFamily="Caveat" fontSize="22" fill="#b5651d">
        Cherry
      </text>
      <text x="106" y="26" fontFamily="Caveat" fontSize="22" fill="#3a2a1a">
        to
      </text>
      <rect x="124" y="11" width="34" height="18" fill="#f2c14e" opacity="0.6" />
      <text x="126" y="26" fontFamily="Caveat" fontSize="22" fill="#3a2a1a">
        Cup
      </text>
      {["#c9a227", "#d9b44a", "#a8742e", "#6b3e1e"].map((c, i) => (
        <rect key={i} x={190 + i * 18} y="12" width="12" height="12" fill={c} />
      ))}
      <g filter={`url(#cw${id})`}>
        <path d="M0 190 C30 150 40 110 70 90" stroke="#6b4a2b" strokeWidth="4" fill="none" />
        {[
          [20, 150, -30],
          [45, 120, 20],
          [60, 100, -40],
        ].map(([x, y, r], i) => (
          <ellipse key={i} cx={x} cy={y} rx="20" ry="8" fill="#5e8c4a" transform={`rotate(${r} ${x} ${y})`} />
        ))}
        {[
          [30, 140],
          [38, 132],
          [26, 128],
          [52, 112],
          [58, 120],
        ].map(([x, y], i) => (
          <circle key={i} cx={x} cy={y} r="7" fill="#c0392b" />
        ))}
        <circle cx="110" cy="110" r="14" fill="#7fae6b" stroke="#4f7a3a" strokeWidth="2" />
        <circle cx="160" cy="82" r="30" fill="none" stroke="#3a2a1a" strokeWidth="1.5" />
        <ellipse cx="152" cy="82" rx="11" ry="15" fill="none" stroke="#3a2a1a" strokeWidth="1.5" />
        <ellipse cx="168" cy="82" rx="11" ry="15" fill="none" stroke="#3a2a1a" strokeWidth="1.5" />
        <path d="M240 150 h56 q-4 26 -28 26 q-24 0 -28 -26z" fill="#fff" stroke="#3a2a1a" strokeWidth="1.5" />
        <ellipse cx="268" cy="150" rx="28" ry="5" fill="#7a3f1d" />
        <path d="M296 156 q12 2 6 12 q-4 4 -10 2" fill="none" stroke="#3a2a1a" strokeWidth="1.5" />
        <ellipse cx="268" cy="178" rx="40" ry="5" fill="#e0b8a0" opacity="0.6" />
        {[0, 1, 2].map((k) => (
          <path
            key={k}
            d={steam(k)}
            stroke="#8a7a6a"
            strokeWidth="1.5"
            fill="none"
            opacity={0.4 + 0.3 * Math.sin(t * 4 + k)}
            transform={`translate(${Math.sin(t * 3 + k) * 2} 0)`}
          />
        ))}
        {[
          [150, 160],
          [170, 168],
          [190, 160],
        ].map(([x, y], i) => (
          <ellipse key={i} cx={x} cy={y} rx="8" ry="5" fill={["#9bbf6a", "#b8c96a", "#6b3e1e"][i]} />
        ))}
      </g>
      <text x="196" y="80" fontFamily="Caveat" fontSize="13" fill="#c0392b">
        ~ 170 °C
      </text>
      <text x="96" y="140" fontFamily="Caveat" fontSize="11" fill="#3a2a1a">
        2 seeds inside
      </text>
      <text x="140" y="190" fontFamily="Caveat" fontSize="11" fill="#3a2a1a">
        green beans
      </text>
    </Svg>
  );
};

export const ALL_STYLES = [
  Marker,
  OldCartoon,
  Watercolor,
  Documentary,
  Pixel,
  Neon,
  Fuji,
  Synth,
  Chalk,
  Blueprint,
  Space,
  PaperCut,
  Infographic,
  Comic,
];
