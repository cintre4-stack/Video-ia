import React from "react";
import { Boxes, BoxSpec, faceRight, proj } from "./iso";

export type Look = {
  skin: string;
  shirt: string;
  pants: string;
  shoes: string;
  hair: string;
  hairStyle: "short" | "curly" | "bald" | "long";
  beard?: string;
  glasses?: boolean;
  headphones?: string;
  nightcap?: string;
  stripes?: string;
  zipper?: boolean;
  apron?: string;
};

export const LOOKS = {
  // La Cobra: barba, lentes transparentes, auriculares y camiseta celeste a rayas.
  cobra: {
    skin: "#E8B48C",
    shirt: "#7EC8F2",
    stripes: "#FFFFFF",
    pants: "#2B3550",
    shoes: "#1B1B1B",
    hair: "#2A1D16",
    hairStyle: "short",
    beard: "#2A1D16",
    glasses: true,
    headphones: "#1E1E22",
  },
  // Davo, el puerro mercenario: pelo enrulado, auriculares y campera gris.
  davo: {
    skin: "#F0C6A2",
    shirt: "#8C929C",
    zipper: true,
    pants: "#2D2F36",
    shoes: "#EDEDED",
    hair: "#8A5A35",
    hairStyle: "curly",
    headphones: "#2A2A2E",
  },
  yo: {
    skin: "#EDBE95",
    shirt: "#F3D36B",
    pants: "#5D7FD6",
    shoes: "#6B4A2B",
    hair: "#3B2A20",
    hairStyle: "short",
  },
  yoPijama: {
    skin: "#EDBE95",
    shirt: "#9FB7F5",
    stripes: "#C9D7FF",
    pants: "#9FB7F5",
    shoes: "#9FB7F5",
    hair: "#3B2A20",
    hairStyle: "short",
    nightcap: "#5D7FD6",
  },
  v1: { skin: "#C98B5A", shirt: "#E2574C", pants: "#3D3D52", shoes: "#2A2A2A", hair: "#1A1410", hairStyle: "short" },
  v2: { skin: "#F2C9A0", shirt: "#4CAF6A", pants: "#6B4A2B", shoes: "#2A2A2A", hair: "#D9A441", hairStyle: "long" },
  v3: { skin: "#8D5A3B", shirt: "#F28C38", pants: "#2F4E7A", shoes: "#2A2A2A", hair: "#111111", hairStyle: "bald", beard: "#222222" },
  v4: { skin: "#F2C9A0", shirt: "#B06CD9", pants: "#3D3D52", shoes: "#2A2A2A", hair: "#B8B8B8", hairStyle: "short", apron: "#FFFFFF" },
} satisfies Record<string, Look>;

export type Pose = {
  mouth?: number; // 0..1
  eyesClosed?: boolean;
  angry?: boolean;
  scared?: boolean;
  armL?: number; // 0..1 levantar brazo
  armR?: number;
  walk?: number; // fase de caminata en radianes
  walkAmp?: number;
};

