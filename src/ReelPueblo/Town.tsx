import React from "react";
import { AbsoluteFill, random } from "remotion";
import { C, font } from "./theme";
import { Box, Floor, G, shade, Wall } from "./three";

// ---------- textures (generated once, deterministic) ----------

/** Seamless cobblestone tile: a jittered periodic grid, each cell an inset polygon. */
const stoneTile = (palette: string[], grout: string, seed: string) => {
  const N = 7;
  const S = 560;
  const cell = S / N;
  const pt = (i: number, j: number) => {
    const ii = ((i % N) + N) % N;
    const jj = ((j % N) + N) % N;
    return [
      i * cell + (random(`${seed}x${ii}-${jj}`) - 0.5) * cell * 0.55,
      j * cell + (random(`${seed}y${ii}-${jj}`) - 0.5) * cell * 0.55,
    ];
  };
  let polys = "";
  for (let i = -1; i <= N; i++) {
    for (let j = -1; j <= N; j++) {
      const q = [pt(i, j), pt(i + 1, j), pt(i + 1, j + 1), pt(i, j + 1)];
      const cx = q.reduce((a, p) => a + p[0], 0) / 4;
      const cy = q.reduce((a, p) => a + p[1], 0) / 4;
      const inset = q.map(([x, y]) => [cx + (x - cx) * 0.9, cy + (y - cy) * 0.9]);
      const col = palette[Math.floor(random(`${seed}c${((i % N) + N) % N}-${((j % N) + N) % N}`) * palette.length)];
      polys += `<polygon points="${inset.map((p) => p.map((v) => v.toFixed(1)).join(",")).join(" ")}" fill="${col}"/>`;
    }
  }
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${S}" height="${S}"><rect width="${S}" height="${S}" fill="${grout}"/>${polys}</svg>`;
  return `url("data:image/svg+xml;utf8,${encodeURIComponent(svg)}")`;
};

const PLAZA = stoneTile(["#D9CFC3", "#D2C6B8", "#DDD5CB", "#CDBFB0", "#E2DAD0"], "#AFA294", "plaza");
const SIDEWALK = stoneTile(["#C9CDD3", "#C2C6CD", "#D0D3D8", "#BCC1C8"], "#9DA2AA", "walk");

// ---------- sky ----------

export const Sky: React.FC<{ variant?: "day" | "sunset"; shift?: number }> = ({ variant = "day", shift = 0 }) => {
  const bg =
    variant === "day"
      ? "linear-gradient(to bottom, #8EC3EE 0%, #B9DAF4 45%, #E6F1F8 70%)"
      : "linear-gradient(to bottom, #F3A784 0%, #F6C39A 40%, #F7D9B6 70%)";
  const cloud = variant === "day" ? "rgba(255,255,255,0.95)" : "rgba(255,236,220,0.9)";
  const clouds = [
    [120, 260, 340],
    [640, 180, 420],
    [980, 420, 300],
    [-200, 520, 380],
    [1400, 300, 360],
  ];
  return (
    <AbsoluteFill style={{ background: bg }}>
      {clouds.map(([x, y, w], i) => (
        <div
          key={i}
          style={{
            position: "absolute",
            left: ((x + shift * (0.6 + i * 0.1)) % 1700) - 300,
            top: y,
            width: w,
            height: w * 0.32,
            borderRadius: w,
            background: cloud,
            boxShadow: `${w * 0.25}px ${-w * 0.08}px 0 ${-w * 0.04}px ${cloud}, ${-w * 0.22}px ${w * 0.02}px 0 ${-w * 0.06}px ${cloud}`,
          }}
        />
      ))}
    </AbsoluteFill>
  );
};

// ---------- ground ----------

export const Plaza: React.FC<{ w?: number; d?: number; x?: number; z?: number; tint?: string }> = ({
  w = 5000,
  d = 5000,
  x = 0,
  z = 0,
  tint,
}) => (
  <Floor
    w={w}
    d={d}
    x={x}
    z={z}
    style={{
      backgroundImage: tint ? `linear-gradient(${tint}, ${tint}), ${PLAZA}` : PLAZA,
      backgroundSize: "560px 560px",
    }}
  />
);

export const Sidewalk: React.FC<{ w: number; d: number; x?: number; z?: number }> = ({ w, d, x = 0, z = 0 }) => (
  <Floor w={w} d={d} x={x} z={z} y={-2} style={{ backgroundImage: SIDEWALK, backgroundSize: "380px 380px" }} />
);

