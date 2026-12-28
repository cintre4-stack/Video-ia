import React, { useMemo } from "react";
import { random } from "remotion";
import * as THREE from "three";
import { Avatar, Ball, Box, Cyl, Decal, Look, Pose, Rope, V3 } from "./Bloques";
import { Muchos } from "./Detalles";
import { lava, sign, stripes, type Face } from "./textures";

const range = (n: number) => Array.from({ length: n }, (_, i) => i);

const PIEL = ["#8a5a3c", "#f0c8a0", "#c98d62", "#f3d3b3", "#a8714a", "#e6b58c"];
const ROPA = [
  "#f2c230",
  "#e0567f",
  "#35a7b8",
  "#8bc34a",
  "#ff8a3c",
  "#7e6be0",
  "#e2473f",
  "#4aa3ff",
];
const PELO = ["#231a18", "#7a3b1e", "#1c1c22", "#e0b04a", "#5a3320", "#c9c9d2"];
export const vecino = (i: number): Look => ({
  skin: PIEL[i % 6],
  shirt: ROPA[(i * 3 + 1) % 8],
  pants: ["#345", "#4a3a78", "#5a4635", "#2f3e66"][i % 4],
  hair: PELO[(i * 5 + 2) % 6],
});
export const CARTERO: Look = {
  skin: "#c98d62",
  shirt: "#3f78c9",
  pants: "#28406e",
  hair: "#28406e",
  mustache: "#3a2418",
};

/** Fila o grupo de vecinos: [x, y, z, giro]. */
export const Gente: React.FC<{
  at: [number, number, number, number?][];
  face?: Face;
  desde?: number;
  pose?: (i: number) => Pose;
}> = ({ at, face, desde = 0, pose }) => (
  <>
    {at.map(([x, y, z, r = 0], i) => (
      <group key={i} position={[x, y, z]} rotation={[0, r, 0]}>
        <Avatar look={vecino(i + desde)} face={face} pose={pose?.(i)} />
      </group>
    ))}
  </>
);

const medio = new THREE.Shape();
medio.absarc(0, 0, 1.2, 0, Math.PI, false);
const TORTILLA = new THREE.ExtrudeGeometry(medio, {
  depth: 0.08,
  bevelEnabled: true,
  bevelSize: 0.05,
  bevelThickness: 0.04,
  bevelSegments: 2,
  curveSegments: 20,
});

export const Taco: React.FC = () => (
  <group>
    {[-1, 1].map((s) => (
      <mesh
        key={s}
        geometry={TORTILLA}
        position={[0, -0.5, s * 0.1 - 0.04]}
        rotation={[s * 0.24, 0, 0]}
        castShadow
      >
        <meshStandardMaterial color="#f4c456" roughness={0.8} />
      </mesh>
    ))}
    {range(7).map((i) => {
      const a = 0.35 + (i / 6) * 2.45;
      return (
        <React.Fragment key={i}>
          <Ball
            r={0.27}
            at={[Math.cos(a) * 0.98, -0.5 + Math.sin(a) * 0.98, 0]}
            color={i % 2 ? "#b5452c" : "#d4602f"}
          />
          <Ball
            r={0.16}
            at={[
              Math.cos(a + 0.2) * 1.18,
              -0.5 + Math.sin(a + 0.2) * 1.18,
              0.1,
            ]}
            color={["#5ec04a", "#fff", "#ffd83d"][i % 3]}
          />
        </React.Fragment>
      );
    })}
  </group>
);

/** Lluvia de tacos en bucle. */
export const LluviaTacos: React.FC<{
  f: number;
  n?: number;
  x?: number;
  z?: [number, number];
  alto?: number;
}> = ({ f, n = 22, x = 9, z = [-22, 6], alto = 24 }) => (
  <>
    {range(n).map((i) => (
      <group
        key={i}
        position={[
          (random(`tx${i}`) - 0.5) * 2 * x,
          alto - ((f * 0.42 + random(`ty${i}`) * alto) % alto),
          z[0] + random(`tz${i}`) * (z[1] - z[0]),
        ]}
        rotation={[f * 0.05 + i, i * 2, f * 0.07 + i]}
      >
        <Taco />
      </group>
    ))}
  </>
);

/** Tacos regados por el piso. */
export const TacosEnPiso: React.FC<{ n?: number }> = ({ n = 12 }) => (
  <>
    {range(n).map((i) => (
      <group
        key={i}
        position={[
          (random(`px${i}`) - 0.5) * 12,
          0.35,
          5 - random(`pz${i}`) * 26,
        ]}
        rotation={[Math.PI / 2 - 0.2, 0, i * 1.7]}
      >
        <Taco />
      </group>
    ))}
  </>
);

