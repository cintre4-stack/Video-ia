import React from "react";
import { AbsoluteFill, interpolate, random, useCurrentFrame } from "remotion";
import { font } from "../ReelPueblo/theme";
import { Billboard, Box, G, shade, Wall } from "../ReelPueblo/three";
import { Roof } from "../ReelPueblo/Town";

/** Height of one storey and of the ground floor, in world units. */
export const FLOOR_H = 170;
export const GROUND_H = 230;

export const towerHeight = (floors: number) => GROUND_H + Math.max(0, floors - 1) * FLOOR_H;

/** Window tile for the upper floors: one window per tile plus the slab line. */
const windowTile = (tileW: number) => {
  const svg =
    `<svg xmlns="http://www.w3.org/2000/svg" width="${tileW}" height="${FLOOR_H}">` +
    `<rect x="0" y="${FLOOR_H - 10}" width="${tileW}" height="10" fill="rgba(0,0,0,0.10)"/>` +
    `<rect x="${tileW / 2 - 34}" y="40" width="68" height="84" fill="#FFFFFF"/>` +
    `<rect x="${tileW / 2 - 28}" y="46" width="56" height="72" fill="#86AEDD"/>` +
    `<rect x="${tileW / 2 - 28}" y="46" width="56" height="30" fill="#BBD6F2"/>` +
    `<rect x="${tileW / 2 - 2.5}" y="46" width="5" height="72" fill="#FFFFFF"/>` +
    `</svg>`;
  return `url("data:image/svg+xml;utf8,${encodeURIComponent(svg)}")`;
};

const Windows: React.FC<{ tileW: number }> = ({ tileW }) => (
  <div
    style={{
      position: "absolute",
      inset: 0,
      backgroundImage: windowTile(tileW),
      backgroundSize: `${tileW}px ${FLOOR_H}px`,
      backgroundPosition: "center bottom",
    }}
  />
);

const Door: React.FC<{ color: string }> = ({ color }) => (
  <>
    <div
      style={{
        position: "absolute",
        left: "50%",
        bottom: 0,
        width: 86,
        height: 150,
        marginLeft: -43,
        background: color,
        border: "8px solid #FFFFFF",
        borderBottom: "none",
        borderRadius: "10px 10px 0 0",
        boxSizing: "border-box",
      }}
    >
      <div style={{ position: "absolute", right: 10, top: 70, width: 10, height: 10, borderRadius: 5, background: "#E8C25A" }} />
    </div>
    {[-1, 1].map((s) => (
      <div
        key={s}
        style={{
          position: "absolute",
          left: `calc(50% + ${s * 105}px - 32px)`,
          top: 46,
          width: 64,
          height: 74,
          background: "linear-gradient(135deg,#CFE4F7,#86AEDD)",
          border: "6px solid #FFFFFF",
          boxSizing: "border-box",
        }}
      />
    ))}
  </>
);

/**
 * A house that grows one storey per... well. `floors` can be fractional while
 * it grows; `shake` jiggles it. The counter shows `label` over the roof.
 */
export const Tower: React.FC<{
  x: number;
  z: number;
  floors: number;
  wall: string;
  roof: string;
  door?: string;
  w?: number;
  d?: number;
  shake?: number;
  label?: React.ReactNode;
  /** Sideways offset of the label, so neighbouring counters do not overlap. */
  labelX?: number;
  /** Extra things placed on the roof (local coords, y = 0 is the roof line). */
  onRoof?: React.ReactNode;
}> = ({ x, z, floors, wall, roof, door = "#7A4E30", w = 300, d = 280, shake = 0, label, labelX = 0, onRoof }) => {
  const f = useCurrentFrame();
  const h = towerHeight(floors);
  const upper = h - GROUND_H;
  const jx = shake ? Math.sin(f * 2.1) * shake : 0;
  const jr = shake ? Math.sin(f * 1.7) * shake * 0.04 : 0;
  const tile = w / 2;
  return (
    <G x={x + jx} z={z} rz={jr}>
      <Box w={w + 10} h={20} d={d + 10} y={-10} color={shade(wall, 0.7)} />
      <Box w={w} h={GROUND_H} d={d} y={-GROUND_H / 2} color={wall} flat content={{ front: <Door color={door} /> }} />
      {upper > 1 ? (
        <Box
          w={w}
          h={upper}
          d={d}
          y={-GROUND_H - upper / 2}
          color={wall}
          flat
          content={{
            front: <Windows tileW={tile} />,
            left: <Windows tileW={d / 2} />,
            right: <Windows tileW={d / 2} />,
            back: <Windows tileW={tile} />,
          }}
        />
      ) : null}
      <G y={-h}>
        <Roof w={w} d={d} rise={120} color={roof} wall={wall} />
        {onRoof}
        {label ? <Billboard x={labelX} y={-260}>{label}</Billboard> : null}
      </G>
    </G>
  );
};

