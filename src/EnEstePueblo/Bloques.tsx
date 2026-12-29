import React, { createContext, useContext } from "react";
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { clock, face, Face, planks, sign, tiles } from "./textures";

export type V3 = [number, number, number];

/** Hora que marca el reloj de la torre. */
export const Hora = createContext(9);

const boxes = new Map<string, THREE.BufferGeometry>();
const boxGeo = (size: V3, r: number) => {
  const key = `${size}|${r}`;
  let g = boxes.get(key);
  if (!g) {
    g =
      r > 0
        ? new RoundedBoxGeometry(...size, 3, r)
        : new THREE.BoxGeometry(...size);
    boxes.set(key, g);
  }
  return g;
};

type MatProps = {
  color?: string;
  map?: THREE.Texture;
  glow?: number;
  rough?: number;
};

/** Bloque redondeado: la pieza básica de todo el pueblo. */
export const Box: React.FC<
  { size: V3; at?: V3; rot?: V3; r?: number } & MatProps
> = ({
  size,
  at = [0, 0, 0],
  rot = [0, 0, 0],
  r = 0.08,
  color = "#fff",
  map,
  glow = 0,
  rough = 0.7,
}) => (
  <mesh
    geometry={boxGeo(size, r)}
    position={at}
    rotation={rot}
    castShadow
    receiveShadow
  >
    <meshStandardMaterial
      color={color}
      map={map ?? null}
      roughness={rough}
      emissive={color}
      emissiveIntensity={glow}
    />
  </mesh>
);

export const Cyl: React.FC<
  {
    rt: number;
    rb: number;
    h: number;
    at?: V3;
    rot?: V3;
    seg?: number;
  } & MatProps
> = ({
  rt,
  rb,
  h,
  at = [0, 0, 0],
  rot = [0, 0, 0],
  seg = 24,
  color = "#fff",
  glow = 0,
  rough = 0.6,
}) => (
  <mesh position={at} rotation={rot} castShadow receiveShadow>
    <cylinderGeometry args={[rt, rb, h, seg]} />
    <meshStandardMaterial
      color={color}
      roughness={rough}
      emissive={color}
      emissiveIntensity={glow}
    />
  </mesh>
);

export const Ball: React.FC<{ r: number; at?: V3; scale?: V3 } & MatProps> = ({
  r,
  at = [0, 0, 0],
  scale = [1, 1, 1],
  color = "#fff",
  glow = 0,
  rough = 0.7,
}) => (
  <mesh position={at} scale={scale} castShadow receiveShadow>
    <sphereGeometry args={[r, 24, 18]} />
    <meshStandardMaterial
      color={color}
      roughness={rough}
      emissive={color}
      emissiveIntensity={glow}
    />
  </mesh>
);

/** Plano con dibujo (caras, carteles, reloj). */
export const Decal: React.FC<{
  map: THREE.Texture;
  size: [number, number];
  at: V3;
  rot?: V3;
  glow?: boolean;
}> = ({ map, size, at, rot = [0, 0, 0], glow }) => (
  <mesh position={at} rotation={rot}>
    <planeGeometry args={size} />
    {glow ? (
      <meshBasicMaterial map={map} transparent />
    ) : (
      <meshStandardMaterial map={map} transparent roughness={0.8} />
    )}
  </mesh>
);

/** Cuerda o cadena entre dos puntos. */
export const Rope: React.FC<{ a: V3; b: V3; w?: number; color?: string }> = ({
  a,
  b,
  w = 0.09,
  color = "#c9a266",
}) => {
  const va = new THREE.Vector3(...a);
  const dir = new THREE.Vector3(...b).sub(va);
  const len = dir.length();
  const q = new THREE.Quaternion().setFromUnitVectors(
    new THREE.Vector3(0, 1, 0),
    dir.clone().normalize(),
  );
  return (
    <mesh
      position={va.addScaledVector(dir, 0.5)}
      quaternion={q}
      scale={[w, len, w]}
      castShadow
    >
      <cylinderGeometry args={[1, 1, 1, 8]} />
      <meshStandardMaterial color={color} roughness={0.9} />
    </mesh>
  );
};

export type Pose = {
  armL?: [number, number];
  armR?: [number, number];
  legL?: number;
  legR?: number;
  head?: V3;
};

export type Look = {
  skin: string;
  shirt: string;
  pants: string;
  shoes?: string;
  hat?: "cap" | "straw" | "none";
  hair?: string;
  mustache?: string;
  medal?: boolean;
};

