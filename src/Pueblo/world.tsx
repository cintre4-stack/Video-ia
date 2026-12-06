import React from "react";
import { Boxes, BoxSpec, explode, proj, shade, World, WorldItem } from "./iso";

export const SIZE = 14;

const PATH = new Set<string>();
for (let i = 0; i < SIZE; i++) {
  PATH.add(`${i},7`);
  PATH.add(`7,${i}`);
}
for (let x = 5; x <= 9; x++) for (let y = 5; y <= 9; y++) PATH.add(`${x},${y}`);
for (let y = 4; y < 7; y++) PATH.add(`2,${y}`);
for (let x = 2; x < 7; x++) PATH.add(`${x},6`);

export const Ground: React.FC<{ tint?: number }> = ({ tint = 0 }) => {
  const tiles: React.ReactNode[] = [];
  for (let x = 0; x < SIZE; x++) {
    for (let y = 0; y < SIZE; y++) {
      const path = PATH.has(`${x},${y}`);
      const base = path ? ((x + y) % 2 ? "#D9BE84" : "#D0B47A") : (x + y) % 2 ? "#5DBB4C" : "#54B045";
      const c = shade(base, tint);
      const p = [proj(x, y, 0), proj(x + 1, y, 0), proj(x + 1, y + 1, 0), proj(x, y + 1, 0)]
        .map((q) => q.join(","))
        .join(" ");
      tiles.push(<polygon key={`${x}-${y}`} points={p} fill={c} stroke={shade(c, -0.12)} strokeWidth={1.2} />);
    }
  }
  return (
    <g>
      <Boxes boxes={[{ x: 0, y: 0, z: -1.4, w: SIZE, d: SIZE, h: 1.4, color: shade("#8A5A36", tint) }]} />
      {tiles}
    </g>
  );
};

export const houseBoxes = (x: number, y: number, wall: string, roof: string, door = "#7A4A2B"): BoxSpec[] => {
  const w = 2.4;
  const d = 2.4;
  return [
    {
      key: "wall",
      x,
      y,
      z: 0,
      w,
      d,
      h: 1.8,
      color: wall,
      front: (
        <g>
          <rect x={0.9} y={0.75} width={0.6} height={1.05} fill={door} stroke="#3A2414" strokeWidth={0.04} />
          <rect x={1.3} y={1.25} width={0.08} height={0.08} fill="#F2C94C" />
          <rect x={0.2} y={0.45} width={0.5} height={0.45} fill="#9FD8FF" stroke="#5A3A22" strokeWidth={0.05} />
          <rect x={1.7} y={0.45} width={0.5} height={0.45} fill="#9FD8FF" stroke="#5A3A22" strokeWidth={0.05} />
        </g>
      ),
      side: (
        <g>
          <rect x={0.4} y={0.45} width={0.6} height={0.5} fill="#9FD8FF" stroke="#5A3A22" strokeWidth={0.05} />
          <rect x={1.4} y={0.45} width={0.6} height={0.5} fill="#9FD8FF" stroke="#5A3A22" strokeWidth={0.05} />
        </g>
      ),
    },
    { key: "r1", x: x - 0.2, y: y - 0.2, z: 1.8, w: w + 0.4, d: d + 0.4, h: 0.35, color: roof },
    { key: "r2", x: x + 0.2, y: y + 0.2, z: 2.15, w: w - 0.4, d: d - 0.4, h: 0.35, color: roof },
    { key: "r3", x: x + 0.6, y: y + 0.6, z: 2.5, w: w - 1.2, d: d - 1.2, h: 0.35, color: roof },
    { key: "ch", x: x + 1.7, y: y + 0.3, z: 2.2, w: 0.35, d: 0.35, h: 0.9, color: "#9A6B53" },
  ];
};

export type HouseDef = { id: string; x: number; y: number; wall: string; roof: string };