/** Asphalt strip running along x, with dashed centre line. */
export const Road: React.FC<{ z: number; w?: number; d?: number }> = ({ z, w = 6000, d = 420 }) => (
  <Floor
    w={w}
    d={d}
    z={z}
    y={-1}
    style={{
      background: "#4A4F5C",
      backgroundImage:
        "linear-gradient(to bottom, transparent calc(50% - 5px), #E8E4D8 calc(50% - 5px), #E8E4D8 calc(50% + 5px), transparent calc(50% + 5px))",
      backgroundSize: "100% 100%",
      WebkitMaskImage:
        "linear-gradient(to right, #000 0, #000 100%)",
    }}
  >
    <div
      style={{
        position: "absolute",
        inset: 0,
        backgroundImage: "repeating-linear-gradient(to right, transparent 0 140px, #4A4F5C 140px 240px)",
        backgroundSize: "240px 12px",
        backgroundRepeat: "repeat-x",
        backgroundPosition: "0 calc(50% - 0px)",
        height: "100%",
      }}
    />
  </Floor>
);

export const Grass: React.FC<{ w: number; d: number; x?: number; z?: number }> = ({ w, d, x = 0, z = 0 }) => (
  <Floor w={w} d={d} x={x} z={z} y={-1} style={{ background: C.grass }} />
);

// ---------- props ----------

const Windows: React.FC<{ w: number; h: number; cols: number; rows: number; door?: string; frame?: string }> = ({
  w,
  h,
  cols,
  rows,
  door,
  frame = "#FFFFFF",
}) => {
  const ww = 70;
  const wh = 86;
  const items: React.ReactNode[] = [];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const isDoor = door && r === rows - 1 && c === Math.floor(cols / 2);
      const x = ((c + 0.5) / cols) * w - ww / 2;
      const y = 50 + r * ((h - 70) / rows);
      items.push(
        isDoor ? (
          <div
            key={`${r}-${c}`}
            style={{
              position: "absolute",
              left: x - 8,
              top: h - 150,
              width: ww + 16,
              height: 150,
              background: door,
              border: `8px solid ${frame}`,
              borderBottom: "none",
              borderRadius: "10px 10px 0 0",
              boxSizing: "border-box",
            }}
          />
        ) : (
          <div
            key={`${r}-${c}`}
            style={{
              position: "absolute",
              left: x,
              top: y,
              width: ww,
              height: wh,
              background: `linear-gradient(135deg, #CFE4F7 0%, ${C.window} 45%, #6E95C6 100%)`,
              border: `7px solid ${frame}`,
              boxSizing: "border-box",
              boxShadow: "0 6px 0 rgba(0,0,0,0.12)",
            }}
          >
            <div style={{ position: "absolute", left: "50%", top: 0, bottom: 0, width: 5, marginLeft: -2.5, background: frame }} />
            <div style={{ position: "absolute", top: "50%", left: 0, right: 0, height: 5, marginTop: -2.5, background: frame }} />
          </div>
        ),
      );
    }
  }
  return <>{items}</>;
};

/** Gable roof (ridge along x). */
export const Roof: React.FC<{ w: number; d: number; rise: number; color: string; wall: string }> = ({ w, d, rise, color, wall }) => {
  const half = d / 2 + 18;
  const len = Math.hypot(half, rise);
  const ang = (Math.atan2(rise, half) * 180) / Math.PI;
  const slope = (side: 1 | -1) => (
    <div
      style={{
        position: "absolute",
        left: -(w + 36) / 2,
        top: -len / 2,
        width: w + 36,
        height: len,
        transform: `translate3d(0px, ${-rise / 2}px, ${(side * half) / 2}px) rotateX(${side * (90 - ang)}deg)`,
        background: `repeating-linear-gradient(to bottom, ${shade(color, side > 0 ? 1.02 : 0.8)} 0 34px, ${shade(color, side > 0 ? 0.9 : 0.72)} 34px 38px)`,
        backfaceVisibility: "visible",
      }}
    />
  );
  const gable = (side: 1 | -1) => (
    <Wall
      w={d}
      h={rise}
      x={(side * w) / 2}
      y={-rise / 2}
      ry={side * 90}
      style={{ background: shade(wall, side > 0 ? 0.8 : 0.9), clipPath: "polygon(50% 0, 100% 100%, 0 100%)" }}
    />
  );
  return (
    <>
      {slope(1)}
      {slope(-1)}
      {gable(1)}
      {gable(-1)}
    </>
  );
};

