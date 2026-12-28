import React from "react";
import { Easing, interpolate } from "remotion";
import {
  ALCALDE,
  Avatar,
  Box,
  caminar,
  Cyl,
  Decal,
  HEROE,
  Look,
  Mansion,
  Perro,
  V3,
  VECINOS,
} from "./Bloques";
import { DetallesMansion } from "./Detalles";
import { clamp, ease, G, mix, mix3, Plano } from "./Planos";
import { Calle, Montes } from "./Pueblo";
import { Cartel, CARTERO, Gente, Taza, TorreTazas, vecino } from "./Utileria";
import { sign } from "./textures";

/** Gafete con nombre para el pecho o flotando encima. */
const Gafete: React.FC<{ n: string; at?: V3; s?: number; bg?: string }> = ({
  n,
  at = [0, 7.1, 0],
  s = 1,
  bg = "#ffffff",
}) => (
  <G at={at} s={s}>
    <Box size={[3.2, 1.1, 0.14]} r={0.06} color="#e2332b" />
    <Decal
      map={sign([n], bg, "#1b1b22", 384, 120)}
      size={[3, 0.92]}
      at={[0, 0, 0.09]}
    />
  </G>
);

const PANADERO: Look = {
  skin: "#f0c8a0",
  shirt: "#ffffff",
  pants: "#d9d9de",
  hair: "#ffffff",
};
const DOCTORA: Look = {
  skin: "#8a5a3c",
  shirt: "#eef6ff",
  pants: "#4aa3b8",
  hair: "#231a18",
};

const Alcaldia: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <group>
    <Mansion night={false} />
    <DetallesMansion night={false} />
    <Montes />
    {children}
  </group>
);

const NOMBRES = [
  "LUPITA",
  "TOÑO",
  "KEVIN",
  "ROSA",
  "BETO",
  "CHELO",
  "MEMO",
  "PACO",
];

