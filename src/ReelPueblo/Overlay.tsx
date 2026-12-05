import React from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from "remotion";
import { C, font } from "./theme";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

/** Thick dark outline + soft drop, the look of the floating numbers and subtitles. */
const outlined = (stroke: number): React.CSSProperties => ({
  fontFamily: font,
  fontWeight: 900,
  color: "#FFFFFF",
  WebkitTextStroke: `${stroke}px #18161A`,
  paintOrder: "stroke fill",
  whiteSpace: "nowrap",
  lineHeight: 1,
  letterSpacing: "-0.01em",
});

export const Heart: React.FC<{ size: number; style?: React.CSSProperties }> = ({ size, style }) => (
  <svg viewBox="0 0 32 29" width={size} height={size * 0.9} style={style}>
    <path
      d="M16 28 C7 21 1 15.5 1 9 C1 4.5 4.5 1 9 1 c3 0 5.5 1.6 7 4 c1.5 -2.4 4 -4 7 -4 c4.5 0 8 3.5 8 8 c0 6.5 -6 12 -15 19z"
      fill={C.heart}
      stroke="#9E1E30"
      strokeWidth={1.4}
    />
    <ellipse cx={9} cy={8} rx={3.2} ry={2.2} fill="#fff" opacity={0.55} transform="rotate(-30 9 8)" />
  </svg>
);

/**
 * The big number that floats over a character's head.
 * `from` → `value` rolls over at `changeAt` (frame, local to the scene) with a pop.
 */
export const Counter: React.FC<{
  value: string | number;
  from?: string | number;
  changeAt?: number;
  size?: number;
  hearts?: boolean;
  /** Frame at which it appears (pops in). */
  appearAt?: number;
  /** Text after the number, smaller (e.g. "pisos"). */
  suffix?: string;
}> = ({ value, from, changeAt = 0, size = 84, hearts = false, appearAt, suffix }) => {
  const frame = useCurrentFrame();
  const changed = from === undefined || frame >= changeAt;
  const shown = changed ? value : from;
  const pop =
    from !== undefined
      ? interpolate(frame - changeAt, [-6, 0, 5, 14], [1, 0.75, 1.35, 1], clamp)
      : 1;
  const enter =
    appearAt !== undefined
      ? interpolate(frame - appearAt, [0, 6, 12], [0, 1.2, 1], { ...clamp, easing: Easing.out(Easing.quad) })
      : 1;
  const float = Math.sin(frame / 14) * 4;
  const burst = from !== undefined ? interpolate(frame - changeAt, [0, 40], [0, 1], clamp) : 0;
  return (
    <div style={{ position: "relative", transform: `translateY(${float}px) scale(${pop * enter})` }}>
      <div style={{ ...outlined(size * 0.16), fontSize: size, textShadow: `0 ${size * 0.06}px 0 rgba(0,0,0,0.25)` }}>
        {shown}
        {suffix ? <span style={{ fontSize: size * 0.55, marginLeft: size * 0.15 }}>{suffix}</span> : null}
      </div>
      {hearts
        ? [-1, 1].map((s) => (
            <Heart
              key={s}
              size={size * 0.42}
              style={{
                position: "absolute",
                left: s < 0 ? -size * 0.55 : undefined,
                right: s > 0 ? -size * 0.55 : undefined,
                top: -size * 0.35 + Math.sin(frame / 9 + s) * 6,
              }}
            />
          ))
        : null}
      {burst > 0 && burst < 1
        ? [0, 1, 2, 3, 4, 5, 6].map((i) => {
            const a = (i / 7) * Math.PI * 2 - Math.PI / 2;
            const r = 40 + burst * size * 1.6;
            return (
              <Heart
                key={i}
                size={size * 0.38 * (1 - burst * 0.5)}
                style={{
                  position: "absolute",
                  left: "50%",
                  top: "50%",
                  transform: `translate(-50%, -50%) translate(${Math.cos(a) * r}px, ${Math.sin(a) * r - burst * 40}px)`,
                  opacity: 1 - burst,
                }}
              />
            );
          })
        : null}
    </div>
  );
};

export type CaptionChunk = { text: string; from: number; to: number };

/** Pop subtitles: one short chunk at a time, low-centre, like the reference. */
export const Captions: React.FC<{ chunks: CaptionChunk[]; offset: number }> = ({ chunks, offset }) => {
  const frame = useCurrentFrame() - offset;
  const i = chunks.findIndex((c, k) => frame >= c.from && (frame < c.to || (k === chunks.length - 1 && frame < c.to + 12)));
  if (i < 0) return null;
  const c = chunks[i];
  const s = interpolate(frame - c.from, [0, 3, 6], [0.82, 1.06, 1], clamp);
  return (
    <AbsoluteFill style={{ justifyContent: "flex-start", alignItems: "center", top: 1540 }}>
      <div style={{ ...outlined(13), fontSize: 82, transform: `scale(${s})`, textShadow: "0 5px 0 rgba(0,0,0,0.3)" }}>
        {c.text}
      </div>
    </AbsoluteFill>
  );
};

/** Soft vignette + warm grade over the whole frame (2D, outside the 3D tree). */
export const Grade: React.FC<{ warm?: number }> = ({ warm = 0 }) => (
  <AbsoluteFill
    style={{
      pointerEvents: "none",
      background: `radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 55%, rgba(20,20,45,0.28) 100%), rgba(255,150,80,${warm})`,
    }}
  />
);