export const House: React.FC<{
  x: number;
  z: number;
  ry?: number;
  w?: number;
  h?: number;
  d?: number;
  wall: string;
  roof: string;
  rows?: number;
  cols?: number;
  sign?: string;
  awning?: string;
  door?: string;
  flatRoof?: boolean;
}> = ({ x, z, ry = 0, w = 520, h = 460, d = 360, wall, roof, rows = 2, cols = 3, sign, awning, door = "#6B4A33", flatRoof }) => (
  <G x={x} z={z} ry={ry}>
    <Box
      w={w}
      h={h}
      d={d}
      y={-h / 2}
      color={wall}
      flat
      content={{
        front: (
          <>
            <Windows w={w} h={h} rows={rows} cols={cols} door={door} />
            {sign ? (
              <div
                style={{
                  position: "absolute",
                  left: "50%",
                  top: h - 250,
                  transform: "translateX(-50%)",
                  padding: "6px 26px",
                  background: "#FFF6E4",
                  border: "6px solid #6B4A33",
                  borderRadius: 14,
                  fontFamily: font,
                  fontWeight: 900,
                  fontSize: 46,
                  color: "#6B4A33",
                  whiteSpace: "nowrap",
                }}
              >
                {sign}
              </div>
            ) : null}
          </>
        ),
      }}
    />
    {/* base trim */}
    <Box w={w + 8} h={24} d={d + 8} y={-12} color={shade(wall, 0.75)} />
    {awning ? (
      <G y={-h + 300} z={d / 2 + 40}>
        <div
          style={{
            position: "absolute",
            left: -(w * 0.8) / 2,
            top: -45,
            width: w * 0.8,
            height: 90,
            transform: "rotateX(55deg)",
            background: `repeating-linear-gradient(to right, ${awning} 0 44px, #FFFFFF 44px 88px)`,
            backfaceVisibility: "visible",
          }}
        />
      </G>
    ) : null}
    {flatRoof ? (
      <Box w={w + 30} h={26} d={d + 30} y={-h - 13} color={roof} />
    ) : (
      <G y={-h}>
        <Roof w={w} d={d} rise={150} color={roof} wall={wall} />
      </G>
    )}
  </G>
);

export const Tree: React.FC<{ x: number; z: number; s?: number }> = ({ x, z, s = 1 }) => (
  <G x={x} z={z} s={s}>
    <Box w={40} h={150} d={40} y={-75} color={C.brown} />
    <Box w={200} h={110} d={200} y={-190} color={C.leaf} />
    <Box w={150} h={90} d={150} y={-280} color={C.leafDark} />
    <Box w={90} h={70} d={90} y={-350} color={C.leaf} />
  </G>
);

export const Lamp: React.FC<{ x: number; z: number }> = ({ x, z }) => (
  <G x={x} z={z}>
    <Box w={44} h={30} d={44} y={-15} color={C.lamp} />
    <Box w={20} h={520} d={20} y={-280} color={C.lamp} />
    <Box w={90} h={14} d={16} y={-535} x={36} color={C.lamp} />
    <Box w={70} h={26} d={40} y={-520} x={70} color="#F7EFC9" colors={{ top: C.lamp }} />
  </G>
);

export const Bench: React.FC<{ x: number; z: number; ry?: number; w?: number }> = ({ x, z, ry = 0, w = 340 }) => (
  <G x={x} z={z} ry={ry}>
    {[-1, 1].map((s) => (
      <Box key={s} w={16} h={50} d={60} x={s * (w / 2 - 30)} y={-25} color={C.lamp} />
    ))}
    <Box w={w} h={10} d={24} y={-55} z={14} color={C.wood} />
    <Box w={w} h={10} d={24} y={-55} z={-14} color={C.wood} />
    <Box w={w} h={24} d={8} y={-90} z={-34} color={C.wood} />
    <Box w={w} h={24} d={8} y={-122} z={-34} color={C.wood} />
    {[-1, 1].map((s) => (
      <Box key={`b${s}`} w={14} h={80} d={8} x={s * (w / 2 - 30)} y={-100} z={-40} color={C.lamp} />
    ))}
  </G>
);

export const Fountain: React.FC<{ x: number; z: number; t: number }> = ({ x, z, t }) => (
  <G x={x} z={z}>
    <Box w={380} h={60} d={380} y={-30} color="#E6E3DE" />
    <Floor w={340} d={340} y={-58} style={{ background: "linear-gradient(135deg,#9ED2F0,#6FB3E0)" }} />
    <Box w={70} h={160} d={70} y={-130} color="#ECE9E4" />
    <Box w={160} h={22} d={160} y={-200} color="#E6E3DE" />
    {[0, 45, 90, 135].map((a) => (
      <Wall
        key={a}
        w={150}
        h={130}
        y={-270}
        ry={a}
        twoSided
        style={{
          background: `radial-gradient(ellipse at 50% 100%, rgba(255,255,255,0) 30%, rgba(225,242,255,${0.75 + Math.sin(t / 4 + a) * 0.1}) 34%, rgba(225,242,255,0) 52%)`,
        }}
      />
    ))}
  </G>
);

/** Low hedge / planter box. */
export const Planter: React.FC<{ x: number; z: number; w?: number; ry?: number }> = ({ x, z, w = 260, ry = 0 }) => (
  <G x={x} z={z} ry={ry}>
    <Box w={w} h={50} d={90} y={-25} color="#B08A66" />
    <Box w={w - 20} h={50} d={70} y={-70} color={C.leafDark} />
  </G>
);
