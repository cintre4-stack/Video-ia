import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { C, display } from "./theme";
import { LineId, SUBS, VOICE_LEAD } from "./timeline";
import { VOICE_FRAMES } from "./voiceover.generated";

/** Pop de entrada (escala 0 -> 1 con rebote) a partir de `delay` frames. */
export const usePop = (delay = 0, damping = 9) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return spring({ frame: frame - delay, fps, config: { damping, stiffness: 160 } });
};

/** Zoom lento continuo de la cámara para que cada plano tenga movimiento. */
export const Camera: React.FC<{ children: React.ReactNode; from?: number; to?: number; shake?: number }> = ({
  children,
  from = 1,
  to = 1.08,
  shake = 0,
}) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const s = interpolate(frame, [0, durationInFrames], [from, to]);
  const dx = shake ? Math.sin(frame * 2.1) * shake : 0;
  const dy = shake ? Math.cos(frame * 2.7) * shake : 0;
  return (
    <AbsoluteFill style={{ transform: `translate(${dx}px, ${dy}px) scale(${s})`, transformOrigin: "50% 45%" }}>
      {children}
    </AbsoluteFill>
  );
};

export const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
    {children}
  </svg>
);

/** Subtítulos blancos, gruesos, borde negro; 2-4 palabras por bloque sincronizados con la voz. */
export const Subs: React.FC<{ line: LineId; y?: number }> = ({ line, y = 1430 }) => {
  const frame = useCurrentFrame() - VOICE_LEAD;
  const chunks = SUBS[line];
  const total = VOICE_FRAMES[line];
  const weights = chunks.map((c) => c.length + 4);
  const sum = weights.reduce((a, b) => a + b, 0);
  let acc = 0;
  const starts = weights.map((w) => {
    const s = (acc / sum) * total;
    acc += w;
    return s;
  });
  if (frame < 0) return null;
  let idx = starts.findIndex((s, i) => frame >= s && (i === starts.length - 1 || frame < starts[i + 1]));
  if (idx < 0) idx = chunks.length - 1;
  const local = frame - starts[idx];
  const pop = interpolate(local, [0, 4, 8], [0.6, 1.12, 1], { extrapolateRight: "clamp" });
  const text = chunks[idx];
  const hot = /[¡!]|EMBOSCADA|SÍGUEME|PARTE 2|TODO|FURIOSO|DESAPARECEN/.test(text);
  return (
    <div
      style={{
        position: "absolute",
        left: 60,
        right: 60,
        top: y,
        textAlign: "center",
        fontFamily: display,
        fontSize: text.length > 14 ? 96 : 116,
        lineHeight: 1.05,
        color: hot ? C.yellow : C.white,
        WebkitTextStroke: `14px ${C.ink}`,
        paintOrder: "stroke fill",
        textShadow: `5px 0 0 ${C.cyan}, -5px 0 0 ${C.pink}, 0 10px 0 ${C.ink}`,
        transform: `scale(${pop}) rotate(${idx % 2 ? 1.5 : -1.5}deg)`,
        letterSpacing: 1,
      }}
    >
      {text}
    </div>
  );
};

/** Etiqueta fija arriba: serie y capítulo. */
export const Badge: React.FC = () => (
  <div
    style={{
      position: "absolute",
      top: 210,
      left: 0,
      right: 0,
      display: "flex",
      justifyContent: "center",
    }}
  >
    <div
      style={{
        fontFamily: display,
        fontSize: 52,
        color: C.white,
        background: `linear-gradient(90deg, ${C.pink}, ${C.cyan})`,
        border: `7px solid ${C.ink}`,
        borderRadius: 40,
        padding: "8px 34px",
        boxShadow: `0 8px 0 ${C.ink}, 0 0 40px ${C.pink}`,
        letterSpacing: 6,
      }}
    >
      VICE CITY · CAPÍTULO 1
    </div>
  </div>
);

/** Texto grande tipo cartel (años, títulos) con pop. */
export const BigText: React.FC<{
  text: string;
  y: number;
  delay?: number;
  size?: number;
  color?: string;
  rotate?: number;
}> = ({ text, y, delay = 0, size = 200, color = C.yellow, rotate = -4 }) => {
  const p = usePop(delay);
  return (
    <div
      style={{
        position: "absolute",
        top: y,
        left: 0,
        right: 0,
        textAlign: "center",
        fontFamily: display,
        fontSize: size,
        color,
        WebkitTextStroke: `16px ${C.ink}`,
        paintOrder: "stroke fill",
        textShadow: `0 14px 0 ${C.ink}`,
        transform: `scale(${p}) rotate(${rotate}deg)`,
      }}
    >
      {text}
    </div>
  );
};

/** Halo suave detrás del personaje. */
export const Glow: React.FC<{ cx: number; cy: number; r: number; color: string; id: string }> = ({ cx, cy, r, color, id }) => (
  <>
    <defs>
      <radialGradient id={id}>
        <stop offset="0%" stopColor={color} stopOpacity={0.55} />
        <stop offset="100%" stopColor={color} stopOpacity={0} />
      </radialGradient>
    </defs>
    <circle cx={cx} cy={cy} r={r} fill={`url(#${id})`} />
  </>
);

/** Palmera plana. */
export const Palm: React.FC<{ x: number; y: number; s?: number; color?: string; sway?: number }> = ({
  x,
  y,
  s = 1,
  color = "#2a1238",
  sway = 0,
}) => {
  const frame = useCurrentFrame();
  const a = Math.sin(frame * 0.05 + sway) * 4;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} fill={color}>
      <path d="M-14 0 Q-30 -260 10 -520 L30 -516 Q0 -260 16 0 Z" />
      <g transform={`translate(18 -520) rotate(${a})`}>
        {[-160, -120, -70, -20, 20, 60].map((r, i) => (
          <path key={i} transform={`rotate(${r})`} d="M0 0 Q90 -50 200 10 Q100 -10 0 12 Z" />
        ))}
      </g>
    </g>
  );
};

/** Skyline genérico con ventanas neón. */
export const Skyline: React.FC<{ y: number; color?: string; lit?: string }> = ({ y, color = "#1a0f33", lit = C.pink }) => {
  const b = [
    [0, 260, 150],
    [140, 420, 120],
    [250, 330, 140],
    [380, 520, 110],
    [480, 380, 160],
    [630, 600, 120],
    [740, 300, 140],
    [870, 460, 110],
    [970, 350, 120],
  ];
  return (
    <g>
      {b.map(([bx, h, w], i) => (
        <g key={i}>
          <rect x={bx} y={y - h} width={w} height={h + 40} fill={color} />
          {Array.from({ length: Math.floor(h / 70) }).map((_, j) => (
            <rect
              key={j}
              x={bx + 20 + ((i + j) % 2) * 40}
              y={y - h + 30 + j * 70}
              width={30}
              height={20}
              fill={(i + j) % 3 === 0 ? lit : "#ffd36e"}
              opacity={0.75}
            />
          ))}
        </g>
      ))}
    </g>
  );
};

/** Billete que vuela. */
export const Bill: React.FC<{ x: number; y: number; r?: number; s?: number }> = ({ x, y, r = 0, s = 1 }) => (
  <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`}>
    <rect x={-60} y={-32} width={120} height={64} rx={8} fill={C.money} stroke={C.ink} strokeWidth={6} />
    <circle cx={0} cy={0} r={18} fill="#a5e0a8" stroke={C.ink} strokeWidth={4} />
    <text x={0} y={10} textAnchor="middle" fontFamily={display} fontSize={28} fill={C.ink}>
      $
    </text>
  </g>
);