export const HOUSES: HouseDef[] = [
  { id: "a", x: 9.6, y: 1.2, wall: "#F3E3C3", roof: "#D2483D" },
  { id: "b", x: 1.2, y: 9.6, wall: "#F7EFD9", roof: "#3F7FD1" },
  { id: "c", x: 10.2, y: 5.4, wall: "#EBD2A8", roof: "#8C5BD6" },
  { id: "d", x: 5.4, y: 10.2, wall: "#F3E3C3", roof: "#E39A2D" },
  { id: "yo", x: 10.6, y: 10.6, wall: "#FFF1D6", roof: "#2E9E6A" },
];

const treeBoxes = (x: number, y: number, s = 1): BoxSpec[] => [
  { x: x - 0.2, y: y - 0.2, z: 0, w: 0.4, d: 0.4, h: 1 * s, color: "#7B4E2C" },
  { x: x - 0.7 * s, y: y - 0.7 * s, z: 0.9 * s, w: 1.4 * s, d: 1.4 * s, h: 1.1 * s, color: "#2F8F3A" },
  { x: x - 0.4 * s, y: y - 0.4 * s, z: 2 * s, w: 0.8 * s, d: 0.8 * s, h: 0.6 * s, color: "#3BA548" },
];

export const TREES: [number, number, number][] = [
  [13, 1.2, 1],
  [1.2, 13, 1],
  [13, 12.8, 0.9],
  [12.8, 8.4, 0.8],
  [8.4, 12.8, 0.8],
  [4.6, 1.2, 0.7],
  [1, 6.2, 0.8],
];

export const mountainBoxes = (glowEyes: number, openMouth = 0): BoxSpec[] => {
  const s = "#8E949C";
  const b: BoxSpec[] = [
    { key: "m0", x: 0, y: 0, z: 0, w: 4.4, d: 4.2, h: 1.6, color: s, front: <CaveMouth glow={glowEyes} open={openMouth} /> },
    { key: "m1", x: 0.3, y: 0.2, z: 1.6, w: 3.6, d: 3.4, h: 1.2, color: "#9AA0A8" },
    { key: "m2", x: 0.8, y: 0.6, z: 2.8, w: 2.6, d: 2.4, h: 1.1, color: "#A6ACB4" },
    { key: "m3", x: 1.4, y: 1.1, z: 3.9, w: 1.4, d: 1.3, h: 0.9, color: "#F2F4F7" },
    { key: "m4", x: 3.6, y: 3.2, z: 0, w: 1.0, d: 1.0, h: 0.6, color: "#7D838B" },
    { key: "m5", x: -0.4, y: 2.8, z: 0, w: 0.8, d: 1.2, h: 0.9, color: "#7D838B" },
  ];
  return b;
};

const CaveMouth: React.FC<{ glow: number; open: number }> = ({ glow }) => (
  <g>
    <path d="M1.2 1.6 L1.2 0.75 Q2.2 0.05 3.2 0.75 L3.2 1.6 Z" fill="#14110F" />
    {glow > 0 ? (
      <g opacity={glow}>
        <rect x={1.75} y={0.85} width={0.28} height={0.14} fill="#FF3B2F" />
        <rect x={2.37} y={0.85} width={0.28} height={0.14} fill="#FF3B2F" />
        <rect x={1.6} y={0.7} width={1.2} height={0.45} fill="rgba(255,60,40,0.18)" />
      </g>
    ) : null}
    <text x={2.2} y={1.52} fontSize={0.2} fill="#C9C9C9" textAnchor="middle" fontFamily="'Lilita One'">
      NO MOLESTAR
    </text>
  </g>
);

export const towerBoxes = (x: number, y: number): BoxSpec[] => [
  { x, y, z: 0, w: 1.1, d: 1.1, h: 3.4, color: "#B7A58F", front: <rect x={0.35} y={1} width={0.4} height={0.6} fill="#5A4636" /> },
  { x: x - 0.15, y: y - 0.15, z: 3.4, w: 1.4, d: 1.4, h: 0.3, color: "#8C6E58" },
  { x: x + 0.25, y: y + 0.25, z: 3.7, w: 0.6, d: 0.6, h: 0.5, color: "#5B5F66" },
  { x: x + 0.15, y: y + 0.5, z: 3.6, w: 0.8, d: 0.9, h: 0.7, color: "#E9E3D2" },
];

