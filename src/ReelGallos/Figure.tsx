import React, { useMemo } from "react";
import * as THREE from "three";
import { isFg, useLayer, useShadowCaster } from "./layer";
import type { Kit } from "./theme";

const SKIN = "#F2CBA8";
const HAIR = "#2A1E19";
const SHOE = "#16161A";
const DARK = "#14141A";

const texCache = new Map<string, THREE.CanvasTexture>();
const numberTexture = (text: string, color: string) => {
  const key = `${text}|${color}`;
  const hit = texCache.get(key);
  if (hit) return hit;
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 256;
  const g = c.getContext("2d")!;
  g.fillStyle = color;
  g.font = "bold 190px 'Lilita One', 'Arial Black', sans-serif";
  g.textAlign = "center";
  g.textBaseline = "middle";
  g.fillText(text, 128, 140);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  texCache.set(key, t);
  return t;
};

const Mat: React.FC<{ color: string; rough?: number; emissive?: string }> = ({ color, rough = 0.55, emissive }) => (
  <meshStandardMaterial color={color} roughness={rough} metalness={0} emissive={emissive ?? "#000000"} />
);

export type Pose = {
  legL?: number;
  legR?: number;
  armL?: number;
  armR?: number;
  /** raise arms sideways (0 = down, ~2.6 = straight up) */
  armLz?: number;
  armRz?: number;
  lean?: number;
  lift?: number;
  rotY?: number;
  rotZ?: number;
  rotX?: number;
  headTurn?: number;
};

export type Face = "smile" | "open" | "o" | "flat" | "sad" | "angry";

export const runPose = (phase: number, amp = 0.8): Pose => {
  const s = Math.sin(phase);
  return { legL: s * amp, legR: -s * amp, armL: -s * amp * 0.9, armR: s * amp * 0.9, lean: 0.12, lift: Math.abs(Math.cos(phase)) * 0.12 };
};

export const idlePose = (frame: number, seed = 0): Pose => ({
  lift: Math.max(0, Math.sin(frame * 0.12 + seed)) * 0.04,
  armLz: 0.15 + Math.sin(frame * 0.08 + seed) * 0.05,
  armRz: 0.15 + Math.sin(frame * 0.08 + seed + 1) * 0.05,
});

export const cheerPose = (frame: number, seed = 0): Pose => {
  const j = Math.abs(Math.sin(frame * 0.32 + seed));
  return { lift: j * 0.7, armLz: 2.5, armRz: 2.5, legL: 0.2, legR: -0.2 };
};

const Limb: React.FC<{ len: number; r: number; color: string; end?: React.ReactNode }> = ({ len, r, color, end }) => (
  <group>
    <mesh position={[0, -len / 2, 0]}>
      <capsuleGeometry args={[r, len, 6, 12]} />
      <Mat color={color} />
    </mesh>
    <group position={[0, -len - r * 0.4, 0]}>{end}</group>
  </group>
);

const Mouth: React.FC<{ face: Face; talk: number; y: number; z: number }> = ({ face, talk, y, z }) => {
  const open = face === "open" ? 1 : face === "o" ? 0.7 : talk;
  if (face === "smile" && talk < 0.15) {
    return (
      <mesh position={[0, y, z]} rotation={[0, 0, Math.PI]}>
        <torusGeometry args={[0.11, 0.028, 8, 16, Math.PI]} />
        <Mat color={DARK} />
      </mesh>
    );
  }
  if ((face === "sad" || face === "flat" || face === "angry") && talk < 0.15) {
    return (
      <mesh position={[0, y - (face === "sad" ? 0.05 : 0), z]} rotation={[0, 0, face === "sad" ? 0 : Math.PI]} scale={[1, face === "flat" ? 0.15 : 0.6, 1]}>
        <torusGeometry args={[0.1, 0.028, 8, 16, Math.PI]} />
        <Mat color={DARK} />
      </mesh>
    );
  }
  const w = face === "o" ? 0.09 : 0.13;
  return (
    <mesh position={[0, y - 0.02, z]} scale={[w, 0.04 + open * 0.11, 0.05]}>
      <sphereGeometry args={[1, 16, 12]} />
      <Mat color="#3B0D12" />
    </mesh>
  );
};