export const GotasSalsa: React.FC<{ f: number }> = ({ f }) => (
  <Muchos
    geo="ball"
    shadow={false}
    items={range(170).map((i) => ({
      at: [
        (random(`qx${i}`) - 0.5) * 26,
        24 - ((f * 0.8 + random(`qy${i}`) * 24) % 24),
        9 - random(`qz${i}`) * 34,
      ] as V3,
      scale: [0.26, 0.75, 0.26] as V3,
      color: i % 3 ? "#5fc22e" : "#8ade4a",
    }))}
  />
);

export const Paraguas: React.FC<{ color: string; lleno?: boolean }> = ({
  color,
  lleno,
}) => (
  <group>
    <Cyl rt={0.08} rb={0.08} h={4.4} at={[0, 2.2, 0]} color="#4a3524" />
    <mesh position={[0, 4.6, 0]} castShadow>
      <cylinderGeometry args={[2.4, 0.15, 1.3, 10, 1, true]} />
      <meshStandardMaterial
        color={color}
        side={THREE.DoubleSide}
        roughness={0.6}
      />
    </mesh>
    {lleno
      ? range(5).map((i) => (
          <group
            key={i}
            position={[
              Math.cos(i * 1.3) * 1.1,
              5.3 + (i % 2) * 0.3,
              Math.sin(i * 1.3) * 1.1,
            ]}
            rotation={[0.3, i, 0.2]}
            scale={0.75}
          >
            <Taco />
          </group>
        ))
      : null}
  </group>
);

export const Globos: React.FC<{ at: V3 }> = ({ at }) => (
  <group position={at}>
    {range(20).map((i) => {
      const p: V3 = [
        Math.cos(i * 2.4) * (0.6 + (i % 5) * 0.55),
        7 + (i % 4) * 1.35,
        Math.sin(i * 2.4) * (0.6 + (i % 5) * 0.55),
      ];
      return (
        <React.Fragment key={i}>
          <Ball
            r={0.95}
            at={p}
            scale={[1, 1.18, 1]}
            color={
              ["#ff5252", "#ffd23f", "#38b6ff", "#4cd37b", "#ff8ad1"][i % 5]
            }
            rough={0.25}
          />
          <Rope
            a={[0, 0, 0]}
            b={[p[0], p[1] - 1, p[2]]}
            w={0.03}
            color="#f3f3f3"
          />
        </React.Fragment>
      );
    })}
  </group>
);

/** Taquería sobre una nube; incl es la inclinación de la mesa. */
export const PuestoTacos: React.FC<{ incl: number; letrero?: string }> = ({
  incl,
  letrero = "TACOS DON RAMÓN",
}) => (
  <group>
    {range(9).map((i) => (
      <Ball
        key={i}
        r={4}
        at={[
          Math.cos(i * 0.7) * 6,
          -2.9 - (i % 2) * 0.5,
          Math.sin(i * 0.7) * 4,
        ]}
        scale={[1, 0.6, 1]}
        color="#fff"
        glow={0.12}
      />
    ))}
    <Ball
      r={6}
      at={[0, -3.1, 0]}
      scale={[1, 0.55, 1]}
      color="#fff"
      glow={0.12}
    />
    {[-1, 1].map((s) => (
      <Cyl
        key={s}
        rt={0.16}
        rb={0.16}
        h={9}
        at={[s * 4.4, 4.5, -1.6]}
        color="#c94b3f"
      />
    ))}
    <Decal
      map={stripes("#d8392f")}
      size={[10, 2.6]}
      at={[0, 8.5, -0.4]}
      rot={[-0.75, 0, 0]}
    />
    <Box size={[9.4, 1.7, 0.3]} at={[0, 10.3, -1.4]} color="#5a3820" />
    <Decal
      map={sign([letrero], "#ffd23b", "#8b1e16", 768, 130)}
      size={[9, 1.45]}
      at={[0, 10.3, -1.22]}
    />
    <group position={[0, 2.5, 2.4]} rotation={[0, 0, incl]}>
      <Box size={[8.4, 0.35, 2.4]} color="#a9672f" />
      <Decal map={stripes("#2f7d5b")} size={[8.2, 1.1]} at={[0, -0.6, 1.24]} />
    </group>
    {[-3.6, 3.6].map((x) => (
      <Box
        key={x}
        size={[0.35, 2.3 + Math.sin(incl) * x, 0.35]}
        at={[x, 1.15 + (Math.sin(incl) * x) / 2, 2]}
        color="#7a4c2a"
      />
    ))}
  </group>
);

export const Taza: React.FC<{ texto: string; color?: string }> = ({
  texto,
  color = "#ffffff",
}) => (
  <group>
    <Cyl rt={1} rb={0.95} h={2} at={[0, 1, 0]} color={color} rough={0.3} />
    <Cyl rt={0.86} rb={0.86} h={0.04} at={[0, 2, 0]} color="#5b3420" />
    <mesh position={[1.1, 1, 0]} castShadow>
      <torusGeometry args={[0.5, 0.15, 10, 20]} />
      <meshStandardMaterial color={color} roughness={0.3} />
    </mesh>
    <Box
      size={[1.5, 0.85, 0.1]}
      at={[0, 1.05, 0.95]}
      r={0.04}
      color="#1f63e6"
    />
    <Decal
      map={sign([texto], "#1f63e6", "#ffffff", 256, 140)}
      size={[1.46, 0.8]}
      at={[0, 1.05, 1.01]}
    />
  </group>
);

