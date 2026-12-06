import React from "react";
import { useCurrentFrame } from "remotion";
import { PartMesh, Parts, PartSpec, rnd, TextPlane, useStudTexture, V3 } from "./engine";

type HouseOpts = { tall?: boolean; fence?: boolean; shutter?: string };

/** Ventana con marco blanco, postigos y macetero con flores. */
const windowParts = (x: number, y: number, z: number, shutter: string, flowers: string[]): PartSpec[] => [
  { p: [x, y, z], s: [2.4, 2.2, 0.3], c: "#9FD8FF" },
  { p: [x, y + 1.2, z + 0.1], s: [2.9, 0.3, 0.4], c: "#FFFFFF" },
  { p: [x, y - 1.2, z + 0.1], s: [2.9, 0.3, 0.4], c: "#FFFFFF" },
  { p: [x, y, z + 0.12], s: [0.18, 2.2, 0.3], c: "#FFFFFF" },
  { p: [x - 1.75, y, z + 0.05], s: [0.9, 2.5, 0.25], c: shutter },
  { p: [x + 1.75, y, z + 0.05], s: [0.9, 2.5, 0.25], c: shutter },
  { p: [x, y - 1.75, z + 0.45], s: [2.6, 0.6, 0.8], c: "#8A5A36" },
  ...flowers.map((c, i): PartSpec => ({ p: [x - 0.9 + i * 0.6, y - 1.25, z + 0.45], s: [0.55, 0.55, 0.55], c, geo: "sphere" })),
];

export const houseParts = (wall: string, roof: string, o: HouseOpts = {}): PartSpec[] => {
  const H = o.tall ? 13 : 8;
  const sh = o.shutter ?? "#3F7FD1";
  const fl = ["#FF5A7A", "#FFD93B", "#FF8A3D", "#E0303A"];
  const parts: PartSpec[] = [
    { p: [0, H / 2, 0], s: [12, H, 10], c: wall },
    { p: [0, 0.4, 0], s: [12.6, 0.8, 10.6], c: "#8E949C" },
    // esquinas de madera
    { p: [-5.9, H / 2, 4.9], s: [0.6, H, 0.6], c: "#C9A27A" },
    { p: [5.9, H / 2, 4.9], s: [0.6, H, 0.6], c: "#C9A27A" },
    // puerta, picaporte, escalón y toldo
    { p: [0, 2.4, 5.05], s: [2.6, 4.4, 0.3], c: "#7A4A2B" },
    { p: [0, 2.4, 5.2], s: [2.2, 0.15, 0.1], c: "#5A3620" },
    { p: [0.8, 2.4, 5.3], s: [0.3, 0.3, 0.2], c: "#F2C94C" },
    { p: [0, 0.3, 6.1], s: [3.8, 0.6, 1.8], c: "#A6ACB4" },
    { p: [0, 5.2, 6.0], s: [4.4, 0.35, 2.2], c: roof, r: [0.25, 0, 0] },
    ...windowParts(-3.8, 5, 5.05, sh, fl),
    ...windowParts(3.8, 5, 5.05, sh, fl.slice().reverse()),
    { p: [6.05, 5, 0], s: [0.3, 2.2, 2.8], c: "#9FD8FF" },
    { p: [6.15, 6.2, 0], s: [0.4, 0.3, 3.2], c: "#FFFFFF" },
    // techo
    { p: [0, H + 0.6, 0], s: [13.4, 1.2, 11.4], c: roof },
    { p: [0, H + 3.4, 0], s: [13.4, 4.6, 11.4], c: roof, geo: "pyramid" },
    { p: [3.8, H + 3, -2], s: [1.4, 4, 1.4], c: "#9A6B53" },
    { p: [3.8, H + 5.1, -2], s: [1.8, 0.4, 1.8], c: "#7A5040" },
    // buzón, barril y cajas
    { p: [-5, 1.2, 8.5], s: [0.25, 2.4, 0.25], c: "#6B4A2B" },
    { p: [-5, 2.6, 8.5], s: [0.8, 0.7, 1.2], c: "#E0303A" },
    { p: [7.3, 1.1, 3.2], s: [1.6, 2.2, 0], c: "#8A5A36", geo: "cyl" },
    { p: [7.3, 1.6, 3.2], s: [1.7, 0.2, 0], c: "#5B5F66", geo: "cyl" },
    { p: [7.4, 0.6, 0.8], s: [1.2, 1.2, 1.2], c: "#C99A5B" },
    { p: [7.3, 1.6, 0.9], s: [0.9, 0.8, 0.9], c: "#B8874A", r: [0, 0.4, 0] },
    // arbustos laterales
    { p: [-7.2, 0.9, 3], s: [1.8, 1.8, 1.8], c: "#2F8F3A", geo: "sphere" },
    { p: [-7.2, 0.8, -1], s: [1.6, 1.6, 1.6], c: "#3BA548", geo: "sphere" },
  ];
  if (o.tall) {
    parts.push(...windowParts(-3.8, 10, 5.05, sh, fl), ...windowParts(3.8, 10, 5.05, sh, fl));
    parts.push({ p: [0, 8.2, 5.2], s: [12.2, 0.4, 0.6], c: "#C9A27A" });
  }
  if (o.fence) {
    for (let x = -7; x <= 7; x += 1.4) {
      if (Math.abs(x) < 2.2) continue;
      parts.push({ p: [x, 1.1, 10], s: [0.35, 2.2, 0.35], c: "#FFFFFF" });
    }
    parts.push({ p: [-4.6, 1.5, 10], s: [5, 0.3, 0.2], c: "#FFFFFF" }, { p: [4.6, 1.5, 10], s: [5, 0.3, 0.2], c: "#FFFFFF" });
  }
  return parts;
};

