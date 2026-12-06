import React, { useLayoutEffect, useMemo, useRef } from "react";
import { Color, InstancedMesh, MeshStandardMaterial, Object3D, RepeatWrapping } from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { boardTexture, netTexture, PITCH, pitchTexture } from "./textures";

/**
 * Blocky night stadium for one half of a pitch. Goal line on x = 0, goal mouth
 * centred on z = 0, the field runs towards -x. Units match BlockAvatar.
 */
export const GOAL = { halfWidth: 7.3, height: 5.6, depth: 4.2, post: 0.42 };
export const CORNER_Z = PITCH.halfWidth - 1;

const plastic = (color: string, extra: Partial<MeshStandardMaterial> = {}) =>
  new MeshStandardMaterial({ color, roughness: 0.45, ...extra });

export const Pitch: React.FC = () => {
  const map = useMemo(() => pitchTexture(), []);
  return (
    <>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-PITCH.halfLength / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[PITCH.halfLength, PITCH.halfWidth * 2]} />
        <meshStandardMaterial map={map} roughness={0.9} />
      </mesh>
      {/* apron around the pitch */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-60, -0.02, 0]} receiveShadow>
        <planeGeometry args={[260, 260]} />
        <meshStandardMaterial color="#2F8A3B" roughness={1} />
      </mesh>
    </>
  );
};

export const Goal: React.FC<{ shake?: number; t: number }> = ({ shake = 0, t }) => {
  const net = useMemo(() => {
    const make = (rx: number, ry: number) => {
      const tex = netTexture().clone();
      tex.wrapS = RepeatWrapping;
      tex.wrapT = RepeatWrapping;
      tex.repeat.set(rx, ry);
      tex.needsUpdate = true;
      return new MeshStandardMaterial({ map: tex, transparent: true, alphaTest: 0.3, side: 2, roughness: 1 });
    };
    return { back: make(30, 11), side: make(8, 11), top: make(30, 8) };
  }, []);
  const post = useMemo(() => plastic("#FFFFFF", { roughness: 0.3 }), []);
  const { halfWidth: W, height: H, depth: D, post: P } = GOAL;
  const bulge = shake * Math.sin(t * 1.6) * 0.8;
  return (
    <group>
      {[-1, 1].map((s) => (
        <mesh key={s} position={[0, H / 2, s * (W + P / 2)]} material={post} castShadow>
          <boxGeometry args={[P, H, P]} />
        </mesh>
      ))}
      <mesh position={[0, H + P / 2, 0]} material={post} castShadow>
        <boxGeometry args={[P, P, W * 2 + P * 2]} />
      </mesh>
      <mesh position={[D + bulge, H / 2, 0]} rotation={[0, Math.PI / 2, 0]} material={net.back}>
        <planeGeometry args={[W * 2, H]} />
      </mesh>
      {[-1, 1].map((s) => (
        <mesh key={s} position={[D / 2, H / 2, s * W]} material={net.side}>
          <planeGeometry args={[D, H]} />
        </mesh>
      ))}
      <mesh position={[D / 2, H, 0]} rotation={[-Math.PI / 2, 0, Math.PI / 2]} material={net.top}>
        <planeGeometry args={[W * 2, D]} />
      </mesh>
    </group>
  );
};

export const CornerFlag: React.FC<{ z: number; t: number }> = ({ z, t }) => (
  <group position={[-0.4, 0, z]}>
    <mesh position={[0, 2, 0]} castShadow>
      <boxGeometry args={[0.18, 4, 0.18]} />
      <meshStandardMaterial color="#F5F5F5" />
    </mesh>
    <mesh position={[-0.6, 3.55, 0]} rotation={[0, Math.sin(t * 0.2) * 0.25, 0]}>
      <boxGeometry args={[1.1, 0.8, 0.06]} />
      <meshStandardMaterial color="#FFDD33" />
    </mesh>
  </group>
);

/** Low-poly ball: a white icosahedron with a black dodecahedron poking through its faces. */
export const Ball: React.FC<{ position: [number, number, number]; spin: number }> = ({ position, spin }) => (
  <group position={position} rotation={[spin, spin * 0.7, 0]}>
    <mesh castShadow>
      <icosahedronGeometry args={[0.55, 0]} />
      <meshStandardMaterial color="#FFFFFF" flatShading roughness={0.35} />
    </mesh>
    <mesh>
      <dodecahedronGeometry args={[0.5, 0]} />
      <meshStandardMaterial color="#16161A" flatShading roughness={0.5} />
    </mesh>
  </group>
);

type Seat = { x: number; y: number; z: number; yaw: number; color: string; skin: string; phase: number };

const SKINS = ["#F2C9A0", "#E3AE7F", "#C98B5A", "#7A4A2E", "#F5D6B8"];
const rand = (i: number) => {
  const v = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return v - Math.floor(v);
};

