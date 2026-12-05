import React, { createContext, useContext } from "react";
import { AbsoluteFill } from "remotion";

/**
 * A tiny CSS-3D engine: real perspective, boxes and planes built from divs with
 * `transform-style: preserve-3d`. Chromium sorts the faces, so blocky
 * characters and buildings render as true 3D without WebGL.
 *
 * World units are CSS pixels. x → right, y → DOWN (ground is y = 0, things
 * stand at negative y), z → towards the camera.
 *
 * Never put opacity, filter or overflow on an element inside the 3D tree:
 * the browser flattens it and the depth sorting breaks.
 */

export type Cam = {
  /** Point the camera looks at. */
  x: number;
  y: number;
  z: number;
  /** Orbit around the target, degrees. 0 = looking along -z. */
  yaw: number;
  /** Positive = looking down. */
  pitch: number;
  /** Distance from the target; equal to `lens` means 1:1 scale at the target. */
  dist: number;
  /** CSS perspective, i.e. focal length. Lower = wider angle. */
  lens?: number;
};

const CamCtx = createContext<Cam>({ x: 0, y: 0, z: 0, yaw: 0, pitch: 0, dist: 1000 });
/** Accumulated yaw of all parent groups, so billboards can face the camera. */
const YawCtx = createContext(0);

export const useCam = () => useContext(CamCtx);

const P3: React.CSSProperties = {
  position: "absolute",
  left: 0,
  top: 0,
  width: 0,
  height: 0,
  transformStyle: "preserve-3d",
};

export const Stage3D: React.FC<{ cam: Cam; children: React.ReactNode }> = ({ cam, children }) => {
  const lens = cam.lens ?? 1500;
  return (
    <AbsoluteFill style={{ perspective: lens, perspectiveOrigin: "50% 50%" }}>
      <div
        style={{
          ...P3,
          left: "50%",
          top: "50%",
          transform: `translateZ(${lens - cam.dist}px) rotateX(${-cam.pitch}deg) rotateY(${cam.yaw}deg) translate3d(${-cam.x}px, ${-cam.y}px, ${-cam.z}px)`,
        }}
      >
        <CamCtx.Provider value={cam}>{children}</CamCtx.Provider>
      </div>
    </AbsoluteFill>
  );
};

/** Group: translate then rotate (yaw, pitch, roll) its children. */
export const G: React.FC<{
  x?: number;
  y?: number;
  z?: number;
  rx?: number;
  ry?: number;
  rz?: number;
  s?: number;
  name?: string;
  children: React.ReactNode;
}> = ({ x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, s = 1, name, children }) => {
  const parentYaw = useContext(YawCtx);
  return (
    <div
      data-name={name}
      style={{
        ...P3,
        transform: `translate3d(${x}px, ${y}px, ${z}px) rotateY(${ry}deg) rotateX(${rx}deg) rotateZ(${rz}deg) scale3d(${s}, ${s}, ${s})`,
      }}
    >
      <YawCtx.Provider value={parentYaw + ry}>{children}</YawCtx.Provider>
    </div>
  );
};

// ---------- colour helpers ----------