export type HouseDef = { id: string; p: V3; rotY: number; wall: string; roof: string; opts?: HouseOpts };

export const HOUSES: HouseDef[] = [
  { id: "a", p: [-24, 0, -12], rotY: 0.5, wall: "#F3E3C3", roof: "#D2483D", opts: { tall: true, shutter: "#2E9E6A" } },
  { id: "b", p: [24, 0, -10], rotY: -0.5, wall: "#F7EFD9", roof: "#3F7FD1", opts: { shutter: "#D2483D", fence: true } },
  { id: "c", p: [-25, 0, 13], rotY: 0.9, wall: "#EBD2A8", roof: "#8C5BD6", opts: { fence: true, shutter: "#FFFFFF" } },
  { id: "d", p: [25, 0, 12], rotY: -0.9, wall: "#F3E3C3", roof: "#E39A2D", opts: { tall: true, shutter: "#3F7FD1" } },
  { id: "e", p: [42, 0, -12], rotY: -1.2, wall: "#E7F0F7", roof: "#2D6E9E", opts: { shutter: "#E39A2D" } },
  { id: "f", p: [-42, 0, -6], rotY: 1.2, wall: "#F6E0E0", roof: "#B8445A", opts: { tall: true, shutter: "#5B5F66" } },
  { id: "g", p: [-34, 0, 32], rotY: 0.7, wall: "#FFF7E0", roof: "#C2622D", opts: { fence: true, shutter: "#2E9E6A" } },
  { id: "yo", p: [15, 0, 32], rotY: -0.35, wall: "#FFF1D6", roof: "#2E9E6A", opts: { fence: true, shutter: "#E0303A" } },
];

/** Árboles: algunos dentro del pueblo y un bosque alrededor (sin tapar las cámaras del frente). */
const TREES: [number, number, number][] = (() => {
  const t: [number, number, number][] = [
    [-36, -26, 1],
    [36, -26, 1],
    [-14, 36, 0.9],
    [34, 30, 1],
    [12, -36, 1],
    [-12, -42, 1.1],
    [30, -38, 0.9],
    [-30, -40, 1],
  ];
  for (let i = 0; i < 40; i++) {
    const a = (i / 40) * Math.PI * 2;
    const r = 58 + (i % 3) * 5;
    const x = Math.sin(a) * r;
    const z = Math.cos(a) * r;
    if (z > 38 && Math.abs(x) < 40) continue;
    t.push([x, z, 0.9 + (i % 4) * 0.15]);
  }
  return t;
})();

