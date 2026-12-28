import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import React, { useLayoutEffect } from "react";
import { random, useVideoConfig } from "remotion";
import * as THREE from "three";
import {
  Arbol,
  Ball,
  Box,
  Casa,
  CasaProps,
  Cyl,
  Farol,
  Torre,
  V3,
} from "./Bloques";
import { DetallesCalle, Fachada, LuzFarol } from "./Detalles";
import { cobble, grass } from "./textures";

export type Cam = { pos: V3; look: V3; fov?: number; roll?: number };

const Camara: React.FC<Cam> = ({ pos, look, fov = 50, roll = 0 }) => {
  const get = useThree((s) => s.get);
  useLayoutEffect(() => {
    const camera = get().camera as THREE.PerspectiveCamera;
    camera.position.set(...pos);
    camera.lookAt(...look);
    camera.rotateZ(roll);
    camera.fov = fov;
    camera.near = 0.3;
    camera.far = 900;
    camera.updateProjectionMatrix();
  });
  return null;
};

const Luces: React.FC<{ night: boolean; focus: V3; reach: number }> = ({
  night,
  focus,
  reach,
}) => {
  const sun: V3 = night ? [-28, 50, 34] : [30, 48, 30];
  const target = React.useMemo(() => new THREE.Object3D(), []);
  return (
    <>
      <hemisphereLight
        args={
          night ? ["#6f8fe0", "#2a3148", 1.75] : ["#dcebff", "#8ba67c", 1.7]
        }
      />
      <primitive object={target} position={focus} />
      <directionalLight
        key={reach}
        castShadow
        target={target}
        color={night ? "#a9c1ff" : "#fff0d2"}
        intensity={night ? 1.5 : 2.9}
        position={[focus[0] + sun[0], focus[1] + sun[1], focus[2] + sun[2]]}
        shadow-mapSize={[4096, 4096]}
        shadow-bias={-0.0004}
        shadow-normalBias={0.14}
        shadow-radius={3}
        shadow-camera-left={-reach}
        shadow-camera-right={reach}
        shadow-camera-top={reach}
        shadow-camera-bottom={-reach}
        shadow-camera-far={160}
      />
    </>
  );
};

export const Nube: React.FC<{ at: V3; s: number }> = ({ at, s }) => (
  <group position={at} scale={s}>
    {(
      [
        [0, 0, 0, 3],
        [3, -0.4, 0.5, 2.3],
        [-3, -0.5, 0.3, 2.2],
        [1.2, 1.2, -0.4, 2.2],
      ] as const
    ).map(([x, y, z, r]) => (
      <mesh key={x} position={[x, y, z]} scale={[1, 0.7, 1]}>
        <sphereGeometry args={[r, 16, 12]} />
        <meshStandardMaterial
          color="#fff"
          emissive="#cfe0ff"
          emissiveIntensity={0.25}
        />
      </mesh>
    ))}
  </group>
);

const Cielo = React.memo(function Cielo({ night }: { night: boolean }) {
  return (
    <>
      {night ? (
        <>
          <mesh position={[70, 150, -260]}>
            <sphereGeometry args={[22, 32, 24]} />
            <meshBasicMaterial color="#fff8dc" fog={false} />
          </mesh>
          {Array.from({ length: 160 }, (_, i) => {
            const a = random(`sa${i}`) * Math.PI * 2;
            const h = 0.05 + random(`sh${i}`) * 1.35;
            return (
              <mesh
                key={i}
                position={[
                  Math.cos(a) * Math.cos(h) * 420,
                  Math.sin(h) * 420,
                  Math.sin(a) * Math.cos(h) * 420,
                ]}
              >
                <sphereGeometry args={[0.6 + random(`sr${i}`) * 0.9, 6, 5]} />
                <meshBasicMaterial color="#fff" fog={false} />
              </mesh>
            );
          })}
        </>
      ) : (
        Array.from({ length: 12 }, (_, i) => (
          <Nube
            key={i}
            at={[
              (random(`nx${i}`) - 0.5) * 260,
              48 + random(`ny${i}`) * 40,
              -170 + random(`nz${i}`) * 240,
            ]}
            s={2 + random(`ns${i}`) * 2.5}
          />
        ))
      )}
    </>
  );
});

/** Escenario 3D: cámara, luz, cielo y suelo, comunes a todos los planos. */
export const Escenario: React.FC<{
  cam: Cam;
  night: boolean;
  focus?: V3;
  reach?: number;
  cielo?: string;
  children: React.ReactNode;
}> = ({ cielo, cam, night, focus = [0, 0, 0], reach = 45, children }) => {
  const { width, height } = useVideoConfig();
  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        background:
          cielo ??
          (night
            ? "linear-gradient(#0b1233, #1d2c63 60%, #34457f)"
            : "linear-gradient(#5b9fe6, #a9d3f7 60%, #dff0fb)"),
      }}
    >
      <ThreeCanvas
        width={width}
        height={height}
        shadows="percentage"
        gl={{
          antialias: true,
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: night ? 1.25 : 1.25,
        }}
      >
        <fog attach="fog" args={[night ? "#25356d" : "#c3def5", 90, 420]} />
        <Camara {...cam} />
        <Luces night={night} focus={focus} reach={reach} />
        <Cielo night={night} />
        <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <planeGeometry args={[700, 700]} />
          <meshStandardMaterial map={grass()} roughness={1} />
        </mesh>
        {children}
      </ThreeCanvas>
    </div>
  );
};