/** Chunky toy footballer: big round head, egg body, short limbs. Feet at y=0, facing +z. */
export const Player: React.FC<{
  kit: Kit;
  number?: number;
  pos?: [number, number, number];
  pose?: Pose;
  face?: Face;
  talk?: number;
  look?: [number, number];
  comb?: boolean;
  scale?: number;
  gloves?: boolean;
}> = ({ kit, number, pos = [0, 0, 0], pose = {}, face = "flat", talk = 0, look = [0, 0], comb, scale = 1, gloves }) => {
  const numTex = useMemo(() => (number ? numberTexture(String(number), kit.num) : null), [number, kit.num]);
  const caster = useShadowCaster();
  const layer = useLayer();
  const hand = gloves ? "#FF8A1F" : SKIN;
  const shoe = (
    <mesh position={[0, -0.02, 0.06]} scale={[0.15, 0.12, 0.24]}>
      <sphereGeometry args={[1, 14, 10]} />
      <Mat color={SHOE} rough={0.35} />
    </mesh>
  );
  const fist = (
    <mesh>
      <sphereGeometry args={[0.12, 12, 10]} />
      <Mat color={hand} />
    </mesh>
  );
  const browAngle = face === "angry" ? 0.45 : face === "sad" ? -0.4 : 0;
  if (!isFg(layer)) return null;
  return (
    <group ref={caster} position={pos} scale={scale} rotation={[pose.rotX ?? 0, pose.rotY ?? 0, pose.rotZ ?? 0]}>
      {/* contact shadow */}
      <mesh name="blob" castShadow={false} position={[0, 0.01, 0]} rotation={[-Math.PI / 2, 0, 0]} scale={1 - Math.min(0.6, (pose.lift ?? 0) * 0.5)}>
        <circleGeometry args={[0.5, 24]} />
        <meshBasicMaterial color="#000000" transparent opacity={0.22} depthWrite={false} />
      </mesh>
      <group position={[0, pose.lift ?? 0, 0]}>
        {/* legs */}
        {([-1, 1] as const).map((side) => (
          <group key={side} position={[side * 0.17, 0.66, 0]} rotation={[-(side < 0 ? pose.legL ?? 0 : pose.legR ?? 0), 0, 0]}>
            <Limb len={0.42} r={0.12} color={kit.socks} end={shoe} />
          </group>
        ))}
        <group rotation={[pose.lean ?? 0, 0, 0]} position={[0, 0.66, 0]}>
          <group position={[0, -0.66, 0]}>
            {/* shorts */}
            <mesh position={[0, 0.74, 0]}>
              <cylinderGeometry args={[0.4, 0.38, 0.26, 20]} />
              <Mat color={kit.shorts} />
            </mesh>
            {/* body */}
            <mesh position={[0, 1.12, 0]} scale={[1, 1.05, 0.88]}>
              <sphereGeometry args={[0.5, 28, 20]} />
              <Mat color={kit.shirt} />
            </mesh>
            {numTex && (
              <>
                <mesh position={[0, 1.13, -0.45]} rotation={[0, Math.PI, 0]}>
                  <planeGeometry args={[0.62, 0.62]} />
                  <meshBasicMaterial map={numTex} transparent depthWrite={false} />
                </mesh>
                <mesh position={[0, 1.15, 0.455]}>
                  <planeGeometry args={[0.36, 0.36]} />
                  <meshBasicMaterial map={numTex} transparent depthWrite={false} />
                </mesh>
              </>
            )}
            {/* arms */}
            {([-1, 1] as const).map((side) => (
              <group
                key={side}
                position={[side * 0.45, 1.34, 0]}
                rotation={[-(side < 0 ? pose.armL ?? 0 : pose.armR ?? 0), 0, side * (0.22 + (side < 0 ? pose.armLz ?? 0 : pose.armRz ?? 0))]}
              >
                <Limb len={0.34} r={0.11} color={kit.shirt} end={fist} />
              </group>
            ))}
            {/* head */}
            <group position={[0, 1.98, 0]} rotation={[0, (pose.headTurn ?? 0) + look[0], 0]}>
              <mesh>
                <sphereGeometry args={[0.6, 32, 24]} />
                <Mat color={SKIN} rough={0.7} />
              </mesh>
              <mesh rotation={[-0.42, 0, 0]}>
                <sphereGeometry args={[0.625, 32, 16, 0, Math.PI * 2, 0, 1.28]} />
                <Mat color={HAIR} rough={0.8} />
              </mesh>
              {comb &&
                [0.15, -0.08, -0.3].map((z, i) => (
                  <mesh key={z} position={[0, 0.64 - i * 0.03, z]} scale={[0.08, 0.16, 0.12]}>
                    <sphereGeometry args={[1, 12, 10]} />
                    <Mat color="#E3192B" />
                  </mesh>
                ))}
              {/* eyes */}
              {([-1, 1] as const).map((side) => (
                <group key={side} position={[side * 0.2, 0.02, 0.52]}>
                  <mesh scale={[0.12, 0.14, 0.07]}>
                    <sphereGeometry args={[1, 16, 12]} />
                    <Mat color="#FFFFFF" rough={0.3} />
                  </mesh>
                  <mesh position={[look[0] * 0.05, look[1] * 0.05, 0.055]} scale={[0.065, 0.075, 0.04]}>
                    <sphereGeometry args={[1, 12, 10]} />
                    <Mat color="#111111" rough={0.2} />
                  </mesh>
                  {browAngle !== 0 && (
                    <mesh position={[0, 0.2, 0.04]} rotation={[0, 0, side * browAngle]} scale={[0.13, 0.03, 0.03]}>
                      <boxGeometry args={[1, 1, 1]} />
                      <Mat color={HAIR} />
                    </mesh>
                  )}
                </group>
              ))}
              <Mouth face={face} talk={talk} y={-0.24} z={0.56} />
            </group>
          </group>
        </group>
      </group>
    </group>
  );
};