export const Tree: React.FC<{ p: V3; s?: number; pine?: boolean }> = ({ p, s = 1, pine }) =>
  pine ? (
    <group position={p} scale={s}>
      <PartMesh part={{ p: [0, 2, 0], s: [1.4, 4, 0], c: "#6B4428", geo: "cyl" }} />
      <PartMesh part={{ p: [0, 6, 0], s: [0, 6, 7], c: "#1F7A3A", geo: "cone" }} />
      <PartMesh part={{ p: [0, 9.5, 0], s: [0, 5, 5], c: "#268C42", geo: "cone" }} />
      <PartMesh part={{ p: [0, 12.5, 0], s: [0, 4, 3], c: "#2EA04C", geo: "cone" }} />
    </group>
  ) : (
    <group position={p} scale={s}>
      <PartMesh part={{ p: [0, 3, 0], s: [1.6, 6, 0], c: "#7B4E2C", geo: "cyl" }} />
      <PartMesh part={{ p: [0, 8, 0], s: [7, 7, 7], c: "#2F9A3E", geo: "sphere" }} />
      <PartMesh part={{ p: [1.4, 10.6, 0.6], s: [4.4, 4.4, 4.4], c: "#3BB04C", geo: "sphere" }} />
      <PartMesh part={{ p: [-1.8, 9.4, -0.8], s: [3.4, 3.4, 3.4], c: "#2A8A38", geo: "sphere" }} />
    </group>
  );

export const TOWER: V3 = [17, 0, -22];
export const SPEAKER: V3 = [17, 19.4, -20.2];

const Tower: React.FC = () => (
  <group position={TOWER}>
    <PartMesh part={{ p: [0, 8, 0], s: [4.5, 16, 4.5], c: "#B7A58F" }} />
    <PartMesh part={{ p: [0, 3, 2.3], s: [1.8, 3, 0.2], c: "#5A4636" }} />
    <PartMesh part={{ p: [0, 16.5, 0], s: [6, 1, 6], c: "#8C6E58" }} />
    <PartMesh part={{ p: [0, 18, -0.5], s: [1, 2, 1], c: "#5B5F66" }} />
    <PartMesh part={{ p: [0, 19.4, 1.8], s: [3.4, 3, 1.0], c: "#E9E3D2", geo: "cone", r: [Math.PI / 2, 0, 0] }} />
    <PartMesh part={{ p: [0, 19.4, 0.4], s: [1.2, 1.2, 1.2], c: "#5B5F66" }} />
  </group>
);

export const CAVE: V3 = [0, 0, -28];

export const mountainParts = (): PartSpec[] => [
  { p: [0, 5, -32], s: [30, 10, 18], c: "#8E949C" },
  { p: [0, 14, -34], s: [22, 8, 14], c: "#9AA0A8" },
  { p: [0, 21.5, -35], s: [14, 7, 10], c: "#A6ACB4" },
  { p: [0, 27, -35], s: [7, 4, 6], c: "#F2F4F7" },
  { p: [-14, 3, -22], s: [5, 6, 5], c: "#7D838B", r: [0, 0.4, 0] },
  { p: [13, 2.5, -21], s: [4, 5, 4], c: "#7D838B", r: [0, -0.3, 0] },
  { p: [0, 4.5, -22.9], s: [9, 9, 0.4], c: "#120F0D" },
  { p: [0, 9.6, -22.6], s: [11, 1.2, 1.2], c: "#6E737A" },
];

