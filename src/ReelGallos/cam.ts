import { useThree } from "@react-three/fiber";
import { interpolate } from "remotion";
import * as THREE from "three";

export type V3 = [number, number, number];
export type Cam = { pos: V3; look: V3; fov: number };

export const W = 1080;
export const H = 1920;

const tmp = new THREE.PerspectiveCamera(50, W / H, 0.1, 400);

const apply = (c: THREE.PerspectiveCamera, cam: Cam) => {
  c.fov = cam.fov;
  c.aspect = W / H;
  c.near = 0.1;
  c.far = 400;
  c.position.set(...cam.pos);
  c.lookAt(...cam.look);
  c.updateProjectionMatrix();
  c.updateMatrixWorld(true);
};

/** Sets the R3F default camera during render, so every frame is deterministic. */
export const Rig: React.FC<{ cam: Cam }> = ({ cam }) => {
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  apply(camera, cam);
  return null;
};

/** World point -> screen pixels (for HTML name tags over 3D players). */
export const project = (cam: Cam, p: V3): { x: number; y: number; visible: boolean } => {
  apply(tmp, cam);
  const v = new THREE.Vector3(...p).project(tmp);
  return { x: ((v.x + 1) / 2) * W, y: ((1 - v.y) / 2) * H, visible: v.z < 1 };
};

const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const mixV = (a: V3, b: V3, t: number): V3 => [mix(a[0], b[0], t), mix(a[1], b[1], t), mix(a[2], b[2], t)];

/** Smooth camera move between two shots over [f0, f1]. */
export const camMove = (frame: number, f0: number, f1: number, a: Cam, b: Cam): Cam => {
  const t = interpolate(frame, [f0, f1], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const e = t * t * (3 - 2 * t);
  return { pos: mixV(a.pos, b.pos, e), look: mixV(a.look, b.look, e), fov: mix(a.fov, b.fov, e) };
};

export const shake = (cam: Cam, frame: number, at: number, amount = 0.25, len = 14): Cam => {
  const k = frame - at;
  if (k < 0 || k > len) return cam;
  const s = amount * (1 - k / len);
  return {
    ...cam,
    pos: [cam.pos[0] + Math.sin(k * 2.7) * s, cam.pos[1] + Math.cos(k * 3.3) * s, cam.pos[2]],
  };
};

export const lerp3 = mixV;
