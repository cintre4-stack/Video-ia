import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { C, display } from "./theme";

export type Palette = {
  top: string;
  mid: string;
  low: string;
  floorA: string;
  floorB: string;
  sunA: string;
  sunB: string;
  grid: string;
  grid2: string;
};

/** Paletas vaporwave: morado profundo, rosa chicle, cian eléctrico, sol amarillo-rosa. */
export const PALETTES: Record<string, Palette> = {
  dusk: { top: "#1b0a45", mid: "#7b2cbf", low: "#ff5ec4", floorA: "#14052e", floorB: "#3b0f73", sunA: "#ffe66d", sunB: "#ff3d9a", grid: "#2fe0e8", grid2: "#ff5ec4" },
  night: { top: "#0d0626", mid: "#3a1a8c", low: "#c13bd6", floorA: "#0a0320", floorB: "#2a0c63", sunA: "#9ff3ff", sunB: "#ff5ec4", grid: "#ff5ec4", grid2: "#2fe0e8" },
  hot: { top: "#2a0846", mid: "#b5179e", low: "#ff7a59", floorA: "#1a0536", floorB: "#5a0f6b", sunA: "#fff176", sunB: "#ff4d6d", grid: "#ffb3f0", grid2: "#2fe0e8" },
  alarm: { top: "#25052e", mid: "#a1124f", low: "#ff3b5c", floorA: "#14031c", floorB: "#58104a", sunA: "#ffd166", sunB: "#ff3b5c", grid: "#ff6ec7", grid2: "#7df9ff" },
  miami: { top: "#3a0ca3", mid: "#f72585", low: "#ffb86b", floorA: "#1b0a45", floorB: "#6a1b9a", sunA: "#fff3a6", sunB: "#ff4fa3", grid: "#7df9ff", grid2: "#ff5ec4" },
};

const cube = (cx: number, cy: number, s: number, ax: number, ay: number) => {
  const pts: [number, number, number][] = [];
  for (const x of [-1, 1]) for (const y of [-1, 1]) for (const z of [-1, 1]) pts.push([x, y, z]);
  const proj = pts.map(([x, y, z]) => {
    const y1 = y * Math.cos(ax) - z * Math.sin(ax);
    const z1 = y * Math.sin(ax) + z * Math.cos(ax);
    const x2 = x * Math.cos(ay) + z1 * Math.sin(ay);
    return [cx + x2 * s, cy + y1 * s] as const;
  });
  const edges: [number, number][] = [
    [0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7],
  ];
  return edges.map(([a, b], i) => (
    <line key={i} x1={proj[a][0]} y1={proj[a][1]} x2={proj[b][0]} y2={proj[b][1]} />
  ));
};