export const Mountain: React.FC<{ explode?: number; eyes?: number; sleeping?: boolean }> = ({ explode = 0, eyes = 0 }) => (
  <group>
    <Parts parts={mountainParts()} explode={explode} seed={42} power={1.2} />
    {explode <= 0 && eyes > 0 ? (
      <>
        <PartMesh part={{ p: [-1.5, 5, -22.5], s: [1.4, 0.7, 0.2], c: "#FF3B2F", emissive: "#FF2010" }} opacity={eyes} />
        <PartMesh part={{ p: [1.5, 5, -22.5], s: [1.4, 0.7, 0.2], c: "#FF3B2F", emissive: "#FF2010" }} opacity={eyes} />
        <pointLight position={[0, 5, -20]} color="#FF3020" intensity={eyes * 60} distance={18} />
      </>
    ) : null}
    {explode <= 0 ? <TextPlane text="NO MOLESTAR" w={9} h={1.6} p={[0, 11.2, -22.0]} bg="#7A4A2B" fg="#FFE9B0" font="bold 64px sans-serif" /> : null}
  </group>
);

const Well: React.FC = () => (
  <group position={[0, 0, 6]}>
    <PartMesh part={{ p: [0, 1.2, 0], s: [5, 2.4, 0], c: "#9AA0A8", geo: "cyl" }} />
    <PartMesh part={{ p: [0, 2.5, 0], s: [5.4, 0.3, 0], c: "#7D838B", geo: "cyl" }} />
    <PartMesh part={{ p: [0, 2.42, 0], s: [4, 0.1, 0], c: "#3C7FD0", geo: "cyl" }} />
    <PartMesh part={{ p: [-2, 4, 0], s: [0.5, 4, 0.5], c: "#7B4E2C" }} />
    <PartMesh part={{ p: [2, 4, 0], s: [0.5, 4, 0.5], c: "#7B4E2C" }} />
    <PartMesh part={{ p: [0, 5.2, 0], s: [0.4, 4.2, 0], c: "#6B4428", geo: "cyl", r: [0, 0, Math.PI / 2] }} />
    <PartMesh part={{ p: [0.6, 3.8, 0], s: [0.9, 1, 0], c: "#8A5A36", geo: "cyl" }} />
    <PartMesh part={{ p: [0, 7, 0], s: [6.5, 2.4, 6.5], c: "#D2483D", geo: "pyramid" }} />
  </group>
);

const Lamp: React.FC<{ p: V3 }> = ({ p }) => (
  <group position={p}>
    <PartMesh part={{ p: [0, 0.3, 0], s: [1, 0.6, 1], c: "#3A3D44" }} />
    <PartMesh part={{ p: [0, 3.5, 0], s: [0.35, 6.4, 0], c: "#2A2D33", geo: "cyl" }} />
    <PartMesh part={{ p: [0, 7, 0], s: [1.1, 1.2, 1.1], c: "#FFE9A0", emissive: "#FFC84A" }} />
    <PartMesh part={{ p: [0, 7.8, 0], s: [1.5, 0.4, 1.5], c: "#2A2D33", geo: "pyramid" }} />
  </group>
);

const LAMPS: V3[] = [
  [-12, 0, -18],
  [12, 0, -16],
  [-5.5, 0, -8],
  [5.5, 0, -8],
  [-16, 0, 11.5],
  [16, 0, 0.5],
  [-26, 0, 0.5],
  [26, 0, 11.5],
];