const Face: React.FC<{ look: Look; pose: Pose }> = ({ look, pose }) => {
  const m = Math.max(0, Math.min(1, pose.mouth ?? 0));
  const ink = "#1A1210";
  return (
    <g>
      {look.beard ? (
        <path
          d="M0.02 0.42 L0.12 0.5 L0.78 0.5 L0.88 0.42 L0.88 0.72 Q0.82 0.9 0.45 0.9 Q0.08 0.9 0.02 0.72 Z"
          fill={look.beard}
        />
      ) : null}
      {pose.eyesClosed ? (
        <>
          <rect x={0.18} y={0.36} width={0.18} height={0.04} fill={ink} />
          <rect x={0.54} y={0.36} width={0.18} height={0.04} fill={ink} />
        </>
      ) : (
        <>
          <rect x={0.18} y={0.27} width={0.18} height={0.17} fill="#FFFFFF" />
          <rect x={0.54} y={0.27} width={0.18} height={0.17} fill="#FFFFFF" />
          <rect x={pose.scared ? 0.22 : 0.25} y={0.31} width={0.09} height={0.11} fill={ink} />
          <rect x={pose.scared ? 0.58 : 0.61} y={0.31} width={0.09} height={0.11} fill={ink} />
        </>
      )}
      {pose.angry ? (
        <>
          <polygon points="0.14,0.16 0.4,0.25 0.4,0.3 0.14,0.22" fill={look.hairStyle === "bald" ? ink : look.hair} />
          <polygon points="0.76,0.16 0.5,0.25 0.5,0.3 0.76,0.22" fill={look.hairStyle === "bald" ? ink : look.hair} />
        </>
      ) : (
        <>
          <rect x={0.16} y={0.17} width={0.22} height={0.05} fill={look.hairStyle === "bald" ? ink : look.hair} />
          <rect x={0.52} y={0.17} width={0.22} height={0.05} fill={look.hairStyle === "bald" ? ink : look.hair} />
        </>
      )}
      {look.glasses ? (
        <g fill="rgba(220,240,255,0.25)" stroke="#E9EEF2" strokeWidth={0.035}>
          <rect x={0.12} y={0.23} width={0.29} height={0.24} rx={0.04} />
          <rect x={0.49} y={0.23} width={0.29} height={0.24} rx={0.04} />
          <line x1={0.41} y1={0.31} x2={0.49} y2={0.31} />
        </g>
      ) : null}
      <rect x={0.4} y={0.47} width={0.1} height={0.08} fill="rgba(0,0,0,0.18)" />
      {m > 0.08 ? (
        <g>
          <rect x={0.27} y={0.6} width={0.36} height={0.05 + m * 0.27} fill="#5A1414" />
          <rect x={0.29} y={0.6} width={0.32} height={0.05} fill="#FFFFFF" />
          <rect x={0.33} y={0.6 + m * 0.2} width={0.24} height={0.06 * m + 0.02} fill="#D9545C" />
        </g>
      ) : (
        <rect x={0.3} y={0.64} width={0.3} height={0.045} fill={ink} />
      )}
    </g>
  );
};

const ShirtFront: React.FC<{ look: Look }> = ({ look }) => (
  <g>
    {look.stripes ? (
      <>
        <rect x={0.12} y={0} width={0.13} height={0.85} fill={look.stripes} />
        <rect x={0.34} y={0} width={0.13} height={0.85} fill={look.stripes} />
        <rect x={0.56} y={0} width={0.13} height={0.85} fill={look.stripes} />
      </>
    ) : null}
    {look.zipper ? (
      <>
        <rect x={0.385} y={0} width={0.03} height={0.85} fill="#3A3D44" />
        <rect x={0.1} y={0} width={0.6} height={0.1} fill="#6F747D" />
      </>
    ) : null}
    {look.apron ? <rect x={0.15} y={0.25} width={0.5} height={0.6} fill={look.apron} /> : null}
  </g>
);

