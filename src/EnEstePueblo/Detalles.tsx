import React, { useLayoutEffect, useMemo, useRef } from "react";
import { random, useCurrentFrame } from "remotion";
import * as THREE from "three";
import { Ball, Box, Cyl, Decal, V3 } from "./Bloques";
import { halo, sign, stripes } from "./textures";

type Pieza = { at: V3; scale?: V3; rot?: V3; color: string };

const GEOS = {
  box: new THREE.BoxGeometry(1, 1, 1),
  cone: new THREE.ConeGeometry(0.5, 1, 5),
  ball: new THREE.IcosahedronGeometry(0.5, 1),
  flag: new THREE.ConeGeometry(0.5, 1, 3),
};

/** Muchas piezas pequeñas iguales en un solo dibujo (pasto, flores, vallas). */
export const Muchos: React.FC<{
  geo: keyof typeof GEOS;
  items: Pieza[];
  shadow?: boolean;
}> = ({ geo, items, shadow = true }) => {
  const ref = useRef<THREE.InstancedMesh>(null);
  useLayoutEffect(() => {
    const mesh = ref.current!;
    const o = new THREE.Object3D();
    const c = new THREE.Color();
    items.forEach((p, i) => {
      o.position.set(...p.at);
      o.rotation.set(...(p.rot ?? [0, 0, 0]));
      o.scale.set(...(p.scale ?? [1, 1, 1]));
      o.updateMatrix();
      mesh.setMatrixAt(i, o.matrix);
      mesh.setColorAt(i, c.set(p.color));
    });
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  }, [items]);
  return (
    <instancedMesh
      ref={ref}
      args={[GEOS[geo], undefined, items.length]}
      frustumCulled={false}
      castShadow={shadow}
      receiveShadow
    >
      <meshStandardMaterial roughness={0.8} />
    </instancedMesh>
  );
};

const FLORES = ["#ff5d73", "#ffd23f", "#ffffff", "#c77dff", "#ff9f45"];
const range = (n: number) => Array.from({ length: n }, (_, i) => i);