const Stall: React.FC<{ p: V3; rotY: number; a: string; b: string; fruit: string }> = ({ p, rotY, a, b, fruit }) => (
  <group position={p} rotation={[0, rotY, 0]}>
    {[-2.2, 2.2].map((x) =>
      [-1.4, 1.4].map((z) => <PartMesh key={`${x}${z}`} part={{ p: [x, 2.6, z], s: [0.3, 5.2, 0.3], c: "#7B4E2C" }} />),
    )}
    <PartMesh part={{ p: [0, 1.1, 1.0], s: [5, 2.2, 1.4], c: "#A9774A" }} />
    {[0, 1, 2, 3, 4, 5].map((i) => (
      <PartMesh key={i} part={{ p: [-2.25 + i * 0.9, 5.4, 0], s: [0.9, 0.3, 3.8], c: i % 2 ? a : b, r: [0.25, 0, 0] }} />
    ))}
    {[0, 1, 2, 3, 4, 5, 6].map((i) => (
      <PartMesh key={`f${i}`} part={{ p: [-1.8 + i * 0.6, 2.5, 1.0 + ((i % 2) - 0.5) * 0.5], s: [0.6, 0.6, 0.6], c: i % 3 === 2 ? "#FFD93B" : fruit, geo: "sphere" }} />
    ))}
    <PartMesh part={{ p: [3.2, 0.6, 1.6], s: [1.2, 1.2, 1.2], c: "#C99A5B" }} />
  </group>
);

const Bench: React.FC<{ p: V3; rotY: number }> = ({ p, rotY }) => (
  <group position={p} rotation={[0, rotY, 0]}>
    <PartMesh part={{ p: [0, 1.2, 0], s: [4, 0.3, 1.2], c: "#A9774A" }} />
    <PartMesh part={{ p: [0, 2.1, -0.5], s: [4, 1, 0.25], c: "#A9774A" }} />
    <PartMesh part={{ p: [-1.6, 0.6, 0], s: [0.3, 1.2, 1], c: "#3A3D44" }} />
    <PartMesh part={{ p: [1.6, 0.6, 0], s: [0.3, 1.2, 1], c: "#3A3D44" }} />
  </group>
);

const Pond: React.FC = () => (
  <group position={[-17, 0, 25]}>
    <PartMesh shadow={false} part={{ p: [0, 0.05, 0], s: [13, 0.2, 0], c: "#8E949C", geo: "cyl" }} />
    <PartMesh shadow={false} part={{ p: [0, 0.12, 0], s: [11.5, 0.2, 0], c: "#3C8FD8", geo: "cyl" }} />
    {[
      [-2, 1.5],
      [2.5, -1],
      [0.5, 3],
    ].map(([x, z], i) => (
      <PartMesh key={i} shadow={false} part={{ p: [x, 0.25, z], s: [1.4, 0.06, 0], c: "#3BA548", geo: "cyl" }} />
    ))}
    <PartMesh part={{ p: [-2, 0.45, 1.5], s: [0.45, 0.45, 0.45], c: "#FF8AC0", geo: "sphere" }} />
    {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => {
      const a = (i / 8) * Math.PI * 2;
      return <PartMesh key={`r${i}`} part={{ p: [Math.sin(a) * 6.6, 0.5, Math.cos(a) * 6.6], s: [1.4, 1, 1.2], c: i % 2 ? "#9AA0A8" : "#7D838B", r: [0, a, 0] }} />;
    })}
    {/* patito */}
    <group position={[1.5, 0.4, -2]}>
      <PartMesh part={{ p: [0, 0.3, 0], s: [0.9, 0.6, 1.2], c: "#FFE14A" }} />
      <PartMesh part={{ p: [0, 0.9, 0.4], s: [0.6, 0.6, 0.6], c: "#FFE14A" }} />
      <PartMesh part={{ p: [0, 0.85, 0.85], s: [0.35, 0.18, 0.35], c: "#FF8A3D" }} />
    </group>
    {[-5, -4.2, 4.8].map((x, i) => (
      <PartMesh key={`t${i}`} part={{ p: [x, 1.5, 4 - i * 2], s: [0.25, 3, 0.25], c: "#4E8A2E" }} />
    ))}
  </group>
);

const FLOWER_BEDS: V3[] = [
  [-12, 0, -2],
  [12, 0, -2],
  [-12, 0, 15],
  [12, 0, 15],
  [8, 0, -22],
  [-8, 0, -24],
];

