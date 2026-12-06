import { useThree } from "@react-three/fiber";
import React, { useLayoutEffect, useMemo } from "react";
import * as THREE from "three";

/** Piezas de plástico estilo "juego de bloques": todo es una Part. */
export type V3 = [number, number, number];

export type PartSpec = {
  p: V3; // centro
  s: V3; // tamaño (en cilindro/esfera: s[0] = diámetro, s[1] = alto)
  c: string;
  geo?: "box" | "cyl" | "sphere" | "pyramid" | "cone";
  r?: V3;
  emissive?: string;
  key?: string;
};

export const rnd = (seed: number) => {
  const s = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
  return s - Math.floor(s);
};

export const PartMesh: React.FC<{ part: PartSpec; opacity?: number; shadow?: boolean }> = ({ part, opacity = 1, shadow = true }) => {
  const { p, s, c, geo = "box", r = [0, 0, 0], emissive } = part;
  let g: React.ReactNode;
  if (geo === "cyl") g = <cylinderGeometry args={[s[0] / 2, s[0] / 2, s[1], 28]} />;
  else if (geo === "sphere") g = <sphereGeometry args={[s[0] / 2, 28, 20]} />;
  else if (geo === "pyramid") g = <coneGeometry args={[s[0] / Math.SQRT2, s[1], 4, 1]} />;
  else if (geo === "cone") g = <cylinderGeometry args={[s[0] / 2, s[2] / 2, s[1], 24]} />;
  else g = <boxGeometry args={s} />;
  const rot: V3 = geo === "pyramid" ? [r[0], r[1] + Math.PI / 4, r[2]] : r;
  return (
    <mesh position={p} rotation={rot} castShadow={shadow} receiveShadow>
      {g}
      <meshStandardMaterial
        color={c}
        roughness={0.45}
        metalness={0.02}
        emissive={emissive ?? "#000000"}
        emissiveIntensity={emissive ? 1.4 : 0}
        transparent={opacity < 1}
        opacity={opacity}
      />
    </mesh>
  );
};

/** Dibuja piezas; con t > 0 salen volando (explosión determinista). */
export const Parts: React.FC<{ parts: PartSpec[]; explode?: number; seed?: number; power?: number }> = ({ parts, explode = 0, seed = 1, power = 1 }) => (
  <>
    {parts.map((pt, i) => {
      if (explode <= 0) return <PartMesh key={pt.key ?? i} part={pt} />;
      const t = explode;
      const vx = (rnd(seed + i * 3.1) - 0.5) * 50 * power;
      const vz = (rnd(seed + i * 7.7) - 0.5) * 50 * power;
      const vy = (18 + rnd(seed + i * 1.3) * 30) * power;
      const spin = (rnd(seed + i * 5.3) - 0.5) * 12;
      const y = pt.p[1] + vy * t - 60 * t * t;
      const moved: PartSpec = {
        ...pt,
        p: [pt.p[0] + vx * t, y, pt.p[2] + vz * t],
        r: [(pt.r?.[0] ?? 0) + spin * t, (pt.r?.[1] ?? 0) + spin * t * 0.7, (pt.r?.[2] ?? 0) + spin * t * 0.4],
      };
      const op = Math.max(0, 1 - Math.max(0, t - 0.55) * 2.6);
      if (op <= 0) return null;
      return <PartMesh key={pt.key ?? i} part={moved} opacity={op} />;
    })}
  </>
);

export type CamSpec = { pos: V3; look: V3; fov?: number };

/** Coloca la cámara de la escena (siempre a partir del frame actual). */
export const Rig: React.FC<{ cam: CamSpec; shake?: [number, number] }> = ({ cam, shake = [0, 0] }) => {
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  useLayoutEffect(() => {
    camera.position.set(cam.pos[0] + shake[0], cam.pos[1] + shake[1], cam.pos[2]);
    camera.fov = cam.fov ?? 45;
    camera.near = 0.5;
    camera.far = 600;
    camera.updateProjectionMatrix();
    camera.lookAt(cam.look[0] + shake[0] * 0.5, cam.look[1] + shake[1] * 0.5, cam.look[2]);
    camera.updateMatrixWorld();
  });
  return null;
};

