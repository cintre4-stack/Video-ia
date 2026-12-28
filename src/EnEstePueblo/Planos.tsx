import React from "react";
import { Easing, interpolate } from "remotion";
import {
  ALCALDE,
  Ancla,
  Arbol,
  Avatar,
  Ball,
  Box,
  Cama,
  caminar,
  Cyl,
  Decal,
  HEROE,
  Mansion,
  Palanca,
  Perro,
  RAMON,
  Rope,
  Sillon,
  Taxi,
  V3,
  Vaca,
  VECINOS,
} from "./Bloques";
import { Calle, Cam, CasaAmarrada, Montes } from "./Pueblo";
import { DetallesCuarto, DetallesMansion } from "./Detalles";
import { cobble, sign } from "./textures";

export type Vista = {
  cam: Cam;
  night?: boolean;
  cielo?: string;
  focus?: V3;
  reach?: number;
  node: React.ReactNode;
};
export type Plano = {
  line: string;
  /** Fracción de la frase en la que empieza el plano. */
  at: number;
  /** t va de 0 a 1 durante el plano; f son cuadros desde su inicio. */
  ver: (t: number, f: number) => Vista;
};

export const mix = (a: number, b: number, t: number) => a + (b - a) * t;
export const mix3 = (a: V3, b: V3, t: number): V3 => [
  mix(a[0], b[0], t),
  mix(a[1], b[1], t),
  mix(a[2], b[2], t),
];
export const ease = Easing.inOut(Easing.quad);
export const clamp = {
  extrapolateLeft: "clamp",
  extrapolateRight: "clamp",
} as const;
export const bob = (f: number, k = 0) => Math.sin(f * 0.09 + k) * 0.5;

export const G: React.FC<{
  at?: V3;
  rot?: V3;
  s?: number;
  children: React.ReactNode;
}> = ({ at = [0, 0, 0], rot = [0, 0, 0], s = 1, children }) => (
  <group position={at} rotation={rot} scale={s}>
    {children}
  </group>
);

export const FLOTA = (f: number, k = 0) => ({
  armL: [Math.sin(f * 0.12 + k) * 0.5, 1.7 + Math.sin(f * 0.2 + k) * 0.4] as [
    number,
    number,
  ],
  armR: [Math.cos(f * 0.12 + k) * 0.5, 1.7 + Math.cos(f * 0.2 + k) * 0.4] as [
    number,
    number,
  ],
  legL: Math.sin(f * 0.18 + k) * 0.6,
  legR: -Math.sin(f * 0.18 + k) * 0.6,
});

export const HeroeEnCama: React.FC<{ f: number }> = ({ f }) => (
  <Cama>
    <G at={[0, 1.35, 0.1]}>
      <Avatar
        look={HEROE}
        face="scream"
        pose={{ ...FLOTA(f), legL: -1.5, legR: -1.5 }}
      />
    </G>
  </Cama>
);

export const RamonEnSillon: React.FC<{ f: number }> = ({ f }) => (
  <G
    at={[0, bob(f), 0]}
    rot={[0, Math.sin(f * 0.03) * 0.15, Math.sin(f * 0.05) * 0.06]}
  >
    <Sillon />
    <G at={[0, -0.5, 0]}>
      <Avatar
        look={RAMON}
        pose={{
          legL: -1.45,
          legR: -1.45,
          armL: [-0.5, 0.1],
          armR: [-1.35 + Math.sin(f * 0.12) * 0.15, -0.1],
        }}
      />
    </G>
    <Cyl rt={0.4} rb={0.3} h={0.6} at={[1.4, 3.7, 2]} color="#fff" />
  </G>
);

/** Techo de la mansión con palanca y, si se pide, el pueblo detrás. */
export const Techo: React.FC<{
  night: boolean;
  on: number;
  children?: React.ReactNode;
}> = ({ night, on, children }) => (
  <group>
    <Mansion night={night} />
    <DetallesMansion night={night} />
    <G at={[0, 14.35, -1]}>
      <Palanca on={on} />
    </G>
    {[-24, 24].map((x) => (
      <G key={x} at={[x, 0, 6]}>
        <Arbol s={1.5} />
      </G>
    ))}
    {[0, 1, 2].map((i) => (
      <G key={i} at={[-34 + i * 34, 0, -48]}>
        <CasaAmarrada i={i} night={night} />
      </G>
    ))}
    <Montes />
    {children}
  </group>
);