/** Adornos de la fachada y jardín; mismas coordenadas que Casa (frente en +Z). */
export const Fachada: React.FC<{
  i: number;
  night: boolean;
  letrero?: string;
}> = ({ i, night, letrero }) => {
  const accent = ["#2f7d5b", "#b5403a", "#2f5fa8", "#8a4fa3", "#d9822b"][i % 5];
  const flores = useMemo(() => {
    const out: Pieza[] = [];
    for (const s of [-1, 1]) {
      // jardinera de la ventana
      for (const k of range(7)) {
        out.push({
          at: [
            s * 3.2 - 1 + k * 0.33,
            2.62 + random(`fy${i}${s}${k}`) * 0.2,
            5,
          ],
          scale: [0.42, 0.42, 0.42],
          color: FLORES[(k + i) % 5],
        });
      }
      // cantero junto al camino
      for (const k of range(9)) {
        out.push({
          at: [s * (1.75 + random(`gx${i}${k}`) * 0.5), 0.5, 5.6 + k * 0.42],
          scale: [0.36, 0.36, 0.36],
          color: FLORES[(k * 2 + i) % 5],
        });
      }
    }
    return out;
  }, [i]);
  const valla = useMemo(() => {
    const out: Pieza[] = [];
    for (const s of [-1, 1]) {
      for (const k of range(8)) {
        const at: V3 = [s * (2.1 + k * 0.72), 0.85, 9.2];
        out.push({ at, scale: [0.34, 1.7, 0.16], color: "#fdfdfd" });
        out.push({
          at: [at[0], 1.7, 9.2],
          scale: [0.24, 0.24, 0.16],
          rot: [0, 0, Math.PI / 4],
          color: "#fdfdfd",
        });
      }
      for (const y of [0.6, 1.25]) {
        out.push({
          at: [s * 4.6, y, 9.1],
          scale: [5.6, 0.18, 0.12],
          color: "#eceff3",
        });
      }
    }
    return out;
  }, []);
  const arbustos = useMemo(
    () =>
      [-4.4, -3.3, -2.2, 2.2, 3.3, 4.4].map((x, k) => ({
        at: [x, 0.7, 5.3] as V3,
        scale: [1.5, 1.4 + random(`ab${i}${k}`) * 0.5, 1.3] as V3,
        color: k % 2 ? "#3c8f35" : "#4ca844",
      })),
    [i],
  );
  return (
    <group>
      {/* zócalo de piedra, esquinas y cornisa */}
      <Box size={[10.3, 0.8, 9.3]} at={[0, 0.4, 0]} r={0.05} color="#9a9da6" />
      {[-1, 1].map((x) =>
        [-1, 1].map((z) => (
          <Box
            key={`${x}${z}`}
            size={[0.5, 7, 0.5]}
            at={[x * 4.95, 3.5, z * 4.45]}
            r={0.05}
            color="#fff"
          />
        )),
      )}
      <Box size={[10.2, 0.35, 0.3]} at={[0, 6.95, 4.6]} r={0.05} color="#fff" />
      {/* ventana del ático */}
      <Cyl
        rt={0.95}
        rb={0.95}
        h={0.2}
        at={[0, 8.5, 4.55]}
        rot={[Math.PI / 2, 0, 0]}
        color="#fff"
      />
      <Cyl
        rt={0.72}
        rb={0.72}
        h={0.24}
        at={[0, 8.5, 4.56]}
        rot={[Math.PI / 2, 0, 0]}
        color={night ? "#ffc65c" : "#9fd4f5"}
        glow={night ? 0.9 : 0.05}
      />
      {/* contraventanas y jardineras */}
      {[-3.2, 3.2].map((x) => (
        <group key={x}>
          {[-1, 1].map((s) => (
            <Box
              key={s}
              size={[0.62, 2.3, 0.18]}
              at={[x + s * 1.45, 3.7, 4.62]}
              r={0.04}
              color={accent}
            />
          ))}
          <Box
            size={[2.5, 0.5, 0.6]}
            at={[x, 2.3, 4.95]}
            r={0.05}
            color="#8a5630"
          />
        </group>
      ))}
      {/* puerta: marco, farolito y tejadillo */}
      <Box
        size={[0.3, 4.3, 0.4]}
        at={[-1.35, 2.15, 4.6]}
        r={0.04}
        color="#fff"
      />
      <Box
        size={[0.3, 4.3, 0.4]}
        at={[1.35, 2.15, 4.6]}
        r={0.04}
        color="#fff"
      />
      <Box
        size={[3.6, 0.25, 1.9]}
        at={[0, 4.6, 5.3]}
        rot={[0.25, 0, 0]}
        r={0.05}
        color={accent}
      />
      <Box
        size={[0.35, 0.55, 0.35]}
        at={[1.75, 3.5, 4.9]}
        color="#ffe2a0"
        glow={night ? 1.6 : 0.15}
      />
      {/* chimenea */}
      <Box
        size={[1.6, 0.35, 1.6]}
        at={[-3, 11.7, -2]}
        r={0.05}
        color="#7d3b2d"
      />
      <Humo at={[-3, 12, -2]} k={i} />
      {letrero ? (
        <group>
          <Box
            size={[7.4, 1.5, 0.3]}
            at={[0, 6.05, 4.85]}
            r={0.08}
            color="#5a3820"
          />
          <Decal
            map={sign([letrero], "#fff4d6", "#5a2d14", 512, 100)}
            size={[7, 1.25]}
            at={[0, 6.05, 5.02]}
          />
          <Decal
            map={stripes(accent)}
            size={[9.6, 1.9]}
            at={[0, 4.95, 5.35]}
            rot={[-0.95, 0, 0]}
          />
        </group>
      ) : null}
      {/* camino, buzón y jardín */}
      <Box
        size={[2.6, 0.16, 3.8]}
        at={[0, 0.08, 7.6]}
        r={0.03}
        color="#c3b69d"
      />
      <Box size={[0.25, 1.6, 0.25]} at={[2.3, 0.8, 9.9]} color="#6e4526" />
      <Box
        size={[0.8, 0.75, 1.1]}
        at={[2.3, 1.9, 9.9]}
        r={0.2}
        color={accent}
      />
      <Box
        size={[0.08, 0.6, 0.2]}
        at={[2.75, 2.3, 9.9]}
        r={0.02}
        color="#ff3b30"
      />
      <Muchos geo="ball" items={arbustos} />
      <Muchos geo="ball" items={flores} />
      <Muchos geo="box" items={valla} />
    </group>
  );
};