export const HEROE: Look = {
  skin: "#ffffff",
  shirt: "#f7f8fb",
  pants: "#e6e9f0",
  shoes: "#2166e0",
  hat: "cap",
};
export const ALCALDE: Look = {
  skin: "#eab98f",
  shirt: "#1f6b4a",
  pants: "#174c36",
  mustache: "#6b6b73",
  medal: true,
};
export const RAMON: Look = {
  skin: "#d9a077",
  shirt: "#ef8a3c",
  pants: "#3f6fb0",
  hat: "straw",
  mustache: "#f2f2f2",
};
export const VECINOS: Look[] = [
  { skin: "#8a5a3c", shirt: "#f2c230", pants: "#345", hair: "#231a18" },
  { skin: "#f0c8a0", shirt: "#e0567f", pants: "#4a3a78", hair: "#7a3b1e" },
  { skin: "#c98d62", shirt: "#35a7b8", pants: "#5a4635", hair: "#1c1c22" },
  { skin: "#f3d3b3", shirt: "#8bc34a", pants: "#2f3e66", hair: "#e0b04a" },
];

export const caminar = (f: number, speed = 0.28): Pose => {
  const s = Math.sin(f * speed) * 0.7;
  return { armL: [s, 0], armR: [-s, 0], legL: -s, legR: s };
};

/** Muñeco de bloques, 5.6 unidades de alto, con los pies en y=0. */
export const Avatar: React.FC<{
  look: Look;
  face?: Face;
  pose?: Pose;
  children?: React.ReactNode;
}> = ({ look, face: f = "smile", pose = {}, children }) => {
  const {
    armL = [0, 0],
    armR = [0, 0],
    legL = 0,
    legR = 0,
    head = [0, 0, 0],
  } = pose;
  const arm = (side: 1 | -1, [rx, rz]: [number, number]) => (
    <group position={[side * 1.5, 3.75, 0]} rotation={[rx, 0, side * rz]}>
      <Box
        size={[0.96, 1.45, 0.96]}
        at={[0, -0.45, 0]}
        r={0.12}
        color={look.shirt}
      />
      <Box
        size={[0.9, 0.6, 0.9]}
        at={[0, -1.42, 0]}
        r={0.12}
        color={look.skin}
      />
    </group>
  );
  const leg = (side: 1 | -1, rx: number) => (
    <group position={[side * 0.5, 2, 0]} rotation={[rx, 0, 0]}>
      <Box
        size={[0.96, 1.75, 0.96]}
        at={[0, -0.86, 0]}
        r={0.1}
        color={look.pants}
      />
      <Box
        size={[1, 0.36, 1.12]}
        at={[0, -1.82, 0.06]}
        r={0.1}
        color={look.shoes ?? "#2b2b33"}
      />
    </group>
  );
  return (
    <group>
      {leg(-1, legL)}
      {leg(1, legR)}
      <Box size={[2, 2.02, 1]} at={[0, 3, 0]} r={0.12} color={look.shirt} />
      {look.hat === "cap" ? (
        <Box
          size={[1.1, 0.5, 0.1]}
          at={[0, 2.55, 0.5]}
          r={0.05}
          color="#d5dae5"
        />
      ) : null}
      {look.medal ? (
        <>
          <Box
            size={[0.16, 1.1, 0.06]}
            at={[-0.22, 3.45, 0.52]}
            rot={[0, 0, 0.35]}
            r={0.02}
            color="#c9302c"
          />
          <Box
            size={[0.16, 1.1, 0.06]}
            at={[0.22, 3.45, 0.52]}
            rot={[0, 0, -0.35]}
            r={0.02}
            color="#c9302c"
          />
          <Cyl
            rt={0.32}
            rb={0.32}
            h={0.12}
            at={[0, 2.85, 0.56]}
            rot={[Math.PI / 2, 0, 0]}
            color="#ffcc33"
            rough={0.25}
          />
        </>
      ) : null}
      {arm(-1, armL)}
      {arm(1, armR)}
      <group position={[0, 4, 0]} rotation={head}>
        <Box
          size={[1.6, 1.5, 1.5]}
          at={[0, 0.77, 0]}
          r={0.36}
          color={look.skin}
        />
        <Decal
          map={face(f, look.mustache)}
          size={[1.2, 1.2]}
          at={[0, 0.74, 0.765]}
        />
        {look.hair ? (
          <>
            <Box
              size={[1.78, 0.6, 1.7]}
              at={[0, 1.42, -0.04]}
              r={0.25}
              color={look.hair}
            />
            <Box
              size={[1.78, 1.2, 0.5]}
              at={[0, 0.98, -0.62]}
              r={0.2}
              color={look.hair}
            />
          </>
        ) : null}
        {look.hat === "cap" ? (
          <>
            <Box
              size={[1.7, 0.42, 1.62]}
              at={[0, 1.34, -0.02]}
              r={0.2}
              color="#1f63e6"
              rough={0.5}
            />
            <Ball
              r={0.86}
              at={[0, 1.42, -0.04]}
              scale={[1, 0.8, 0.96]}
              color="#1f63e6"
              rough={0.5}
            />
            <Box
              size={[1.5, 0.12, 1.25]}
              at={[0, 1.24, 1.15]}
              rot={[0.05, 0, 0]}
              r={0.06}
              color="#123f9e"
              rough={0.5}
            />
            <Ball r={0.11} at={[0, 2.12, -0.04]} color="#123f9e" />
          </>
        ) : null}
        {look.hat === "straw" ? (
          <>
            <Cyl rt={1.6} rb={1.7} h={0.12} at={[0, 1.42, 0]} color="#e8c66a" />
            <Cyl rt={0.7} rb={0.88} h={0.75} at={[0, 1.8, 0]} color="#e8c66a" />
            <Cyl rt={0.89} rb={0.9} h={0.2} at={[0, 1.56, 0]} color="#b03a2e" />
          </>
        ) : null}
      </group>
      {children}
    </group>
  );
};

