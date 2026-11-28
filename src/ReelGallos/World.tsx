import React, { useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";

export const PITCH_W = 40;
export const PITCH_L = 64;
export const GOAL_W = 8;
export const GOAL_H = 2.8;

const rand = (seed: number) => {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
};

const pitchTexture = (() => {
  let tex: THREE.CanvasTexture | null = null;
  return () => {
    if (tex) return tex;
    const ppu = 32;
    const c = document.createElement("canvas");
    c.width = PITCH_W * ppu;
    c.height = PITCH_L * ppu;
    const g = c.getContext("2d")!;
    const stripes = 12;
    for (let i = 0; i < stripes; i++) {
      g.fillStyle = i % 2 ? "#3FA34D" : "#4CB55A";
      g.fillRect(0, (i * c.height) / stripes, c.width, c.height / stripes + 1);
    }
    g.strokeStyle = "rgba(255,255,255,0.92)";
    g.lineWidth = 0.18 * ppu;
    const m = 1.5 * ppu;
    g.strokeRect(m, m, c.width - 2 * m, c.height - 2 * m);
    g.beginPath();
    g.moveTo(m, c.height / 2);
    g.lineTo(c.width - m, c.height / 2);
    g.stroke();
    g.beginPath();
    g.arc(c.width / 2, c.height / 2, 5 * ppu, 0, Math.PI * 2);
    g.stroke();
    for (const top of [true, false]) {
      const y0 = top ? m : c.height - m;
      const dir = top ? 1 : -1;
      const bw = 22 * ppu;
      const bd = 9 * ppu;
      g.strokeRect((c.width - bw) / 2, top ? y0 : y0 - bd, bw, bd);
      const sw = 11 * ppu;
      const sd = 3.5 * ppu;
      g.strokeRect((c.width - sw) / 2, top ? y0 : y0 - sd, sw, sd);
      g.beginPath();
      g.arc(c.width / 2, y0 + dir * 6.5 * ppu, 0.25 * ppu, 0, Math.PI * 2);
      g.fillStyle = "white";
      g.fill();
    }
    tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 8;
    return tex;
  };
})();

export const Pitch: React.FC = () => {
  const tex = useMemo(() => pitchTexture(), []);
  return (
    <>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.01, 0]}>
        <planeGeometry args={[220, 220]} />
        <meshStandardMaterial color="#2F7E3B" roughness={1} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[PITCH_W, PITCH_L]} />
        <meshStandardMaterial map={tex} roughness={0.95} />
      </mesh>
    </>
  );
};

/** Goal on the line z, opening towards the pitch centre. bulge pushes the net back. */
export const Goal: React.FC<{ z: number; bulge?: number; bulgeX?: number; bulgeY?: number }> = ({ z, bulge = 0, bulgeX = 0, bulgeY = 1.4 }) => {
  const dir = z < 0 ? -1 : 1;
  const depth = 2.2;
  const backGeo = useMemo(() => {
    const g = new THREE.PlaneGeometry(GOAL_W, GOAL_H, 32, 12);
    const p = g.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < p.count; i++) {
      // plane is turned 180deg, so local -x is world +x and +z pushes outwards
      const d = Math.hypot(-p.getX(i) - bulgeX, p.getY(i) - (bulgeY - GOAL_H / 2));
      p.setZ(i, bulge * Math.exp(-(d * d) / 2.2));
    }
    return g;
  }, [bulge, bulgeX, bulgeY]);
  const post = "#F5F5F5";
  const netMat = <meshBasicMaterial color="#FFFFFF" wireframe transparent opacity={0.55} />;
  return (
    <group position={[0, 0, z]} rotation={[0, dir < 0 ? 0 : Math.PI, 0]}>
      {[-GOAL_W / 2, GOAL_W / 2].map((x) => (
        <mesh key={x} position={[x, GOAL_H / 2, 0]}>
          <cylinderGeometry args={[0.1, 0.1, GOAL_H, 12]} />
          <meshStandardMaterial color={post} roughness={0.3} />
        </mesh>
      ))}
      <mesh position={[0, GOAL_H, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.1, 0.1, GOAL_W + 0.2, 12]} />
        <meshStandardMaterial color={post} roughness={0.3} />
      </mesh>
      {/* back net */}
      <mesh position={[0, GOAL_H / 2, -depth]} rotation={[0, Math.PI, 0]} geometry={backGeo}>
        {netMat}
      </mesh>
      {/* roof + sides */}
      <mesh position={[0, GOAL_H, -depth / 2]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[GOAL_W, depth, 32, 8]} />
        {netMat}
      </mesh>
      {[-GOAL_W / 2, GOAL_W / 2].map((x) => (
        <mesh key={x} position={[x, GOAL_H / 2, -depth / 2]} rotation={[0, Math.PI / 2, 0]}>
          <planeGeometry args={[depth, GOAL_H, 8, 12]} />
          {netMat}
        </mesh>
      ))}
    </group>
  );
};