export const humanoidBoxes = (look: Look, pose: Pose): BoxSpec[] => {
  const walk = pose.walk ?? 0;
  const amp = pose.walkAmp ?? 0;
  const s1 = Math.sin(walk) * amp;
  const armL = pose.armL ?? 0;
  const armR = pose.armR ?? 0;
  const bob = Math.abs(Math.cos(walk)) * amp * 0.08;
  const b: BoxSpec[] = [
    // piernas
    { key: "legL", x: -0.38, y: -0.2 + s1 * 0.25, z: Math.max(0, s1) * 0.2, w: 0.35, d: 0.4, h: 0.72, color: look.pants },
    { key: "legR", x: 0.03, y: -0.2 - s1 * 0.25, z: Math.max(0, -s1) * 0.2, w: 0.35, d: 0.4, h: 0.72, color: look.pants },
    { key: "shoeL", x: -0.39, y: -0.17 + s1 * 0.25, z: Math.max(0, s1) * 0.2, w: 0.37, d: 0.47, h: 0.14, color: look.shoes },
    { key: "shoeR", x: 0.02, y: -0.17 - s1 * 0.25, z: Math.max(0, -s1) * 0.2, w: 0.37, d: 0.47, h: 0.14, color: look.shoes },
    // cuerpo
    { key: "body", x: -0.42, y: -0.24, z: 0.7 + bob, w: 0.84, d: 0.48, h: 0.86, color: look.shirt, front: <ShirtFront look={look} /> },
    // brazos
    { key: "armL", x: -0.66, y: -0.17 - s1 * 0.2, z: 0.76 + bob + armL * 0.75, w: 0.24, d: 0.34, h: 0.78, color: look.shirt },
    { key: "armR", x: 0.42, y: -0.17 + s1 * 0.2, z: 0.76 + bob + armR * 0.75, w: 0.24, d: 0.34, h: 0.78, color: look.shirt },
    { key: "handL", x: -0.65, y: -0.15 - s1 * 0.2, z: 0.62 + bob + armL * (0.75 + 0.92), w: 0.22, d: 0.3, h: 0.16, color: look.skin },
    { key: "handR", x: 0.43, y: -0.15 + s1 * 0.2, z: 0.62 + bob + armR * (0.75 + 0.92), w: 0.22, d: 0.3, h: 0.16, color: look.skin },
    // cabeza
    {
      key: "head",
      x: -0.45,
      y: -0.45,
      z: 1.56 + bob,
      w: 0.9,
      d: 0.9,
      h: 0.9,
      color: look.skin,
      front: <Face look={look} pose={pose} />,
    },
  ];
  const hz = 1.56 + bob;
  if (look.hairStyle === "short" || look.hairStyle === "long") {
    b.push({ key: "hairTop", x: -0.48, y: -0.48, z: hz + 0.9, w: 0.96, d: 0.96, h: 0.2, color: look.hair });
    b.push({ key: "hairBack", x: -0.48, y: -0.52, z: hz + (look.hairStyle === "long" ? -0.35 : 0.3), w: 0.96, d: 0.14, h: look.hairStyle === "long" ? 1.25 : 0.62, color: look.hair });
    b.push({ key: "fringe", x: -0.48, y: 0.38, z: hz + 0.74, w: 0.96, d: 0.1, h: 0.18, color: look.hair });
  }
  if (look.hairStyle === "curly") {
    const c = look.hair;
    b.push({ key: "hc0", x: -0.55, y: -0.55, z: hz + 0.82, w: 1.1, d: 1.1, h: 0.32, color: c });
    b.push({ key: "hc1", x: -0.58, y: 0.3, z: hz + 0.6, w: 0.4, d: 0.28, h: 0.32, color: c });
    b.push({ key: "hc2", x: 0.05, y: 0.32, z: hz + 0.66, w: 0.45, d: 0.26, h: 0.28, color: c });
    b.push({ key: "hc3", x: -0.2, y: -0.2, z: hz + 1.1, w: 0.55, d: 0.55, h: 0.2, color: c });
    b.push({ key: "hc4", x: -0.58, y: -0.58, z: hz + 0.2, w: 1.16, d: 0.18, h: 0.7, color: c });
  }
  if (look.headphones) {
    const c = look.headphones;
    b.push({ key: "hpL", x: -0.6, y: -0.18, z: hz + 0.22, w: 0.16, d: 0.38, h: 0.46, color: c });
    b.push({ key: "hpR", x: 0.44, y: -0.18, z: hz + 0.22, w: 0.16, d: 0.38, h: 0.46, color: c });
    b.push({ key: "hpBand", x: -0.6, y: -0.08, z: hz + (look.hairStyle === "curly" ? 1.14 : 1.08), w: 1.2, d: 0.16, h: 0.12, color: c });
  }
  if (look.nightcap) {
    b.push({ key: "cap0", x: -0.5, y: -0.5, z: hz + 0.86, w: 1, d: 1, h: 0.3, color: look.nightcap });
    b.push({ key: "cap1", x: -0.3, y: -0.3, z: hz + 1.16, w: 0.6, d: 0.6, h: 0.28, color: look.nightcap });
    b.push({ key: "cap2", x: 0.05, y: -0.05, z: hz + 1.3, w: 0.3, d: 0.3, h: 0.2, color: "#FFFFFF" });
  }
  return b;
};

