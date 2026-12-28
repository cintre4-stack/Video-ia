import React from "react";
import { Easing, interpolate } from "remotion";
import {
  ALCALDE,
  Avatar,
  Ball,
  Box,
  caminar,
  Cyl,
  HEROE,
  Perro,
  Sillon,
  Vaca,
} from "./Bloques";
import { Auto } from "./Detalles";
import { clamp, ease, G, mix, mix3, Plano } from "./Planos";
import { Calle, CasaAmarrada, Montes } from "./Pueblo";
import {
  Cartel,
  CARTERO,
  EnZancos,
  Gente,
  Lava,
  Totopo,
  vecino,
} from "./Utileria";

const LV = 0.75;
const BRAZOS = (f: number) => ({
  armL: [0, 1.5 + Math.sin(f * 0.5) * 0.4] as [number, number],
  armR: [0, 1.5 - Math.sin(f * 0.5) * 0.4] as [number, number],
});

const Bote: React.FC = () => (
  <group>
    <Cyl rt={1.1} rb={0.9} h={2.6} at={[0, 1.3, 0]} color="#3f7f5c" />
    <Cyl rt={1.2} rb={1.2} h={0.25} at={[0, 2.7, 0]} color="#2b5b41" />
  </group>
);
const BancaGrande: React.FC = () => (
  <group>
    <Box size={[4, 0.3, 1.8]} at={[0, 1.7, 0]} color="#a9672f" />
    <Box size={[4, 0.9, 0.25]} at={[0, 2.8, -0.9]} color="#a9672f" />
    {[-1.6, 1.6].map((x) => (
      <Box key={x} size={[0.3, 1.7, 1.5]} at={[x, 0.85, 0]} color="#30333d" />
    ))}
  </group>
);

/** Fachada de la taquería con la tubería rota. */
const Fuga: React.FC<{ f: number; chorro: number; giro: number }> = ({
  f,
  chorro,
  giro,
}) => (
  <group>
    <CasaAmarrada i={1} night={false} letrero="TACOS" />
    <Montes />
    <Cyl
      rt={0.55}
      rb={0.55}
      h={6}
      at={[6.6, 3, 8]}
      color="#8d93a1"
      rough={0.3}
    />
    <Cyl
      rt={0.55}
      rb={0.55}
      h={3}
      at={[5.6, 5.8, 8]}
      rot={[0, 0, Math.PI / 2]}
      color="#8d93a1"
      rough={0.3}
    />
    <G at={[6.6, 3.2, 8.8]} rot={[0, 0, giro]}>
      <mesh castShadow>
        <torusGeometry args={[0.95, 0.2, 10, 24]} />
        <meshStandardMaterial color="#e2332b" roughness={0.35} />
      </mesh>
      <Box size={[1.8, 0.2, 0.2]} color="#e2332b" />
      <Box size={[0.2, 1.8, 0.2]} color="#e2332b" />
    </G>
    {chorro > 0.02 ? (
      <>
        <Cyl
          rt={0.45 * chorro}
          rb={0.8 * chorro}
          h={5.4}
          at={[4, 2.9, 8]}
          color="#e8380f"
          glow={0.35}
        />
        {Array.from({ length: 10 }, (_, i) => {
          const p = (f / 14 + i / 10) % 1;
          return (
            <Ball
              key={i}
              r={0.32 * chorro}
              at={[
                4 + Math.cos(i * 2) * p * 1.8,
                0.8 + Math.sin(p * Math.PI) * 1.2,
                8 + Math.sin(i * 2) * p * 1.8,
              ]}
              color="#ff7a1f"
              glow={0.4}
            />
          );
        })}
      </>
    ) : null}
  </group>
);