const projector = new THREE.PerspectiveCamera(45, 1080 / 1920, 0.5, 600);
/** Punto 3D → píxel en el video 1080x1920 con la misma cámara. */
export const toScreen = (cam: CamSpec, p: V3): [number, number] => {
  projector.fov = cam.fov ?? 45;
  projector.updateProjectionMatrix();
  projector.position.set(...cam.pos);
  projector.lookAt(...cam.look);
  projector.updateMatrixWorld();
  const v = new THREE.Vector3(...p).project(projector);
  return [(v.x * 0.5 + 0.5) * 1080, (-v.y * 0.5 + 0.5) * 1920];
};

/** Iluminación + cielo. */
export const Lights: React.FC<{ sky: string; ground?: string; sun?: string; sunI?: number; fog?: boolean; background?: boolean }> = ({
  sky,
  ground = "#5a7a3a",
  sun = "#FFFFFF",
  sunI = 2.2,
  fog = true,
  background = true,
}) => (
  <>
    {background ? <color attach="background" args={[sky]} /> : null}
    {fog ? <fog attach="fog" args={[sky, 110, 260]} /> : null}
    <hemisphereLight args={[sky, ground, 1.3]} />
    <ambientLight intensity={0.35} />
    <directionalLight
      position={[45, 80, 55]}
      intensity={sunI}
      color={sun}
      castShadow
      shadow-mapSize-width={2048}
      shadow-mapSize-height={2048}
      shadow-camera-left={-80}
      shadow-camera-right={80}
      shadow-camera-top={80}
      shadow-camera-bottom={-80}
      shadow-camera-near={1}
      shadow-camera-far={250}
      shadow-bias={-0.0005}
    />
  </>
);

/** Textura de "studs" (botoncitos) para la base, creada una vez. */
export const useStudTexture = (base: string) =>
  useMemo(() => {
    const cv = document.createElement("canvas");
    cv.width = 128;
    cv.height = 128;
    const ctx = cv.getContext("2d")!;
    ctx.fillStyle = base;
    ctx.fillRect(0, 0, 128, 128);
    for (const [x, y] of [
      [32, 32],
      [96, 32],
      [32, 96],
      [96, 96],
    ]) {
      ctx.fillStyle = "rgba(0,0,0,0.13)";
      ctx.beginPath();
      ctx.arc(x + 3, y + 4, 19, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "rgba(255,255,255,0.16)";
      ctx.beginPath();
      ctx.arc(x, y, 18, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.strokeStyle = "rgba(0,0,0,0.06)";
    ctx.lineWidth = 3;
    ctx.strokeRect(0, 0, 128, 128);
    const t = new THREE.CanvasTexture(cv);
    t.wrapS = THREE.RepeatWrapping;
    t.wrapT = THREE.RepeatWrapping;
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 8;
    return t;
  }, [base]);

/** Plano con texto (cartel, reloj), textura estática. */
export const TextPlane: React.FC<{ text: string; w: number; h: number; p: V3; r?: V3; bg: string; fg: string; font?: string }> = ({
  text,
  w,
  h,
  p,
  r = [0, 0, 0],
  bg,
  fg,
  font = "bold 120px sans-serif",
}) => {
  const tex = useMemo(() => {
    const cv = document.createElement("canvas");
    cv.width = 512;
    cv.height = Math.round((512 * h) / w);
    const ctx = cv.getContext("2d")!;
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, cv.width, cv.height);
    ctx.fillStyle = fg;
    ctx.font = font;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(text, cv.width / 2, cv.height / 2 + 6, cv.width - 30);
    const t = new THREE.CanvasTexture(cv);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }, [text, w, h, bg, fg, font]);
  return (
    <mesh position={p} rotation={r}>
      <planeGeometry args={[w, h]} />
      <meshStandardMaterial map={tex} roughness={0.6} />
    </mesh>
  );
};