/** Humo de chimenea en bucle, movido por el cuadro actual. */
const Humo: React.FC<{ at: V3; k: number }> = ({ at, k }) => {
  const frame = useCurrentFrame();
  return (
    <group position={at}>
      {range(4).map((i) => {
        const p = ((frame + k * 13) / 80 + i / 4) % 1;
        return (
          <mesh
            key={i}
            position={[Math.sin(p * 5 + k) * 0.6 + p * 1.2, p * 5.5, 0]}
            scale={0.4 + p * 1.1}
          >
            <icosahedronGeometry args={[0.8, 1]} />
            <meshStandardMaterial
              color="#f2f4f8"
              transparent
              opacity={0.75 * (1 - p)}
              depthWrite={false}
            />
          </mesh>
        );
      })}
    </group>
  );
};

/** Resplandor de un farol de noche: halo y charco de luz en el suelo. */
export const LuzFarol: React.FC = () => (
  <group>
    <sprite position={[0, 8.3, 0]} scale={[6, 6, 1]}>
      <spriteMaterial
        map={halo()}
        blending={THREE.AdditiveBlending}
        depthWrite={false}
        opacity={0.75}
      />
    </sprite>
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.12, 0]}>
      <planeGeometry args={[17, 17]} />
      <meshBasicMaterial
        map={halo()}
        transparent
        blending={THREE.AdditiveBlending}
        depthWrite={false}
        opacity={0.5}
      />
    </mesh>
  </group>
);

const Banca: React.FC = () => (
  <group>
    {range(3).map((i) => (
      <Box
        key={i}
        size={[3.6, 0.16, 0.4]}
        at={[0, 1.15, -0.45 + i * 0.45]}
        r={0.04}
        color="#a9672f"
      />
    ))}
    {range(2).map((i) => (
      <Box
        key={i}
        size={[3.6, 0.4, 0.14]}
        at={[0, 1.7 + i * 0.55, -0.7]}
        r={0.04}
        color="#a9672f"
      />
    ))}
    {[-1.5, 1.5].map((x) => (
      <React.Fragment key={x}>
        <Box
          size={[0.2, 1.1, 1.1]}
          at={[x, 0.55, 0]}
          r={0.04}
          color="#30333d"
        />
        <Box
          size={[0.2, 1.4, 0.16]}
          at={[x, 1.8, -0.8]}
          r={0.04}
          color="#30333d"
        />
      </React.Fragment>
    ))}
  </group>
);

const Hidrante: React.FC = () => (
  <group>
    <Cyl
      rt={0.42}
      rb={0.5}
      h={1.5}
      at={[0, 0.75, 0]}
      color="#e2332b"
      rough={0.35}
    />
    <Ball
      r={0.45}
      at={[0, 1.55, 0]}
      scale={[1, 0.7, 1]}
      color="#e2332b"
      rough={0.35}
    />
    <Cyl
      rt={0.2}
      rb={0.2}
      h={1.3}
      at={[0, 1.05, 0]}
      rot={[0, 0, Math.PI / 2]}
      color="#ffc93c"
    />
  </group>
);

const Bote: React.FC = () => (
  <group>
    <Cyl rt={0.7} rb={0.58} h={1.8} at={[0, 0.9, 0]} color="#3f7f5c" />
    <Cyl rt={0.78} rb={0.78} h={0.2} at={[0, 1.85, 0]} color="#2b5b41" />
  </group>
);