export const PLANOS_LAVA: Plano[] = [
  {
    line: "s01",
    at: 0,
    ver: (t, f) => ({
      cam: {
        pos: mix3([3, 17, 32], [1, 11, 25], ease(t)),
        look: [0, 4, -16],
        fov: 56,
      },
      node: (
        <>
          <Calle night={false} />
          <Lava y={interpolate(f, [8, 34], [-0.2, LV], clamp)} f={f} />
          <G at={[-4.9, 2.95, -12.3]}>
            <Avatar look={vecino(0)} face="scream" pose={BRAZOS(f)} />
          </G>
          <G at={[4.9, 2.95, -24.7]}>
            <Avatar look={vecino(3)} face="wow" pose={BRAZOS(f + 9)} />
          </G>
          <G at={[0.5, 0, 0]}>
            <Bote />
            <G at={[0, 2.8, 0]}>
              <Avatar look={vecino(5)} face="scream" pose={BRAZOS(f + 4)} />
            </G>
          </G>
        </>
      ),
    }),
  },
  {
    line: "s02",
    at: 0,
    ver: (t) => ({
      cam: {
        pos: mix3([5, 15, -90], [2, 16.5, -99], ease(t)),
        look: [0, 18, -118],
        fov: 48,
      },
      focus: [0, 10, -115],
      node: <Calle night={false} />,
    }),
  },
  {
    line: "s02",
    at: 0.4,
    ver: (_, f) => {
      const salto = (d: number) =>
        interpolate(f, [d, d + 7, d + 13], [0, 1, 0.72], clamp);
      return {
        cam: { pos: [1, 5.6, 21], look: [0, 4.6, 0], fov: 56 },
        node: (
          <>
            <Calle night={false} />
            <Lava y={interpolate(f, [10, 30], [-0.2, LV], clamp)} f={f} />
            <G at={[-3.4, 0, 0]} rot={[0, 0.5, 0]}>
              <Auto color="#7e6be0" night={false} />
              <G at={[0, salto(4) * 4.1, 0]}>
                <Avatar look={vecino(1)} face="wow" pose={BRAZOS(f)} />
              </G>
            </G>
            <G at={[2, 0, 2]}>
              <Bote />
              <G at={[0, salto(9) * 3.9, 0]}>
                <Avatar look={vecino(2)} face="scream" pose={BRAZOS(f + 5)} />
              </G>
            </G>
            <G at={[5, 0, -5]}>
              <BancaGrande />
              <G at={[0, salto(1) * 2.6, 0]}>
                <Avatar look={vecino(4)} face="wow" pose={BRAZOS(f + 9)} />
              </G>
            </G>
          </>
        ),
      };
    },
  },
  {
    line: "s03",
    at: 0,
    ver: (t, f) => ({
      cam: {
        pos: mix3([-3, 14, 40], [3, 14, 38], t),
        look: [0, 9.5, 0],
        fov: 58,
      },
      focus: [0, 6, 0],
      node: (
        <>
          {[-1, 0, 1].map((i) => (
            <G key={i} at={[i * 15, 0, 0]}>
              <CasaAmarrada
                i={i + 2}
                night={false}
                letrero={i === 1 ? "ESCUELA" : undefined}
              />
            </G>
          ))}
          <Montes />
          <Lava y={LV} f={f} w={150} l={60} cz={6} />
          {[0, 1, 2].map((i) => {
            const p = (t * 1.1 + i * 0.36) % 1;
            const x = mix(-15, 15, p);
            return (
              <G
                key={i}
                at={[x, 11.4 + Math.abs(Math.sin(p * Math.PI * 2)) * 2.6, 1]}
                rot={[0.1, 1.3, 0]}
                s={0.75}
              >
                <Avatar
                  look={vecino(i + 1)}
                  face="grin"
                  pose={{ ...caminar(f, 0.5), ...BRAZOS(f) }}
                />
                <Box
                  size={[1.5, 1.6, 0.7]}
                  at={[0, 3.1, -0.85]}
                  color={["#e2473f", "#3a86e0", "#ffd23f"][i]}
                />
              </G>
            );
          })}
        </>
      ),
    }),
  },
  {
    line: "s04",
    at: 0,
    ver: (t, f) => ({
      cam: { pos: mix3([5, 4, 22], [3, 5, 21], t), look: [0, 6.4, 0], fov: 58 },
      node: (
        <>
          <Calle night={false} />
          <Lava y={LV} f={f} />
          <G at={[0, 0, mix(-5, 2, t)]}>
            <EnZancos look={CARTERO} f={f} h={5.4} />
            <G at={[0, 5.4, 0]}>
              <Box
                size={[1.8, 1.4, 0.8]}
                at={[1.3, 2.3, 0.7]}
                color="#8a5426"
              />
              <Box
                size={[1.1, 0.75, 0.08]}
                at={[-1.5, 3.4, 2]}
                rot={[-0.5, 0, 0.1]}
                color="#fff"
              />
            </G>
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
        pos: mix3([3.4, 6, 14], [2, 5.4, 11.5], ease(t)),
        look: [0, 3.2, 0],
        fov: 52,
      },
      node: (
        <>
          <Calle night={false} />
          <Lava y={LV} f={f} />
          <G
            at={[0, 0.5 + Math.sin(f * 0.1) * 0.12, 0]}
            rot={[0, 0.15, Math.sin(f * 0.07) * 0.04]}
          >
            <Sillon />
            <G at={[0, 1.4, 0]} s={1.25}>
              <Perro f={f * 0.5}>
                {[-1, 1].map((s) => (
                  <Box
                    key={s}
                    size={[0.42, 0.3, 0.08]}
                    at={[s * 0.26, 2.16, 1.62]}
                    r={0.04}
                    color="#14141a"
                  />
                ))}
              </Perro>
            </G>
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
    line: "s07",
    at: 0,
    ver: (_, f) => ({
      cam: { pos: [0.6, 5.2, 10], look: [0, 4, 0], fov: 52 },
      node: (
        <>
          <Calle night={false} />
          <Lava y={interpolate(f, [0, 30], [-0.1, 0.5], clamp)} f={f} />
          <G at={[0, Math.abs(Math.sin(f * 0.6)) * 1.2, 0]}>
            <Avatar
              look={HEROE}
              face="scream"
              pose={{
                ...BRAZOS(f * 2),
                legL: Math.sin(f) * 0.6,
                legR: -Math.sin(f) * 0.6,
              }}
            />
          </G>
        </>
      ),
    }),
  },
  {
    line: "s08",
    at: 0,
    ver: (t, f) => {
      // banca -> bote -> vaca
      const xs = [-9, -4.6, 0.2, 4.6];
      const ys = [2, 1.85, 2.85, 3.35];
      const k = Math.min(2.999, t * 3.2);
      const i = Math.floor(k);
      const p = Math.min(1, (k - i) * 1.7);
      return {
        cam: {
          pos: [mix(-3, 3, t), 6, 19],
          look: [mix(-3, 3, t), 4.8, 0],
          fov: 54,
        },
        node: (
          <>
            <Calle night={false} />
            <Lava y={LV} f={f} />
            <G at={[-4.6, 0, 0]}>
              <BancaGrande />
            </G>
            <G at={[0.2, 0, 0]}>
              <Bote />
            </G>
            <G at={[4.6, 0, 0]} rot={[0, -0.5, 0]}>
              <Vaca kick={0} />
            </G>
            <G
              at={[
                mix(xs[i], xs[i + 1], p),
                mix(ys[i], ys[i + 1], p) + Math.sin(p * Math.PI) * 3,
                0,
              ]}
              rot={[0, p < 1 ? 1 : 0.4, 0]}
            >
              <Avatar
                look={HEROE}
                face={p < 1 ? "scream" : "wow"}
                pose={{
                  ...BRAZOS(f),
                  legL: p < 1 ? -0.7 : 0,
                  legR: p < 1 ? 0.6 : 0,
                }}
              />
            </G>
          </>
        ),
      };
    },
  },
  {
    line: "s09",
    at: 0,
    ver: (t, f) => ({
      cam: {
        pos: mix3([1.5, 6.4, 13], [1, 6.4, 11.4], ease(t)),
        look: [0, 6.2, 0],
        fov: 52,
      },
      node: (
        <>
          <Calle night={false} />
          <Lava y={LV} f={f} />
          <Vaca kick={0} />
          <G at={[0, 3.35, -0.4]}>
            <Avatar
              look={HEROE}
              face="wow"
              pose={{
                head: [0.05 + Math.sin(f * 0.6) * 0.05, 0, 0],
                armL: [0, 0.3],
                armR: [0, 0.3],
              }}
            />
          </G>
        </>
      ),
    }),
  },
  {
    line: "s10",
    at: 0,
    ver: (t, f) => ({
      cam: { pos: [2.4, 3.4, mix(9, 7.4, t)], look: [0, 1.7, 0], fov: 50 },
      node: (
        <>
          <Calle night={false} />
          <Lava y={LV} f={f} />
          <G
            at={[
              0,
              interpolate(f, [4, 16, 24, 34], [4.6, 1.2, 1.2, 3.4], clamp),
              0,
            ]}
            rot={[0, 0, Math.PI]}
          >
            <Totopo s={0.9} />
            {f > 18 ? (
              <Ball
                r={0.62}
                at={[0, 0.75, 0]}
                scale={[1, 0.9, 0.6]}
                color="#e8380f"
                glow={0.3}
              />
            ) : null}
            <Box
              size={[0.9, 0.9, 0.9]}
              at={[0, -1.6, 0]}
              r={0.12}
              color="#fff"
            />
            <Box
              size={[0.96, 4, 0.96]}
              at={[0, -4, 0]}
              r={0.12}
              color="#f7f8fb"
            />
          </G>
        </>
      ),
    }),
  },
  {
    line: "s11",
    at: 0,
    ver: (t, f) => ({
      cam: {
        pos: [0, 4.9, mix(8.6, 6.8, ease(t))],
        look: [0, 4.6, 0],
        fov: 50,
      },
      node: (
        <>
          <Calle night={false} />
          <Lava y={0.6} f={f} />
          <Avatar
            look={HEROE}
            face="grin"
            pose={{ armL: [0, 0.3], armR: [-1.8, -0.1] }}
          />
          <G at={[1.2, 4.3, 2]} rot={[0, 0, 2.6]} s={0.5}>
            <Totopo />
            <Ball
              r={0.6}
              at={[0, 0.8, 0.1]}
              scale={[1, 0.9, 0.6]}
              color="#e8380f"
              glow={0.3}
            />
          </G>
        </>
      ),
    }),
  },
  {
    line: "s12",
    at: 0,
    ver: (t, f) => ({
      cam: {
        pos: mix3([-2, 7, 33], [4, 5.6, 27], ease(t)),
        look: [mix(1, 4, t), 4.8, 4],
        fov: 56,
      },
      focus: [0, 0, 8],
      node: (
        <>
          <Fuga f={f} chorro={1} giro={0} />
          <Lava y={0.45} f={f} w={60} l={22} cz={18} />
        </>
      ),
    }),
  },
  {
    line: "s13",
    at: 0,
    ver: (t, f) => ({
      cam: {
        pos: mix3([1, 5, 17], [0.6, 5, 14.5], ease(t)),
        look: [0.4, 4.4, 0],
        fov: 54,
      },
      node: (
        <>
          <Calle night={false} />
          <Lava y={0.5} f={f} />
          <G at={[-2, 0.4, 0.8]} rot={[0, 0.2, 0]}>
            <Avatar
              look={{ ...ALCALDE, shoes: "#ffd23b" }}
              face="grin"
              pose={{
                armR: [-1.4, 0.2 + Math.sin(f * 0.4) * 0.15],
                armL: [0, 0.4],
              }}
            />
            {[-0.5, 0.5].map((x) => (
              <Box
                key={x}
                size={[1.16, 1.3, 1.2]}
                at={[x * 1.1, 0.6, 0.05]}
                color="#ffd23b"
                rough={0.3}
              />
            ))}
          </G>
          <G at={[2.3, 0.4, -0.6]}>
            <Cartel lines={["BOTAS", "ANTILAVA", "$999"]} w={4.2} h={3.8} />
          </G>
        </>
      ),
    }),
  },
  {
    line: "s14",
    at: 0,
    ver: (_, f) => {
      const c = interpolate(f, [10, 34], [1, 0], clamp);
      return {
        cam: { pos: [3.6, 5.8, 28], look: [5, 4.2, 8], fov: 52 },
        focus: [0, 0, 8],
        node: (
          <>
            <Fuga
              f={f}
              chorro={c}
              giro={interpolate(f, [6, 34], [0, 7], {
                ...clamp,
                easing: Easing.inOut(Easing.quad),
              })}
            />
            <Lava y={mix(-0.4, 0.45, c)} f={f} w={60} l={22} cz={18} />
            <G at={[7.4, 0.2, 11]} rot={[0, Math.PI + 0.35, 0]}>
              <Avatar
                look={HEROE}
                pose={{
                  armL: [-1.5 + Math.sin(f * 0.6) * 0.3, 0],
                  armR: [-1.5 - Math.sin(f * 0.6) * 0.3, 0],
                }}
              />
            </G>
          </>
        ),
      };
    },
  },
  {
    line: "s15",
    at: 0,
    ver: (t, f) => ({
      cam: { pos: [0, 5, mix(17, 15, t)], look: [0, 4, 0], fov: 54 },
      node: (
        <>
          <Calle night={false} />
          <Gente
            at={[
              [-3, 0, 0, 0.2],
              [0, 0, 1],
              [3, 0, 0, -0.2],
              [-1.6, 0, -4],
              [1.6, 0, -4],
            ]}
            face="sad"
            pose={(i) => ({ head: [0.25, Math.sin(f * 0.1 + i) * 0.15, 0] })}
          />
        </>
      ),
    }),
  },
  {
    line: "s16",
    at: 0,
    ver: (_, f) => ({
      cam: { pos: [6.4, 4, 18], look: [6, 3.6, 8], fov: 50 },
      focus: [0, 0, 8],
      node: (
        <>
          <Fuga
            f={f}
            chorro={interpolate(f, [8, 22], [0, 1], clamp)}
            giro={interpolate(f, [2, 24], [0, -6], clamp)}
          />
          <Lava
            y={interpolate(f, [10, 40], [-0.4, 0.45], clamp)}
            f={f}
            w={60}
            l={22}
            cz={18}
          />
        </>
      ),
    }),
  },
  {
    line: "s16",
    at: 0.5,
    ver: (t, f) => ({
      cam: {
        pos: mix3([3, 9, 23], [1, 8, 21], t),
        look: [0, 3.6, -4],
        fov: 58,
      },
      node: (
        <>
          <Calle night={false} />
          <Lava y={LV} f={f} />
          {[0, 1, 2, 3].map((i) => (
            <G
              key={i}
              at={[
                [-3.4, 3.2, -1.6, 3.6][i],
                0.95 + Math.sin(f * 0.15 + i) * 0.18,
                [3, 1, -6, -10][i] + t * 3,
              ]}
              rot={[0, i % 2 ? 0.4 : -0.3, Math.sin(f * 0.12 + i) * 0.07]}
            >
              <G rot={[Math.PI / 2, 0, 0]}>
                <Totopo s={1.9} />
              </G>
              <G at={[0, 0.2, 0]}>
                <Avatar
                  look={i === 0 ? HEROE : vecino(i)}
                  face="grin"
                  pose={BRAZOS(f + i * 6)}
                />
              </G>
            </G>
          ))}
        </>
      ),
    }),
  },
  {
    line: "s17",
    at: 0,
    ver: (t, f) => {
      const sube = interpolate(t, [0.45, 1], [-0.2, 1.1], clamp);
      const susto = t > 0.55;
      return {
        cam: { pos: [0.8, 4.6, 12], look: [0, 4.3, 0], fov: 52 },
        node: (
          <>
            <Calle night={false} />
            <Lava y={sube} f={f} />
            <G at={[0, susto ? Math.abs(Math.sin(f * 0.5)) * 1.5 + 0.5 : 0, 0]}>
              <Avatar
                look={HEROE}
                face={susto ? "scream" : "smile"}
                pose={
                  susto
                    ? BRAZOS(f * 2)
                    : {
                        armR: [-1.4, 0.3 + Math.sin(f * 0.4) * 0.1],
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