/** The coach (matches the series design): navy beanie with a thick cuff, ears, thick brows,
 * big dark eyes, round nose, wide mustache, red tracksuit with high collar and cream stripes. */
const COACH_SKIN = "#D9A574";
const COACH_RED = "#E1261C";
const CREAM = "#EED7AE";
const BROWN = "#4A2A1C";

const onBody = (r: number, az: number, el: number): [number, number, number] => [
  r * Math.sin(az) * Math.cos(el),
  r * Math.sin(el),
  r * Math.cos(az) * Math.cos(el),
];

const CoachArm: React.FC<{ side: -1 | 1; swing: number; raise: number }> = ({ side, swing, raise }) => {
  const elbow = 0.08 + 0.6 * Math.min(1, raise / 2.2);
  return (
    <group position={[side * 0.66, 1.62, 0]} rotation={[-swing, 0, side * (0.3 + raise)]}>
      <mesh position={[0, -0.2, 0]}>
        <capsuleGeometry args={[0.15, 0.3, 6, 12]} />
        <Mat color={COACH_RED} rough={0.6} />
      </mesh>
      <group position={[0, -0.42, 0]} rotation={[0, 0, side * elbow]}>
        <mesh position={[0, -0.18, 0]}>
          <capsuleGeometry args={[0.14, 0.26, 6, 12]} />
          <Mat color={COACH_RED} rough={0.6} />
        </mesh>
        <mesh position={[0, -0.42, 0]}>
          <sphereGeometry args={[0.17, 16, 12]} />
          <Mat color={COACH_SKIN} rough={0.7} />
        </mesh>
      </group>
    </group>
  );
};