/** Altavoz de la torre: ondas de sonido cuando suena el audio. */
export const SoundRings: React.FC<{ x: number; y: number; z: number; level: number; frame: number }> = ({ x, y, z, level, frame }) => {
  const [px, py] = proj(x, y, z);
  if (level <= 0.02) return null;
  return (
    <g>
      {[0, 1, 2].map((i) => {
        const r = ((frame * 4 + i * 30) % 90) + 30;
        return (
          <path
            key={i}
            d={`M ${px + r * 0.6} ${py - r * 0.8} Q ${px + r * 1.1} ${py} ${px + r * 0.6} ${py + r * 0.8}`}
            stroke="#FFF7B0"
            strokeWidth={10}
            fill="none"
            strokeLinecap="round"
            opacity={Math.min(1, level * 1.6) * (1 - (r - 30) / 90)}
          />
        );
      })}
    </g>
  );
};

export type TownState = {
  /** Progreso de destrucción por casa (0..1). */
  destroyed?: Record<string, number>;
  mountainExplode?: number;
  caveEyes?: number;
  tint?: number;
  extra?: WorldItem[];
  hideMountain?: boolean;
};

export const townItems = (s: TownState): WorldItem[] => {
  const items: WorldItem[] = [];
  for (const h of HOUSES) {
    const t = s.destroyed?.[h.id] ?? 0;
    const boxes = explode(houseBoxes(h.x, h.y, h.wall, h.roof), t, h.x * 3 + h.y, 0.8);
    items.push({ key: `house-${h.id}`, depth: h.x + h.y + 2.4, node: <Boxes boxes={boxes} /> });
    if (t > 0.05) {
      items.push({
        key: `rubble-${h.id}`,
        depth: h.x + h.y + 0.5,
        node: (
          <Boxes
            boxes={[
              { x: h.x + 0.2, y: h.y + 0.3, z: 0, w: 0.9, d: 0.8, h: 0.4, color: h.wall },
              { x: h.x + 1.2, y: h.y + 0.9, z: 0, w: 0.8, d: 0.9, h: 0.3, color: h.roof },
              { x: h.x + 0.6, y: h.y + 1.4, z: 0, w: 0.7, d: 0.7, h: 0.25, color: "#9A6B53" },
            ]}
          />
        ),
      });
    }
  }
  TREES.forEach(([x, y, sc], i) => {
    items.push({ key: `tree-${i}`, depth: x + y, node: <Boxes boxes={treeBoxes(x, y, sc)} /> });
  });
  items.push({ key: "tower", depth: 7 + 1 + 1.1, node: <Boxes boxes={towerBoxes(7, 1)} /> });
  items.push({
    key: "well",
    depth: 13.5,
    node: (
      <Boxes
        boxes={[
          { x: 6.4, y: 6.4, z: 0, w: 1.2, d: 1.2, h: 0.6, color: "#9AA0A8", topColor: "#3C7FD0" },
          { x: 6.4, y: 6.4, z: 0.6, w: 0.15, d: 0.15, h: 0.9, color: "#7B4E2C" },
          { x: 7.45, y: 7.45, z: 0.6, w: 0.15, d: 0.15, h: 0.9, color: "#7B4E2C" },
          { x: 6.2, y: 6.2, z: 1.5, w: 1.6, d: 1.6, h: 0.25, color: "#D2483D" },
        ]}
      />
    ),
  });
  if (!s.hideMountain) {
    items.push({
      key: "mountain",
      depth: 2.5,
      node: <Boxes boxes={explode(mountainBoxes(s.caveEyes ?? 0), s.mountainExplode ?? 0, 42, 1.3)} />,
    });
  }
  return [...items, ...(s.extra ?? [])];
};

export const Town: React.FC<TownState> = (s) => (
  <g>
    <Ground tint={s.tint} />
    <World items={townItems(s)} />
  </g>
);
