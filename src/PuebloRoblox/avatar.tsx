import React from "react";
import { PartMesh, V3 } from "./engine";

export type Look = {
  skin: string;
  shirt: string;
  pants: string;
  shoes?: string;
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
  cobra: { skin: "#E8B48C", shirt: "#7EC8F2", stripes: "#FFFFFF", pants: "#2B3550", hair: "#2A1D16", hairStyle: "short", beard: "#2A1D16", glasses: true, headphones: "#1E1E22" },
  davo: { skin: "#F0C6A2", shirt: "#8C929C", zipper: true, pants: "#2D2F36", shoes: "#EDEDED", hair: "#8A5A35", hairStyle: "curly", headphones: "#2A2A2E" },
  yo: { skin: "#EDBE95", shirt: "#F3D36B", pants: "#5D7FD6", hair: "#3B2A20", hairStyle: "short" },
  yoPijama: { skin: "#EDBE95", shirt: "#9FB7F5", stripes: "#D7E2FF", pants: "#9FB7F5", hair: "#3B2A20", hairStyle: "short", nightcap: "#5D7FD6" },
  v1: { skin: "#C98B5A", shirt: "#E2574C", pants: "#3D3D52", hair: "#1A1410", hairStyle: "short" },
  v2: { skin: "#F2C9A0", shirt: "#4CAF6A", pants: "#6B4A2B", hair: "#D9A441", hairStyle: "long" },
  v3: { skin: "#8D5A3B", shirt: "#F28C38", pants: "#2F4E7A", hair: "#111111", hairStyle: "bald", beard: "#222222" },
  v4: { skin: "#F2C9A0", shirt: "#B06CD9", pants: "#3D3D52", hair: "#B8B8B8", hairStyle: "short", apron: "#FFFFFF" },
} satisfies Record<string, Look>;

export type Pose = {
  mouth?: number;
  eyesClosed?: boolean;
  angry?: boolean;
  scared?: boolean;
  /** Brazos: 0 = colgando, 0.5 = hacia adelante, 1 = arriba. */
  armL?: number;
  armR?: number;
  /** Abrir brazos hacia los costados (0..1). */
  spread?: number;
  walk?: number;
  walkAmp?: number;
};

const HEAD_R = 0.66;
const HEAD_Y = 4.7;
const INK = "#16110E";

/** Rasgo de la cara pegado a la curva de la cabeza (x, y relativos al centro). */
const Feat: React.FC<{ x: number; y: number; w: number; h: number; c: string; rz?: number; r?: number; d?: number }> = ({ x, y, w, h, c, rz = 0, r = HEAD_R, d = 0.03 }) => {
  const z = Math.sqrt(Math.max(0, r * r - x * x)) + 0.004;
  return <PartMesh shadow={false} part={{ p: [x, y, z], s: [w, h, d], c, r: [0, Math.asin(x / r), rz] }} />;
};