const Cuarto: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <group>
    <Box size={[18, 0.4, 16]} at={[0, 0.1, 0]} r={0} color="#a9703f" />
    <Box size={[18, 16, 0.4]} at={[0, 8, -6]} r={0} color="#8fb7cf" />
    <Box size={[0.4, 16, 16]} at={[-8, 8, 0]} r={0} color="#7fa8c2" />
    <Box size={[7, 0.1, 7]} at={[2, 0.36, 2]} r={0} color="#c94f5c" />
    <Box size={[3.6, 3.6, 0.3]} at={[4.6, 8.5, -5.7]} color="#fff" />
    <Box
      size={[3.1, 3.1, 0.34]}
      at={[4.6, 8.5, -5.7]}
      color="#20306b"
      glow={0.5}
    />
    <Box size={[2, 2.6, 2]} at={[-5.6, 1.5, -4]} color="#7a4c2a" />
    <Cyl
      rt={0.6}
      rb={1}
      h={1.1}
      at={[-5.6, 4.1, -4]}
      color="#ffdf94"
      glow={1}
    />
    <DetallesCuarto />
    <pointLight
      position={[-4, 5, 0]}
      intensity={90}
      color="#ffc777"
      distance={26}
    />
    {children}
  </group>
);

const FlotaCalle: React.FC<{ up: number; f: number }> = ({ up, f }) => (
  <>
    {VECINOS.map((v, i) => (
      <G
        key={i}
        at={[
          [-3, 3.4, -4.6, 1][i],
          up * [6, 4.5, 9, 11][i],
          [4, -1, -12, -17][i],
        ]}
        rot={[
          up * 0.5 * (i % 2 ? 1 : -1),
          i * 1.3,
          up * 0.7 * (i % 2 ? -1 : 1),
        ]}
      >
        <Avatar look={v} face="wow" pose={up > 0 ? FLOTA(f, i) : caminar(f)} />
      </G>
    ))}
    {[0, 1, 2].map((i) => (
      <G
        key={`b${i}`}
        at={[[6, -6.5, 5.4][i], 0.3 + up * [5, 7.5, 9][i], [3, -6, -20][i]]}
        rot={[up * (1 + i), 0, up * 0.8]}
      >
        <Cyl
          rt={0.9}
          rb={0.75}
          h={2.2}
          at={[0, 1.1, 0]}
          color="#7d8796"
          rough={0.35}
        />
        <Cyl
          rt={0.98}
          rb={0.98}
          h={0.2}
          at={[0, 2.3, 0]}
          color="#5c6573"
          rough={0.35}
        />
      </G>
    ))}
  </>
);

const RECIBO = sign(
  ["RECIBO DE", "GRAVEDAD", "$999,999", "¡PÁGUELO YA!"],
  "#fffbe8",
  "#c0211f",
  512,
  640,
);