const CROWD_COLORS = ["#8E1F27", "#A3232C", "#7A1C22", "#2A3A7A", "#1F2A26", "#55306E", "#2F6A40", "#9C8A2E", "#3A3A46"];

/** A grandstand of toy fans. Built along x, facing +z, at the given transform. */
export const Stand: React.FC<{
  position: [number, number, number];
  rotY?: number;
  length?: number;
  rows?: number;
  seed?: number;
  frame?: number;
  excite?: number;
}> = ({ position, rotY = 0, length = 40, rows = 7, seed = 7, frame = 0, excite = 0 }) => {
  const bodies = useRef<THREE.InstancedMesh>(null);
  const heads = useRef<THREE.InstancedMesh>(null);
  const spots = useMemo(() => {
    const r = rand(seed);
    const out: { x: number; y: number; z: number; c: string; ph: number }[] = [];
    for (let row = 0; row < rows; row++) {
      for (let x = -length / 2; x < length / 2; x += 1.15) {
        if (r() < 0.12) continue;
        out.push({ x: x + r() * 0.3, y: 0.55 + row * 0.75, z: -row * 1.1, c: CROWD_COLORS[Math.floor(r() * CROWD_COLORS.length)], ph: r() * 6 });
      }
    }
    return out;
  }, [length, rows, seed]);
  useLayoutEffect(() => {
    const m = new THREE.Matrix4();
    const col = new THREE.Color();
    spots.forEach((s, i) => {
      const hop = excite * Math.max(0, Math.sin(frame * 0.45 + s.ph)) * 0.35;
      m.makeScale(1, 1, 1).setPosition(s.x, s.y + hop + 0.5, s.z);
      bodies.current?.setMatrixAt(i, m);
      bodies.current?.setColorAt(i, col.set(s.c));
      m.makeScale(1, 1, 1).setPosition(s.x, s.y + hop + 1.15, s.z);
      heads.current?.setMatrixAt(i, m);
      heads.current?.setColorAt(i, col.set(i % 5 === 0 ? "#B98A67" : i % 3 ? "#3A2A22" : "#E8C1A0"));
    });
    for (const im of [bodies.current, heads.current]) {
      if (!im) continue;
      im.instanceMatrix.needsUpdate = true;
      if (im.instanceColor) im.instanceColor.needsUpdate = true;
    }
  }, [spots, frame, excite]);
  return (
    <group position={position} rotation={[0, rotY, 0]}>
      {Array.from({ length: rows }).map((_, row) => (
        <mesh key={row} position={[0, row * 0.75 + 0.25, -row * 1.1]}>
          <boxGeometry args={[length + 1, 0.5, 1.1]} />
          <meshStandardMaterial color={row % 2 ? "#232845" : "#2B3152"} roughness={0.9} />
        </mesh>
      ))}
      <mesh position={[0, rows * 0.75 + 1.5, -rows * 1.1 - 0.5]}>
        <boxGeometry args={[length + 1, 3, 0.6]} />
        <meshStandardMaterial color="#151935" roughness={1} />
      </mesh>
      <instancedMesh ref={bodies} args={[undefined, undefined, spots.length]}>
        <capsuleGeometry args={[0.2, 0.6, 4, 8]} />
        <meshStandardMaterial roughness={0.7} />
      </instancedMesh>
      <instancedMesh ref={heads} args={[undefined, undefined, spots.length]}>
        <sphereGeometry args={[0.19, 10, 8]} />
        <meshStandardMaterial roughness={0.8} />
      </instancedMesh>
    </group>
  );
};