export const Ancla: React.FC<{ at?: V3 }> = ({ at = [0, 0, 0] }) => (
  <group position={at}>
    <Box
      size={[0.26, 1.7, 0.26]}
      at={[0, 0.95, 0]}
      color="#4b5568"
      rough={0.4}
    />
    <Box
      size={[1.1, 0.22, 0.22]}
      at={[0, 1.5, 0]}
      color="#4b5568"
      rough={0.4}
    />
    <mesh position={[0, 0.85, 0]} rotation={[0, 0, Math.PI]} castShadow>
      <torusGeometry args={[0.7, 0.14, 10, 24, Math.PI]} />
      <meshStandardMaterial color="#4b5568" roughness={0.4} />
    </mesh>
    <mesh position={[0, 2, 0]} castShadow>
      <torusGeometry args={[0.22, 0.08, 10, 20]} />
      <meshStandardMaterial color="#4b5568" roughness={0.4} />
    </mesh>
  </group>
);

export const Vaca: React.FC<{ kick?: number }> = ({ kick = 0 }) => (
  <group>
    <Box size={[2, 1.9, 3.4]} at={[0, 2.4, 0]} r={0.3} color="#fafafa" />
    <Box size={[2.05, 0.9, 1.1]} at={[0, 2.9, -0.7]} r={0.2} color="#26262c" />
    <Box size={[2.05, 0.8, 0.8]} at={[0, 2, 0.8]} r={0.2} color="#26262c" />
    <Box size={[1.4, 1.4, 1.3]} at={[0, 3.3, 2.1]} r={0.25} color="#fafafa" />
    <Box size={[1.2, 0.65, 0.5]} at={[0, 2.95, 2.85]} r={0.2} color="#f2a5b0" />
    {[-1, 1].map((s) => (
      <group key={s}>
        <Ball r={0.2} at={[s * 0.4, 3.6, 2.72]} color="#fff" />
        <Ball r={0.11} at={[s * 0.4, 3.6, 2.88]} color="#111" />
        <Box
          size={[0.6, 0.3, 0.2]}
          at={[s * 0.95, 3.7, 1.95]}
          r={0.08}
          color="#26262c"
        />
        <Cyl
          rt={0.03}
          rb={0.13}
          h={0.5}
          at={[s * 0.45, 4.15, 2]}
          color="#e9dcb5"
        />
        {[-1.2, 1.2].map((z) => (
          <group
            key={z}
            position={[s * 0.65, 1.6, z]}
            rotation={[Math.sin(kick + z + s) * 0.6, 0, 0]}
          >
            <Box size={[0.6, 1.6, 0.6]} at={[0, -0.7, 0]} color="#fafafa" />
            <Box size={[0.62, 0.3, 0.62]} at={[0, -1.45, 0]} color="#3a3a42" />
          </group>
        ))}
      </group>
    ))}
  </group>
);

