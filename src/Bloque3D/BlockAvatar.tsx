import React, { useMemo } from "react";
import { MeshStandardMaterial } from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { faceTexture, Kit3D, Mood, shirtTexture } from "./textures";

/**
 * Original blocky toy avatar: rounded plastic blocks for legs, torso, arms and
 * a cube head with a printed face. 1 unit = 1 "stud"; the avatar is ~4.9 tall.
 * Local front is +z. Every motion comes from props, which callers derive from
 * useCurrentFrame(), so renders are deterministic.
 */
export type Pose = "idle" | "run" | "kick" | "celebrate" | "dive" | "sad" | "walk";
export type HairStyle = "buzz" | "short" | "long" | "curly" | "none";

export type Look = {
  kit: Kit3D;
  skin: string;
  hair?: HairStyle;
  hairColor?: string;
  beard?: boolean;
  gloves?: string;
};

export type BlockAvatarProps = Look & {
  position: [number, number, number];
  /** Yaw in radians; 0 faces +z. Use faceTowards() to aim at a point. */
  facing: number;
  pose: Pose;
  /** Time in frames, for cyclic motion (run, idle sway, celebration). */
  t: number;
  /** 0..1 progress of one-shot poses (kick, dive). */
  action?: number;
  mood?: Mood;
  /** Desync identical avatars. */
  phase?: number;
  scale?: number;
  /** Which way a dive tips the body: 1 tips towards the avatar's local -x, -1 towards +x. */
  diveSide?: 1 | -1;
};

export const faceTowards = (from: [number, number], to: [number, number]) =>
  Math.atan2(to[0] - from[0], to[1] - from[1]);

const LEG_H = 1.8;
const TORSO_H = 1.8;
const TORSO_W = 1.8;
const LIMB = 0.9;
const HEAD = 1.15;

const geo = {
  limb: new RoundedBoxGeometry(LIMB, LEG_H, LIMB, 3, 0.14),
  torso: new RoundedBoxGeometry(TORSO_W, TORSO_H, LIMB, 3, 0.16),
  head: new RoundedBoxGeometry(HEAD, HEAD, HEAD, 4, 0.26),
  shorts: new RoundedBoxGeometry(TORSO_W + 0.04, 0.75, LIMB + 0.04, 3, 0.12),
  sleeve: new RoundedBoxGeometry(LIMB + 0.04, 0.75, LIMB + 0.04, 3, 0.12),
  sock: new RoundedBoxGeometry(LIMB + 0.03, 0.8, LIMB + 0.03, 3, 0.12),
  boot: new RoundedBoxGeometry(LIMB + 0.06, 0.32, LIMB + 0.3, 3, 0.1),
  hand: new RoundedBoxGeometry(LIMB + 0.02, 0.45, LIMB + 0.02, 3, 0.14),
};

const plastic = (color: string) => new MeshStandardMaterial({ color, roughness: 0.42, metalness: 0.02 });
const matCache = new Map<string, MeshStandardMaterial>();
const mat = (color: string) => {
  let m = matCache.get(color);
  if (!m) {
    m = plastic(color);
    matCache.set(color, m);
  }
  return m;
};

const Part: React.FC<{
  geometry: RoundedBoxGeometry;
  material: MeshStandardMaterial | MeshStandardMaterial[];
  position?: [number, number, number];
}> = ({ geometry, material, position }) => (
  <mesh geometry={geometry} material={material} position={position} castShadow receiveShadow />
);

/** Joint rotations (x = swing forwards/back, z = out to the side), in radians. */
type Rig = {
  armL: [number, number];
  armR: [number, number];
  legL: [number, number];
  legR: [number, number];
  head: number;
  lean: number;
  roll: number;
  bob: number;
};

const rigFor = (pose: Pose, t: number, a: number): Rig => {
  const idle = Math.sin(t * 0.12) * 0.06;
  const base: Rig = { armL: [idle, 0.06], armR: [-idle, -0.06], legL: [0, 0], legR: [0, 0], head: 0, lean: 0, roll: 0, bob: 0 };
  switch (pose) {
    case "walk":
    case "run": {
      const fast = pose === "run";
      const s = Math.sin(t * (fast ? 0.55 : 0.3));
      const amp = fast ? 0.95 : 0.5;
      return {
        ...base,
        armL: [s * amp, 0.08],
        armR: [-s * amp, -0.08],
        legL: [-s * amp, 0],
        legR: [s * amp, 0],
        lean: fast ? 0.18 : 0.04,
        bob: Math.abs(Math.cos(t * (fast ? 0.55 : 0.3))) * (fast ? 0.35 : 0.12),
      };
    }
    case "kick": {
      // wind up (a<0.45) then strike through
      const wind = Math.min(a / 0.45, 1);
      const strike = Math.max(0, (a - 0.45) / 0.55);
      const leg = -wind * 1.1 + strike * 2.4;
      return {
        ...base,
        legR: [leg, 0],
        legL: [-0.15, 0],
        armL: [-leg * 0.5, 0.5],
        armR: [leg * 0.3, -0.6],
        lean: -0.12 * strike + 0.08,
      };
    }
    case "celebrate": {
      const jump = Math.abs(Math.sin(t * 0.32));
      const wave = Math.sin(t * 0.64) * 0.25;
      return {
        ...base,
        armL: [-Math.PI + 0.2 + wave, 0.45],
        armR: [-Math.PI + 0.2 - wave, -0.45],
        legL: [-0.25 * jump, 0.1],
        legR: [0.35 * jump, -0.1],
        head: -0.15,
        bob: jump * 1.3,
      };
    }
    case "dive": {
      return {
        ...base,
        armL: [-Math.PI + 0.3, 0.2 + a * 0.4],
        armR: [-Math.PI + 0.3, -0.2 - a * 0.4],
        legL: [0.1, 0.3 * a],
        legR: [-0.1, -0.1 * a],
        roll: a * 1.25,
        bob: Math.sin(a * Math.PI) * 1.4,
      };
    }
    case "sad":
      return { ...base, armL: [0.1, 0.02], armR: [0.1, -0.02], head: 0.45, lean: 0.12 };
    default:
      return base;
  }
};