/** Posición de la mano derecha en coordenadas locales (para objetos en mano). */
export const handR = (pose: Pose): [number, number, number] => [0.54, 0, 0.7 + (pose.armR ?? 0) * 1.67];

export const Humanoid: React.FC<{
  look: Look;
  pose?: Pose;
  x: number;
  y: number;
  z?: number;
  scale?: number;
  facing?: "left" | "right";
  /** Giro en pantalla (grados) alrededor de los pies: para caídas. */
  tilt?: number;
  /** Objeto en la mano derecha, dibujado en coords locales y girado. */
  item?: React.ReactNode;
  itemAngle?: number;
  shadow?: boolean;
  opacity?: number;
}> = ({ look, pose = {}, x, y, z = 0, scale = 1, facing = "left", tilt = 0, item, itemAngle = 0, shadow = true, opacity = 1 }) => {
  const [px, py] = proj(x, y, z);
  let boxes = humanoidBoxes(look, pose);
  const hl = handR(pose);
  let hand: [number, number, number] = hl;
  if (facing === "right") {
    boxes = faceRight(boxes);
    hand = [hl[1], -hl[0], hl[2]];
  }
  const [hx, hy] = proj(...hand);
  const [sx, sy] = proj(0, 0, 0);
  const itemNode = item ? (
    <g transform={`translate(${hx},${hy}) rotate(${itemAngle})`}>{item}</g>
  ) : null;
  return (
    <g transform={`translate(${px},${py}) scale(${scale}) rotate(${tilt})`} opacity={opacity}>
      {shadow ? <ellipse cx={sx} cy={sy} rx={52} ry={26} fill="rgba(0,0,0,0.25)" /> : null}
      {facing === "right" ? itemNode : null}
      <Boxes boxes={boxes} />
      {facing === "left" ? itemNode : null}
    </g>
  );
};

/** El puerro: arma legendaria de Davo (dibujado vertical, mango en el origen). */
export const Puerro: React.FC<{ glow?: number }> = ({ glow = 0 }) => (
  <g>
    {glow > 0 ? <ellipse cx={0} cy={-120} rx={50} ry={140} fill={`rgba(190,255,120,${0.35 * glow})`} /> : null}
    <g transform="translate(0,30)">
      <Boxes
        boxes={[
          { x: -0.16, y: -0.16, z: -0.3, w: 0.32, d: 0.32, h: 0.25, color: "#E8DCC0" },
          { x: -0.2, y: -0.2, z: -0.05, w: 0.4, d: 0.4, h: 1.2, color: "#F7F3E6" },
          { x: -0.2, y: -0.2, z: 1.15, w: 0.4, d: 0.4, h: 0.9, color: "#B9E07A" },
          { x: -0.42, y: -0.12, z: 2.0, w: 0.34, d: 0.24, h: 1.1, color: "#3F9A3A" },
          { x: 0.06, y: -0.12, z: 2.05, w: 0.34, d: 0.24, h: 1.25, color: "#4DAE44" },
          { x: -0.15, y: -0.1, z: 2.1, w: 0.3, d: 0.2, h: 1.45, color: "#5FC24F" },
        ]}
      />
    </g>
  </g>
);

/** Keke (bizcocho) de bloque con crema y cereza. */
export const Keke: React.FC<{ x: number; y: number; z: number; scale?: number }> = ({ x, y, z, scale = 1 }) => {
  const [px, py] = proj(x, y, z);
  return (
    <g transform={`translate(${px},${py}) scale(${scale})`}>
      <Boxes
        boxes={[
          { x: -0.35, y: -0.35, z: 0, w: 0.7, d: 0.7, h: 0.4, color: "#B9773F", front: <rect x={0} y={0.15} width={0.7} height={0.06} fill="#F7E7C8" /> },
          { x: -0.37, y: -0.37, z: 0.4, w: 0.74, d: 0.74, h: 0.12, color: "#FFF4E6" },
          { x: -0.09, y: -0.09, z: 0.52, w: 0.18, d: 0.18, h: 0.18, color: "#E0303A" },
        ]}
      />
    </g>
  );
};