export const Taxi: React.FC = () => (
  <group>
    <Box
      size={[3.4, 1.2, 7]}
      at={[0, 1.3, 0]}
      r={0.3}
      color="#ffc21f"
      rough={0.35}
    />
    <Box
      size={[3, 1.3, 3.6]}
      at={[0, 2.4, -0.3]}
      r={0.35}
      color="#ffc21f"
      rough={0.35}
    />
    <Box
      size={[3.06, 0.8, 2.9]}
      at={[0, 2.45, -0.3]}
      r={0.1}
      color="#26303f"
      rough={0.15}
    />
    <Box
      size={[2.5, 0.8, 3.66]}
      at={[0, 2.45, -0.3]}
      r={0.1}
      color="#26303f"
      rough={0.15}
    />
    <Box size={[1.5, 0.5, 0.6]} at={[0, 3.25, -0.3]} r={0.08} color="#fff" />
    <Decal
      map={sign(["TAXI"], "#fff", "#111", 256, 90)}
      size={[1.4, 0.45]}
      at={[0, 3.25, 0.02]}
    />
    {[-1, 1].map((s) => (
      <group key={s}>
        <Box
          size={[0.7, 0.4, 0.1]}
          at={[s * 1.1, 1.45, 3.5]}
          color="#fff7c9"
          glow={0.7}
        />
        {Array.from({ length: 10 }, (_, i) => (
          <Box
            key={i}
            size={[0.04, 0.25, 0.34]}
            at={[s * 1.71, 1.5 + (i % 2) * 0.25, -1.6 + i * 0.34]}
            r={0}
            color="#17171c"
          />
        ))}
        {[-2.1, 2.1].map((z) => (
          <group
            key={z}
            position={[s * 1.6, 0.75, z]}
            rotation={[0, 0, Math.PI / 2]}
          >
            <Cyl rt={0.75} rb={0.75} h={0.5} color="#22222a" />
            <Cyl rt={0.36} rb={0.36} h={0.54} color="#c9ced8" />
          </group>
        ))}
      </group>
    ))}
  </group>
);

export const Perro: React.FC<{
  f: number;
  color?: string;
  orejas?: string;
  children?: React.ReactNode;
}> = ({ f, color = "#c98544", orejas = "#8a5426", children }) => (
  <group>
    <Box size={[0.9, 0.9, 1.8]} at={[0, 1.3, 0]} r={0.2} color={color} />
    <Box size={[1, 0.95, 0.9]} at={[0, 2, 1.1]} r={0.2} color={color} />
    <Box size={[0.55, 0.4, 0.5]} at={[0, 1.8, 1.7]} r={0.12} color="#f3dcc0" />
    <Ball r={0.12} at={[0, 1.95, 1.97]} color="#1b1b20" />
    <Box size={[0.25, 0.12, 0.4]} at={[0, 1.55, 1.8]} color="#ef6f86" />
    <Box size={[1.05, 0.2, 0.5]} at={[0, 1.6, 0.8]} color="#e53935" />
    <group
      position={[0, 1.6, -0.9]}
      rotation={[0.8, 0, Math.sin(f * 0.6) * 0.6]}
    >
      <Box size={[0.22, 0.9, 0.22]} at={[0, 0.4, 0]} color={color} />
    </group>
    {[-1, 1].map((s) => (
      <group key={s}>
        <Ball r={0.12} at={[s * 0.26, 2.15, 1.53]} color="#1b1b20" />
        <Box size={[0.25, 0.55, 0.3]} at={[s * 0.52, 2.2, 1]} color={orejas} />
        {[-0.6, 0.6].map((z) => (
          <group
            key={z}
            position={[s * 0.28, 0.95, z]}
            rotation={[Math.sin(f * 0.5 + z * 3 + s) * 0.7, 0, 0]}
          >
            <Box size={[0.3, 0.9, 0.3]} at={[0, -0.35, 0]} color="#f3dcc0" />
          </group>
        ))}
      </group>
    ))}
    {children}
  </group>
);

/** Cama con el largo sobre Z y la cabecera en -Z. */
export const Cama: React.FC<{ color?: string; children?: React.ReactNode }> = ({
  color = "#2f7de1",
  children,
}) => (
  <group>
    <Box size={[4, 0.6, 7]} at={[0, 0.9, 0]} color="#8b5a34" />
    <Box size={[4.2, 2.8, 0.4]} at={[0, 1.7, -3.5]} color="#7a4c2a" />
    <Box size={[3.8, 0.7, 6.7]} at={[0, 1.5, 0]} r={0.2} color="#f7f4ea" />
    <Box size={[4, 0.5, 4.2]} at={[0, 1.8, 1.4]} r={0.2} color={color} />
    <Box size={[2.6, 0.5, 1.3]} at={[0, 2, -2.5]} r={0.24} color="#fff" />
    {[-1, 1].map((x) =>
      [-1, 1].map((z) => (
        <Box
          key={`${x}${z}`}
          size={[0.4, 0.8, 0.4]}
          at={[x * 1.7, 0.3, z * 3.1]}
          color="#7a4c2a"
        />
      )),
    )}
    {children}
  </group>
);