/** Pirámide de tazas; los nombres se repiten en orden. */
export const TorreTazas: React.FC<{ nombres: string[]; base?: number }> = ({
  nombres,
  base = 6,
}) => (
  <>
    {range(base).flatMap((r) =>
      range(base - r).map((k) => (
        <group
          key={`${r}-${k}`}
          position={[(k - (base - r - 1) / 2) * 2.7, r * 2.05, 0]}
        >
          <Taza
            texto={nombres[(r * 5 + k * 3) % nombres.length]}
            color={["#fff", "#ffe9a8", "#cdeaff", "#ffd1dc"][(r + k) % 4]}
          />
        </group>
      )),
    )}
  </>
);

/** Lava (o salsa) que cubre la calle hasta la altura y. */
export const Lava: React.FC<{
  y: number;
  f: number;
  w?: number;
  l?: number;
  cz?: number;
}> = ({ y, f, w = 30, l = 170, cz = -30 }) => {
  const burbujas = useMemo(
    () =>
      range(36).map((i) => [
        (random(`bx${i}`) - 0.5) * 18,
        8 - random(`bz${i}`) * 46,
        random(`bf${i}`),
      ]),
    [],
  );
  return (
    <group position={[0, y, 0]}>
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[Math.sin(f * 0.03) * 0.8, 0, cz]}
        receiveShadow
      >
        <planeGeometry args={[w, l]} />
        <meshStandardMaterial
          map={lava()}
          emissive="#ff3a08"
          emissiveIntensity={0.42}
          emissiveMap={lava()}
          roughness={0.35}
        />
      </mesh>
      {burbujas.map(([x, z, p], i) => {
        const t = (f / 40 + p) % 1;
        return (
          <Ball
            key={i}
            r={0.55 * Math.sin(t * Math.PI) + 0.01}
            at={[x, 0, z]}
            color="#ff7a1f"
            glow={0.6}
          />
        );
      })}
    </group>
  );
};

export const Totopo: React.FC<{ s?: number }> = ({ s = 1 }) => (
  <mesh rotation={[Math.PI / 2, 0, 0]} scale={s} castShadow>
    <cylinderGeometry args={[1.5, 1.5, 0.22, 3]} />
    <meshStandardMaterial color="#f2bf4b" roughness={0.9} flatShading />
  </mesh>
);

/** Vecino en zancos: los pies quedan a la altura h. */
export const EnZancos: React.FC<{
  look: Look;
  f: number;
  h: number;
  face?: Face;
}> = ({ look, f, h, face }) => {
  const s = Math.sin(f * 0.22) * 0.32;
  return (
    <group position={[0, h, 0]}>
      {[-1, 1].map((k) => (
        <group key={k} position={[k * 0.75, 1.6, 0]} rotation={[k * s, 0, 0]}>
          <Box
            size={[0.35, h + 3.6, 0.35]}
            at={[0, -(h - 0.4) / 2, 0]}
            color="#a9672f"
          />
          <Box size={[0.8, 0.25, 0.8]} at={[0, -1.7, 0.1]} color="#7a4c2a" />
        </group>
      ))}
      <Avatar
        look={look}
        face={face}
        pose={{ legL: -s, legR: s, armL: [-0.7 - s, 0], armR: [-0.7 + s, 0] }}
      />
    </group>
  );
};

/** Letrero de pie. */
export const Cartel: React.FC<{
  lines: string[];
  bg?: string;
  fg?: string;
  w?: number;
  h?: number;
}> = ({ lines, bg = "#ffd23b", fg = "#1b1b22", w = 5, h = 3.2 }) => (
  <group>
    {[-1, 1].map((s) => (
      <Box
        key={s}
        size={[0.3, 3, 0.3]}
        at={[s * w * 0.35, 1.5, -0.1]}
        color="#7a4c2a"
      />
    ))}
    <Box
      size={[w + 0.3, h + 0.3, 0.25]}
      at={[0, 2.4 + h / 2, 0]}
      color="#5a3820"
    />
    <Decal
      map={sign(lines, bg, fg, 512, Math.round((512 * h) / w))}
      size={[w, h]}
      at={[0, 2.4 + h / 2, 0.14]}
    />
  </group>
);

export const Pelota: React.FC<{ r?: number }> = ({ r = 0.55 }) => (
  <group>
    <Ball r={r} color="#c9ee3a" />
    <mesh rotation={[0.5, 0.4, 0]}>
      <torusGeometry args={[r, r * 0.09, 8, 28]} />
      <meshStandardMaterial color="#fff" />
    </mesh>
  </group>
);
