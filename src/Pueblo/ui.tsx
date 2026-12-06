import { loadFont } from "@remotion/fonts";
import React from "react";
import { AbsoluteFill, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import envelopes from "./envelopes.json";

loadFont({ family: "Lilita One", url: staticFile("fonts/LilitaOne.woff2"), weight: "400" });

export const display = "'Lilita One', sans-serif";

export type ClipName = keyof typeof envelopes;

/** Volumen (0..1) del clip en un frame local; 0 fuera del clip. */
export const env = (clip: ClipName, f: number): number => {
  const e = envelopes[clip];
  if (f < 0 || f >= e.length) return 0;
  return e[Math.floor(f)];
};

/** Subtítulo grande. Las palabras entre *asteriscos* van resaltadas. */
export const Caption: React.FC<{
  text: string;
  from: number;
  to: number;
  y?: number;
  size?: number;
  color?: string;
}> = ({ text, from, to, y = 300, size = 88, color = "#FFD93B" }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (f < from || f > to) return null;
  const s = spring({ frame: f - from, fps, config: { damping: 11, stiffness: 180 } });
  const out = interpolate(f, [to - 6, to], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const parts = text.split("*");
  return (
    <div
      style={{
        position: "absolute",
        top: y,
        left: 50,
        right: 50,
        textAlign: "center",
        fontFamily: display,
        fontSize: size,
        lineHeight: 1.05,
        color: "#FFFFFF",
        WebkitTextStroke: `${Math.round(size / 7)}px #14100C`,
        paintOrder: "stroke fill",
        transform: `scale(${0.6 + 0.4 * s}) rotate(${(1 - s) * -4}deg)`,
        opacity: out,
        textShadow: "0 10px 0 rgba(0,0,0,0.35)",
      }}
    >
      {parts.map((p, i) => (
        <span key={i} style={{ color: i % 2 ? color : "#FFFFFF" }}>
          {p}
        </span>
      ))}
    </div>
  );
};

/** Globo de diálogo en coordenadas de pantalla. */
export const Bubble: React.FC<{
  x: number;
  y: number;
  text: string;
  scale?: number;
  tail?: "left" | "right" | "down";
  color?: string;
  textColor?: string;
  size?: number;
  rotate?: number;
}> = ({ x, y, text, scale = 1, tail = "down", color = "#FFFFFF", textColor = "#14100C", size = 70, rotate = -3 }) => {
  if (scale <= 0.01) return null;
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        transform: `translate(-50%,-50%) scale(${scale}) rotate(${rotate}deg)`,
      }}
    >
      <div
        style={{
          position: "relative",
          background: color,
          border: "8px solid #14100C",
          borderRadius: 26,
          padding: "18px 34px",
          fontFamily: display,
          fontSize: size,
          color: textColor,
          whiteSpace: "nowrap",
          boxShadow: "10px 10px 0 rgba(0,0,0,0.35)",
        }}
      >
        {text}
        <div
          style={{
            position: "absolute",
            width: 44,
            height: 44,
            background: color,
            borderRight: "8px solid #14100C",
            borderBottom: "8px solid #14100C",
            bottom: -26,
            left: tail === "left" ? 40 : tail === "right" ? undefined : "calc(50% - 22px)",
            right: tail === "right" ? 40 : undefined,
            transform: "rotate(45deg)",
          }}
        />
      </div>
    </div>
  );
};

export const Sky: React.FC<{ top: string; bottom: string; clouds?: boolean }> = ({ top, bottom, clouds = true }) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: `linear-gradient(${top}, ${bottom})` }}>
      {clouds
        ? [
            [120, 260, 1],
            [700, 180, 0.8],
            [420, 520, 0.6],
            [900, 640, 0.7],
          ].map(([x, y, s], i) => (
            <div
              key={i}
              style={{
                position: "absolute",
                left: ((x + f * (0.6 + i * 0.25)) % 1400) - 200,
                top: y,
                transform: `scale(${s})`,
              }}
            >
              <div style={{ width: 220, height: 60, background: "rgba(255,255,255,0.85)", position: "relative" }}>
                <div style={{ position: "absolute", left: 50, top: -45, width: 110, height: 50, background: "rgba(255,255,255,0.85)" }} />
              </div>
            </div>
          ))
        : null}
    </AbsoluteFill>
  );
};

