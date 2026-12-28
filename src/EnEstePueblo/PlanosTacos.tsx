import React from "react";
import { interpolate } from "remotion";
import {
  ALCALDE,
  Avatar,
  Box,
  Cama,
  caminar,
  HEROE,
  Perro,
  RAMON,
} from "./Bloques";
import { clamp, ease, G, mix, mix3, Plano } from "./Planos";
import { Calle, Nube } from "./Pueblo";
import {
  Cartel,
  Gente,
  Globos,
  GotasSalsa,
  LluviaTacos,
  Paraguas,
  PuestoTacos,
  Taco,
  TacosEnPiso,
  vecino,
} from "./Utileria";

const ARRIBA = (f: number) => ({
  armL: [0, 2.6 + Math.sin(f * 0.4) * 0.25] as [number, number],
  armR: [0, 2.6 - Math.sin(f * 0.4) * 0.25] as [number, number],
});
const VERDE = "linear-gradient(#3f8f3a, #93cf6a 60%, #d9f2b4)";
const GRIS = "linear-gradient(#7f8da3, #b3bdcb 60%, #dfe5ec)";

/** Escenas sobre las nubes: altura base 60. */
const Alto: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <group>
    <Calle night={false} />
    {(
      [
        [-14, 54, -16, 2.2],
        [15, 57, -20, 2.4],
        [-3, 50, -30, 3],
        [9, 52, 2, 1.4],
        [-11, 51, 4, 1.5],
      ] as const
    ).map(([x, y, z, s]) => (
      <Nube key={x} at={[x, y, z]} s={s} />
    ))}
    {children}
  </group>
);

const RamonTaquero: React.FC<{ f: number; face?: "smile" | "sad" | "wow" }> = ({
  f,
  face = "smile",
}) => (
  <G at={[0, 0, -0.4]}>
    <Avatar
      look={RAMON}
      face={face}
      pose={{
        armL: [-1.2 + Math.sin(f * 0.4) * 0.3, 0],
        armR: [-1.2 - Math.sin(f * 0.4) * 0.3, 0],
      }}
    />
    <Box size={[1.7, 2.2, 0.1]} at={[0, 2.7, 0.56]} r={0.04} color="#fff" />
  </G>
);

/** Tacos resbalando por la mesa inclinada y cayendo por el borde. */
const Resbalan: React.FC<{ f: number; incl: number }> = ({ f, incl }) => (
  <>
    {[0, 1, 2, 3, 4, 5].map((i) => {
      const p = (f * 0.016 + i / 6) % 1;
      const x = 3.8 - p * 10;
      const cae = Math.max(0, -4.2 - x);
      return (
        <G
          key={i}
          at={[
            x,
            3.4 + Math.sin(incl) * Math.max(x, -4.2) - cae * cae * 2.2,
            2.5,
          ]}
          rot={[0, 0, incl + cae * 0.8]}
          s={0.8}
        >
          <Taco />
        </G>
      );
    })}
  </>
);