const Face: React.FC<{ look: Look; pose: Pose }> = ({ look, pose }) => {
  const m = Math.max(0, Math.min(1, pose.mouth ?? 0));
  const brow = look.hairStyle === "bald" ? INK : look.hair;
  return (
    <group>
      {look.beard ? (
        <mesh position={[0, -0.3, 0]}>
          <cylinderGeometry args={[HEAD_R + 0.025, HEAD_R + 0.025, 0.62, 28, 1, false, -1.25, 2.5]} />
          <meshStandardMaterial color={look.beard} roughness={0.8} />
        </mesh>
      ) : null}
      {pose.eyesClosed ? (
        <>
          <Feat x={-0.22} y={0.1} w={0.2} h={0.05} c={INK} />
          <Feat x={0.22} y={0.1} w={0.2} h={0.05} c={INK} />
        </>
      ) : (
        <>
          <Feat x={-0.22} y={0.1} w={0.2} h={0.22} c="#FFFFFF" />
          <Feat x={0.22} y={0.1} w={0.2} h={0.22} c="#FFFFFF" />
          <Feat x={pose.scared ? -0.22 : -0.2} y={0.08} w={0.11} h={0.15} c={INK} r={HEAD_R + 0.012} />
          <Feat x={pose.scared ? 0.22 : 0.24} y={0.08} w={0.11} h={0.15} c={INK} r={HEAD_R + 0.012} />
        </>
      )}
      <Feat x={-0.23} y={0.3} w={0.24} h={0.06} c={brow} rz={pose.angry ? -0.45 : 0} r={HEAD_R + 0.01} />
      <Feat x={0.23} y={0.3} w={0.24} h={0.06} c={brow} rz={pose.angry ? 0.45 : 0} r={HEAD_R + 0.01} />
      {look.glasses ? (
        <>
          {[-0.23, 0.23].map((x) => (
            <group key={x}>
              <Feat x={x} y={0.24} w={0.32} h={0.035} c="#EEF3F7" r={HEAD_R + 0.05} />
              <Feat x={x} y={-0.03} w={0.32} h={0.035} c="#EEF3F7" r={HEAD_R + 0.05} />
              <Feat x={x - 0.16} y={0.1} w={0.035} h={0.3} c="#EEF3F7" r={HEAD_R + 0.05} />
              <Feat x={x + 0.16} y={0.1} w={0.035} h={0.3} c="#EEF3F7" r={HEAD_R + 0.05} />
            </group>
          ))}
          <Feat x={0} y={0.15} w={0.14} h={0.035} c="#EEF3F7" r={HEAD_R + 0.05} />
        </>
      ) : null}
      {m > 0.08 ? (
        <>
          <Feat x={0} y={-0.28 - m * 0.12} w={0.38} h={0.06 + m * 0.26} c="#5A1414" r={HEAD_R + 0.03} />
          <Feat x={0} y={-0.27} w={0.34} h={0.05} c="#FFFFFF" r={HEAD_R + 0.04} />
        </>
      ) : (
        <Feat x={0} y={-0.27} w={0.3} h={0.05} c={INK} r={HEAD_R + 0.03} rz={0} />
      )}
    </group>
  );
};

const Hair: React.FC<{ look: Look }> = ({ look }) => {
  const c = look.hair;
  if (look.hairStyle === "bald") return null;
  if (look.hairStyle === "curly") {
    const pts: V3[] = [
      [0, 0.62, 0],
      [-0.45, 0.5, 0.25],
      [0.45, 0.5, 0.25],
      [-0.4, 0.55, -0.35],
      [0.4, 0.55, -0.35],
      [0, 0.55, -0.5],
      [0, 0.45, 0.48],
      [-0.6, 0.15, -0.1],
      [0.6, 0.15, -0.1],
      [-0.25, 0.75, 0.1],
      [0.25, 0.75, -0.1],
      [0, 0.1, -0.62],
    ];
    return (
      <group>
        {pts.map((p, i) => (
          <PartMesh key={i} part={{ p, s: [0.62, 0.62, 0.62], c, geo: "sphere" }} />
        ))}
      </group>
    );
  }
  return (
    <group>
      <PartMesh part={{ p: [0, 0.55, -0.02], s: [HEAD_R * 2 + 0.1, 0.32, 1], c, geo: "cyl" }} />
      <mesh position={[0, look.hairStyle === "long" ? -0.2 : 0.15, 0]} castShadow>
        <cylinderGeometry args={[HEAD_R + 0.05, HEAD_R + 0.05, look.hairStyle === "long" ? 1.4 : 0.75, 28, 1, false, Math.PI / 2 + 0.35, Math.PI - 0.7]} />
        <meshStandardMaterial color={c} roughness={0.7} side={2} />
      </mesh>
      <PartMesh part={{ p: [0.05, 0.45, 0.45], s: [0.95, 0.18, 0.35], c, r: [0.4, 0, -0.08] }} />
    </group>
  );
};