/** Barra de vida estilo videojuego. */
export const HealthBar: React.FC<{ name: string; value: number; x: number; flip?: boolean; color: string }> = ({ name, value, x, flip, color }) => (
  <div style={{ position: "absolute", top: 250, left: x, width: 440 }}>
    <div style={{ fontFamily: display, fontSize: 54, color: "#FFF", WebkitTextStroke: "8px #14100C", paintOrder: "stroke fill", textAlign: flip ? "right" : "left" }}>
      {name}
    </div>
    <div style={{ height: 48, border: "7px solid #14100C", background: "#3A1010", display: "flex", justifyContent: flip ? "flex-end" : "flex-start" }}>
      <div style={{ width: `${Math.max(0, value)}%`, background: color, boxShadow: "inset 0 -12px 0 rgba(0,0,0,0.25)" }} />
    </div>
  </div>
);

/** Estallido de cómic ("¡PUM!"). */
export const Impact: React.FC<{ x: number; y: number; text: string; t: number; color?: string }> = ({ x, y, text, t, color = "#FFD93B" }) => {
  if (t < 0 || t > 1) return null;
  const s = interpolate(t, [0, 0.2, 1], [0.3, 1.15, 1]);
  const o = interpolate(t, [0, 0.7, 1], [1, 1, 0]);
  const spikes = Array.from({ length: 16 }, (_, i) => {
    const a = (i / 16) * Math.PI * 2;
    const r = i % 2 ? 110 : 190;
    return `${Math.cos(a) * r},${Math.sin(a) * r}`;
  }).join(" ");
  return (
    <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%,-50%) scale(${s})`, opacity: o }}>
      <svg width={420} height={420} viewBox="-210 -210 420 420" style={{ position: "absolute", left: -210, top: -210 }}>
        <polygon points={spikes} fill={color} stroke="#14100C" strokeWidth={10} strokeLinejoin="round" />
      </svg>
      <div
        style={{
          position: "relative",
          transform: "translate(-50%,-50%) rotate(-8deg)",
          fontFamily: display,
          fontSize: 96,
          color: "#E0303A",
          WebkitTextStroke: "10px #14100C",
          paintOrder: "stroke fill",
          whiteSpace: "nowrap",
        }}
      >
        {text}
      </div>
    </div>
  );
};

export const Flash: React.FC<{ at: number; dur?: number; color?: string }> = ({ at, dur = 12, color = "#FFFFFF" }) => {
  const f = useCurrentFrame();
  const o = interpolate(f, [at, at + 2, at + dur], [0, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  if (o <= 0) return null;
  return <AbsoluteFill style={{ background: color, opacity: o }} />;
};

/** Cartel de presentación de personaje. */
export const NamePlate: React.FC<{ name: string; sub: string; from: number; to: number; color: string; y?: number }> = ({ name, sub, from, to, color, y = 1380 }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (f < from || f > to) return null;
  const s = spring({ frame: f - from, fps, config: { damping: 13 } });
  const out = interpolate(f, [to - 8, to], [1, 0], { extrapolateLeft: "clamp" });
  return (
    <div style={{ position: "absolute", top: y, left: 0, right: 0, display: "flex", justifyContent: "center", opacity: out }}>
      <div
        style={{
          transform: `translateX(${(1 - s) * -900}px) skewX(-8deg)`,
          background: color,
          border: "9px solid #14100C",
          padding: "10px 50px 18px",
          boxShadow: "14px 14px 0 #14100C",
          textAlign: "center",
        }}
      >
        <div style={{ fontFamily: display, fontSize: 130, color: "#FFF", WebkitTextStroke: "12px #14100C", paintOrder: "stroke fill", lineHeight: 1 }}>{name}</div>
        <div style={{ fontFamily: display, fontSize: 54, color: "#14100C", lineHeight: 1.1 }}>{sub}</div>
      </div>
    </div>
  );
};
