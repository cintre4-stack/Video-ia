import React from "react";
import { interpolate } from "remotion";
import {
  ALCALDE,
  Avatar,
  Box,
  caminar,
  Cyl,
  HEROE,
  Perro,
  Rope,
  Mansion,
  VECINOS,
} from "./Bloques";
import { DetallesMansion } from "./Detalles";
import { clamp, ease, G, mix, mix3, Plano } from "./Planos";
import { Calle, CasaAmarrada, Montes } from "./Pueblo";
import { Gente, Pelota } from "./Utileria";

const Collar: React.FC = () => (
  <Cyl rt={0.62} rb={0.62} h={0.24} at={[0, 4.08, 0]} color="#e53935" />
);

const Corbata: React.FC = () => (
  <>
    <Box
      size={[0.4, 0.22, 0.14]}
      at={[0, 1.6, 1.12]}
      r={0.04}
      color="#1f63e6"
    />
    <Box size={[0.3, 0.8, 0.12]} at={[0, 1.1, 1.0]} r={0.04} color="#1f63e6" />
  </>
);
const Lentes: React.FC = () => (
  <>
    {[-1, 1].map((s) => (
      <Box
        key={s}
        size={[0.42, 0.3, 0.08]}
        at={[s * 0.26, 2.16, 1.62]}
        r={0.04}
        color="#14141a"
        rough={0.15}
      />
    ))}
    <Box
      size={[0.2, 0.07, 0.08]}
      at={[0, 2.22, 1.62]}
      r={0.02}
      color="#14141a"
    />
  </>
);
const Firulais: React.FC<{ f: number; s?: number }> = ({ f, s = 0.75 }) => (
  <G s={s}>
    <Perro f={f} color="#e3b27a" orejas="#c08a50">
      <Corbata />
      <Lentes />
    </Perro>
  </G>
);

/** Perro adelante llevando con correa a una persona detrás. */
const Paseo: React.FC<{
  f: number;
  children: React.ReactNode;
  color?: string;
  orejas?: string;
  s?: number;
}> = ({ f, children, color, orejas, s = 1.35 }) => (
  <group>
    <G at={[0.6, 0, 3.6]} s={s}>
      <Perro f={f} color={color} orejas={orejas} />
    </G>
    <Rope
      a={[0.6, 1.75 * s, 3.6 + 1.6 * s]}
      b={[0, 4.1, 0.5]}
      color="#e53935"
      w={0.07}
    />
    {children}
    <Collar />
  </group>
);

const NocheMansion: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => (
  <group>
    <Mansion night />
    <DetallesMansion night />
    <Montes />
    {children}
  </group>
);

const PERROS: [string, string][] = [
  ["#c98544", "#8a5426"],
  ["#f2efe8", "#4a4a55"],
  ["#5a4032", "#2f211a"],
  ["#e3b27a", "#c08a50"],
  ["#8d939e", "#5d626c"],
];