export const Coach: React.FC<{
  pos?: [number, number, number];
  rotY?: number;
  talk?: number;
  face?: Face;
  armR?: number;
  armRz?: number;
  armL?: number;
  armLz?: number;
  worried?: number;
  bob?: number;
}> = ({ pos = [0, 0, 0], rotY = 0, talk = 0, face = "flat", armR = 0, armRz = 0.1, armL = 0, armLz = 0.1, worried = 0, bob = 0 }) => {
  const NAVY = "#1F2550";
  const caster = useShadowCaster();
  const layer = useLayer();
  if (!isFg(layer)) return null;
  const BR = 0.7;
  const happy = face === "smile" || face === "open";
  const mouthOpen = Math.max(talk, face === "open" ? 0.8 : face === "o" ? 0.5 : 0);
  return (
    <group ref={caster} position={pos} rotation={[0, rotY, 0]}>
      <mesh name="blob" castShadow={false} position={[0, 0.01, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.8, 24]} />
        <meshBasicMaterial color="#000000" transparent opacity={0.25} depthWrite={false} />
      </mesh>
      <group position={[0, bob, 0]}>
        {/* legs + shoes */}
        {([-1, 1] as const).map((side) => (
          <group key={side} position={[side * 0.27, 0, 0]}>
            <mesh position={[0, 0.42, 0]}>
              <cylinderGeometry args={[0.19, 0.19, 0.62, 18]} />
              <Mat color={NAVY} rough={0.8} />
            </mesh>
            <mesh position={[0, 0.12, 0.06]} scale={[0.24, 0.15, 0.32]}>
              <sphereGeometry args={[1, 16, 12]} />
              <Mat color="#2B1712" rough={0.35} />
            </mesh>
          </group>
        ))}
        {/* round jacket body */}
        <group position={[0, 1.22, 0]} scale={[1, 1.02, 0.92]}>
          <mesh>
            <sphereGeometry args={[BR, 36, 28]} />
            <Mat color={COACH_RED} rough={0.6} />
          </mesh>
          {/* zipper + two side stripes, following the body */}
          {[-0.42, 0, 0.42].map((az) => (
            <group key={az} rotation={[0, az - Math.PI / 2, 0]}>
              <mesh rotation={[0, 0, -0.95]}>
                <torusGeometry args={[BR + 0.004, 0.034, 10, 48, 1.85]} />
                <Mat color={CREAM} rough={0.9} emissive="#3A3020" />
              </mesh>
            </group>
          ))}
          {/* round badge (left chest) and pocket slit (right chest) */}
          <mesh position={onBody(BR, -0.36, 0.3)} rotation={[-0.3, -0.36, 0]} scale={[0.13, 0.13, 0.03]}>
            <sphereGeometry args={[1, 18, 10]} />
            <Mat color="#D9B47E" />
          </mesh>
          <mesh position={onBody(BR, 0.46, 0.18)} rotation={[-0.18, 0.46, 0]} scale={[0.13, 0.025, 0.02]}>
            <boxGeometry args={[1, 1, 1]} />
            <Mat color="#151515" />
          </mesh>
        </group>
        {/* high collar */}
        <mesh position={[0, 1.88, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.24, 0.1, 10, 24]} />
          <Mat color={COACH_RED} rough={0.6} />
        </mesh>
        <CoachArm side={-1} swing={armL} raise={armLz} />
        <CoachArm side={1} swing={armR} raise={armRz} />
        {/* head */}
        <group position={[0, 2.5, 0]}>
          <mesh>
            <sphereGeometry args={[0.68, 36, 28]} />
            <Mat color={COACH_SKIN} rough={0.75} />
          </mesh>
          {([-1, 1] as const).map((side) => (
            <mesh key={side} position={[side * 0.66, -0.02, 0]} scale={[0.1, 0.17, 0.13]}>
              <sphereGeometry args={[1, 14, 10]} />
              <Mat color={COACH_SKIN} rough={0.75} />
            </mesh>
          ))}
          {/* beanie: dome + thick cuff */}
          <mesh>
            <sphereGeometry args={[0.715, 36, 18, 0, Math.PI * 2, 0, 1.2]} />
            <Mat color={NAVY} rough={0.85} />
          </mesh>
          <mesh position={[0, 0.27, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.66, 0.11, 12, 40]} />
            <Mat color="#1A1F45" rough={0.85} />
          </mesh>
          {/* eyes */}
          {([-1, 1] as const).map((side) => (
            <group key={side} position={[side * 0.24, -0.02, 0.56]}>
              <mesh scale={[0.17, 0.19, 0.09]}>
                <sphereGeometry args={[1, 18, 14]} />
                <Mat color="#FAFAF5" rough={0.3} />
              </mesh>
              <mesh position={[0, -0.01, 0.06]} scale={[0.125, 0.135, 0.05]}>
                <sphereGeometry args={[1, 14, 10]} />
                <Mat color="#120C0A" rough={0.15} />
              </mesh>
              <mesh position={[0.035, 0.04, 0.105]}>
                <sphereGeometry args={[0.025, 8, 6]} />
                <meshBasicMaterial color="#FFFFFF" />
              </mesh>
              {/* thick brow */}
              <mesh
                position={[0, 0.24 + (happy ? 0.02 : 0), 0.08]}
                rotation={[0, 0, side * (-0.12 - worried * 0.4)]}
                scale={[0.16, 0.055, 0.06]}
              >
                <sphereGeometry args={[1, 14, 8]} />
                <Mat color={BROWN} />
              </mesh>
            </group>
          ))}
          {/* round nose */}
          <mesh position={[0, -0.2, 0.68]}>
            <sphereGeometry args={[0.15, 18, 14]} />
            <Mat color="#E2A07E" rough={0.6} />
          </mesh>
          {/* wide mustache */}
          {([-1, 1] as const).map((side) => (
            <mesh key={side} position={[side * 0.15, -0.33, 0.6]} rotation={[0, side * 0.35, side * -0.12]} scale={[0.21, 0.09, 0.09]}>
              <sphereGeometry args={[1, 16, 10]} />
              <Mat color={BROWN} rough={0.8} />
            </mesh>
          ))}
          {/* mouth */}
          <mesh position={[0, -0.47, 0.57]} scale={[0.1, 0.08 + mouthOpen * 0.05, 0.07]}>
            <sphereGeometry args={[1, 16, 12]} />
            <Mat color="#E27565" rough={0.5} />
          </mesh>
        </group>
      </group>
    </group>
  );
};

export const Ball: React.FC<{ pos: [number, number, number]; spin?: number; r?: number }> = ({ pos, spin = 0, r = 0.2 }) => {
  const caster = useShadowCaster();
  if (!isFg(useLayer())) return null;
  return (
  <group ref={caster} position={pos} rotation={[spin, spin * 0.7, 0]}>
    <mesh>
      <icosahedronGeometry args={[r, 1]} />
      <meshStandardMaterial color="#F7F7F7" roughness={0.4} flatShading />
    </mesh>
    <mesh scale={1.01}>
      <icosahedronGeometry args={[r, 0]} />
      <meshStandardMaterial color="#1A1A1A" roughness={0.4} wireframe />
    </mesh>
  </group>
);
};