/** Auto estacionado, sujeto con cadenas al suelo como todo en el pueblo. */
export const Auto: React.FC<{ color: string; night: boolean }> = ({
  color,
  night,
}) => (
  <group>
    <Box
      size={[3.2, 1.1, 6.6]}
      at={[0, 1.25, 0]}
      r={0.3}
      color={color}
      rough={0.3}
    />
    <Box
      size={[2.8, 1.2, 3.4]}
      at={[0, 2.25, -0.3]}
      r={0.35}
      color={color}
      rough={0.3}
    />
    <Box
      size={[2.86, 0.7, 2.7]}
      at={[0, 2.3, -0.3]}
      r={0.1}
      color="#26303f"
      rough={0.15}
    />
    <Box
      size={[2.3, 0.7, 3.46]}
      at={[0, 2.3, -0.3]}
      r={0.1}
      color="#26303f"
      rough={0.15}
    />
    <Box
      size={[3, 0.3, 0.3]}
      at={[0, 0.85, 3.3]}
      color="#c9ced8"
      rough={0.25}
    />
    <Box
      size={[3, 0.3, 0.3]}
      at={[0, 0.85, -3.3]}
      color="#c9ced8"
      rough={0.25}
    />
    {[-1, 1].map((s) => (
      <group key={s}>
        <Box
          size={[0.65, 0.38, 0.1]}
          at={[s, 1.4, 3.3]}
          color="#fff7c9"
          glow={night ? 0.9 : 0.3}
        />
        <Box
          size={[0.65, 0.3, 0.1]}
          at={[s, 1.4, -3.3]}
          color="#e2332b"
          glow={0.3}
        />
        {[-2, 2].map((z) => (
          <group
            key={z}
            position={[s * 1.5, 0.7, z]}
            rotation={[0, 0, Math.PI / 2]}
          >
            <Cyl rt={0.7} rb={0.7} h={0.5} color="#22222a" />
            <Cyl rt={0.33} rb={0.33} h={0.54} color="#c9ced8" />
          </group>
        ))}
        <Cyl
          rt={0.07}
          rb={0.07}
          h={1.9}
          at={[s * 2, 0.75, 0]}
          rot={[0, 0, s * 0.75]}
          color="#9aa3b5"
        />
      </group>
    ))}
  </group>
);

const Fuente: React.FC = () => {
  const frame = useCurrentFrame();
  const gotas = range(36).map((i) => {
    const p = (frame / 26 + random(`fu${i}`)) % 1;
    const a = i * 2.4;
    return {
      at: [
        Math.cos(a) * p * 3.2,
        5.2 + p * 3 - p * p * 7.2,
        Math.sin(a) * p * 3.2,
      ] as V3,
      scale: [0.35, 0.35, 0.35] as V3,
      color: "#bfeaff",
    };
  });
  return (
    <group>
      <Cyl rt={5.2} rb={5.4} h={1.2} at={[0, 0.6, 0]} color="#d7d9df" />
      <Cyl
        rt={4.6}
        rb={4.6}
        h={0.1}
        at={[0, 1.2, 0]}
        color="#4cc3ee"
        rough={0.1}
      />
      <Cyl rt={0.5} rb={0.8} h={3.6} at={[0, 2.4, 0]} color="#d7d9df" />
      <Cyl rt={2} rb={0.6} h={0.8} at={[0, 4.4, 0]} color="#d7d9df" />
      <Muchos geo="ball" items={gotas} shadow={false} />
    </group>
  );
};

const Pajaros: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <>
      {range(7).map((i) => {
        const x = ((frame * 0.22 + i * 17) % 130) - 65;
        const w = Math.sin(frame * 0.5 + i) * 0.5;
        return (
          <group
            key={i}
            position={[x, 27 + (i % 3) * 3.5, -38 - i * 5]}
            rotation={[0, Math.PI / 2, 0]}
          >
            <Box size={[0.4, 0.35, 1.2]} color="#fff" />
            <Box
              size={[1.5, 0.1, 0.5]}
              at={[0.8, 0.1, 0]}
              rot={[0, 0, w]}
              r={0.03}
              color="#e6ecf5"
            />
            <Box
              size={[1.5, 0.1, 0.5]}
              at={[-0.8, 0.1, 0]}
              rot={[0, 0, -w]}
              r={0.03}
              color="#e6ecf5"
            />
          </group>
        );
      })}
    </>
  );
};