/** "+1 piso" that rises and fades from a point (place inside a Billboard parent group). */
export const PlusOne: React.FC<{ at: number; text?: string; size?: number }> = ({ at, text = "+1 piso", size = 70 }) => {
  const f = useCurrentFrame() - at;
  if (f < 0 || f > 30) return null;
  const y = -f * 5;
  const o = interpolate(f, [0, 4, 22, 30], [0, 1, 1, 0]);
  const s = interpolate(f, [0, 5, 10], [0.6, 1.25, 1], { extrapolateRight: "clamp" });
  return (
    <div
      style={{
        transform: `translateY(${y}px) scale(${s})`,
        opacity: o,
        fontFamily: font,
        fontWeight: 900,
        fontSize: size,
        color: "#FFE15A",
        WebkitTextStroke: `${size * 0.15}px #18161A`,
        paintOrder: "stroke fill",
        whiteSpace: "nowrap",
      }}
    >
      {text}
    </div>
  );
};

/** Puffy clouds as billboards spread around a centre, at some altitude. */
export const Clouds3D: React.FC<{ y: number; cx?: number; cz?: number; n?: number; spread?: number; seed?: string }> = ({
  y,
  cx = 0,
  cz = 0,
  n = 10,
  spread = 2400,
  seed = "c",
}) => (
  <>
    {new Array(n).fill(0).map((_, i) => {
      const w = 500 + random(`${seed}w${i}`) * 700;
      return (
        <Billboard
          key={i}
          x={cx + (random(`${seed}x${i}`) - 0.5) * spread * 2}
          y={y + (random(`${seed}y${i}`) - 0.5) * 500}
          z={cz + (random(`${seed}z${i}`) - 0.5) * spread * 2}
        >
          <div
            style={{
              width: w,
              height: w * 0.36,
              borderRadius: w,
              background: "rgba(255,255,255,0.93)",
              boxShadow: `${w * 0.26}px ${-w * 0.09}px 0 ${-w * 0.04}px rgba(255,255,255,0.93), ${-w * 0.24}px ${w * 0.02}px 0 ${-w * 0.06}px rgba(255,255,255,0.93), 0 ${w * 0.05}px 0 rgba(170,190,215,0.5)`,
            }}
          />
        </Billboard>
      );
    })}
  </>
);

/** 2D confetti burst over the whole frame, starting at `at`. */
export const Confetti: React.FC<{ at: number; n?: number }> = ({ at, n = 90 }) => {
  const f = useCurrentFrame() - at;
  if (f < 0) return null;
  const colors = ["#F0475A", "#FFD447", "#4FA3F0", "#5CCB74", "#B57CF0", "#FF9A3C"];
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      {new Array(n).fill(0).map((_, i) => {
        const x0 = 540 + (random(`cx${i}`) - 0.5) * 300;
        const vx = (random(`vx${i}`) - 0.5) * 34;
        const vy = -30 - random(`vy${i}`) * 30;
        const t = f;
        const x = x0 + vx * t;
        const y = 760 + vy * t + 0.9 * t * t;
        const r = t * (random(`r${i}`) * 20 - 10);
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: x,
              top: y,
              width: 22,
              height: 12,
              background: colors[i % colors.length],
              transform: `rotate(${r}deg) scaleX(${Math.cos(t / 3 + i)})`,
            }}
          />
        );
      })}
    </AbsoluteFill>
  );
};

/** Giant novelty cheque, standing (two-sided plane). */
export const Cheque: React.FC<{ x?: number; y?: number; z?: number; ry?: number }> = ({ x = 0, y = 0, z = 0, ry = 0 }) => (
  <Wall
    w={420}
    h={190}
    x={x}
    y={y}
    z={z}
    ry={ry}
    twoSided
    style={{
      background: "#FFFDF4",
      border: "8px solid #3E8E5A",
      borderRadius: 12,
      boxSizing: "border-box",
      fontFamily: font,
      color: "#24402D",
      padding: "14px 22px",
    }}
  >
    <div style={{ fontSize: 22, fontWeight: 800 }}>BANCO DEL PUEBLO · PÁGUESE A: LA CASA MÁS ALTA</div>
    <div style={{ fontSize: 64, fontWeight: 900, marginTop: 10 }}>$1,000,000</div>
    <div style={{ fontSize: 18, fontWeight: 700, marginTop: 4 }}>Un millón de dólares · Firma: El Alcalde</div>
  </Wall>
);

/** Little stage with steps, for the mayor. */
export const Stage: React.FC<{ x: number; z: number }> = ({ x, z }) => (
  <G x={x} z={z}>
    <Box w={520} h={70} d={300} y={-35} color="#B5653F" />
    <Box w={540} h={10} d={320} y={-75} color="#C9774C" />
    <Box w={160} h={34} d={60} y={-17} z={180} color="#B5653F" />
    {/* bunting */}
    {[-1, 1].map((s) => (
      <Box key={s} w={14} h={300} d={14} x={s * 250} y={-220} z={-130} color="#2E3550" />
    ))}
    <Wall
      w={500}
      h={40}
      y={-350}
      z={-130}
      twoSided
      style={{ background: "repeating-linear-gradient(to right,#F0475A 0 40px,#FFD447 40px 80px,#4FA3F0 80px 120px)", clipPath: "polygon(0 0,100% 0,100% 30%,95% 100%,90% 30%,85% 100%,80% 30%,75% 100%,70% 30%,65% 100%,60% 30%,55% 100%,50% 30%,45% 100%,40% 30%,35% 100%,30% 30%,25% 100%,20% 30%,15% 100%,10% 30%,5% 100%,0 30%)" }}
    />
  </G>
);

export const fmt = (n: number) => Math.round(n).toLocaleString("en-US");