const FlowerBed: React.FC<{ p: V3; seed: number }> = ({ p, seed }) => {
  const cols = ["#FF5A7A", "#FFD93B", "#FFFFFF", "#B06CD9", "#FF8A3D"];
  return (
    <group position={p}>
      <PartMesh part={{ p: [0, 0.3, 0], s: [4, 0.6, 2.4], c: "#7A4A2B" }} />
      <PartMesh shadow={false} part={{ p: [0, 0.62, 0], s: [3.6, 0.1, 2], c: "#5A3A22" }} />
      {Array.from({ length: 8 }, (_, i) => (
        <PartMesh
          key={i}
          part={{ p: [-1.4 + (i % 4) * 0.95, 1.0 + rnd(seed + i) * 0.3, i < 4 ? -0.5 : 0.5], s: [0.55, 0.55, 0.55], c: cols[(i + seed) % cols.length], geo: "sphere" }}
        />
      ))}
    </group>
  );
};

const ROCKS: V3[] = [
  [20, 0, -26],
  [-20, 0, -28],
  [32, 0, 4],
  [-32, 0, 20],
  [44, 0, 20],
  [-46, 0, 14],
];

const Clouds: React.FC<{ f: number }> = ({ f }) => (
  <group>
    {[
      [-60, 70, -90, 1.2],
      [20, 80, -110, 1.6],
      [80, 66, -60, 1],
      [-100, 74, -30, 1.3],
      [60, 76, 40, 1.1],
    ].map(([x, y, z, sc], i) => (
      <group key={i} position={[((x + f * 0.05 * (1 + i * 0.3) + 160) % 320) - 160, y, z]} scale={sc}>
        <PartMesh shadow={false} part={{ p: [0, 0, 0], s: [16, 4, 8], c: "#FFFFFF" }} />
        <PartMesh shadow={false} part={{ p: [-3, 3, 0], s: [8, 4, 6], c: "#FFFFFF" }} />
        <PartMesh shadow={false} part={{ p: [4, 2.2, 1], s: [6, 3, 5], c: "#F4F7FA" }} />
      </group>
    ))}
  </group>
);

const Hills: React.FC = () => (
  <group>
    <mesh position={[0, -0.3, 0]} receiveShadow>
      <cylinderGeometry args={[400, 400, 0.4, 48]} />
      <meshStandardMaterial color="#4FA040" roughness={0.9} />
    </mesh>
    {Array.from({ length: 14 }, (_, i) => {
      const a = (i / 14) * Math.PI * 2 + 0.2;
      const r = 130 + (i % 3) * 25;
      const h = 22 + (i % 4) * 10;
      return (
        <mesh key={i} position={[Math.sin(a) * r, -4, Math.cos(a) * r]} scale={[1.6, 1, 1.3]}>
          <sphereGeometry args={[h, 24, 16]} />
          <meshStandardMaterial color={i % 2 ? "#5DB04E" : "#4E9E44"} roughness={0.9} />
        </mesh>
      );
    })}
  </group>
);

const Smoke: React.FC<{ f: number; seed: number; y: number }> = ({ f, seed, y }) => (
  <group position={[3.8, y, -2]}>
    {[0, 1, 2, 3].map((i) => {
      const t = ((f * 0.6 + i * 22 + seed * 7) % 88) / 88;
      return (
        <mesh key={i} position={[t * 2.5, t * 9, -t * 1.5]} scale={0.6 + t * 1.6}>
          <sphereGeometry args={[1, 12, 10]} />
          <meshStandardMaterial color="#E8E8EC" transparent opacity={0.55 * (1 - t)} roughness={1} />
        </mesh>
      );
    })}
  </group>
);