const AVISO = ["9:00 PM", "¡AGÁRRESE!"];

/** Todo lo que llena la calle principal (va dentro de Calle). */
export const DetallesCalle: React.FC<{ night: boolean }> = ({ night }) => {
  const banderines = useMemo(
    () =>
      range(5).flatMap((r) =>
        range(19).map((k) => {
          const x = -8.1 + k * 0.9;
          return {
            at: [x, 7.4 + (x * x) / 66 - 0.45, 19 - r * 23] as V3,
            scale: [0.75, 0.95, 0.12] as V3,
            rot: [Math.PI, 0, 0] as V3,
            color: ["#ff5252", "#ffd23f", "#38b6ff", "#4cd37b", "#ff8ad1"][
              k % 5
            ],
          };
        }),
      ),
    [],
  );
  const cordel = useMemo(
    () =>
      range(5).flatMap((r) =>
        range(18).map((k) => {
          const x = -7.65 + k * 0.9;
          return {
            at: [x, 7.4 + (x * x) / 66, 19 - r * 23] as V3,
            scale: [0.96, 0.07, 0.07] as V3,
            rot: [0, 0, Math.atan(x / 33)] as V3,
            color: "#f7f3e6",
          };
        }),
      ),
    [],
  );
  const pasto = useMemo(
    () =>
      range(520).map((i) => {
        const s = i % 2 ? 1 : -1;
        const h = 0.5 + random(`ph${i}`) * 0.7;
        return {
          at: [
            s * (10 + random(`gx${i}`) * 34),
            h / 2,
            26 - random(`gz${i}`) * 128,
          ] as V3,
          scale: [0.3, h, 0.3] as V3,
          color: ["#57b344", "#3f8f33", "#6cc455"][i % 3],
        };
      }),
    [],
  );
  const flores = useMemo(
    () =>
      range(150).map((i) => {
        const s = i % 2 ? 1 : -1;
        return {
          at: [
            s * (26 + random(`wx${i}`) * 20),
            0.35,
            24 - random(`wz${i}`) * 122,
          ] as V3,
          scale: [0.5, 0.5, 0.5] as V3,
          color: FLORES[i % 5],
        };
      }),
    [],
  );
  const bordillo = useMemo(
    () =>
      [-1, 1].flatMap((s) =>
        range(54).map((k) => ({
          at: [s * 6.55, 0.22, 48 - k * 3] as V3,
          scale: [0.4, 0.5, 2.9] as V3,
          color: k % 2 ? "#b9bcc4" : "#eceef2",
        })),
      ),
    [],
  );
  const cebra = useMemo(
    () =>
      [10.5, -26, -72].flatMap((z) =>
        range(7).map((k) => ({
          at: [-5.1 + k * 1.7, 0.08, z] as V3,
          scale: [0.95, 0.04, 3.4] as V3,
          color: "#f4f4f4",
        })),
      ),
    [],
  );
  return (
    <group>
      <Muchos geo="flag" items={banderines} />
      <Muchos geo="box" items={cordel} />
      <Muchos geo="cone" items={pasto} shadow={false} />
      <Muchos geo="ball" items={flores} shadow={false} />
      <Muchos geo="box" items={bordillo} />
      <Muchos geo="box" items={cebra} shadow={false} />
      {(
        [
          [-4.9, -12, "#e2473f", 0],
          [4.9, -25, "#3a86e0", Math.PI],
          [-4.9, -44, "#58b368", 0],
          [4.9, -62, "#f08a3c", Math.PI],
        ] as const
      ).map(([x, z, c, r]) => (
        <group key={z} position={[x, 0.08, z]} rotation={[0, r, 0]}>
          <Auto color={c} night={night} />
        </group>
      ))}
      {[-3.5, -26.5, -49.5].map((z, i) => (
        <group key={z}>
          <group position={[-8.6, 0.3, z - 2.8]} rotation={[0, Math.PI / 2, 0]}>
            <Banca />
          </group>
          <group position={[8.6, 0.3, z + 14]}>
            <Hidrante />
          </group>
          <group position={[i % 2 ? 8.6 : -8.6, 0.3, z + 2.4]}>
            <Bote />
          </group>
        </group>
      ))}
      <group position={[7.6, 0.3, -7]} rotation={[0, -0.25, 0]}>
        <Cyl rt={0.13} rb={0.13} h={5} at={[0, 2.5, 0]} color="#8d93a1" />
        <Box size={[3.6, 1.9, 0.18]} at={[0, 5, 0]} r={0.06} color="#1b1b22" />
        <Decal
          map={sign(AVISO, "#ffd23b", "#1b1b22", 512, 260)}
          size={[3.4, 1.72]}
          at={[0, 5, 0.11]}
        />
      </group>
      <Cyl
        rt={11}
        rb={11}
        h={0.2}
        at={[0, 0.08, -101]}
        seg={40}
        color="#c9ccd4"
      />
      <group position={[0, 0.1, -101]}>
        <Fuente />
      </group>
      {night ? null : <Pajaros />}
    </group>
  );
};