export const PLANOS_TACOS: Plano[] = [
  {
    line: "s01",
    at: 0,
    ver: (t, f) => ({
      cam: {
        pos: mix3([3, 13, 30], [1, 8, 23], ease(t)),
        look: [0, 6, -14],
        fov: 56,
      },
      node: (
        <>
          <Calle night={false} />
          <LluviaTacos f={f} n={30} />
          <TacosEnPiso />
          <Gente
            at={[
              [-3, 0, 2, 0.3],
              [3, 0, -2, -0.3],
              [-1, 0, -10],
              [7.8, 0.3, 1, -0.5],
            ]}
            face="grin"
            pose={(i) => ARRIBA(f + i * 8)}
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
        pos: mix3([1, 7.4, 13], [0.5, 7, 11.5], t),
        look: [0, 4.8, 0],
        fov: 52,
      },
      node: (
        <>
          <Calle night={false} />
          <Gente
            at={[
              [-2.7, 0, 0, 0.2],
              [0, 0, 0.6],
              [2.7, 0, 0, -0.2],
            ]}
            face="scream"
            pose={() => ({
              head: [-0.75, 0, 0],
              armL: [0, 0.4],
              armR: [0, 0.4],
            })}
          />
          {[-2.7, 0, 2.7].map((x, i) => (
            <G
              key={i}
              at={[x, 12 - ((f * 0.3 + i * 2.2) % 6.4), 0.9]}
              rot={[0.2, 0, f * 0.05]}
              s={0.75}
            >
              <Taco />
            </G>
          ))}
        </>
      ),
    }),
  },
  {
    line: "s03",
    at: 0,
    ver: (t, f) => ({
      cam: {
        pos: mix3([4, 8, 18], [2.5, 8, 16.5], t),
        look: [0, 5.6, 0],
        fov: 56,
      },
      node: (
        <>
          <Calle night={false} />
          <LluviaTacos f={f} n={20} x={6} z={[-10, 2]} />
          {[-3, 0.2, 3.3].map((x, i) => (
            <G key={i} at={[x, 0, -i * 1.2]} rot={[0, (1 - i) * 0.2, 0]}>
              <Avatar
                look={vecino(i + 2)}
                face="grin"
                pose={{
                  armR: [-1.6, 0],
                  armL: [0, 0.15],
                  ...{ head: [-0.2, 0, 0] },
                }}
              />
              <G at={[1.5, 3.1 + Math.sin(f * 0.3 + i) * 0.1, 1.5]}>
                <Paraguas color={["#e2473f", "#3a86e0", "#ffd23f"][i]} lleno />
              </G>
            </G>
          ))}
        </>
      ),
    }),
  },
  {
    line: "s04",
    at: 0,
    ver: (t, f) => ({
      cam: {
        pos: mix3([-2, 4, 20], [1, 4.4, 18], t),
        look: [0, 6, -4],
        fov: 58,
      },
      cielo: VERDE,
      node: (
        <>
          <Calle night={false} />
          <GotasSalsa f={f} />
          <Gente
            at={[
              [mix(-5, 3, t), 0, 0, 1.5],
              [mix(5, -3, t), 0, -5, -1.5],
              [mix(-6, 0, t), 0, -10, 1.3],
            ]}
            face="scream"
            pose={(i) => ({ ...caminar(f + i * 4, 0.6), ...ARRIBA(f) })}
          />
        </>
      ),
    }),
  },
  {
    line: "s05",
    at: 0,
    ver: (t, f) => ({
      cam: {
        pos: mix3([2.5, 3.8, 15], [1, 4.2, 12], ease(t)),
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
    line: "s06",
    at: 0,
    ver: (t, f) => {
      const hit = 14;
      const y = f < hit ? 6.7 + (hit - f) * 0.6 : 6.55;
      return {
        cam: { pos: [1, 5.8, mix(10.5, 9, t)], look: [0, 5, 0], fov: 50 },
        node: (
          <>
            <Calle night={false} />
            <G at={[0, f >= hit ? -Math.exp(-(f - hit) * 0.25) * 0.5 : 0, 0]}>
              <Avatar
                look={HEROE}
                face={f < hit ? "smile" : "wow"}
                pose={{ armL: [0, 0.3], armR: [0, 0.3] }}
              />
              <G at={[0, y, 0]} rot={[0, 0.2, f < hit ? f * 0.2 : 0]}>
                <Taco />
              </G>
            </G>
          </>
        ),
      };
    },
  },
  {
    line: "s07",
    at: 0,
    ver: (t, f) => ({
      cam: { pos: [0, 4.9, mix(8.4, 7, ease(t))], look: [0, 4.5, 0], fov: 50 },
      node: (
        <>
          <Calle night={false} />
          <LluviaTacos f={f} n={14} x={6} z={[-12, -3]} />
          <Avatar
            look={HEROE}
            face="grin"
            pose={{ armL: [-1.7, -0.1], armR: [-1.7, -0.1] }}
          />
          <G at={[0, 3.45 + Math.sin(f * 0.6) * 0.1, 1.9]} s={0.75}>
            <Taco />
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
        pos: mix3([0, 9, 22], [0, 11, 24], t),
        look: [0, 3.6, -4],
        fov: 54,
      },
      cielo: GRIS,
      node: (
        <>
          <Calle night={false} />
          <Gente
            at={[
              [-3.4, 0, 3],
              [0, 0, 1],
              [3.4, 0, 3],
              [-2, 0, -5],
              [2.4, 0, -6],
              [-7.8, 0.3, 0],
            ]}
            face="flat"
            pose={(i) => ({
              head: [-0.55, Math.sin(f * 0.08 + i) * 0.3, 0],
              armL: [-1, 0],
              armR: [-1, 0],
            })}
          />
          <G at={[1.7, 0, 6]} s={1.2}>
            <Perro f={f * 0.2} />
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
        pos: [0, 5 + Math.sin(f * 1.3) * 0.12, 20],
        look: [0, 4.4, -3],
        fov: 58,
      },
      cielo: GRIS,
      node: (
        <>
          <Calle night={false} />
          <Gente
            at={[
              [mix(-7, 6, t), 0, 3, 1.5],
              [mix(7, -6, t), 0, 0, -1.5],
              [mix(-5, 7, t), 0, -4, 1.5],
              [mix(6, -4, t), 0, -8, -1.5],
              [mix(-2, 2, t), 0, mix(-14, -6, t), 0.2],
            ]}
            face="scream"
            pose={(i) => ({ ...caminar(f + i * 5, 0.7), ...ARRIBA(f * 2 + i) })}
          />
        </>
      ),
    }),
  },
  {
    line: "s10",
    at: 0,
    ver: (t, f) => {
      const y = mix(2, 17, ease(t));
      return {
        cam: { pos: [7, 10, 30], look: [0, mix(9, 17, t), 0], fov: 60 },
        focus: [0, 8, 0],
        node: (
          <>
            <Calle night={false} />
            <G at={[0, y, 0]} rot={[0, 0.4, Math.sin(f * 0.1) * 0.06]}>
              <Cama>
                <G at={[0, 0.7, 0.8]}>
                  <Avatar
                    look={HEROE}
                    pose={{
                      legL: -1.5,
                      legR: -1.5,
                      armR: [0, 2.6 + Math.sin(f * 0.4) * 0.3],
                      armL: [0, 0.4],
                    }}
                  />
                </G>
              </Cama>
              <Globos at={[0, 2.8, -3.2]} />
            </G>
          </>
        ),
      };
    },
  },
  {
    line: "s11",
    at: 0,
    ver: (t, f) => ({
      cam: {
        pos: mix3([9, 66, 34], [4, 66, 25], ease(t)),
        look: [0, 65, 0],
        fov: 54,
      },
      focus: [0, 62, 0],
      node: (
        <Alto>
          <G at={[0, 60, 0]}>
            <PuestoTacos incl={0.16} />
            <RamonTaquero f={f} />
            <Resbalan f={f} incl={0.16} />
          </G>
        </Alto>
      ),
    }),
  },
  {
    line: "s12",
    at: 0,
    ver: (t, f) => ({
      cam: {
        pos: [0.6, 65.6, mix(10.5, 8, ease(t))],
        look: [0, 64.6, 0],
        fov: 48,
      },
      focus: [0, 62, 0],
      node: (
        <Alto>
          <G at={[0, 60, 0]}>
            <PuestoTacos incl={0.16} />
            <RamonTaquero f={f} />
          </G>
        </Alto>
      ),
    }),
  },
  {
    line: "s13",
    at: 0,
    ver: (t, f) => ({
      cam: {
        pos: mix3([-4, 65, 17], [-6, 64, 15.5], t),
        look: [-1.6, 62.8, 1],
        fov: 54,
      },
      focus: [0, 62, 0],
      node: (
        <Alto>
          <G at={[0, 60, 0]}>
            <PuestoTacos incl={0.16} />
            <RamonTaquero f={f} face="wow" />
            <Resbalan f={f * 1.3} incl={0.16} />
          </G>
        </Alto>
      ),
    }),
  },
  {
    line: "s14",
    at: 0,
    ver: (_, f) => {
      const incl = interpolate(f, [12, 24], [0.16, 0], clamp);
      return {
        cam: { pos: [2, 65.5, 19], look: [0, 64, 0], fov: 54 },
        focus: [0, 62, 0],
        node: (
          <Alto>
            <G at={[0, 60, 0]}>
              <PuestoTacos incl={incl} />
              <RamonTaquero f={f} />
              {[-2.7, 0, 2.7].map((x) => (
                <G
                  key={x}
                  at={[x, 3.4 + Math.sin(incl) * x, 2.5]}
                  rot={[0, 0, incl]}
                  s={0.8}
                >
                  <Taco />
                </G>
              ))}
              <G at={[-5, 0, 4]} rot={[0.1, 1, 0]}>
                <Avatar
                  look={ALCALDE}
                  face="grin"
                  pose={{
                    armL: [-1.3 + Math.sin(f * 0.8) * 0.4, 0],
                    armR: [-1.3, 0],
                  }}
                />
              </G>
            </G>
          </Alto>
        ),
      };
    },
  },
  {
    line: "s14",
    at: 0.4,
    ver: (t, f) => ({
      cam: {
        pos: mix3([1, 5, 17], [0.6, 5, 14.5], ease(t)),
        look: [0.4, 4.4, 0],
        fov: 54,
      },
      node: (
        <>
          <Calle night={false} />
          <G at={[-2, 0, 0.8]} rot={[0, 0.2, 0]}>
            <Avatar
              look={ALCALDE}
              face="grin"
              pose={{
                armR: [-1.5, -0.1],
                armL: [0, 0.4 + Math.sin(f * 0.4) * 0.2],
              }}
            />
            <G at={[1.3, 4, 2]} s={0.7}>
              <Taco />
            </G>
          </G>
          <G at={[2.2, 0, -0.6]}>
            <Cartel
              lines={["TACO", "$500"]}
              bg="#fff4d6"
              fg="#c0211f"
              w={4}
              h={3.4}
            />
          </G>
        </>
      ),
    }),
  },
  {
    line: "s15",
    at: 0,
    ver: (_, f) => {
      const incl = interpolate(f, [18, 26], [0, 0.2], clamp);
      return {
        cam: { pos: [-4, 64.6, 18], look: [-0.8, 63, 1], fov: 54 },
        focus: [0, 62, 0],
        node: (
          <Alto>
            <G at={[0, 60, 0]}>
              <PuestoTacos incl={incl} />
              <RamonTaquero f={f} face="wow" />
              {f > 20 ? <Resbalan f={f * 1.6} incl={incl} /> : null}
              <G at={[-5.2, 0, 4]} rot={[0, 0.8, 0]}>
                <Avatar
                  look={HEROE}
                  face="grin"
                  pose={{
                    armR: [interpolate(f, [8, 20], [-0.6, -2.7], clamp), 0],
                    armL: [0, 0.3],
                  }}
                />
                {f > 12 ? (
                  <Box
                    size={[0.4, 2.4, 0.4]}
                    at={[1.5, interpolate(f, [12, 20], [3, 6], clamp), 1]}
                    rot={[0, 0, 0.6]}
                    color="#7a4c2a"
                  />
                ) : null}
              </G>
            </G>
          </Alto>
        ),
      };
    },
  },
  {
    line: "s16",
    at: 0,
    ver: (_, f) => ({
      cam: { pos: [0, 6.4, 20], look: [0, 6, -4], fov: 58 },
      node: (
        <>
          <Calle night={false} />
          <LluviaTacos f={f * 1.3} n={36} x={8} z={[-20, 5]} />
          <TacosEnPiso n={16} />
          <Gente
            at={[
              [-3.2, Math.abs(Math.sin(f * 0.3)) * 1.1, 1],
              [3.2, Math.abs(Math.cos(f * 0.3)) * 1.1, 1],
              [-1.5, Math.abs(Math.cos(f * 0.28)) * 1.1, -6],
              [2, Math.abs(Math.sin(f * 0.28)) * 1.1, -8],
            ]}
            face="grin"
            desde={2}
            pose={(i) => ARRIBA(f + i * 6)}
          />
          <G at={[0, Math.abs(Math.sin(f * 0.33)) * 1.3, 3]}>
            <Avatar look={HEROE} face="grin" pose={ARRIBA(f)} />
          </G>
        </>
      ),
    }),
  },
  {
    line: "s17",
    at: 0,
    ver: (t, f) => {
      const verde = t > 0.5;
      return {
        cam: { pos: [0.8, 4.6, 12], look: [0, 4.4, 0], fov: 52 },
        cielo: verde ? VERDE : undefined,
        node: (
          <>
            <Calle night={false} />
            {verde ? (
              <GotasSalsa f={f} />
            ) : (
              <LluviaTacos f={f} n={12} x={6} z={[-14, -3]} />
            )}
            <Avatar
              look={HEROE}
              face={verde ? "scream" : "smile"}
              pose={
                verde
                  ? {
                      ...ARRIBA(f * 2),
                      ...{ legL: Math.sin(f) * 0.4, legR: -Math.sin(f) * 0.4 },
                    }
                  : {
                      armR: [-1.4, 0.3 + Math.sin(f * 0.4) * 0.1],
                      armL: [0, 0.2],
                    }
              }
            />
          </>
        ),
      };
    },
  },
];
