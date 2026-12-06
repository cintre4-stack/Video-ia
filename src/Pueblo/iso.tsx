import React from "react";

/**
 * Motor isométrico mínimo: todo el video está hecho de bloques (cajas) con
 * tres caras visibles (arriba, frente-izquierda, frente-derecha).
 * Coordenadas de mundo: x crece hacia abajo-derecha, y hacia abajo-izquierda,
 * z hacia arriba. 1 unidad = U px con zoom 1.
 */
export const U = 60;
const C = Math.cos(Math.PI / 6);

export const proj = (x: number, y: number, z: number): [number, number] => [
  (x - y) * C * U,
  (x + y) * 0.5 * U - z * U,
];

const pts = (p: [number, number, number][]) =>
  p
    .map(([x, y, z]) => proj(x, y, z))
    .map(([a, b]) => `${a.toFixed(1)},${b.toFixed(1)}`)
    .join(" ");

export const shade = (hex: string, k: number): string => {
  const n = parseInt(hex.slice(1), 16);
  const f = (v: number) =>
    Math.max(0, Math.min(255, Math.round(k >= 0 ? v + (255 - v) * k : v * (1 + k))));
  const r = f((n >> 16) & 255);
  const g = f((n >> 8) & 255);
  const b = f(n & 255);
  return `#${((1 << 24) | (r << 16) | (g << 8) | b).toString(16).slice(1)}`;
};

export type BoxSpec = {
  x: number;
  y: number;
  z: number;
  w: number;
  d: number;
  h: number;
  color: string;
  /** Detalle dibujado sobre la cara frontal-izquierda (plano y+d). u→x, v↓ */
  front?: React.ReactNode;
  /** Detalle sobre la cara frontal-derecha (plano x+w). u desde y+d hacia y. */
  side?: React.ReactNode;
  topColor?: string;
  opacity?: number;
  key?: string;
};

export const Box: React.FC<BoxSpec> = ({ x, y, z, w, d, h, color, front, side, topColor, opacity = 1 }) => {
  const top = pts([
    [x, y, z + h],
    [x + w, y, z + h],
    [x + w, y + d, z + h],
    [x, y + d, z + h],
  ]);
  const left = pts([
    [x, y + d, z],
    [x + w, y + d, z],
    [x + w, y + d, z + h],
    [x, y + d, z + h],
  ]);
  const right = pts([
    [x + w, y, z],
    [x + w, y + d, z],
    [x + w, y + d, z + h],
    [x + w, y, z + h],
  ]);
  const stroke = shade(color, -0.55);
  const sw = 1.6;
  const [fx, fy] = proj(x, y + d, z + h);
  const [sx, sy] = proj(x + w, y + d, z + h);
  return (
    <g opacity={opacity}>
      <polygon points={top} fill={topColor ?? shade(color, 0.22)} stroke={stroke} strokeWidth={sw} strokeLinejoin="round" />
      <polygon points={left} fill={color} stroke={stroke} strokeWidth={sw} strokeLinejoin="round" />
      <polygon points={right} fill={shade(color, -0.25)} stroke={stroke} strokeWidth={sw} strokeLinejoin="round" />
      {front ? <g transform={`matrix(${C * U},${0.5 * U},0,${U},${fx},${fy})`}>{front}</g> : null}
      {side ? <g transform={`matrix(${C * U},${-0.5 * U},0,${U},${sx},${sy})`}>{side}</g> : null}
    </g>
  );
};

const depth = (b: BoxSpec) => b.x + b.w / 2 + (b.y + b.d / 2) + (b.z + b.h / 2) * 0.35;

/** Dibuja una lista de cajas ordenadas de atrás hacia adelante. */
export const Boxes: React.FC<{ boxes: BoxSpec[] }> = ({ boxes }) => (
  <>
    {[...boxes]
      .sort((a, b) => depth(a) - depth(b))
      .map((b, i) => (
        <Box key={b.key ?? String(i)} {...b} />
      ))}
  </>
);

/** Gira un modelo (construido mirando a +y) para que mire a +x. */
export const faceRight = (boxes: BoxSpec[]): BoxSpec[] =>
  boxes.map((b) => ({ ...b, x: b.y, y: -(b.x + b.w), w: b.d, d: b.w, side: b.front, front: undefined }));

export const offset = (boxes: BoxSpec[], dx: number, dy: number, dz: number): BoxSpec[] =>
  boxes.map((b) => ({ ...b, x: b.x + dx, y: b.y + dy, z: b.z + dz }));

/** Pseudo-aleatorio determinista. */
export const rnd = (seed: number) => {
  const s = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
  return s - Math.floor(s);
};

/** Explota un conjunto de cajas: t de 0 a 1. */
export const explode = (boxes: BoxSpec[], t: number, seed = 1, power = 1): BoxSpec[] => {
  if (t <= 0) return boxes;
  return boxes.map((b, i) => {
    const vx = (rnd(seed + i * 3.1) - 0.5) * 9 * power;
    const vy = (rnd(seed + i * 7.7) - 0.5) * 9 * power;
    const vz = (4 + rnd(seed + i * 1.3) * 7) * power;
    return {
      ...b,
      x: b.x + vx * t,
      y: b.y + vy * t,
      z: b.z + vz * t - 14 * t * t,
      opacity: Math.max(0, 1 - Math.max(0, t - 0.6) * 2.5),
    };
  });
};

/** Objeto del mundo (casa, árbol, personaje) con su profundidad para ordenar. */
export type WorldItem = { key: string; depth: number; node: React.ReactNode };

export const World: React.FC<{ items: WorldItem[] }> = ({ items }) => (
  <>
    {[...items]
      .sort((a, b) => a.depth - b.depth)
      .map((it) => (
        <React.Fragment key={it.key}>{it.node}</React.Fragment>
      ))}
  </>
);

/** Cámara: centra el punto de mundo (x,y,z) en pantalla con zoom y sacudida. */
export const Camera: React.FC<{
  x: number;
  y: number;
  z?: number;
  zoom: number;
  shakeX?: number;
  shakeY?: number;
  cy?: number;
  children: React.ReactNode;
}> = ({ x, y, z = 0, zoom, shakeX = 0, shakeY = 0, cy = 1000, children }) => {
  const [px, py] = proj(x, y, z);
  return (
    <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>
      <g transform={`translate(${540 + shakeX},${cy + shakeY}) scale(${zoom}) translate(${-px},${-py})`}>{children}</g>
    </svg>
  );
};