export const Ground: React.FC = () => {
  const tex = useStudTexture("#58B848");
  tex.repeat.set(75, 75);
  return (
    <group>
      <mesh position={[0, -1, 0]} receiveShadow>
        <boxGeometry args={[150, 2, 150]} />
        <meshStandardMaterial map={tex} roughness={0.55} />
      </mesh>
      {/* caminos con bordes */}
      <PartMesh shadow={false} part={{ p: [0, 0.06, 0], s: [8, 0.12, 54], c: "#D9BE84" }} />
      <PartMesh shadow={false} part={{ p: [0, 0.06, 6], s: [56, 0.12, 8], c: "#D9BE84" }} />
      <PartMesh shadow={false} part={{ p: [0, 0.07, 6], s: [20, 0.14, 20], c: "#CDB27A" }} />
      {[-4.2, 4.2].map((x) => (
        <PartMesh key={x} shadow={false} part={{ p: [x, 0.15, -11], s: [0.5, 0.3, 32], c: "#A6ACB4" }} />
      ))}
      {Array.from({ length: 10 }, (_, i) => (
        <PartMesh key={`st${i}`} shadow={false} part={{ p: [-8 + (i % 5) * 4, 0.16, -1 + Math.floor(i / 5) * 14], s: [1.6, 0.06, 1.6], c: "#BFA36C" }} />
      ))}
    </group>
  );
};

export type TownProps = {
  destroyed?: Record<string, number>;
  mountainExplode?: number;
  eyes?: number;
  hideMountain?: boolean;
  children?: React.ReactNode;
};

export const Town: React.FC<TownProps> = ({ destroyed = {}, mountainExplode = 0, eyes = 0, hideMountain, children }) => {
  const f = useCurrentFrame();
  return (
    <group>
      <Hills />
      <Clouds f={f} />
      <Ground />
      {HOUSES.map((h) => {
        const t = destroyed[h.id] ?? 0;
        return (
          <group key={h.id} position={h.p} rotation={[0, h.rotY, 0]}>
            <Parts parts={houseParts(h.wall, h.roof, h.opts)} explode={t} seed={h.p[0] * 3 + h.p[2]} power={0.9} />
            {t <= 0 ? <Smoke f={f} seed={h.p[0]} y={(h.opts?.tall ? 13 : 8) + 5.4} /> : null}
            {t > 0.1 ? (
              <Parts
                parts={[
                  { p: [-2, 0.8, 1], s: [4, 1.6, 3], c: h.wall, r: [0, 0.3, 0] },
                  { p: [2.5, 0.6, -1], s: [3, 1.2, 3.5], c: h.roof, r: [0, -0.4, 0] },
                  { p: [0, 0.5, 2.5], s: [2, 1, 2], c: "#9A6B53" },
                  { p: [-3, 0.4, -2], s: [1.6, 0.8, 1.6], c: h.roof, r: [0.3, 0.8, 0] },
                ]}
              />
            ) : null}
          </group>
        );
      })}
      {TREES.map(([x, z, sc], i) => (
        <Tree key={i} p={[x, 0, z]} s={sc} pine={i % 3 === 1} />
      ))}
      {LAMPS.map((p, i) => (
        <Lamp key={i} p={p} />
      ))}
      {FLOWER_BEDS.map((p, i) => (
        <FlowerBed key={i} p={p} seed={i * 3} />
      ))}
      {ROCKS.map((p, i) => (
        <PartMesh key={i} part={{ p: [p[0], 1, p[2]], s: [3 + (i % 2), 2, 2.6], c: i % 2 ? "#8E949C" : "#7D838B", r: [0.2, i, 0.1] }} />
      ))}
      <Stall p={[-7.5, 0, -2]} rotY={0.5} a="#E0303A" b="#FFFFFF" fruit="#E0303A" />
      <Stall p={[7.5, 0, -2]} rotY={-0.5} a="#3F7FD1" b="#FFFFFF" fruit="#FF8A3D" />
      <Bench p={[-13, 0, 18]} rotY={0.6} />
      <Bench p={[13, 0, 18]} rotY={-0.6} />
      <Pond />
      <Tower />
      <Well />
      {hideMountain ? null : <Mountain explode={mountainExplode} eyes={eyes} />}
      {children}
    </group>
  );
};