/** Jardín, alberca y adornos de la mansión del alcalde. */
export const DetallesMansion: React.FC<{ night: boolean }> = ({ night }) => {
  const setos = useMemo(() => {
    const out: Pieza[] = [];
    for (const s of [-1, 1]) {
      for (const k of range(9)) {
        out.push({
          at: [s * 11, 0.9, 9.5 + k * 2],
          scale: [1.7, 1.9, 1.9],
          color: k % 2 ? "#3c8f35" : "#4ca844",
        });
      }
    }
    return out;
  }, []);
  const flores = useMemo(
    () =>
      range(44).map((k) => ({
        at: [
          (k < 22 ? -1 : 1) * (4 + (k % 22) * 0.4),
          0.45,
          8.9 + (k % 2) * 0.5,
        ] as V3,
        scale: [0.5, 0.5, 0.5] as V3,
        color: FLORES[k % 5],
      })),
    [],
  );
  return (
    <group>
      <Muchos geo="box" items={setos} />
      <Muchos geo="ball" items={flores} />
      {[-9.5, -4.8, 4.8, 9.5].map((x) =>
        [4, 10].map((y) => (
          <group key={`${x}${y}`} position={[x, y, 8.1]}>
            <Box size={[2.9, 0.35, 0.7]} at={[0, -1.65, 0.1]} color="#fff" />
            <Box size={[2.9, 0.35, 0.5]} at={[0, 1.65, 0.05]} color="#c9a24b" />
            <Box size={[0.15, 3, 0.36]} r={0.02} color="#fff" />
            <Box size={[2.4, 0.15, 0.36]} r={0.02} color="#fff" />
          </group>
        )),
      )}
      <Box size={[26.3, 0.5, 0.4]} at={[0, 7, 8.05]} color="#c9a24b" />
      <Box size={[9, 1.5, 0.3]} at={[0, 11.9, 8.2]} color="#5a3820" />
      <Decal
        map={sign(["CASA DEL ALCALDE"], "#fff4d6", "#5a2d14", 768, 110)}
        size={[8.6, 1.25]}
        at={[0, 11.9, 8.38]}
      />
      {/* sombrillas y camastros */}
      {[-1, 1].map((s) => (
        <group key={s} position={[s * 9, 0, 21]}>
          <Cyl rt={0.1} rb={0.1} h={5} at={[0, 2.5, 0]} color="#fff" />
          <Cyl
            rt={0}
            rb={2.2}
            h={1.1}
            at={[0, 5.2, 0]}
            seg={8}
            color={s > 0 ? "#ff5d73" : "#ffd23f"}
          />
          <Box size={[1.4, 0.3, 3.4]} at={[0, 0.8, 0]} color="#fff" />
          <Box
            size={[1.4, 0.3, 1.6]}
            at={[0, 1.4, -2]}
            rot={[0.8, 0, 0]}
            color="#fff"
          />
        </group>
      ))}
      <mesh
        position={[-3.5, 0.75, 21]}
        rotation={[-Math.PI / 2, 0, 0]}
        castShadow
      >
        <torusGeometry args={[0.85, 0.32, 12, 24]} />
        <meshStandardMaterial color="#ff8a3c" roughness={0.4} />
      </mesh>
      {/* azotea: antena, tinaco y bandera */}
      <Cyl rt={1.6} rb={1.6} h={2.6} at={[-9.5, 15.7, -4]} color="#2e3440" />
      <Cyl rt={0.5} rb={1.65} h={0.7} at={[-9.5, 17.3, -4]} color="#2e3440" />
      <Cyl rt={0.12} rb={0.12} h={7} at={[10, 17.8, -4]} color="#dfe3ea" />
      <Box
        size={[3, 1.8, 0.1]}
        at={[11.5, 20.2, -4]}
        r={0.02}
        color="#2fae6b"
      />
      <Box size={[1.6, 1.3, 1.6]} at={[8.5, 15, 3.5]} color="#aab1bf" />
      {night
        ? [-3.6, 3.6].map((x) => (
            <sprite key={x} position={[x, 5.5, 9.9]} scale={[4, 4, 1]}>
              <spriteMaterial
                map={halo()}
                blending={THREE.AdditiveBlending}
                depthWrite={false}
                opacity={0.8}
              />
            </sprite>
          ))
        : null}
    </group>
  );
};