export const Sillon: React.FC = () => (
  <group>
    <Box size={[4, 1.2, 3.4]} at={[0, 0.8, 0]} r={0.3} color="#8e3b46" />
    <Box size={[4, 4, 0.9]} at={[0, 2.6, -1.6]} r={0.35} color="#8e3b46" />
    <Box size={[0.9, 2, 3.4]} at={[-2, 1.6, 0]} r={0.35} color="#7a2f3a" />
    <Box size={[0.9, 2, 3.4]} at={[2, 1.6, 0]} r={0.35} color="#7a2f3a" />
  </group>
);

/** Palanca gigante; on = 1 es gravedad encendida (arriba), 0 apagada. */
export const Palanca: React.FC<{ on: number }> = ({ on }) => (
  <group>
    <Box
      size={[5, 1.2, 3.6]}
      at={[0, 0.6, 0]}
      r={0.2}
      color="#5b6475"
      rough={0.4}
    />
    <Box size={[0.5, 0.3, 3]} at={[0, 1.2, 0]} color="#22252e" />
    <group position={[0, 1, 0]} rotation={[0.95 - on * 1.9, 0, 0]}>
      <Cyl
        rt={0.28}
        rb={0.34}
        h={6}
        at={[0, 3, 0]}
        color="#d8dde8"
        rough={0.25}
      />
      <Ball
        r={0.95}
        at={[0, 6.3, 0]}
        color="#e8262a"
        rough={0.25}
        glow={0.15}
      />
    </group>
    <Decal
      map={sign(["GRAVEDAD"], "#ffd23b", "#1b1b22", 512, 110)}
      size={[4.6, 1]}
      at={[0, 0.62, 1.83]}
    />
  </group>
);

export type CasaProps = {
  wall: string;
  line: string;
  roof: string;
  roofLine: string;
  night: boolean;
  hole?: boolean;
};

/** Casa de 10×7×9 con techo a dos aguas; la fachada mira a +Z. */
export const Casa: React.FC<CasaProps> = ({
  wall,
  line,
  roof,
  roofLine,
  night,
  hole,
}) => {
  const win = (x: number, y: number) => (
    <group position={[x, y, 4.55]}>
      <Box size={[2.3, 2.3, 0.2]} color="#fff" />
      <Box
        size={[1.9, 1.9, 0.24]}
        color={night ? "#ffc65c" : "#9fd4f5"}
        glow={night ? 0.9 : 0.05}
        r={0.02}
        rough={0.2}
      />
      <Box size={[0.14, 1.9, 0.3]} color="#fff" r={0.02} />
      <Box size={[1.9, 0.14, 0.3]} color="#fff" r={0.02} />
    </group>
  );
  const gable = new THREE.Shape([
    new THREE.Vector2(-5, 0),
    new THREE.Vector2(5, 0),
    new THREE.Vector2(0, 4),
  ]);
  return (
    <group>
      <Box size={[10, 7, 9]} at={[0, 3.5, 0]} map={planks(wall, line)} r={0} />
      <mesh position={[0, 7, -4.5]} castShadow>
        <extrudeGeometry args={[gable, { depth: 9, bevelEnabled: false }]} />
        <meshStandardMaterial color={wall} roughness={0.8} />
      </mesh>
      {[-1, 1].map((s) => (
        <group
          key={s}
          position={[s * 2.75, 9.15, 0]}
          rotation={[0, 0, -s * 0.675]}
        >
          <Box size={[7.3, 0.45, 10.4]} map={tiles(roof, roofLine)} r={0} />
        </group>
      ))}
      {hole ? (
        <Cyl
          rt={2.6}
          rb={2.6}
          h={0.3}
          at={[2.4, 9.75, 0.5]}
          rot={[0, 0, -0.675]}
          seg={9}
          color="#17131c"
        />
      ) : null}
      <Box size={[1.3, 3, 1.3]} at={[-3, 10.2, -2]} color="#a5523f" />
      <Box size={[2.4, 4, 0.3]} at={[0, 2, 4.55]} color="#7b4a2b" />
      <Ball r={0.16} at={[0.8, 2, 4.78]} color="#ffd34d" />
      <Box size={[3.2, 0.4, 1.4]} at={[0, 0.2, 5.2]} color="#c9ccd4" />
      {win(-3.2, 3.7)}
      {win(3.2, 3.7)}
    </group>
  );
};