export const PLANOS: Plano[] = [
  {
    line: "s01",
    at: 0,
    ver: (t, f) => ({
      cam: {
        pos: mix3([3, 21, 38], [1, 14, 27], ease(t)),
        look: [0, 6, -28],
        fov: 55,
      },
      focus: [0, 0, -5],
      reach: 50,
      node: (
        <>
          <Calle night={false} />
          <G at={[-3, 0, mix(8, 2, t)]} rot={[0, Math.PI, 0]}>
            <Avatar look={VECINOS[0]} pose={caminar(f)} />
          </G>
          <G at={[3, 0, mix(-10, -3, t)]}>
            <Avatar look={VECINOS[1]} pose={caminar(f)} />
          </G>
          <G at={[-8, 0.3, mix(-4, 3, t)]}>
            <Avatar look={VECINOS[3]} pose={caminar(f)} />
          </G>
        </>
      ),
    }),
  },
  {
    line: "s01",
    at: 0.46,
    ver: (t, f) => ({
      cam: {
        pos: mix3([1, 2.2, 21], [-1, 4, 18], t),
        look: mix3([0, 6, -8], [0, 11, -8], t),
        fov: 62,
      },
      night: true,
      focus: [0, 4, -5],
      node: (
        <>
          <Calle night />
          <FlotaCalle
            up={interpolate(f, [4, 70], [0, 1.15], {
              ...clamp,
              easing: Easing.in(Easing.quad),
            })}
            f={f}
          />
        </>
      ),
    }),
  },
  {
    line: "s02",
    at: 0,
    ver: (t, f) => ({
      cam: {
        pos: mix3([-14, 6, 34], [-5, 7, 32], ease(t)),
        look: [0, 6, 0],
        fov: 60,
      },
      node: (
        <>
          <G
            at={[0, Math.abs(Math.sin(f * 0.25)) * 0.25, 0]}
            rot={[0, 0, Math.sin(f * 0.25) * 0.02]}
          >
            <CasaAmarrada i={0} night={false} />
          </G>
          <G at={[24, 0, -8]}>
            <CasaAmarrada i={1} night={false} />
          </G>
          <G at={[-25, 0, -8]}>
            <CasaAmarrada i={2} night={false} />
          </G>
          <Box
            size={[120, 0.4, 3.4]}
            at={[0, 0.12, 12]}
            r={0}
            color="#d4d6db"
          />
          <mesh
            rotation={[-Math.PI / 2, 0, Math.PI / 2]}
            position={[0, 0.06, 20.2]}
            receiveShadow
          >
            <planeGeometry args={[13, 160]} />
            <meshStandardMaterial map={cobble(1, 12)} roughness={0.9} />
          </mesh>
          <G at={[4.6, 0.3, 12]} rot={[0, 0.9, 0]}>
            <Avatar
              look={VECINOS[2]}
              face="flat"
              pose={{
                armL: [-1.5 + Math.sin(f * 0.4) * 0.3, 0],
                armR: [-1.5 - Math.sin(f * 0.4) * 0.3, 0],
              }}
            />
          </G>
          <Montes />
        </>
      ),
    }),
  },
  {
    line: "s03",
    at: 0,
    ver: (t, f) => ({
      cam: {
        pos: mix3([9, 7, 16], [6.5, 6.5, 14], t),
        look: [0, 5.4, 0],
        fov: 56,
      },
      night: true,
      reach: 20,
      node: (
        <Cuarto>
          <G at={[0, 0.3, -1.6]}>
            <Cama color="#e0567f" />
          </G>
          <G at={[-1, 8.2 + bob(f) * 0.6, 0]} rot={[-1.25, 0, 0.12]}>
            <Avatar
              look={VECINOS[1]}
              face="sleep"
              pose={{
                armL: [0.4, 0.5],
                armR: [0.4, 0.5],
                legL: 0.3,
                legR: 0.1,
              }}
            />
          </G>
          <Rope
            a={[-0.5, 8 + bob(f) * 0.6, 0.4]}
            b={[2.6, 2.4, 3.6]}
            color="#9aa3b5"
            w={0.12}
          />
          <Ancla at={[2.6, 0.35, 3.6]} />
        </Cuarto>
      ),
    }),
  },
  {
    line: "s04",
    at: 0,
    ver: (t, f) => ({
      cam: {
        pos: mix3([7, 3.4, 17], [5, 3.8, 15], t),
        look: [0, 6.6, 0],
        fov: 60,
      },
      night: true,
      node: (
        <>
          <Calle night />
          <G at={[-2, 0, mix(-1, 1.5, t)]} rot={[0, 0.5, 0]}>
            <Avatar
              look={VECINOS[3]}
              pose={{ ...caminar(f, 0.2), armR: [-2.4, 0.15] }}
            />
          </G>
          <Rope
            a={[-0.35, 5.2, mix(-1, 1.5, t) + 0.3]}
            b={[1.6, 10.3 + bob(f), 1.8]}
            w={0.06}
            color="#e53935"
          />
          <G at={[1.6, 8.7 + bob(f), 1]} rot={[-0.25, 0.7, 0.1]} s={1.25}>
            <Perro f={f} />
          </G>
        </>
      ),
    }),
  },
  {
    line: "s05",
    at: 0,
    ver: (t, f) => ({
      cam: {
        pos: mix3([2.5, 3.6, 15], [1, 4.3, 11.5], ease(t)),
        look: [0, 3.9, 0],
        fov: 50,
      },
      node: (
        <>
          <Calle night={false} />
          <Avatar
            look={HEROE}
            pose={{
              armL: [0, 0.12],
              armR: [0, 2.5 + Math.sin(f * 0.5) * 0.35],
            }}
          />
          <G at={[-2.6, 0, 0.4]}>
            <Box size={[1.6, 2, 0.9]} at={[0, 1.05, 0]} color="#8a5426" />
            <Box size={[0.8, 0.2, 0.3]} at={[0, 2.2, 0]} color="#3a2616" />
          </G>
        </>
      ),
    }),
  },
  {
    line: "s05",
    at: 0.5,
    ver: (t, f) => ({
      cam: { pos: [0, 4.6, mix(13, 11.5, t)], look: [0, 4.2, 0], fov: 52 },
      node: (
        <>
          <Calle night={false} />
          {[1, 2, 3].map((v, i) => (
            <G
              key={v}
              at={[-2.6 + i * 2.6, 0, i === 1 ? 0.8 : 0]}
              rot={[0, (1 - i) * 0.25, 0]}
            >
              <Avatar
                look={VECINOS[v]}
                face="flat"
                pose={{ head: [0, Math.sin(f * 0.35 + i) * 0.35, 0] }}
              />
            </G>
          ))}
        </>
      ),
    }),
  },
  {
    line: "s06",
    at: 0,
    ver: (t) => ({
      cam: {
        pos: mix3([5, 15, -90], [2, 16.5, -99], ease(t)),
        look: [0, 18, -118],
        fov: 48,
      },
      night: true,
      focus: [0, 10, -115],
      node: <Calle night />,
    }),
  },
  {
    line: "s06",
    at: 0.42,
    ver: (t, f) => {
      const y = mix(10, 22, Easing.out(Easing.quad)(t));
      return {
        cam: {
          pos: [-9, 7, 26],
          look: mix3([1, 10, 0], [1, 17, 0], t),
          fov: 62,
        },
        night: true,
        node: (
          <>
            <CasaAmarrada i={4} night hole />
            <G at={[24, 0, -8]}>
              <CasaAmarrada i={3} night />
            </G>
            <Montes />
            <G at={[2.4, y, 1]} rot={[-0.3, 0.5 + f * 0.01, 0.2]}>
              <HeroeEnCama f={f} />
            </G>
            {Array.from({ length: 9 }, (_, i) => (
              <Box
                key={i}
                size={[1, 0.25, 0.8]}
                at={[
                  2.4 + Math.cos(i * 0.7) * (2 + f * 0.13),
                  11 + f * 0.17 * (1 + (i % 3) * 0.4),
                  1 + Math.sin(i * 0.7) * (2 + f * 0.13),
                ]}
                rot={[f * 0.1 + i, i, f * 0.07]}
                color="#3f8f6b"
              />
            ))}
          </>
        ),
      };
    },
  },
  {
    line: "s07",
    at: 0,
    ver: (_, f) => ({
      cam: {
        pos: [2.2, 46, 9.5],
        look: [0, 44, 0],
        fov: 55,
        roll: Math.sin(f * 0.5) * 0.05,
      },
      night: true,
      focus: [0, 40, 0],
      node: (
        <>
          <Calle night />{" "}
          <G
            at={[0, 39 + bob(f * 3) * 0.4, 0]}
            rot={[0, 0.15, Math.sin(f * 0.3) * 0.06]}
          >
            <HeroeEnCama f={f * 2} />
          </G>
        </>
      ),
    }),
  },
  {
    line: "s08",
    at: 0,
    ver: (t, f) => ({
      cam: {
        pos: mix3([-3, 47, 28], [2, 45, 24], t),
        look: [0, 45, -5],
        fov: 60,
      },
      night: true,
      focus: [0, 40, 0],
      node: (
        <>
          <Calle night />{" "}
          <>
            {[0, 1, 2].map((i) => (
              <G
                key={i}
                at={[
                  [-6, 6, -0.5][i],
                  [39, 42, 49][i] + bob(f, i * 2),
                  [2, -5, -8][i],
                ]}
                rot={[
                  0.3 * (i - 1),
                  [0.7, -0.7, 0.4][i] + f * 0.008,
                  [0.35, -0.3, 2.9][i],
                ]}
              >
                <Vaca kick={f * 0.25} />
              </G>
            ))}
          </>
        </>
      ),
    }),
  },
  {
    line: "s08",
    at: 0.72,
    ver: (t, f) => ({
      cam: { pos: [6, 44, 17], look: [0, 43, 0], fov: 50 },
      night: true,
      focus: [0, 40, 0],
      node: (
        <>
          <Calle night />{" "}
          <G
            at={[mix(-2.5, 1.5, t), 41.5 + bob(f), 0]}
            rot={[0.25, 0.8, 0.25]}
            s={1.1}
          >
            <Taxi />
          </G>
        </>
      ),
    }),
  },
  {
    line: "s09",
    at: 0,
    ver: (t, f) => ({
      cam: {
        pos: mix3([3, 45, 15], [1.5, 44.5, 11.5], ease(t)),
        look: [0, 42.8, 0],
        fov: 50,
      },
      night: true,
      focus: [0, 40, 0],
      node: (
        <>
          <Calle night />{" "}
          <>
            <G at={[0, 39.4, 0]}>
              <RamonEnSillon f={f} />
            </G>
            <G at={[-8, 49, -14]} rot={[0.4, 0.9, 2.5]}>
              <Vaca kick={f * 0.2} />
            </G>
          </>
        </>
      ),
    }),
  },
  {
    line: "s10",
    at: 0,
    ver: (_, f) => ({
      cam: { pos: [1.2, 42.6, 7.6], look: [0, 44, 0], fov: 50 },
      night: true,
      focus: [0, 40, 0],
      node: (
        <>
          <Calle night />{" "}
          <G at={[0, 39 + bob(f) * 0.3, 0]}>
            <Avatar
              look={HEROE}
              face="wow"
              pose={{ ...FLOTA(f), head: [0.25, 0, 0] }}
            />
          </G>
        </>
      ),
    }),
  },
  {
    line: "s10",
    at: 0.3,
    ver: (t) => ({
      cam: {
        pos: mix3([11, 40, 32], [5, 23, 17], ease(t)),
        look: mix3([0, 12, 0], [0, 17, -1], t),
        fov: 52,
      },
      night: true,
      focus: [0, 10, 0],
      node: <Techo night on={0} />,
    }),
  },
  {
    line: "s11",
    at: 0,
    ver: (t, f) => ({
      cam: {
        pos: mix3([5, 19, 18], [4, 18.7, 16.5], t),
        look: [-1.4, 17.4, 1],
        fov: 56,
      },
      night: true,
      focus: [0, 14, 0],
      reach: 30,
      node: (
        <Techo night on={interpolate(f, [8, 24], [1, 0], clamp)}>
          <G at={[-3.9, 14.35, 4]} rot={[0, 0.9, 0]}>
            <Avatar
              look={ALCALDE}
              face="flat"
              pose={{
                armL: [interpolate(f, [8, 24], [-2.7, -1.2], clamp), 0],
                armR: [0, 0.3],
              }}
            />
          </G>
        </Techo>
      ),
    }),
  },
  {
    line: "s12",
    at: 0,
    ver: (t, f) => ({
      cam: {
        pos: [5.6, 18.8, mix(11.5, 8.8, ease(t))],
        look: [4.5, 18.6, 2],
        fov: 48,
      },
      night: true,
      focus: [0, 14, 0],
      reach: 30,
      node: (
        <Techo night on={0}>
          <G at={[4.8, 14.35, 2.4]}>
            <Avatar
              look={ALCALDE}
              face="grin"
              pose={{
                armL: [0, 2.6 + Math.sin(f * 0.6) * 0.2],
                armR: [0, 2.6 - Math.sin(f * 0.6) * 0.2],
              }}
            />
          </G>
        </Techo>
      ),
    }),
  },
  {
    line: "s13",
    at: 0,
    ver: (t, f) => {
      const p = interpolate(f, [14, 21], [0, 1], {
        ...clamp,
        easing: Easing.in(Easing.quad),
      });
      return {
        cam: {
          pos: mix3([7, 18.8, 18], [5.5, 18.4, 15.5], t),
          look: [-0.9, 17.6, 1],
          fov: 56,
        },
        night: true,
        focus: [0, 14, 0],
        reach: 30,
        node: (
          <Techo night on={p}>
            <G
              at={[-1.9, 14.35 + (1 - p) * 1.2, 3.2]}
              rot={[0, mix(2.6, 0.5, p), 0]}
            >
              <Avatar
                look={HEROE}
                face="grin"
                pose={{
                  armR: [mix(-1.3, -2.9, p), 0.1],
                  armL: [mix(-1.3, -2.9, p), 0.1],
                }}
              />
            </G>
          </Techo>
        ),
      };
    },
  },
  {
    line: "s14",
    at: 0,
    ver: (t, f) => ({
      cam: { pos: [8, 3, 44], look: [0, 16, 8], fov: 62 },
      night: true,
      focus: [0, 8, 12],
      node: (
        <Techo night on={1}>
          {[0, 1, 2].map((i) => (
            <G
              key={i}
              at={[-6 + i * 6, mix(31, 8, t * t) + i * 3, 19]}
              rot={[f * 0.12 + i, i, f * 0.08]}
            >
              <Vaca kick={f * 0.8} />
            </G>
          ))}
          <G at={[7, mix(38, 20, t * t), 8]} rot={[f * 0.05, 1, 0.5]}>
            <Taxi />
          </G>
        </Techo>
      ),
    }),
  },
  {
    line: "s14",
    at: 0.28,
    ver: (_, f) => ({
      cam: { pos: [9, 7, 37], look: [0, 3.5, 18], fov: 58 },
      night: true,
      focus: [0, 4, 16],
      reach: 30,
      node: (
        <Techo night on={1}>
          {[0, 1, 2].map((i) => {
            const land = 5 + i * 6;
            const y =
              f < land
                ? (land - f) * 1.6
                : -0.9 +
                  Math.exp(-(f - land) * 0.12) *
                    Math.cos((f - land) * 0.45) *
                    0.7;
            return (
              <React.Fragment key={i}>
                <G
                  at={[-4.3 + i * 4.3, y, 19]}
                  rot={[0, [0.3, -0.2, 0.5][i], 0]}
                >
                  <Vaca kick={f * 0.3} />
                </G>
                {f >= land
                  ? Array.from({ length: 12 }, (__, k) => {
                      const g = f - land;
                      const a = (k / 12) * Math.PI * 2;
                      return (
                        <Ball
                          key={k}
                          r={0.38}
                          at={[
                            -4.3 + i * 4.3 + Math.cos(a) * (1 + g * 0.2),
                            0.5 + g * (0.75 + (k % 3) * 0.15) - g * g * 0.035,
                            19 + Math.sin(a) * (1 + g * 0.2),
                          ]}
                          color="#8fdcff"
                          glow={0.3}
                        />
                      );
                    })
                  : null}
              </React.Fragment>
            );
          })}
        </Techo>
      ),
    }),
  },
  {
    line: "s14",
    at: 0.68,
    ver: (_, f) => {
      const hit = 9;
      const g = Math.max(0, f - hit);
      const k = Math.exp(-g * 0.15) * (f >= hit ? 1 : 0);
      return {
        cam: {
          pos: [-3 + Math.sin(f * 2.3) * k, 5 + Math.cos(f * 2.9) * k, 33],
          look: [5, 8, 6],
          fov: 58,
        },
        night: true,
        focus: [0, 6, 8],
        reach: 30,
        node: (
          <Techo night on={1}>
            <G
              at={[7.2, f < hit ? 7.5 + (hit - f) * 2.6 : 7.5, 8.6]}
              rot={[0.95, 0.15, 0.1]}
            >
              <Taxi />
            </G>
            {f >= hit
              ? Array.from({ length: 22 }, (_, i) => {
                  const a = i * 2.4;
                  return (
                    <Box
                      key={i}
                      size={[0.9, 0.6, 0.7]}
                      at={[
                        7.2 + Math.cos(a) * (1.5 + g * 0.16),
                        Math.max(
                          0.4,
                          8 + g * (0.35 + (i % 4) * 0.1) - g * g * 0.03,
                        ),
                        9.5 + Math.abs(Math.sin(a)) * (1 + g * 0.2),
                      ]}
                      rot={[g * 0.2 + i, i, g * 0.15]}
                      color={i % 3 ? "#f3ead9" : "#c9a24b"}
                    />
                  );
                })
              : null}
            {f >= hit
              ? [0, 1, 2, 3, 4]
                  .map((i) => (
                    <Ball
                      key={i}
                      r={1.4 + g * 0.03}
                      at={[4 + i * 1.7, 6 + (i % 2) * 2.4 + g * 0.06, 10.5]}
                      color="#cfc8ba"
                      scale={[1, 0.9, 0.6]}
                    />
                  ))
                  .slice(0, g < 14 ? 5 : 0)
              : null}
          </Techo>
        ),
      };
    },
  },
  {
    line: "s15",
    at: 0,
    ver: (t, f) => ({
      cam: {
        pos: mix3([1.6, 4.6, 16], [1.1, 4.6, 13.5], ease(t)),
        look: [1, 4.3, 0],
        fov: 54,
      },
      node: (
        <>
          <Calle night={false} />
          <G at={[-1.7, 0, 0]} rot={[0, 0.2, 0]}>
            <Avatar
              look={ALCALDE}
              face="sad"
              pose={{
                armL: [-1.4, 0],
                armR: [-1.4, 0.2],
                head: [0.05, 0.4 + Math.sin(f * 0.4) * 0.12, 0],
              }}
            />
          </G>
          <G
            at={[2.5, 4 + Math.sin(f * 0.15) * 0.1, 1.9]}
            rot={[0, -0.15, 0.04]}
          >
            <Box size={[4.1, 5.1, 0.1]} color="#fffbe8" r={0.02} />
            <Decal map={RECIBO} size={[4, 5]} at={[0, 0, 0.07]} />
          </G>
        </>
      ),
    }),
  },
  {
    line: "s16",
    at: 0,
    ver: (t, f) => ({
      cam: {
        pos: mix3([2, 3.5, 22], [2, 5, 20], t),
        look: mix3([0, 6, -4], [0, 18, -4], ease(Math.min(1, t * 1.6))),
        fov: 58,
      },
      focus: [0, 8, -4],
      node: (
        <>
          <Calle night={false} />
          <G at={[-1.8, 0, 6]} rot={[0, Math.PI - 0.2, 0]}>
            <Avatar
              look={HEROE}
              pose={{
                armR: [0, 2.7 + Math.sin(f * 0.5) * 0.3],
                head: [-0.5, 0, 0],
              }}
            />
          </G>
          <G at={[0.5, 18, -4]}>
            <RamonEnSillon f={f} />
          </G>
        </>
      ),
    }),
  },
  {
    line: "s16",
    at: 0.56,
    ver: (t, f) => ({
      cam: {
        pos: mix3([-5, 43, 12], [-3, 43, 11], t),
        look: [0, 41.6, 0],
        fov: 54,
      },
      focus: [0, 40, 0],
      node: (
        <>
          <Calle night={false} />
          <G at={[0, 38.6, 0]} rot={[0, -0.2, 0]}>
            <RamonEnSillon f={f} />
          </G>
        </>
      ),
    }),
  },
  {
    line: "s17",
    at: 0,
    ver: (t, f) => {
      const up = interpolate(f, [34, 85], [0, 5], {
        ...clamp,
        easing: Easing.in(Easing.quad),
      });
      return {
        cam: { pos: [0.8, 4.4, 11.5], look: [0, 4.4, 0], fov: 52 },
        night: t > 0.45,
        node: (
          <>
            <Calle night={t > 0.45} />
            <G at={[0, up, 0]} rot={[0, 0, up * 0.05]}>
              <Avatar
                look={HEROE}
                face={t > 0.45 ? "scream" : "smile"}
                pose={
                  t > 0.45
                    ? FLOTA(f * 2)
                    : {
                        armR: [-1.4, 0.35 + Math.sin(f * 0.4) * 0.1],
                        armL: [0, 0.2],
                      }
                }
              />
            </G>
          </>
        ),
      };
    },
  },
];