export const PLANOS_PERROS: Plano[] = [
  {
    line: "s01",
    at: 0,
    ver: (t, f) => ({
      cam: {
        pos: mix3([3, 9, 26], [2, 6, 19], ease(t)),
        look: [0, 4.5, -4],
        fov: 56,
      },
      node: (
        <>
          <Calle night={false} />
          <G at={[-2.6, 0, mix(-3, 3, t)]}>
            <Paseo f={f}>
              <Avatar look={VECINOS[0]} pose={caminar(f)} />
            </Paseo>
          </G>
          <G at={[2.4, 0, mix(-12, -5, t)]}>
            <Paseo f={f + 9} color="#f2efe8" orejas="#4a4a55">
              <Avatar look={VECINOS[1]} pose={caminar(f + 5)} />
            </Paseo>
          </G>
          <G at={[-2, 0, mix(-26, -19, t)]}>
            <Paseo f={f + 4} color="#5a4032" orejas="#2f211a">
              <Avatar look={VECINOS[3]} pose={caminar(f + 9)} />
            </Paseo>
          </G>
        </>
      ),
    }),
  },
  {
    line: "s02",
    at: 0,
    ver: (t, f) => ({
      cam: {
        pos: mix3([11, 3.6, 9], [10, 3.6, 11], t),
        look: [0, 3.2, mix(0, 3, t)],
        fov: 56,
      },
      node: (
        <>
          <Calle night={false} />
          <G at={[0, 0, mix(-4, 2, t)]}>
            <Paseo f={f * 1.6}>
              <Avatar
                look={VECINOS[2]}
                face="wow"
                pose={{ ...caminar(f, 0.5), head: [0.2, 0, 0] }}
              />
            </Paseo>
          </G>
        </>
      ),
    }),
  },
  {
    line: "s03",
    at: 0,
    ver: (t, f) => ({
      cam: {
        pos: mix3([5, 4.4, 14], [4, 4.2, 12], t),
        look: [0, 2.9, 0.6],
        fov: 52,
      },
      node: (
        <>
          <Calle night={false} />
          <G at={[-1.7, -1.35, 0]} rot={[0, 0.7, 0]}>
            <Avatar
              look={VECINOS[1]}
              face="grin"
              pose={{
                legL: -1.5,
                legR: -1.5,
                armL: [-1.1, 0],
                armR: [-1.1, 0],
                head: [Math.sin(f * 0.5) * 0.12, 0, 0],
              }}
            />
            <Collar />
          </G>
          <G at={[2, 0, 0.6]} rot={[0, -1.2, 0]} s={1.35}>
            <Perro f={f} />
          </G>
          <Cyl
            rt={0.55}
            rb={0.55}
            h={0.22}
            at={[mix(1, -0.4, ease(t)), 3.7, 1.7]}
            rot={[1.2, 0, 0.3]}
            color="#c98a45"
          />
        </>
      ),
    }),
  },
  {
    line: "s04",
    at: 0,
    ver: (t, f) => ({
      cam: {
        pos: mix3([3, 4.4, 27], [1.5, 4, 23], t),
        look: [0, 4.6, 6],
        fov: 55,
      },
      night: true,
      focus: [0, 0, 8],
      node: (
        <>
          <CasaAmarrada i={2} night />
          <Montes />
          <G at={[-3.4, 0, 12.2]}>
            <Box size={[4.4, 3.2, 3.6]} at={[0, 1.6, 0]} color="#b5562f" />
            <Box size={[2.2, 2.4, 0.2]} at={[0, 1.2, 1.8]} color="#1a1216" />
            {[-1, 1].map((s) => (
              <Box
                key={s}
                size={[3.4, 0.35, 4.2]}
                at={[s * 1.35, 3.9, 0]}
                rot={[0, 0, -s * 0.6]}
                color="#3f6fb0"
              />
            ))}
          </G>
          <G at={[0.9, -1.35, 13.6]} rot={[0, 0.15, 0]}>
            <Avatar
              look={VECINOS[3]}
              face="sad"
              pose={{
                legL: -1.5,
                legR: -1.5,
                armL: [-0.9, -0.1],
                armR: [-0.9, -0.1],
                head: [0.1, Math.sin(f * 0.1) * 0.2, 0],
              }}
            />
            <Collar />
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
        pos: mix3([1, 3.8, 15], [0.4, 4, 12], ease(t)),
        look: [0, 3.7, 0],
        fov: 50,
      },
      node: (
        <>
          <Calle night={false} />
          <Avatar
            look={HEROE}
            face={t > 0.45 ? "wow" : "smile"}
            pose={{
              armR: [0, t > 0.45 ? 0.6 : 2.5 + Math.sin(f * 0.5) * 0.3],
              armL: [0, 0.2],
              head: [t > 0.45 ? 0.06 : 0, 0, 0],
            }}
          />
          {t > 0.45 ? <Collar /> : null}
          <G at={[mix(6, 2, Math.min(1, t * 2.4)), 0, 2]} rot={[0, -0.7, 0]}>
            <Firulais f={f} s={0.85} />
          </G>
          {t > 0.45 ? (
            <Rope
              a={[1.3, 1.6, 3]}
              b={[0, 4.05, 0.6]}
              color="#e53935"
              w={0.05}
            />
          ) : null}
        </>
      ),
    }),
  },
  {
    line: "s06",
    at: 0,
    ver: (t, f) => ({
      cam: {
        pos: mix3([0.6, 2, 7], [0.2, 2, 5.2], ease(t)),
        look: [0, 1.65, 0],
        fov: 46,
      },
      node: (
        <>
          <Calle night={false} />
          <Firulais f={f} s={1} />
        </>
      ),
    }),
  },
  {
    line: "s07",
    at: 0,
    ver: (t, f) => ({
      cam: { pos: [9, 4, 15], look: [0, 4.4, 0], fov: 58 },
      node: (
        <>
          <Calle night={false} />
          <G at={[-4, 0, 3]} rot={[0, 1.4, 0]}>
            <Firulais f={f} s={1} />
          </G>
          <G
            at={[mix(-3, 5, t), 2 + Math.sin(t * Math.PI) * 6, 1]}
            rot={[0, 0, -f * 0.4]}
          >
            <Box size={[2.6, 0.3, 0.3]} color="#8a5426" />
          </G>
          <G at={[1, 0, -1.5]} rot={[0, 0.3, 0]}>
            <Avatar
              look={HEROE}
              face="wow"
              pose={{
                head: [-0.3, mix(-0.6, 0.7, t), 0],
                armL: [0, 0.3],
                armR: [0, 0.3],
              }}
            />
            <Collar />
          </G>
        </>
      ),
    }),
  },
  {
    line: "s07",
    at: 0.55,
    ver: (t, f) => ({
      cam: {
        pos: [mix(-1, 3, t), 3.4, 15],
        look: [mix(-4, 2, t), 3.4, 0],
        fov: 54,
      },
      node: (
        <>
          <Calle night={false} />
          <G
            at={[mix(-5, 3, t), Math.abs(Math.sin(f * 0.5)) * 0.7, 0]}
            rot={[0.35, 1.2, 0]}
          >
            <Avatar
              look={HEROE}
              face="grin"
              pose={{ ...caminar(f, 0.75), armL: [-1.4, 0], armR: [-1.4, 0] }}
            />
            <Collar />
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
        pos: [0, 4.9, mix(8.4, 6.8, ease(t))],
        look: [0, 4.4, 0],
        fov: 50,
      },
      node: (
        <>
          <Calle night={false} />
          <G rot={[0, 0, Math.sin(f * 0.5) * 0.06]}>
            <Avatar
              look={HEROE}
              face="grin"
              pose={{ armL: [-1.2, -0.2], armR: [-1.2, -0.2] }}
            />
            <Collar />
          </G>
          <Box
            size={[3.4, 0.32, 0.32]}
            at={[0, 4.35, 1.05]}
            rot={[0, 0, Math.sin(f * 0.5) * 0.08]}
            color="#8a5426"
          />
        </>
      ),
    }),
  },
  {
    line: "s09",
    at: 0,
    ver: (t, f) => ({
      cam: {
        pos: mix3([-5, 5, 52], [-3, 5, 47], t),
        look: [0, 6, 14],
        fov: 58,
      },
      night: true,
      focus: [0, 4, 24],
      node: (
        <NocheMansion>
          {PERROS.map(([c, o], i) => (
            <G
              key={i}
              at={[2.8 - (i % 2) * 2.8, 0, mix(38, 32, t) - i * 2.6]}
              rot={[0, Math.PI, 0]}
              s={1.3}
            >
              <Perro f={f + i * 5} color={c} orejas={o} />
            </G>
          ))}
          <G at={[-3.6, 0, mix(42, 38, t)]} rot={[0.12, Math.PI + 0.4, 0]}>
            <Avatar
              look={HEROE}
              pose={{ ...caminar(f, 0.2), armL: [-0.8, 0], armR: [-0.8, 0] }}
            />
          </G>
        </NocheMansion>
      ),
    }),
  },
  {
    line: "s10",
    at: 0,
    ver: (t, f) => ({
      cam: {
        pos: mix3([1.5, 8, 43], [0.5, 7, 41], ease(t)),
        look: [0, 2, 28.5],
        fov: 52,
      },
      night: true,
      focus: [0, 0, 28],
      node: (
        <NocheMansion>
          <G at={[2.9, 0.6, 29.5]} rot={[-Math.PI / 2, 0, Math.PI / 2]}>
            <G rot={[0, 0, 0]}>
              <Avatar
                look={ALCALDE}
                face="sleep"
                pose={{
                  armL: [-1.4, 0],
                  armR: [-1.4, 0],
                  legL: -1.2 + Math.sin(f * 0.6) * 0.15,
                  legR: -1.2 - Math.sin(f * 0.6) * 0.15,
                }}
              />
              <Collar />
            </G>
          </G>
          {[-1, 1].map((s) => (
            <G key={s} at={[s * 2.4, 0, 25.8]} rot={[0, -s * 0.3, 0]} s={1.25}>
              <Perro
                f={f + s * 4}
                color={PERROS[s + 1][0]}
                orejas={PERROS[s + 1][1]}
              />
            </G>
          ))}
        </NocheMansion>
      ),
    }),
  },
  {
    line: "s11",
    at: 0,
    ver: (t, f) => ({
      cam: {
        pos: mix3([0.8, 6, 43.5], [0, 5.6, 41.5], t),
        look: [0, 3.3, 28],
        fov: 50,
      },
      night: true,
      focus: [0, 0, 28],
      node: (
        <NocheMansion>
          <Cyl rt={1.8} rb={1.8} h={0.3} at={[0, 2.5, 28]} color="#2f7d5b" />
          <Cyl rt={0.3} rb={0.8} h={2.4} at={[0, 1.2, 28]} color="#5a3820" />
          {[-1, 0, 1].map((i) => (
            <Box
              key={i}
              size={[0.7, 0.05, 1]}
              at={[i * 0.75, 2.7, 28.6]}
              rot={[0, i * 0.3, 0]}
              r={0.01}
              color={i ? "#fff" : "#ff6b6b"}
            />
          ))}
          <G at={[-2.7, 0, 27]} rot={[0, 0.9, 0]}>
            <Avatar
              look={ALCALDE}
              face="sad"
              pose={{
                armL: [-1.3, 0],
                armR: [-1.3, 0],
                head: [0.15, Math.sin(f * 0.4) * 0.2, 0],
              }}
            />
          </G>
          <G at={[2.6, 1.2, 27]} rot={[0, -0.8, 0]}>
            <Box size={[2.4, 1.2, 2.4]} at={[0, -0.6, 0]} color="#8e3b46" />
            <Firulais f={f} s={1.15} />
          </G>
        </NocheMansion>
      ),
    }),
  },
  {
    line: "s12",
    at: 0,
    ver: (t, f) => ({
      cam: {
        pos: [0.3, 2.3, mix(6.4, 4.4, ease(t))],
        look: [0, 1.9, 0],
        fov: 46,
      },
      night: true,
      node: (
        <>
          <Calle night />
          <Firulais f={f * 1.5} s={1.05} />
        </>
      ),
    }),
  },
  {
    line: "s13",
    at: 0,
    ver: (t, f) => ({
      cam: {
        pos: mix3([2, 3.4, 42], [1, 3.6, 38.5], ease(t)),
        look: [0, 4.6, 27],
        fov: 50,
      },
      night: true,
      focus: [0, 0, 28],
      node: (
        <NocheMansion>
          <G at={[0, 0, 27]}>
            <Avatar
              look={HEROE}
              face="grin"
              pose={{
                armR: [0, interpolate(t, [0.3, 0.55], [0.2, 2.8], clamp)],
                armL: [0, 0.4],
              }}
            />
            {t > 0.4 ? (
              <G
                at={[2.3, 6.2 + Math.sin(f * 0.3) * 0.15, 0.4]}
                rot={[f * 0.1, f * 0.08, 0]}
              >
                <Pelota r={0.85} />
              </G>
            ) : null}
          </G>
        </NocheMansion>
      ),
    }),
  },
  {
    line: "s14",
    at: 0,
    ver: (t, f) => ({
      cam: { pos: [2, 2.6, 21], look: [0, 4.4, 0], fov: 62 },
      night: true,
      node: (
        <>
          <Calle night />
          <G
            at={[
              mix(-1, 2, t),
              4 + Math.abs(Math.cos(t * 7)) * 4,
              mix(4, 18, t),
            ]}
            rot={[f * 0.3, 0, 0]}
          >
            <Pelota r={0.8} />
          </G>
          {Array.from({ length: 11 }, (_, i) => (
            <G
              key={i}
              at={[
                -4.5 + (i % 4) * 3,
                Math.abs(Math.sin(f * 0.4 + i)) * 0.8,
                mix(-14, 9, t) - Math.floor(i / 4) * 4 - (i % 2),
              ]}
              s={1.3}
            >
              <Perro
                f={f * 2.2 + i * 7}
                color={PERROS[i % 5][0]}
                orejas={PERROS[i % 5][1]}
              />
            </G>
          ))}
        </>
      ),
    }),
  },
  {
    line: "s15",
    at: 0,
    ver: (t, f) => ({
      cam: {
        pos: mix3([8, 4.4, 16], [6.5, 4.2, 15], t),
        look: [0, 3.4, 1.5],
        fov: 54,
      },
      node: (
        <>
          <Calle night={false} />
          <G at={[-0.6, 0, mix(-3, 1.5, t)]}>
            <Avatar look={VECINOS[0]} pose={{ ...caminar(f), armR: [-1, 0] }} />
            <Rope
              a={[1.5, 2.9, 1.4]}
              b={[1.2, 1.9, 3.8]}
              color="#e53935"
              w={0.06}
            />
            <G at={[1.2, 0, 4]} s={1.25}>
              <Perro f={f} />
            </G>
          </G>
          <Gente
            at={[
              [-7.8, 0.3, -5, 0.4],
              [4, 0, -11, -0.2],
            ]}
            desde={3}
            pose={(i) => caminar(f + i * 9)}
          />
        </>
      ),
    }),
  },
  {
    line: "s16",
    at: 0,
    ver: (t, f) => ({
      cam: {
        pos: mix3([3.4, 4.6, 14.5], [2, 3.8, 11.5], ease(t)),
        look: [0.3, 3, 0.5],
        fov: 52,
      },
      node: (
        <>
          <Calle night={false} />
          <G
            at={[-1.2, -1.35 + Math.abs(Math.sin(f * 0.35)) * 0.35, 0.6]}
            rot={[0, 0.3, 0]}
          >
            <Avatar
              look={ALCALDE}
              face="grin"
              pose={{
                legL: -1.5,
                legR: -1.5,
                armL: [-1.2, 0],
                armR: [-1.2, 0],
                head: [0, 0, Math.sin(f * 0.25) * 0.2],
              }}
            />
            <Collar />
            <Rope
              a={[-0.9, 2.5, 1.6]}
              b={[0.9, 2.5, 1.6]}
              color="#e53935"
              w={0.12}
            />
          </G>
          <G at={[2.9, 0, -1.4]} rot={[0, -0.5, 0]}>
            <Avatar look={HEROE} face="flat" pose={{ head: [0.25, -0.2, 0] }} />
          </G>
        </>
      ),
    }),
  },
  {
    line: "s17",
    at: 0,
    ver: (t, f) => ({
      cam: { pos: [0.8, 4.2, mix(13, 11.5, t)], look: [0, 3.9, 0], fov: 52 },
      node: (
        <>
          <Calle night={false} />
          <G at={[-0.8, 0, 0]}>
            <Avatar
              look={HEROE}
              pose={{
                armR: [-1.4, 0.2 + Math.sin(f * 0.4) * 0.1],
                armL: [0, 0.2],
              }}
            />
          </G>
          <Cyl
            rt={0.6}
            rb={0.6}
            h={0.24}
            at={[1.1, 4.1, 2]}
            rot={[1.35, 0, 0]}
            color="#c98a45"
          />
          <G at={[2.3, 0, 1.4]} rot={[0, -0.4, 0]}>
            <Firulais f={f} s={0.95} />
          </G>
        </>
      ),
    }),
  },
];