export const Arbol: React.FC<{ s?: number }> = ({ s = 1 }) => (
  <group scale={s}>
    <Box size={[1.1, 4, 1.1]} at={[0, 2, 0]} color="#7a4f30" />
    <Box size={[5, 2.2, 5]} at={[0, 4.6, 0]} r={0.3} color="#3f9a35" />
    <Box size={[3.8, 2, 3.8]} at={[0.3, 6.4, -0.2]} r={0.3} color="#4bb03f" />
    <Box size={[2.2, 1.4, 2.2]} at={[-0.1, 7.9, 0.1]} r={0.3} color="#5cc24e" />
  </group>
);

export const Farol: React.FC<{ night: boolean }> = ({ night }) => (
  <group>
    <Cyl rt={0.14} rb={0.2} h={8} at={[0, 4, 0]} color="#2b2d38" />
    <Box
      size={[1, 1.1, 1]}
      at={[0, 8.3, 0]}
      color="#ffe3a1"
      glow={night ? 1.4 : 0.1}
    />
    <Box size={[1.3, 0.25, 1.3]} at={[0, 8.95, 0]} color="#2b2d38" />
  </group>
);

export const Torre: React.FC = () => {
  const hora = useContext(Hora);
  return (
    <group>
      <Box size={[7, 22, 7]} at={[0, 11, 0]} color="#efe9dc" />
      <Box size={[8, 0.8, 8]} at={[0, 22, 0]} color="#d9cfb8" />
      <Cyl
        rt={0}
        rb={5.8}
        h={7}
        at={[0, 25.8, 0]}
        rot={[0, Math.PI / 4, 0]}
        seg={4}
        color="#c8453b"
      />
      <Cyl
        rt={2.9}
        rb={2.9}
        h={0.3}
        at={[0, 17.5, 3.5]}
        rot={[Math.PI / 2, 0, 0]}
        color="#3a3a48"
      />
      <mesh position={[0, 17.5, 3.72]}>
        <circleGeometry args={[2.6, 40]} />
        <meshBasicMaterial map={clock(hora)} />
      </mesh>
    </group>
  );
};

/** Mansión del alcalde: techo plano a y=14 y piscina al frente. */
export const Mansion = React.memo(function Mansion({
  night,
}: {
  night: boolean;
}) {
  return (
    <group>
      <Box size={[26, 14, 16]} at={[0, 7, 0]} color="#f3ead9" r={0.1} />
      <Box size={[27.4, 0.9, 17.4]} at={[0, 13.9, 0]} color="#c9a24b" />
      {[-1, 1].map((s) => (
        <group key={s}>
          <Box
            size={[27.4, 0.9, 0.6]}
            at={[0, 14.7, s * 8.4]}
            color="#e8dcc0"
          />
          <Box
            size={[0.6, 0.9, 17.4]}
            at={[s * 13.4, 14.7, 0]}
            color="#e8dcc0"
          />
        </group>
      ))}
      {[-9.5, -4.8, 4.8, 9.5].map((x) =>
        [4, 10].map((y) => (
          <Box
            key={`${x}${y}`}
            size={[2.4, 3, 0.3]}
            at={[x, y, 8.05]}
            color={night ? "#ffc65c" : "#9fd4f5"}
            glow={night ? 0.8 : 0.05}
          />
        )),
      )}
      {[-2.4, 2.4].map((x) => (
        <Cyl key={x} rt={0.6} rb={0.6} h={9} at={[x, 4.5, 9.6]} color="#fff" />
      ))}
      <Box size={[7, 0.8, 4]} at={[0, 9, 9.6]} color="#c9a24b" />
      <Box size={[3.4, 6, 0.3]} at={[0, 3, 8.1]} color="#6d3f24" />
      <Box size={[15, 0.5, 10]} at={[0, 0.2, 19]} color="#f4f4f6" />
      <Box
        size={[13, 0.3, 8]}
        at={[0, 0.42, 19]}
        color="#35b6e8"
        rough={0.1}
        glow={night ? 0.25 : 0.05}
      />
    </group>
  );
});