export const PLANOS_PEDRO: Plano[] = [
  {
    line: "s01",
    at: 0,
    ver: (t, f) => ({
      cam: {
        pos: mix3([3, 11, 27], [1, 7.5, 20], ease(t)),
        look: [0, 5, -7],
        fov: 56,
      },
      node: (
        <>
          <Calle night={false} />
          {[0, 1, 2, 3, 4].map((i) => (
            <G
              key={i}
              at={[
                [-3.6, 3.4, -0.4, -4, 3.6][i],
                0,
                [2, 0, -5, -11, -13][i] + t * 2,
              ]}
            >
              <Avatar look={vecino(i)} pose={caminar(f + i * 7)} />
              <Gafete n="PEDRO" />
            </G>
          ))}
        </>
      ),
    }),
  },
  {
    line: "s02",
    at: 0,
    ver: (t, f) => ({
      cam: {
        pos: mix3([1.4, 4.8, 14], [0.6, 4.8, 12.5], t),
        look: [0, 4.4, 0],
        fov: 52,
      },
      node: (
        <>
          <Calle night={false} />
          <Avatar
            look={PANADERO}
            pose={{
              armL: [-1.3, 0.1],
              armR: [-1.3, 0.1],
              head: [0, Math.sin(f * 0.2) * 0.15, 0],
            }}
          />
          <Cyl rt={0.95} rb={0.75} h={1.1} at={[0, 6.6, 0]} color="#fff" />
          {[-1, 0, 1].map((i) => (
            <Cyl
              key={i}
              rt={0.28}
              rb={0.28}
              h={2.4}
              at={[i * 0.65, 3.5, 1.7]}
              rot={[0.3, 0, 0.2]}
              color="#d7913f"
            />
          ))}
          <Gafete n="PEDRO" at={[0, 8, 0]} />
        </>
      ),
    }),
  },
  {
    line: "s02",
    at: 0.5,
    ver: (t, f) => ({
      cam: {
        pos: mix3([-1.4, 4.8, 14], [-0.6, 4.8, 12.5], t),
        look: [0, 4.4, 0],
        fov: 52,
      },
      node: (
        <>
          <Calle night={false} />
          <Avatar
            look={DOCTORA}
            pose={{ armR: [0, 2.4 + Math.sin(f * 0.4) * 0.3], armL: [0, 0.2] }}
          />
          <Box
            size={[0.9, 0.28, 0.08]}
            at={[0.45, 3.4, 0.54]}
            color="#e2332b"
          />
          <Box
            size={[0.28, 0.9, 0.08]}
            at={[0.45, 3.4, 0.54]}
            color="#e2332b"
          />
          <Gafete n="PEDRO" at={[0, 7.6, 0]} />
        </>
      ),
    }),
  },
  {
    line: "s03",
    at: 0,
    ver: (t, f) => ({
      cam: {
        pos: mix3([2.4, 3, 10], [1.6, 2.9, 8.4], ease(t)),
        look: [0, 2.4, 0],
        fov: 50,
      },
      node: (
        <>
          <Calle night={false} />
          <G s={1.3} rot={[0, 0.25, 0]}>
            <Perro f={f} />
          </G>
          <Gafete n="PEDRO" at={[0, 4.5, 0]} />
        </>
      ),
    }),
  },
  {
    line: "s04",
    at: 0,
    ver: (_, f) => {
      const g = interpolate(f, [14, 22], [Math.PI, 0], {
        ...clamp,
        easing: Easing.out(Easing.back(1.4)),
      });
      return {
        cam: { pos: [0, 7, 22], look: [0, 4.2, -3], fov: 54 },
        node: (
          <>
            <Calle night={false} />
            <Gente
              at={[
                [-3.8, 0, 3, g],
                [0, 0, 4, g],
                [3.8, 0, 3, g],
                [-2, 0, -2, g],
                [2, 0, -2, g],
                [-4.4, 0, -7, g],
                [0, 0, -7, g],
                [4.4, 0, -7, g],
              ]}
              face="wow"
            />
          </>
        ),
      };
    },
  },
  {
    line: "s05",
    at: 0,
    ver: (t, f) => ({
      cam: {
        pos: mix3([3, 5.4, 16], [2, 5, 13.5], t),
        look: [0, 3.8, 0],
        fov: 54,
      },
      node: (
        <>
          <Calle night={false} />
          <Avatar
            look={CARTERO}
            face="sad"
            pose={{
              armL: [-1.4, 0.1],
              armR: [-1.4, 0.1],
              head: [0.2, Math.sin(f * 0.25) * 0.5, 0],
            }}
          />
          {Array.from({ length: 34 }, (_, i) => (
            <Box
              key={i}
              size={[1.3, 0.1, 0.85]}
              at={[
                Math.cos(i * 2.4) * (1.6 + (i % 7) * 0.32),
                0.15 + Math.floor((33 - i) / 7) * 0.22,
                Math.sin(i * 2.4) * (1.6 + (i % 7) * 0.32) + 0.6,
              ]}
              rot={[0, i, 0.08]}
              r={0.02}
              color={i % 4 ? "#ffffff" : "#ffe9a8"}
            />
          ))}
          <G at={[0, 3, 1.9]} rot={[-0.35, 0, 0]}>
            <Box size={[2.6, 1.7, 0.1]} r={0.03} color="#fff" />
            <Decal
              map={sign(["PARA:", "PEDRO"], "#fffdf5", "#1b1b22", 384, 240)}
              size={[2.5, 1.6]}
              at={[0, 0, 0.07]}
            />
          </G>
        </>
      ),
    }),
  },
  {
    line: "s06",
    at: 0,
    ver: (t, f) => ({
      cam: {
        pos: mix3([2, 4, 14.5], [0.8, 4.2, 11.5], ease(t)),
        look: [0, 3.9, 0],
        fov: 50,
      },
      node: (
        <>
          <Calle night={false} />
          <Avatar
            look={HEROE}
            pose={{
              armR: [0, 2.5 + Math.sin(f * 0.5) * 0.35],
              armL: [0, 0.15],
            }}
          />
          <Gafete n="BETO" at={[0, 3.55, 0.62]} s={0.45} />
        </>
      ),
    }),
  },
  {
    line: "s07",
    at: 0,
    ver: (_, f) => {
      const cae = interpolate(f, [10, 24], [0, 1], {
        ...clamp,
        easing: Easing.in(Easing.quad),
      });
      return {
        cam: { pos: [2.4, 5, 16.5], look: [0, 3.2, 0], fov: 54 },
        node: (
          <>
            <Calle night={false} />
            <G at={[0, 0.5 * cae, 1.4]} rot={[-1.5 * cae, 0, 0]}>
              <Avatar
                look={VECINOS[1]}
                face={cae > 0.4 ? "sleep" : "scream"}
                pose={{
                  armL: [0, 0.3 + cae * 1.2],
                  armR: [0, 0.3 + cae * 1.2],
                }}
              />
            </G>
            <Gente
              at={[
                [-3.4, 0, -1, 0.6],
                [3.4, 0, -1, -0.6],
              ]}
              face="wow"
              desde={3}
              pose={() => ({
                armL: [-2.2, -0.2],
                armR: [-2.2, -0.2],
                head: [0.25, 0, 0],
              })}
            />
          </>
        ),
      };
    },
  },
  {
    line: "s08",
    at: 0,
    ver: (t, f) => ({
      cam: {
        pos: mix3([-6, 5, 50], [-3, 5.5, 45], t),
        look: [0, 6.4, 14],
        fov: 58,
      },
      focus: [0, 4, 24],
      node: (
        <Alcaldia>
          <Gente
            at={[
              [-2.6, 0, mix(35, 30, t), Math.PI],
              [2.6, 0, mix(35, 30, t), Math.PI],
            ]}
            pose={() => caminar(f)}
          />
          <G at={[0, 0.8, mix(35, 30, t)]} rot={[0, Math.PI, 0]}>
            <Avatar
              look={HEROE}
              pose={{
                armL: [0, 1.4],
                armR: [0, 1.4],
                legL: Math.sin(f * 0.6) * 0.5,
                legR: -Math.sin(f * 0.6) * 0.5,
              }}
            />
          </G>
        </Alcaldia>
      ),
    }),
  },
  {
    line: "s09",
    at: 0,
    ver: (t, f) => ({
      cam: {
        pos: mix3([1.2, 5, 44], [0.7, 5, 42], ease(t)),
        look: [0.5, 4.7, 27],
        fov: 52,
      },
      focus: [0, 4, 27],
      node: (
        <Alcaldia>
          <G at={[-2.4, 0, 27]} rot={[0, 0.25, 0]}>
            <Avatar
              look={ALCALDE}
              face="flat"
              pose={{
                armR: [-1.5, 0.3 + Math.sin(f * 0.4) * 0.1],
                armL: [0, 0.2],
              }}
            />
          </G>
          <G at={[2.3, 0, 26.4]} rot={[0, -0.12, 0]}>
            <Cartel
              lines={["LEY N.º 1", "AQUÍ TODOS", "SON PEDRO"]}
              bg="#fff4d6"
              fg="#5a2d14"
              w={4.6}
              h={4.2}
            />
          </G>
        </Alcaldia>
      ),
    }),
  },
  {
    line: "s10",
    at: 0,
    ver: (t, f) => ({
      cam: {
        pos: mix3([1, 5, 38], [0, 9, 47], ease(t)),
        look: [0, mix(4, 6.5, t), 25],
        fov: 54,
      },
      focus: [0, 4, 26],
      node: (
        <Alcaldia>
          <G at={[0, 0, 24.5]}>
            <TorreTazas nombres={["PEDRO"]} base={7} />
          </G>
          <G at={[0, 0, 28.4]}>
            <Avatar
              look={ALCALDE}
              face="grin"
              pose={{
                armL: [0, 1.9 + Math.sin(f * 0.3) * 0.2],
                armR: [0, 1.9 - Math.sin(f * 0.3) * 0.2],
              }}
            />
          </G>
        </Alcaldia>
      ),
    }),
  },
  {
    line: "s11",
    at: 0,
    ver: (t, f) => ({
      cam: { pos: [0.4, 2, mix(7, 4.8, ease(t))], look: [0, 1.15, 0], fov: 46 },
      node: (
        <>
          <Calle night={false} />
          <G rot={[0, Math.sin(f * 0.2) * 0.15, 0]}>
            <Taza texto="PEDRO" />
          </G>
          {[-2.8, 2.8].map((x) => (
            <G key={x} at={[x, 0, -1.8]}>
              <Taza texto="PEDRO" color="#ffe9a8" />
            </G>
          ))}
        </>
      ),
    }),
  },
  {
    line: "s12",
    at: 0,
    ver: (t, f) => ({
      cam: {
        pos: [0.8, 4.4, mix(12.5, 10.5, ease(t))],
        look: [0, 4.4, 0],
        fov: 52,
      },
      node: (
        <>
          <Calle night={false} />
          <Avatar
            look={HEROE}
            face="grin"
            pose={{
              armR: [0, interpolate(f, [4, 14], [0.2, 2.7], clamp)],
              armL: [0, 0.3],
            }}
          />
          {f > 8 ? (
            <G at={[2.1, 6, 0.6]} rot={[0, 0, 0.15]} s={0.8}>
              <Cyl rt={0.3} rb={0.3} h={2.4} color="#e2332b" rough={0.3} />
              <Cyl
                rt={0.12}
                rb={0.26}
                h={0.5}
                at={[0, 1.4, 0]}
                color="#1b1b22"
              />
            </G>
          ) : null}
        </>
      ),
    }),
  },
  {
    line: "s13",
    at: 0,
    ver: (t, f) => ({
      cam: {
        pos: mix3([-3, 4.4, 18], [1, 5, 18], t),
        look: [-0.5, 3.8, 0],
        fov: 54,
      },
      node: (
        <>
          <Calle night={false} />
          <TorreTazas nombres={NOMBRES} base={4} />
          <G at={[-3.2, 0, 2.4]} rot={[0, 2.4, 0]}>
            <Avatar
              look={HEROE}
              face="grin"
              pose={{
                armR: [-1.5 + Math.sin(f * 0.8) * 0.2, Math.cos(f * 0.8) * 0.2],
                armL: [0, 0.2],
              }}
            />
          </G>
        </>
      ),
    }),
  },
  {
    line: "s14",
    at: 0,
    ver: (t, f) => ({
      cam: {
        pos: mix3([-1.5, 5.2, 14.5], [-1, 5.2, 13.5], t),
        look: [0, 4.4, 0],
        fov: 54,
      },
      node: (
        <>
          <Calle night={false} />
          <G at={[-1.9, 0, 0]}>
            <Avatar
              look={VECINOS[1]}
              face="grin"
              pose={{ armL: [0, 2.6 + Math.sin(f * 0.4) * 0.2] }}
            />
            <Gafete n="LUPITA" s={0.95} bg="#ffd1dc" />
          </G>
          {t > 0.25 ? (
            <G at={[1.9, 0, 0]}>
              <Avatar
                look={VECINOS[0]}
                face="grin"
                pose={{ armR: [0, 2.6 + Math.sin(f * 0.4) * 0.2] }}
              />
              <Gafete n="TOÑO" s={0.95} bg="#cdeaff" />
            </G>
          ) : null}
        </>
      ),
    }),
  },
  {
    line: "s14",
    at: 0.55,
    ver: (t, f) => ({
      cam: {
        pos: mix3([-2, 2.9, 9.5], [-1, 2.8, 7.8], ease(t)),
        look: [0, 2.4, 0],
        fov: 50,
      },
      node: (
        <>
          <Calle night={false} />
          <G s={1.3} rot={[0, -0.2, 0]}>
            <Perro f={f * 1.5} />
          </G>
          <Gafete n="KEVIN" at={[0, 4.5, 0]} bg="#ffe9a8" />
        </>
      ),
    }),
  },
  {
    line: "s15",
    at: 0,
    ver: (t, f) => ({
      cam: { pos: [0.5, 5, mix(14, 9.5, ease(t))], look: [0, 4.8, 0], fov: 52 },
      node: (
        <>
          <Calle night={false} />
          <Avatar
            look={ALCALDE}
            face={t > 0.45 ? "sad" : "flat"}
            pose={{
              head: [t > 0.45 ? 0.15 : 0, Math.sin(f * 0.15) * 0.2, 0],
              armL: [0, 0.1],
              armR: [0, 0.1],
            }}
          />
          {t > 0.4 ? (
            <Gafete
              n="RIGOBERTO"
              at={[0, 7, 0]}
              s={Math.min(1, (t - 0.4) * 8)}
              bg="#ffd23b"
            />
          ) : null}
        </>
      ),
    }),
  },
  {
    line: "s16",
    at: 0,
    ver: (t, f) => {
      const corre = t > 0.5;
      return {
        cam: { pos: [0.8, 4.6, 13], look: [0, 4.3, 0], fov: 54 },
        node: (
          <>
            <Calle night={false} />
            <Avatar
              look={HEROE}
              face={corre ? "wow" : "smile"}
              pose={{
                armR: [-1.4, 0.3 + Math.sin(f * 0.4) * 0.1],
                armL: [0, 0.2],
                head: [0, corre ? 0.6 : 0, 0],
              }}
            />
            {corre ? (
              <G
                at={[
                  mix(-9, 9, (t - 0.5) * 2),
                  Math.abs(Math.sin(f * 0.5)) * 0.5,
                  -3.4,
                ]}
                rot={[0.2, 1.5, 0]}
              >
                <Avatar
                  look={VECINOS[3]}
                  face="scream"
                  pose={{ ...caminar(f, 0.8), armL: [0, 2.6], armR: [0, 2.6] }}
                />
                <G rot={[0, -1.5, 0]}>
                  <Gafete n="PEDRO" />
                </G>
              </G>
            ) : null}
          </>
        ),
      };
    },
  },
];