const glowTexture = (() => {
  let tex: THREE.CanvasTexture | null = null;
  return () => {
    if (tex) return tex;
    const c = document.createElement("canvas");
    c.width = c.height = 128;
    const g = c.getContext("2d")!;
    const grd = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    grd.addColorStop(0, "rgba(255,255,255,1)");
    grd.addColorStop(0.25, "rgba(255,250,230,0.55)");
    grd.addColorStop(1, "rgba(255,250,230,0)");
    g.fillStyle = grd;
    g.fillRect(0, 0, 128, 128);
    tex = new THREE.CanvasTexture(c);
    return tex;
  };
})();

export const Floodlight: React.FC<{ position: [number, number, number] }> = ({ position }) => {
  const tex = useMemo(() => glowTexture(), []);
  return (
    <group position={position}>
      <mesh position={[0, 9, 0]}>
        <cylinderGeometry args={[0.18, 0.25, 18, 8]} />
        <meshStandardMaterial color="#3A3F55" />
      </mesh>
      <mesh position={[0, 18.5, 0]}>
        <boxGeometry args={[3, 1.8, 0.4]} />
        <meshStandardMaterial color="#FFFFFF" emissive="#FFFFFF" emissiveIntensity={2} />
      </mesh>
      <sprite position={[0, 18.5, 0.5]} scale={[14, 14, 1]}>
        <spriteMaterial map={tex} transparent depthWrite={false} blending={THREE.AdditiveBlending} opacity={0.85} />
      </sprite>
    </group>
  );
};

export const Tree: React.FC<{ position: [number, number, number]; s?: number }> = ({ position, s = 1 }) => (
  <group position={position} scale={s}>
    <mesh position={[0, 0.6, 0]}>
      <cylinderGeometry args={[0.25, 0.3, 1.2, 6]} />
      <meshStandardMaterial color="#4A2E1E" />
    </mesh>
    {[0, 1, 2].map((i) => (
      <mesh key={i} position={[0, 2 + i * 1.5, 0]}>
        <coneGeometry args={[2.4 - i * 0.6, 2.6, 7]} />
        <meshStandardMaterial color={i % 2 ? "#1F6B3A" : "#24773F"} roughness={0.9} flatShading />
      </mesh>
    ))}
  </group>
);

/** Trees behind both goals, floodlights in the corners, stands on the long sides. */
export const Stadium: React.FC<{ frame?: number; excite?: number; trees?: boolean }> = ({ frame = 0, excite = 0, trees = true }) => {
  const treeSpots = useMemo(() => {
    const r = rand(99);
    const out: [number, number, number, number][] = [];
    for (const zs of [-1, 1]) {
      for (let x = -34; x <= 34; x += 3.2) {
        out.push([x + r() * 1.5, 0, zs * (PITCH_L / 2 + 7 + r() * 5), 0.9 + r() * 0.7]);
      }
    }
    return out;
  }, []);
  return (
    <>
      <Pitch />
      <Stand position={[-PITCH_W / 2 - 4, 0, 0]} rotY={Math.PI / 2} length={70} seed={3} frame={frame} excite={excite} />
      <Stand position={[PITCH_W / 2 + 4, 0, 0]} rotY={-Math.PI / 2} length={70} seed={11} frame={frame} excite={excite} />
      {trees && treeSpots.map(([x, y, z, s], i) => <Tree key={i} position={[x, y, z]} s={s} />)}
      {[
        [-26, 0, -38],
        [26, 0, -38],
        [-26, 0, 38],
        [26, 0, 38],
      ].map((p, i) => (
        <Floodlight key={i} position={p as [number, number, number]} />
      ))}
    </>
  );
};

export const Lights: React.FC<{ dim?: number; warm?: boolean }> = ({ dim = 1, warm }) => (
  <>
    <hemisphereLight args={[warm ? "#FFD9C2" : "#DCE6FF", "#2B4A2E", 1.1 * dim]} />
    <directionalLight position={[8, 20, 12]} intensity={2.2 * dim} color={warm ? "#FFE2C4" : "#FFF6E8"} />
    <directionalLight position={[-10, 12, -8]} intensity={0.8 * dim} color="#BFD0FF" />
    <ambientLight intensity={0.35 * dim} />
  </>
);