/** Fondo vaporwave: degradado, sol con rendijas, rejilla en perspectiva que avanza, formas flotantes. */
export const VaporBg: React.FC<{ palette?: keyof typeof PALETTES; horizon?: number; sun?: boolean; shapes?: boolean }> = ({
  palette = "dusk",
  horizon = 1250,
  sun = true,
  shapes = true,
}) => {
  const f = useCurrentFrame();
  const P = PALETTES[palette];
  const H = 1920;
  const scroll = (f * 0.022) % 1;
  const rows = 14;
  const hLines = Array.from({ length: rows }).map((_, i) => {
    const t = (i + scroll) / rows;
    return horizon + Math.pow(t, 2.1) * (H - horizon);
  });
  const vLines = Array.from({ length: 19 }).map((_, j) => 540 + (j - 9) * 300);
  const sunY = horizon - 250;
  return (
    <AbsoluteFill>
      <svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <defs>
          <linearGradient id="vsky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={P.top} />
            <stop offset="0.6" stopColor={P.mid} />
            <stop offset="1" stopColor={P.low} />
          </linearGradient>
          <linearGradient id="vfloor" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={P.floorB} />
            <stop offset="1" stopColor={P.floorA} />
          </linearGradient>
          <linearGradient id="vsun" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={P.sunA} />
            <stop offset="1" stopColor={P.sunB} />
          </linearGradient>
          <mask id="vslits">
            <rect width={1080} height={1920} fill="#fff" />
            {Array.from({ length: 7 }).map((_, i) => (
              <rect key={i} x={0} y={sunY + 10 + i * 36} width={1080} height={4 + i * 4.5} fill="#000" />
            ))}
          </mask>
          <filter id="vglow" x="-10%" y="-10%" width="120%" height="120%">
            <feGaussianBlur stdDeviation="5" />
          </filter>
        </defs>
        <rect width={1080} height={horizon + 2} fill="url(#vsky)" />
        {Array.from({ length: 40 }).map((_, i) => (
          <circle
            key={i}
            cx={(i * 211) % 1080}
            cy={(i * 97) % Math.max(200, horizon - 500)}
            r={2 + (i % 3)}
            fill="#fff"
            opacity={0.35 + 0.35 * Math.sin(f * 0.12 + i * 1.7)}
          />
        ))}
        {sun && <circle cx={540} cy={sunY} r={250} fill="url(#vsun)" mask="url(#vslits)" />}
        {shapes && (
          <g fill="none" strokeWidth={5} strokeLinecap="round" opacity={0.85}>
            <g stroke={P.grid} transform={`translate(0 ${Math.sin(f * 0.06) * 14})`}>{cube(150, 640, 52, f * 0.03, f * 0.04)}</g>
            <g stroke={P.grid2} transform={`translate(0 ${Math.cos(f * 0.05) * 14})`}>
              <path
                d="M0 -60 L52 30 L-52 30 Z"
                transform={`translate(940 760) rotate(${f * 0.8})`}
              />
            </g>
            <circle cx={930} cy={520} r={46} stroke={P.grid} strokeDasharray="10 14" transform={`rotate(${f} 930 520)`} />
            <g stroke={P.grid2} transform={`translate(130 930) rotate(${-f * 0.6})`}>
              <path d="M-26 0 H26 M0 -26 V26" />
            </g>
          </g>
        )}
        <rect x={0} y={horizon} width={1080} height={H - horizon} fill="url(#vfloor)" />
        {[0, 1].map((layer) => (
          <g key={layer} filter={layer === 0 ? "url(#vglow)" : undefined} strokeWidth={layer === 0 ? 8 : 3} opacity={layer === 0 ? 0.9 : 1}>
            <g stroke={P.grid}>
              {hLines.map((y, i) => (
                <line key={i} x1={0} y1={y} x2={1080} y2={y} />
              ))}
            </g>
            <g stroke={P.grid2}>
              {vLines.map((x, i) => (
                <line key={i} x1={540 + (x - 540) * 0.02} y1={horizon} x2={x} y2={H} />
              ))}
            </g>
          </g>
        ))}
        <rect x={0} y={horizon - 3} width={1080} height={6} fill={P.grid} opacity={0.9} />
      </svg>
    </AbsoluteFill>
  );
};

/** Capa VHS global: scanlines, viñeta, tinte rosa/cian, banda de interferencia y glitch breve. */
export const VhsOverlay: React.FC = () => {
  const f = useCurrentFrame();
  const bandY = ((f * 9) % 2600) - 340;
  const glitch = f % 85 < 3;
  const gy = (f * 137) % 1500;
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <AbsoluteFill
        style={{
          background: "linear-gradient(135deg, rgba(255,79,163,0.22), rgba(47,224,232,0.20))",
          mixBlendMode: "screen",
        }}
      />
      <AbsoluteFill
        style={{ background: "repeating-linear-gradient(0deg, rgba(0,0,0,0) 0px, rgba(0,0,0,0) 3px, rgba(0,0,0,0.22) 4px)" }}
      />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at center, rgba(0,0,0,0) 55%, rgba(20,0,40,0.65) 100%)" }} />
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: bandY,
          height: 220,
          background: "linear-gradient(rgba(255,255,255,0), rgba(255,255,255,0.07), rgba(255,255,255,0))",
        }}
      />
      {glitch && (
        <>
          <div style={{ position: "absolute", left: 0, right: 0, top: gy, height: 46, background: "rgba(255,0,140,0.28)", mixBlendMode: "screen", transform: "translateX(14px)" }} />
          <div style={{ position: "absolute", left: 0, right: 0, top: gy + 60, height: 26, background: "rgba(0,255,240,0.28)", mixBlendMode: "screen", transform: "translateX(-18px)" }} />
        </>
      )}
      <div
        style={{
          position: "absolute",
          bottom: 130,
          right: 56,
          fontFamily: display,
          fontSize: 34,
          letterSpacing: 6,
          color: C.white,
          opacity: 0.8,
          textShadow: `3px 0 ${C.pink}, -3px 0 ${C.cyan}`,
        }}
      >
        ▶ PLAY
      </div>
    </AbsoluteFill>
  );
};
