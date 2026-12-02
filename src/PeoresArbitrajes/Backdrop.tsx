import React from "react";
import { AbsoluteFill, interpolate, random, useCurrentFrame } from "remotion";
import { C, clamp } from "./theme";

/** Night-stadium backdrop: floodlight beams, crowd bokeh and a slow drift. */
export const Backdrop: React.FC<{ tint: string; seed?: string }> = ({
  tint,
  seed = "bg",
}) => {
  const f = useCurrentFrame();
  const drift = interpolate(f, [0, 600], [1.05, 1.15], clamp);
  return (
    // zIndex -1: stays behind the in-flow (non-positioned) text of each card.
    <AbsoluteFill style={{ background: C.bg, overflow: "hidden", zIndex: -1 }}>
      <AbsoluteFill style={{ scale: `${drift}` }}>
        <AbsoluteFill
          style={{
            background: `radial-gradient(ellipse 80% 60% at 50% 110%, ${tint}55 0%, transparent 60%), radial-gradient(ellipse 60% 50% at 50% -10%, #ffffff22 0%, transparent 60%), linear-gradient(180deg, #0B1020 0%, #05070C 100%)`,
          }}
        />
        {[0, 1, 2, 3].map((i) => (
          <div
            key={i}
            style={{
              position: "absolute",
              top: -200,
              left: 200 + i * 480,
              width: 260,
              height: 1600,
              background:
                "linear-gradient(180deg, rgba(255,255,255,0.18), rgba(255,255,255,0))",
              transform: `rotate(${(i - 1.5) * 14 + Math.sin(f / 50 + i) * 2}deg)`,
              transformOrigin: "top center",
              filter: "blur(30px)",
            }}
          />
        ))}
        {Array.from({ length: 70 }).map((_, i) => {
          const x = random(`${seed}x${i}`) * 1920;
          const y = 620 + random(`${seed}y${i}`) * 460;
          const r = 6 + random(`${seed}r${i}`) * 22;
          const flicker =
            0.25 + 0.35 * Math.abs(Math.sin(f / (8 + (i % 7)) + i));
          return (
            <div
              key={i}
              style={{
                position: "absolute",
                left: x,
                top: y,
                width: r,
                height: r,
                borderRadius: "50%",
                background: i % 5 === 0 ? tint : "#ffffff",
                opacity: flicker * 0.5,
                filter: "blur(4px)",
              }}
            />
          );
        })}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/** Film grain + vignette laid over everything for a gritty documentary feel. */
export const Grain: React.FC = () => {
  const f = useCurrentFrame();
  const seed = Math.floor(f / 2) % 20;
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <svg
        width="100%"
        height="100%"
        style={{ position: "absolute", opacity: 0.09, mixBlendMode: "overlay" }}
      >
        <filter id={`grain${seed}`}>
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.9"
            numOctaves="2"
            seed={seed}
          />
        </filter>
        <rect width="100%" height="100%" filter={`url(#grain${seed})`} />
      </svg>
      <AbsoluteFill
        style={{
          background:
            "radial-gradient(ellipse at center, transparent 55%, rgba(0,0,0,0.65) 100%)",
        }}
      />
    </AbsoluteFill>
  );
};