const COLORES: Omit<CasaProps, "night">[] = [
  { wall: "#f3c55b", line: "#d9a63c", roof: "#c4473a", roofLine: "#8f2f26" },
  { wall: "#7fc4d6", line: "#5fa5b8", roof: "#3d5a80", roofLine: "#283e5c" },
  { wall: "#f09a8a", line: "#d47c6d", roof: "#7a4b8c", roofLine: "#563064" },
  { wall: "#b5d99c", line: "#94bd7a", roof: "#a65f35", roofLine: "#753f20" },
  { wall: "#f6efe0", line: "#d8cdb6", roof: "#3f8f6b", roofLine: "#2a6549" },
];
export const casaColor = (i: number) => COLORES[i % COLORES.length];

/** Cuerdas del techo a estacas en el suelo, a ambos lados de la casa. */
export const Amarras: React.FC = () => (
  <>
    {[-1, 1].map((s) =>
      [-3, 3].map((z) => (
        <group key={`${s}${z}`}>
          <Cuerda a={[s * 1.2, 11.2, z]} b={[s * 5.9, 7, z]} />
          <Cuerda a={[s * 5.9, 7, z]} b={[s * 9.5, 0.7, z]} />
          <Box
            size={[0.5, 1.8, 0.5]}
            at={[s * 9.6, 0.5, z]}
            rot={[0, 0, -s * 0.3]}
            color="#6e4526"
          />
        </group>
      )),
    )}
  </>
);

const Cuerda: React.FC<{ a: V3; b: V3 }> = ({ a, b }) => {
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const len = Math.hypot(dx, dy);
  return (
    <Cyl
      rt={0.2}
      rb={0.2}
      h={len}
      seg={8}
      at={[(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, a[2]]}
      rot={[0, 0, -Math.atan2(dx, dy)]}
      color="#d6ab66"
    />
  );
};

export const CasaAmarrada = React.memo(function CasaAmarrada({
  i,
  night,
  hole,
  letrero,
}: {
  i: number;
  night: boolean;
  hole?: boolean;
  letrero?: string;
}) {
  return (
    <group>
      <Casa {...casaColor(i)} night={night} hole={hole} />
      <Fachada i={i} night={night} letrero={letrero} />
      <Amarras />
    </group>
  );
});

const LETREROS: Record<number, string> = {
  1: "TACOS",
  2: "PANADERÍA",
  4: "ESCUELA",
  5: "ANCLAS Y CUERDAS",
  7: "BARBERÍA",
  8: "FARMACIA",
};

/** La calle principal: va sobre el eje Z, con la torre del reloj al fondo. */
export const Calle = React.memo(function Calle({ night }: { night: boolean }) {
  return (
    <group>
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, 0.06, -30]}
        receiveShadow
      >
        <planeGeometry args={[13, 160]} />
        <meshStandardMaterial map={cobble(1, 12)} roughness={0.9} />
      </mesh>
      {[-1, 1].map((s) => (
        <group key={s}>
          <Box
            size={[3, 0.4, 160]}
            at={[s * 8, 0.12, -30]}
            r={0}
            color="#d4d6db"
          />
          {Array.from({ length: 5 }, (_, i) => (
            <group key={i}>
              <group
                position={[s * 19, 0, 8 - i * 23]}
                rotation={[0, -s * (Math.PI / 2), 0]}
              >
                <CasaAmarrada
                  i={i * 2 + (s > 0 ? 1 : 0)}
                  night={night}
                  letrero={LETREROS[i * 2 + (s > 0 ? 1 : 0)]}
                />
              </group>
              <group position={[s * 8.6, 0.3, 19 - i * 23]}>
                <Farol night={night} />
                {night ? <LuzFarol /> : null}
              </group>
              <group position={[s * 34, 0, 16 - i * 23]}>
                <Arbol s={1.2 + random(`t${s}${i}`) * 0.5} />
              </group>
            </group>
          ))}
        </group>
      ))}
      <group position={[0, 0, -118]}>
        <Torre />
      </group>
      <DetallesCalle night={night} />
      {/* segunda fila de casas */}
      {[-1, 1].map((s) =>
        [0, 1, 2, 3].map((i) => (
          <group
            key={`${s}${i}`}
            position={[s * 50, 0, -4 - i * 25]}
            rotation={[0, -s * (Math.PI / 2), 0]}
          >
            <Casa {...casaColor(i * 3 + (s > 0 ? 2 : 0))} night={night} />
          </group>
        )),
      )}
      <Montes />
    </group>
  );
});

export const Montes = React.memo(function Montes() {
  return (
    <>
      {Array.from({ length: 11 }, (_, i) => {
        const h = 50 + random(`mh${i}`) * 45;
        const x = -200 + i * 40;
        return (
          <group
            key={i}
            position={[x, 0, -235 - random(`mz${i}`) * 25]}
            rotation={[0, i, 0]}
          >
            <mesh position={[0, h / 2, 0]}>
              <coneGeometry args={[h * 0.75, h, 6]} />
              <meshStandardMaterial color="#6e84a3" flatShading />
            </mesh>
            <mesh position={[0, h * 0.86, 0]}>
              <coneGeometry args={[h * 0.225, h * 0.3, 6]} />
              <meshStandardMaterial color="#fff" flatShading />
            </mesh>
          </group>
        );
      })}
      {Array.from({ length: 46 }, (_, i) => (
        <group
          key={i}
          position={[
            (random(`px${i}`) - 0.5) * 300,
            0,
            -150 - random(`pz${i}`) * 45,
          ]}
        >
          <Ball r={0.1} />
          <mesh position={[0, 7, 0]}>
            <coneGeometry args={[4, 14, 7]} />
            <meshStandardMaterial color="#2c6e4a" flatShading />
          </mesh>
        </group>
      ))}
    </>
  );
});