/** Stepped stand: `rows` terraces rising away from the pitch, along a straight edge. */
const buildStand = (opts: {
  origin: [number, number];
  along: [number, number];
  out: [number, number];
  length: number;
  rows: number;
  palette: string[];
  seed: number;
}) => {
  const { origin, along, out, length, rows, palette, seed } = opts;
  const seats: Seat[] = [];
  const yaw = Math.atan2(-out[0], -out[1]);
  const step = 1.9;
  for (let r = 0; r < rows; r++) {
    for (let i = 0; i * step < length; i++) {
      const k = seed + r * 1000 + i;
      if (rand(k) < 0.06) continue; // a few empty seats
      const d = i * step + (r % 2) * 0.6;
      seats.push({
        x: origin[0] + along[0] * d + out[0] * (r * 2.6 + 1.6),
        z: origin[1] + along[1] * d + out[1] * (r * 2.6 + 1.6),
        y: 1 + r * 1.7,
        yaw,
        color: palette[Math.floor(rand(k + 7) * palette.length)],
        skin: SKINS[Math.floor(rand(k + 13) * SKINS.length)],
        phase: rand(k + 29) * Math.PI * 2,
      });
    }
  }
  return seats;
};

const Terraces: React.FC<{ origin: [number, number]; along: [number, number]; out: [number, number]; length: number; rows: number; color: string }> = ({
  origin,
  along,
  out,
  length,
  rows,
  color,
}) => {
  const yaw = Math.atan2(along[0], along[1]);
  const m = useMemo(() => plastic(color, { roughness: 0.7 }), [color]);
  return (
    <>
      {Array.from({ length: rows }, (_, r) => {
        const off = r * 2.6 + 1.6;
        return (
          <mesh
            key={r}
            material={m}
            receiveShadow
            position={[origin[0] + along[0] * (length / 2) + out[0] * off, (1 + r * 1.7) / 2 - 0.4, origin[1] + along[1] * (length / 2) + out[1] * off]}
            rotation={[0, yaw, 0]}
          >
            <boxGeometry args={[2.6, 1 + r * 1.7, length + 2]} />
          </mesh>
        );
      })}
      {/* back wall + roof with a strip of lights */}
      <mesh
        material={m}
        position={[origin[0] + along[0] * (length / 2) + out[0] * (rows * 2.6 + 2), rows * 1.7 + 6, origin[1] + along[1] * (length / 2) + out[1] * (rows * 2.6 + 2)]}
        rotation={[0, yaw, 0]}
      >
        <boxGeometry args={[1.5, rows * 1.7 + 14, length + 2]} />
      </mesh>
      <mesh
        position={[origin[0] + along[0] * (length / 2) + out[0] * (rows * 1.3 + 2), rows * 1.7 + 11, origin[1] + along[1] * (length / 2) + out[1] * (rows * 1.3 + 2)]}
        rotation={[0, yaw, 0]}
      >
        <boxGeometry args={[rows * 2.6 + 3, 0.8, length + 4]} />
        <meshStandardMaterial color="#1C2233" roughness={0.6} />
      </mesh>
      <mesh
        position={[origin[0] + along[0] * (length / 2) + out[0] * 1.2, rows * 1.7 + 10.4, origin[1] + along[1] * (length / 2) + out[1] * 1.2]}
        rotation={[0, yaw, 0]}
      >
        <boxGeometry args={[0.6, 0.5, length]} />
        <meshStandardMaterial color="#FFF6D8" emissive="#FFF2C2" emissiveIntensity={3} />
      </mesh>
    </>
  );
};

const crowdBody = new RoundedBoxGeometry(1.35, 1.5, 0.9, 2, 0.14);
const crowdHead = new RoundedBoxGeometry(0.8, 0.8, 0.8, 2, 0.16);