const Leek: React.FC<{ glow?: number }> = ({ glow = 0 }) => (
  <group>
    <PartMesh part={{ p: [0, 0, -0.5], s: [0.5, 1.6, 0], c: "#F7F3E6", geo: "cyl", r: [Math.PI / 2, 0, 0] }} />
    <PartMesh part={{ p: [0, 0, -0.25], s: [0.38, 0.35, 0], c: "#E8DCC0", geo: "cyl", r: [Math.PI / 2, 0, 0] }} />
    <PartMesh part={{ p: [0, 0, 1.0], s: [0.5, 1.6, 0], c: "#B9E07A", geo: "cyl", r: [Math.PI / 2, 0, 0] }} />
    <PartMesh part={{ p: [-0.18, 0.1, 2.8], s: [0.28, 0.12, 2.4], c: "#3F9A3A", r: [0.15, -0.2, 0], emissive: glow ? "#2a6a20" : undefined }} />
    <PartMesh part={{ p: [0.2, -0.05, 2.9], s: [0.28, 0.12, 2.6], c: "#4DAE44", r: [-0.1, 0.22, 0], emissive: glow ? "#2a6a20" : undefined }} />
    <PartMesh part={{ p: [0, 0.05, 3.1], s: [0.26, 0.12, 3.0], c: "#5FC24F", emissive: glow ? "#2a6a20" : undefined }} />
    {glow ? <pointLight position={[0, 0, 2.5]} color="#B8FF7A" intensity={glow * 25} distance={10} /> : null}
  </group>
);