const hexToRgb = (hex: string) => {
  const h = hex.replace("#", "");
  const n = parseInt(h.length === 3 ? h.split("").map((c) => c + c).join("") : h, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
};

/** k < 1 darkens, k > 1 lightens (towards white). Also tints shadows slightly blue. */
export const shade = (hex: string, k: number) => {
  const [r, g, b] = hexToRgb(hex);
  if (k <= 1) {
    const f = (c: number, tint: number) => Math.round(c * k + tint * (1 - k) * 0.18);
    return `rgb(${f(r, 40)}, ${f(g, 50)}, ${f(b, 90)})`;
  }
  const t = k - 1;
  const f = (c: number) => Math.round(c + (255 - c) * t);
  return `rgb(${f(r)}, ${f(g)}, ${f(b)})`;
};

/** Fixed "sun" from top-front-left: each face gets its own brightness. */
const LIGHT = { top: 1.1, front: 1, left: 0.9, right: 0.78, back: 0.68, bottom: 0.55 };

type FaceName = keyof typeof LIGHT;

export type BoxProps = {
  w: number;
  h: number;
  d: number;
  color: string;
  x?: number;
  y?: number;
  z?: number;
  /** Per-face colour overrides (before shading). */
  colors?: Partial<Record<FaceName, string>>;
  /** Content drawn on a face (e.g. a face on the head, windows on a house). */
  content?: Partial<Record<FaceName, React.ReactNode>>;
  /** Faces not to render. Bottom is hidden by default. */
  hide?: FaceName[];
  radius?: number;
  /** Turn off the soft vertical gradient on side faces. */
  flat?: boolean;
  name?: string;
};

export const Box: React.FC<BoxProps> = ({
  w,
  h,
  d,
  color,
  x = 0,
  y = 0,
  z = 0,
  colors = {},
  content = {},
  hide = ["bottom"],
  radius = 0,
  flat = false,
  name,
}) => {
  const faces: { n: FaceName; fw: number; fh: number; t: string }[] = [
    { n: "front", fw: w, fh: h, t: `translateZ(${d / 2}px)` },
    { n: "back", fw: w, fh: h, t: `rotateY(180deg) translateZ(${d / 2}px)` },
    { n: "right", fw: d, fh: h, t: `rotateY(90deg) translateZ(${w / 2}px)` },
    { n: "left", fw: d, fh: h, t: `rotateY(-90deg) translateZ(${w / 2}px)` },
    { n: "top", fw: w, fh: d, t: `rotateX(90deg) translateZ(${h / 2}px)` },
    { n: "bottom", fw: w, fh: d, t: `rotateX(-90deg) translateZ(${h / 2}px)` },
  ];
  return (
    <div data-name={name} style={{ ...P3, transform: `translate3d(${x}px, ${y}px, ${z}px)` }}>
      {faces
        .filter((f) => !hide.includes(f.n))
        .map((f) => {
          const base = colors[f.n] ?? color;
          const k = LIGHT[f.n];
          const vertical = f.n !== "top" && f.n !== "bottom";
          return (
            <div
              key={f.n}
              style={{
                position: "absolute",
                left: -f.fw / 2,
                top: -f.fh / 2,
                width: f.fw,
                height: f.fh,
                transform: f.t,
                backfaceVisibility: "hidden",
                borderRadius: radius,
                background:
                  vertical && !flat
                    ? `linear-gradient(to bottom, ${shade(base, k * 1.04)}, ${shade(base, k * 0.94)})`
                    : shade(base, k),
                // Hairline outline hides seams between faces.
                boxShadow: `inset 0 0 0 1px ${shade(base, k * 0.9)}`,
              }}
            >
              {content[f.n]}
            </div>
          );
        })}
    </div>
  );
};

/** A flat horizontal plane facing up (ground, rugs, shadows), centred at x/z. */
export const Floor: React.FC<{
  w: number;
  d: number;
  x?: number;
  y?: number;
  z?: number;
  style: React.CSSProperties;
  children?: React.ReactNode;
}> = ({ w, d, x = 0, y = 0, z = 0, style, children }) => (
  <div
    style={{
      position: "absolute",
      left: -w / 2,
      top: -d / 2,
      width: w,
      height: d,
      transform: `translate3d(${x}px, ${y}px, ${z}px) rotateX(90deg)`,
      ...style,
    }}
  >
    {children}
  </div>
);

/** A vertical plane facing +z (signs, gables, water jets). */
export const Wall: React.FC<{
  w: number;
  h: number;
  x?: number;
  y?: number;
  z?: number;
  ry?: number;
  style: React.CSSProperties;
  children?: React.ReactNode;
  twoSided?: boolean;
}> = ({ w, h, x = 0, y = 0, z = 0, ry = 0, style, children, twoSided }) => (
  <div
    style={{
      position: "absolute",
      left: -w / 2,
      top: -h / 2,
      width: w,
      height: h,
      transform: `translate3d(${x}px, ${y}px, ${z}px) rotateY(${ry}deg)`,
      backfaceVisibility: twoSided ? "visible" : "hidden",
      ...style,
    }}
  >
    {children}
  </div>
);

/** Content that always faces the camera (counters, hearts), centred on its point. */
export const Billboard: React.FC<{ x?: number; y?: number; z?: number; children: React.ReactNode }> = ({
  x = 0,
  y = 0,
  z = 0,
  children,
}) => {
  const cam = useCam();
  const yaw = useContext(YawCtx);
  return (
    <div
      style={{
        ...P3,
        transform: `translate3d(${x}px, ${y}px, ${z}px) rotateY(${-(yaw + cam.yaw)}deg) rotateX(${cam.pitch}deg)`,
      }}
    >
      <div style={{ position: "absolute", left: 0, top: 0, transform: "translate(-50%, -50%)" }}>{children}</div>
    </div>
  );
};