/** Instanced crowd of block fans. `excite` 0..1 scales how hard they jump. */
export const Crowd: React.FC<{ seats: Seat[]; t: number; excite: number }> = ({ seats, t, excite }) => {
  const bodies = useRef<InstancedMesh>(null);
  const heads = useRef<InstancedMesh>(null);
  const dummy = useMemo(() => new Object3D(), []);

  useLayoutEffect(() => {
    const b = bodies.current;
    const h = heads.current;
    if (!b || !h) return;
    const c = new Color();
    seats.forEach((s, i) => {
      b.setColorAt(i, c.set(s.color));
      h.setColorAt(i, c.set(s.skin));
    });
    if (b.instanceColor) b.instanceColor.needsUpdate = true;
    if (h.instanceColor) h.instanceColor.needsUpdate = true;
  }, [seats]);

  useLayoutEffect(() => {
    const b = bodies.current;
    const h = heads.current;
    if (!b || !h) return;
    seats.forEach((s, i) => {
      const speed = 0.18 + excite * 0.22;
      const jump = Math.max(0, Math.sin(t * speed + s.phase)) * (0.12 + excite * 0.9);
      dummy.position.set(s.x, s.y + 0.75 + jump, s.z);
      dummy.rotation.set(0, s.yaw, 0);
      dummy.updateMatrix();
      b.setMatrixAt(i, dummy.matrix);
      dummy.position.y += 1.2;
      dummy.updateMatrix();
      h.setMatrixAt(i, dummy.matrix);
    });
    b.instanceMatrix.needsUpdate = true;
    h.instanceMatrix.needsUpdate = true;
  }, [seats, t, excite, dummy]);

  return (
    <>
      <instancedMesh ref={bodies} args={[crowdBody, undefined, seats.length]} frustumCulled={false}>
        <meshStandardMaterial roughness={0.6} />
      </instancedMesh>
      <instancedMesh ref={heads} args={[crowdHead, undefined, seats.length]} frustumCulled={false}>
        <meshStandardMaterial roughness={0.6} />
      </instancedMesh>
    </>
  );
};

const Boards: React.FC = () => {
  const mats = useMemo(
    () => [
      new MeshStandardMaterial({ map: boardTexture("SEMIFINAL · 2019", "#C8102E", "#FFFFFF"), emissive: "#ffffff", emissiveIntensity: 0.25, emissiveMap: boardTexture("SEMIFINAL · 2019", "#C8102E", "#FFFFFF") }),
      new MeshStandardMaterial({ map: boardTexture("YNWA", "#111827", "#FFD23F"), emissive: "#ffffff", emissiveIntensity: 0.25, emissiveMap: boardTexture("YNWA", "#111827", "#FFD23F") }),
    ],
    [],
  );
  const boards: { p: [number, number, number]; r: number; m: number }[] = [];
  for (let z = -60; z <= 60; z += 20) boards.push({ p: [7, 0.7, z], r: -Math.PI / 2, m: Math.abs(z / 20) % 2 });
  for (const s of [-1, 1]) for (let x = -110; x <= -10; x += 20) boards.push({ p: [x, 0.7, s * 82], r: s > 0 ? Math.PI : 0, m: Math.abs(x / 20) % 2 });
  return (
    <>
      {boards.map((b, i) => (
        <mesh key={i} position={b.p} rotation={[0, b.r, 0]} material={mats[b.m]} castShadow>
          <boxGeometry args={[19.6, 1.4, 0.3]} />
        </mesh>
      ))}
    </>
  );
};

const Floodlight: React.FC<{ x: number; z: number }> = ({ x, z }) => (
  <group position={[x, 0, z]}>
    <mesh position={[0, 30, 0]}>
      <boxGeometry args={[1.6, 60, 1.6]} />
      <meshStandardMaterial color="#2A3142" />
    </mesh>
    <mesh position={[0, 61, 0]} rotation={[0, Math.atan2(-x - 50, -z), 0]}>
      <boxGeometry args={[9, 5, 1]} />
      <meshStandardMaterial color="#FFFBEA" emissive="#FFF6D0" emissiveIntensity={4} />
    </mesh>
  </group>
);

/** Whole stadium. `excite` drives the crowd; `palette` colours the home end. */
export const Stadium: React.FC<{ t: number; excite: number; palette: string[]; awayPalette: string[] }> = ({ t, excite, palette, awayPalette }) => {
  const seats = useMemo(
    () => [
      ...buildStand({ origin: [12, -96], along: [0, 1], out: [1, 0], length: 192, rows: 12, palette, seed: 1 }),
      ...buildStand({ origin: [-128, 88], along: [1, 0], out: [0, 1], length: 136, rows: 11, palette, seed: 2 }),
      ...buildStand({ origin: [-128, -88], along: [1, 0], out: [0, -1], length: 100, rows: 11, palette, seed: 3 }),
      ...buildStand({ origin: [-26, -88], along: [1, 0], out: [0, -1], length: 34, rows: 11, palette: awayPalette, seed: 4 }),
    ],
    [palette, awayPalette],
  );
  return (
    <>
      <Pitch />
      <Terraces origin={[12, -96]} along={[0, 1]} out={[1, 0]} length={192} rows={12} color="#8B1A24" />
      <Terraces origin={[-128, 88]} along={[1, 0]} out={[0, 1]} length={136} rows={11} color="#8B1A24" />
      <Terraces origin={[-128, -88]} along={[1, 0]} out={[0, -1]} length={136} rows={11} color="#8B1A24" />
      <Crowd seats={seats} t={t} excite={excite} />
      <Boards />
      <Floodlight x={40} z={110} />
      <Floodlight x={40} z={-110} />
      <Floodlight x={-150} z={110} />
      <Floodlight x={-150} z={-110} />
    </>
  );
};