export const Avatar: React.FC<{
  look: Look;
  pose?: Pose;
  p: V3;
  rotY?: number;
  scale?: number;
  /** Caída hacia atrás en radianes (gira alrededor de los pies). */
  fall?: number;
  leek?: boolean;
  leekGlow?: number;
  keke?: boolean;
  lying?: boolean;
}> = ({ look, pose = {}, p, rotY = 0, scale = 1, fall = 0, leek, leekGlow = 0, keke }) => {
  const walk = pose.walk ?? 0;
  const amp = pose.walkAmp ?? 0;
  const sw = Math.sin(walk) * amp * 0.7;
  const bob = Math.abs(Math.cos(walk)) * amp * 0.12;
  const armRot = (a: number) => -a * Math.PI;
  const spread = (pose.spread ?? 0) * 0.5;
  const armL = pose.armL ?? 0;
  const armR = pose.armR ?? 0;
  return (
    <group position={p} rotation={[0, rotY, 0]} scale={scale}>
      <group rotation={[-fall, 0, 0]}>
        <group position={[0, bob, 0]}>
          {/* piernas */}
          <group position={[-0.5, 2, 0]} rotation={[sw, 0, 0]}>
            <PartMesh part={{ p: [0, -1, 0], s: [0.98, 2, 1], c: look.pants }} />
            {look.shoes ? <PartMesh part={{ p: [0, -1.85, 0.02], s: [1.0, 0.32, 1.04], c: look.shoes }} /> : null}
          </group>
          <group position={[0.5, 2, 0]} rotation={[-sw, 0, 0]}>
            <PartMesh part={{ p: [0, -1, 0], s: [0.98, 2, 1], c: look.pants }} />
            {look.shoes ? <PartMesh part={{ p: [0, -1.85, 0.02], s: [1.0, 0.32, 1.04], c: look.shoes }} /> : null}
          </group>
          {/* torso */}
          <PartMesh part={{ p: [0, 3, 0], s: [2, 2, 1], c: look.shirt }} />
          {look.stripes
            ? [-0.6, 0, 0.6].map((x) => <PartMesh key={x} shadow={false} part={{ p: [x, 3, 0.505], s: [0.28, 2, 0.02], c: look.stripes! }} />)
            : null}
          {look.zipper ? (
            <>
              <PartMesh shadow={false} part={{ p: [0, 3, 0.505], s: [0.07, 2, 0.02], c: "#3A3D44" }} />
              <PartMesh part={{ p: [0, 3.95, 0], s: [1.6, 0.3, 1.15], c: "#6F747D" }} />
            </>
          ) : null}
          {look.apron ? <PartMesh shadow={false} part={{ p: [0, 2.7, 0.505], s: [1.3, 1.4, 0.02], c: look.apron }} /> : null}
          {/* brazos */}
          <group position={[-1.5, 3.85, 0]} rotation={[armRot(armL) - sw * 0.8, 0, -spread]}>
            <PartMesh part={{ p: [0, -0.85, 0], s: [0.98, 2, 1], c: look.skin }} />
            <PartMesh part={{ p: [0, -0.35, 0], s: [1.02, 1.0, 1.04], c: look.shirt }} />
          </group>
          <group position={[1.5, 3.85, 0]} rotation={[armRot(armR) + sw * 0.8, 0, spread]}>
            <PartMesh part={{ p: [0, -0.85, 0], s: [0.98, 2, 1], c: look.skin }} />
            <PartMesh part={{ p: [0, -0.35, 0], s: [1.02, 1.0, 1.04], c: look.shirt }} />
            {leek ? (
              <group position={[0, -1.7, 0.1]}>
                <Leek glow={leekGlow} />
              </group>
            ) : null}
          </group>
          {keke ? (
            <group position={[0, 6.4, 0.3]}>
              <Keke />
            </group>
          ) : null}
          {/* cabeza */}
          <group position={[0, HEAD_Y, 0]}>
            <PartMesh part={{ p: [0, -0.62, 0], s: [0.8, 0.3, 0], c: look.skin, geo: "cyl" }} />
            <PartMesh part={{ p: [0, 0, 0], s: [HEAD_R * 2, 1.2, 0], c: look.skin, geo: "cyl" }} />
            <Face look={look} pose={pose} />
            <Hair look={look} />
            {look.headphones ? (
              <>
                <PartMesh part={{ p: [-0.74, 0, 0], s: [0.62, 0.22, 0], c: look.headphones, geo: "cyl", r: [0, 0, Math.PI / 2] }} />
                <PartMesh part={{ p: [0.74, 0, 0], s: [0.62, 0.22, 0], c: look.headphones, geo: "cyl", r: [0, 0, Math.PI / 2] }} />
                <mesh position={[0, 0.05, 0]} castShadow>
                  <torusGeometry args={[0.8, 0.08, 10, 30, Math.PI]} />
                  <meshStandardMaterial color={look.headphones} roughness={0.5} />
                </mesh>
              </>
            ) : null}
            {look.nightcap ? (
              <>
                <PartMesh part={{ p: [0, 0.7, 0], s: [1.45, 0.35, 0], c: "#FFFFFF", geo: "cyl" }} />
                <PartMesh part={{ p: [0.15, 1.35, -0.1], s: [1.3, 1.2, 0.1], c: look.nightcap, geo: "cone", r: [0, 0, -0.35] }} />
                <PartMesh part={{ p: [0.42, 1.95, -0.15], s: [0.35, 0.35, 0.35], c: "#FFFFFF", geo: "sphere" }} />
              </>
            ) : null}
          </group>
        </group>
      </group>
    </group>
  );
};

/** Keke (bizcocho) con crema y cereza. */
export const Keke: React.FC = () => (
  <group>
    <PartMesh part={{ p: [0, 0.4, 0], s: [1.8, 0.8, 0], c: "#B9773F", geo: "cyl" }} />
    <PartMesh part={{ p: [0, 0.88, 0], s: [1.9, 0.2, 0], c: "#FFF4E6", geo: "cyl" }} />
    <PartMesh part={{ p: [0, 0.42, 0], s: [1.84, 0.12, 0], c: "#F7E7C8", geo: "cyl" }} />
    <PartMesh part={{ p: [0, 1.15, 0], s: [0.4, 0.4, 0.4], c: "#E0303A", geo: "sphere" }} />
  </group>
);
