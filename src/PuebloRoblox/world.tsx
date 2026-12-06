import React from "react";
import { PartMesh, Parts, PartSpec, TextPlane, useStudTexture, V3 } from "./engine";

export const houseParts = (wall: string, roof: string): PartSpec[] => [
  { p: [0, 4, 0], s: [12, 8, 10], c: wall },
  { p: [0, 0.4, 0], s: [12.6, 0.8, 10.6], c: "#8E949C" },
  { p: [0, 2.4, 5.05], s: [2.6, 4.4, 0.3], c: "#7A4A2B" },
  { p: [0.8, 2.4, 5.25], s: [0.3, 0.3, 0.2], c: "#F2C94C" },
  { p: [-3.8, 5, 5.05], s: [2.4, 2.2, 0.3], c: "#9FD8FF" },
  { p: [3.8, 5, 5.05], s: [2.4, 2.2, 0.3], c: "#9FD8FF" },
  { p: [6.05, 5, 0], s: [0.3, 2.2, 2.8], c: "#9FD8FF" },
  { p: [0, 8.6, 0], s: [13.4, 1.2, 11.4], c: roof },
  { p: [0, 11.4, 0], s: [13.4, 4.6, 11.4], c: roof, geo: "pyramid" },
  { p: [3.8, 11, -2], s: [1.4, 4, 1.4], c: "#9A6B53" },
];

export type HouseDef = { id: string; p: V3; rotY: number; wall: string; roof: string };

export const HOUSES: HouseDef[] = [
  { id: "a", p: [-24, 0, -12], rotY: 0.5, wall: "#F3E3C3", roof: "#D2483D" },
  { id: "b", p: [24, 0, -10], rotY: -0.5, wall: "#F7EFD9", roof: "#3F7FD1" },
  { id: "c", p: [-25, 0, 13], rotY: 0.9, wall: "#EBD2A8", roof: "#8C5BD6" },
  { id: "d", p: [25, 0, 12], rotY: -0.9, wall: "#F3E3C3", roof: "#E39A2D" },
  { id: "yo", p: [15, 0, 32], rotY: -0.35, wall: "#FFF1D6", roof: "#2E9E6A" },
];

const TREES: V3[] = [
  [-36, 0, -26],
  [36, 0, -24],
  [-38, 0, 2],
  [38, 0, 0],
  [-14, 0, 34],
  [-34, 0, 30],
  [34, 0, 30],
  [12, 0, -34],
  [-12, 0, -40],
];

export const Tree: React.FC<{ p: V3; s?: number }> = ({ p, s = 1 }) => (
  <group position={p} scale={s}>
    <PartMesh part={{ p: [0, 3, 0], s: [1.6, 6, 0], c: "#7B4E2C", geo: "cyl" }} />
    <PartMesh part={{ p: [0, 8, 0], s: [7, 7, 7], c: "#2F9A3E", geo: "sphere" }} />
    <PartMesh part={{ p: [1.4, 10.6, 0.6], s: [4.4, 4.4, 4.4], c: "#3BB04C", geo: "sphere" }} />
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
    <PartMesh part={{ p: [0, 2.42, 0], s: [4, 0.1, 0], c: "#3C7FD0", geo: "cyl" }} />
    <PartMesh part={{ p: [-2, 4, 0], s: [0.5, 4, 0.5], c: "#7B4E2C" }} />
    <PartMesh part={{ p: [2, 4, 0], s: [0.5, 4, 0.5], c: "#7B4E2C" }} />
    <PartMesh part={{ p: [0, 7, 0], s: [6.5, 2.4, 6.5], c: "#D2483D", geo: "pyramid" }} />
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
      {/* caminos */}
      <PartMesh shadow={false} part={{ p: [0, 0.06, 0], s: [8, 0.12, 54], c: "#D9BE84" }} />
      <PartMesh shadow={false} part={{ p: [0, 0.06, 6], s: [56, 0.12, 8], c: "#D9BE84" }} />
      <PartMesh shadow={false} part={{ p: [0, 0.07, 6], s: [20, 0.14, 20], c: "#CDB27A" }} />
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

export const Town: React.FC<TownProps> = ({ destroyed = {}, mountainExplode = 0, eyes = 0, hideMountain, children }) => (
  <group>
    <Ground />
    {HOUSES.map((h) => {
      const t = destroyed[h.id] ?? 0;
      return (
        <group key={h.id} position={h.p} rotation={[0, h.rotY, 0]}>
          <Parts parts={houseParts(h.wall, h.roof)} explode={t} seed={h.p[0] * 3 + h.p[2]} power={0.9} />
          {t > 0.1 ? (
            <Parts
              parts={[
                { p: [-2, 0.8, 1], s: [4, 1.6, 3], c: h.wall, r: [0, 0.3, 0] },
                { p: [2.5, 0.6, -1], s: [3, 1.2, 3.5], c: h.roof, r: [0, -0.4, 0] },
                { p: [0, 0.5, 2.5], s: [2, 1, 2], c: "#9A6B53" },
              ]}
            />
          ) : null}
        </group>
      );
    })}
    {TREES.map((p, i) => (
      <Tree key={i} p={p} s={0.9 + (i % 3) * 0.12} />
    ))}
    <Tower />
    <Well />
    {hideMountain ? null : <Mountain explode={mountainExplode} eyes={eyes} />}
    {children}
  </group>
);