const HAIR_H: Record<HairStyle, number> = { buzz: 0.12, short: 0.28, long: 0.34, curly: 0.42, none: 0 };

export const BlockAvatar: React.FC<BlockAvatarProps> = ({
  kit,
  skin,
  hair = "short",
  hairColor = "#2B1B10",
  beard,
  gloves,
  position,
  facing,
  pose,
  t,
  action = 0,
  mood = "neutral",
  phase = 0,
  scale = 1,
  diveSide = 1,
}) => {
  const rig = rigFor(pose, t + phase, action);
  rig.roll *= diveSide;
  const torsoMats = useMemo(() => {
    const side = mat(kit.shirt);
    const front = new MeshStandardMaterial({ map: shirtTexture(kit, "front"), roughness: 0.45 });
    const back = new MeshStandardMaterial({ map: shirtTexture(kit, "back"), roughness: 0.45 });
    // BoxGeometry face order: +x, -x, +y, -y, +z (front), -z (back)
    return [side, side, side, side, front, back];
  }, [kit]);
  const headMats = useMemo(() => {
    const s = mat(skin);
    const face = new MeshStandardMaterial({ map: faceTexture(skin, mood), roughness: 0.5 });
    return [s, s, s, s, face, s];
  }, [skin, mood]);

  const hipY = LEG_H;
  const shoulderY = LEG_H + TORSO_H - 0.2;
  const hairH = HAIR_H[hair];

  const leg = (side: 1 | -1, rot: [number, number]) => (
    <group position={[side * (LIMB / 2), hipY, 0]} rotation={[-rot[0], 0, rot[1]]}>
      <Part geometry={geo.limb} material={mat(skin)} position={[0, -LEG_H / 2, 0]} />
      <Part geometry={geo.sock} material={mat(kit.socks)} position={[0, -LEG_H + 0.5, 0]} />
      <Part geometry={geo.boot} material={mat("#1B1B1F")} position={[0, -LEG_H + 0.14, 0.13]} />
    </group>
  );
  const arm = (side: 1 | -1, rot: [number, number]) => (
    <group position={[side * (TORSO_W / 2 + LIMB / 2), shoulderY, 0]} rotation={[-rot[0], 0, rot[1]]}>
      <Part geometry={geo.limb} material={mat(skin)} position={[0, -LEG_H / 2 + 0.2, 0]} />
      <Part geometry={geo.sleeve} material={mat(kit.shirt)} position={[0, -0.2, 0]} />
      {gloves ? <Part geometry={geo.hand} material={mat(gloves)} position={[0, -LEG_H + 0.45, 0]} /> : null}
    </group>
  );

  return (
    <group position={[position[0], position[1] + rig.bob * scale, position[2]]} rotation={[0, facing, 0]} scale={scale}>
      {/* roll pivots around the hips so the dive tips the whole body sideways */}
      <group position={[0, hipY, 0]} rotation={[0, 0, rig.roll]}>
        <group position={[0, -hipY, 0]}>
          {leg(1, rig.legL)}
          {leg(-1, rig.legR)}
          <group position={[0, hipY, 0]} rotation={[rig.lean, 0, 0]}>
            <group position={[0, -hipY, 0]}>
              <Part geometry={geo.torso} material={torsoMats} position={[0, hipY + TORSO_H / 2, 0]} />
              <Part geometry={geo.shorts} material={mat(kit.shorts)} position={[0, hipY + 0.2, 0]} />
              {arm(1, rig.armL)}
              {arm(-1, rig.armR)}
              <group position={[0, hipY + TORSO_H, 0]} rotation={[rig.head, 0, 0]}>
                <Part geometry={geo.head} material={headMats} position={[0, HEAD / 2 + 0.02, 0]} />
                {hairH > 0 ? (
                  <mesh position={[0, HEAD + hairH / 2 - 0.02, -0.04]} castShadow material={mat(hairColor)}>
                    <boxGeometry args={[HEAD + 0.08, hairH, HEAD + 0.02]} />
                  </mesh>
                ) : null}
                {hair === "long" || hair === "curly" ? (
                  <mesh position={[0, HEAD * 0.62, -HEAD / 2 - 0.04]} castShadow material={mat(hairColor)}>
                    <boxGeometry args={[HEAD + 0.08, HEAD * (hair === "long" ? 0.9 : 0.6), 0.14]} />
                  </mesh>
                ) : null}
                {beard ? (
                  <mesh position={[0, 0.16, HEAD / 2 + 0.005]} material={mat(hairColor)}>
                    <boxGeometry args={[HEAD - 0.14, 0.26, 0.04]} />
                  </mesh>
                ) : null}
              </group>
            </group>
          </group>
        </group>
      </group>
    </group>
  );
};