/** Muebles y cuadros del cuarto donde duermen con ancla. */
export const DetallesCuarto: React.FC = () => (
  <group>
    <Box size={[18, 0.7, 0.2]} at={[0, 0.6, -5.7]} r={0.03} color="#fff" />
    <Box size={[0.2, 0.7, 16]} at={[-7.7, 0.6, 0]} r={0.03} color="#fff" />
    <Decal
      map={sign(["¿YA TE", "AMARRASTE?"], "#ffd23b", "#1b1b22", 512, 340)}
      size={[3.4, 2.3]}
      at={[-5.3, 8.3, -5.75]}
    />
    {/* librero */}
    <Box size={[0.9, 6.4, 3.6]} at={[-7.3, 3.4, 2.4]} color="#7a4c2a" />
    {range(4).map((r) =>
      range(7).map((k) => (
        <Box
          key={`${r}${k}`}
          size={[0.7, 0.8 + random(`lb${r}${k}`) * 0.35, 0.34]}
          at={[-6.95, 1 + r * 1.5, 1.1 + k * 0.43]}
          r={0.02}
          color={
            ["#e2473f", "#3a86e0", "#ffd23f", "#58b368", "#c77dff"][
              (r + k * 2) % 5
            ]
          }
        />
      )),
    )}
    {/* cortinas, pantuflas amarradas y planta */}
    {[-1, 1].map((s) => (
      <Box
        key={s}
        size={[0.9, 4.6, 0.3]}
        at={[4.6 + s * 2.1, 8.3, -5.5]}
        color="#e0567f"
      />
    ))}
    <Box size={[5.6, 0.2, 0.3]} at={[4.6, 10.7, -5.4]} color="#5a3820" />
    <Box size={[0.6, 0.35, 1.1]} at={[-3.2, 0.5, 3]} color="#38b6ff" />
    <Box
      size={[0.6, 0.35, 1.1]}
      at={[-4, 0.5, 3.2]}
      rot={[0, 0.3, 0]}
      color="#38b6ff"
    />
    <Cyl rt={0.8} rb={0.6} h={1.3} at={[6.6, 1, -4.4]} color="#c8643c" />
    {range(6).map((i) => (
      <Ball
        key={i}
        r={0.6}
        at={[
          6.6 + Math.cos(i) * 0.6,
          2.2 + (i % 3) * 0.6,
          -4.4 + Math.sin(i) * 0.5,
        ]}
        color="#4ca844"
      />
    ))}
  </group>
);
