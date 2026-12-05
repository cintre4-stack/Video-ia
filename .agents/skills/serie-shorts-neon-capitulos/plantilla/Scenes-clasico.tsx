import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { Muneco, MunecoProps } from "./Muneco";
import { BigText, Bill, Camera, Glow, Palm, Skyline, Subs, Svg, usePop } from "./Parts";
import { C, display } from "./theme";

/** Protagonista original: chaqueta magenta, camiseta blanca, pelo peinado hacia atrás. */
const HERO: Pick<MunecoProps, "jacket" | "shirt" | "hair" | "pants"> = {
  jacket: "#d6337f",
  shirt: "#ffffff",
  hair: "slick",
  pants: "#3b4a8c",
};
/** Abogado original: traje gris, gafas redondas, pelo alborotado. */
const LAWYER: Pick<MunecoProps, "jacket" | "shirt" | "hair" | "glasses" | "hairColor" | "pants"> = {
  jacket: "#8d93a8",
  shirt: "#f4e3a1",
  hair: "messy",
  hairColor: "#6b4a2f",
  glasses: true,
  pants: "#5a5f74",
};

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

/* 1 · Gancho: celda, 15 años */
export const SceneHook: React.FC = () => {
  const f = useCurrentFrame();
  const days = Math.floor(interpolate(f, [0, 50], [0, 15], clamp));
  return (
    <AbsoluteFill style={{ background: "#232845" }}>
      <Camera from={1.12} to={1}>
        <Svg>
          <rect x={0} y={1300} width={1080} height={620} fill="#171a30" />
          <Glow cx={540} cy={900} r={520} color="#6f7bd9" id="g1" />
          {/* tally marks on the wall */}
          {Array.from({ length: 3 }).map((_, i) => (
            <g key={i} transform={`translate(${120 + i * 110} 520)`} stroke="#9aa0c8" strokeWidth={8} strokeLinecap="round">
              {[0, 18, 36, 54].map((d) => (
                <path key={d} d={`M${d} 0 L${d} 90`} />
              ))}
              <path d="M-10 70 L66 20" />
            </g>
          ))}
          <Muneco x={540} y={1330} scale={1.15} mood="sad" gesture="idle" stripes jacket="#e8e2c8" shirt="#e8e2c8" pants="#e8e2c8" hair="slick" />
          {/* bars */}
          {Array.from({ length: 8 }).map((_, i) => (
            <rect key={i} x={40 + i * 138} y={380} width={30} height={1000} rx={14} fill="#5b6180" stroke={C.ink} strokeWidth={8} />
          ))}
          <rect x={0} y={380} width={1080} height={34} fill="#5b6180" stroke={C.ink} strokeWidth={8} />
        </Svg>
      </Camera>
      <BigText text={`${days} AÑOS`} y={300} size={190} delay={2} />
      <Subs line="s01" />
    </AbsoluteFill>
  );
};

/* 2 · 1986: sale de la cárcel */
export const SceneSalida: React.FC = () => {
  const f = useCurrentFrame();
  const door = interpolate(f, [5, 35], [0, 380], clamp);
  const walk = interpolate(f, [20, 100], [540, 600], clamp);
  return (
    <AbsoluteFill style={{ background: "linear-gradient(#7fd0ff, #ffe3a8)" }}>
      <Camera from={1} to={1.1}>
        <Svg>
          <circle cx={860} cy={520} r={110} fill="#fff3b0" />
          <rect x={0} y={1300} width={1080} height={620} fill="#a3a3a3" />
          <rect x={60} y={560} width={960} height={760} fill="#7c7f8f" stroke={C.ink} strokeWidth={10} />
          {/* barbed wire */}
          <path d="M60 560 Q120 520 180 560 T300 560 T420 560 T540 560 T660 560 T780 560 T900 560 T1020 560" fill="none" stroke={C.ink} strokeWidth={6} />
          <rect x={300} y={760} width={480} height={560} fill="#232845" />
          <rect x={300 - door / 2} y={760} width={240} height={560} fill="#4a4e63" stroke={C.ink} strokeWidth={8} />
          <rect x={540 + door / 2} y={760} width={240} height={560} fill="#4a4e63" stroke={C.ink} strokeWidth={8} />
          <Muneco x={walk} y={1360} scale={1.05} mood="happy" gesture="case" phase={10} {...HERO} />
        </Svg>
      </Camera>
      <BigText text="1986" y={300} size={230} color={C.cyan} delay={4} rotate={3} />
      <Subs line="s02" />
    </AbsoluteFill>
  );
};

/* 3 · El jefe lo manda a la ciudad del sol */
export const SceneCiudad: React.FC = () => {
  const f = useCurrentFrame();
  const inset = usePop(4);
  const insetOut = interpolate(f, [60, 75], [1, 0], clamp);
  return (
    <AbsoluteFill>
      <Camera from={1.05} to={1.15}>
        <Svg>
          <defs>
            <linearGradient id="sun" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#2b1055" />
              <stop offset="0.45" stopColor={C.sunset2} />
              <stop offset="0.7" stopColor={C.sunset1} />
              <stop offset="1" stopColor="#ffd36e" />
            </linearGradient>
          </defs>
          <rect width={1080} height={1920} fill="url(#sun)" />
          <circle cx={540} cy={1000} r={260} fill="#ffe27a" />
          {[930, 980, 1030, 1080].map((sy, i) => (
            <rect key={sy} x={260} y={sy + i * 6} width={560} height={14 + i * 4} fill={C.sunset2} />
          ))}
          <Skyline y={1220} />
          <rect x={0} y={1220} width={1080} height={700} fill="#1b6f8a" />
          {[1260, 1320, 1400].map((wy, i) => (
            <path key={wy} d={`M${(f * 3 + i * 200) % 300 - 300} ${wy} h1600`} stroke="#8ff2ff" strokeWidth={6} strokeDasharray="60 80" opacity={0.6} />
          ))}
          <Palm x={120} y={1500} s={1.1} />
          <Palm x={980} y={1460} s={0.95} sway={2} />
          <Muneco x={540} y={1400} scale={1.0} mood="happy" gesture="armsUp" shades {...HERO} />
        </Svg>
      </Camera>
      {/* boss call inset */}
      <div
        style={{
          position: "absolute",
          top: 330,
          left: 60,
          width: 360,
          height: 360,
          borderRadius: 40,
          overflow: "hidden",
          border: `9px solid ${C.ink}`,
          background: "#7a1020",
          transform: `scale(${inset * insetOut}) rotate(-5deg)`,
        }}
      >
        <Svg>
          <rect width={1080} height={1920} fill="#7a1020" />
          <Muneco x={540} y={1500} scale={2.4} gesture="phone" shadow="#14060a" jacket="" shirt="" hair="slick" eyeColor={C.yellow} />
        </Svg>
        <div style={{ position: "absolute", bottom: 12, width: "100%", textAlign: "center", fontFamily: display, fontSize: 48, color: C.white, WebkitTextStroke: `8px ${C.ink}`, paintOrder: "stroke fill" }}>
          EL JEFE
        </div>
      </div>
      <Subs line="s03" />
    </AbsoluteFill>
  );
};

/* 4 · Llega con el abogado y la maleta */
export const SceneMaleta: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: C.night }}>
      <Camera from={1} to={1.08}>
        <Svg>
          <rect width={1080} height={1920} fill={C.night} />
          {Array.from({ length: 30 }).map((_, i) => (
            <circle key={i} cx={(i * 337) % 1080} cy={300 + ((i * 211) % 600)} r={3} fill="#fff" opacity={0.5 + 0.5 * Math.sin(f * 0.2 + i)} />
          ))}
          <circle cx={880} cy={460} r={70} fill="#fff6d0" />
          <rect x={0} y={1150} width={1080} height={770} fill="#16305a" />
          {/* dock */}
          <rect x={0} y={1290} width={1080} height={60} fill="#6b4a2f" stroke={C.ink} strokeWidth={8} />
          {[80, 380, 680, 980].map((px) => (
            <rect key={px} x={px} y={1340} width={36} height={200} fill="#4a3220" stroke={C.ink} strokeWidth={6} />
          ))}
          {/* boat */}
          <g transform={`translate(0 ${Math.sin(f * 0.1) * 6})`}>
            <path d="M600 1150 L1040 1150 L990 1240 L640 1240 Z" fill="#f4f4f4" stroke={C.ink} strokeWidth={8} />
            <rect x={740} y={1070} width={160} height={80} rx={12} fill="#d9e4ff" stroke={C.ink} strokeWidth={8} />
          </g>
          <Glow cx={420} cy={950} r={420} color={C.cyan} id="g4" />
          <Muneco x={300} y={1300} scale={0.95} mood="scared" gesture="idle" phase={20} facing="right" {...LAWYER} />
          <Muneco x={720} y={1300} scale={1.0} mood="neutral" gesture="case" facing="left" {...HERO} />
          {f > 70 &&
            [0, 1, 2, 3].map((i) => {
              const t = f - 70 - i * 6;
              if (t < 0) return null;
              return <Bill key={i} x={620 + i * 70 - t} y={1120 - t * 3 - i * 30} r={-20 + i * 15 + t} s={0.9} />;
            })}
        </Svg>
      </Camera>
      <BigText text="$$$" y={330} size={180} color={C.money} delay={70} />
      <Subs line="s04" />
    </AbsoluteFill>
  );
};

/* 5 · ¡Emboscada! */
export const SceneEmboscada: React.FC = () => {
  const f = useCurrentFrame();
  const hit = f > 35;
  const flash = hit && f % 8 < 3;
  return (
    <AbsoluteFill style={{ background: flash ? "#4a0c18" : "#120a1f" }}>
      <Camera from={1.1} to={1.0} shake={hit ? 10 : 0}>
        <Svg>
          <rect x={0} y={1290} width={1080} height={630} fill="#0b0614" />
          {/* shadow gunmen */}
          {[
            [150, 1260, 0.7],
            [930, 1260, 0.7],
            [80, 900, 0.5],
            [1000, 880, 0.5],
          ].map(([sx, sy, sc], i) => {
            const rise = interpolate(f, [10 + i * 5, 25 + i * 5], [200, 0], clamp);
            return (
              <g key={i} transform={`translate(0 ${rise})`}>
                <Muneco x={sx} y={sy} scale={sc} gesture="point" facing={sx < 540 ? "right" : "left"} shadow="#000" jacket="" shirt="" hair="none" phase={i * 7} />
                {hit && (f + i * 3) % 8 < 3 && (
                  <path
                    transform={`translate(${sx + (sx < 540 ? 190 : -190) * sc} ${sy - 300 * sc})`}
                    d="M0 -40 L12 -12 L44 -10 L18 8 L28 40 L0 20 L-28 40 L-18 8 L-44 -10 L-12 -12 Z"
                    fill={C.yellow}
                    stroke={C.ink}
                    strokeWidth={5}
                  />
                )}
              </g>
            );
          })}
          <Muneco x={540} y={1320} scale={1.05} mood="surprised" gesture="armsUp" {...HERO} />
        </Svg>
      </Camera>
      {hit && <BigText text="¡BANG!" y={340} size={190} color={C.red} delay={36} rotate={-8} />}
      <Subs line="s05" />
    </AbsoluteFill>
  );
};

/* 6 · Escapa, el dinero desaparece */
export const SceneHuida: React.FC = () => {
  const f = useCurrentFrame();
  const runX = interpolate(f, [0, 60], [260, 820], clamp);
  const after = f > 62;
  return (
    <AbsoluteFill style={{ background: "#2a1b4a" }}>
      <Camera from={1} to={1.08}>
        <Svg>
          <Skyline y={1100} color="#1a1036" lit={C.cyan} />
          <rect x={0} y={1100} width={1080} height={820} fill="#3a3550" />
          {Array.from({ length: 6 }).map((_, i) => (
            <rect key={i} x={((i * 220 - f * 25) % 1320 + 1320) % 1320 - 120} y={1380} width={120} height={18} fill={C.yellow} />
          ))}
          {!after && <Muneco x={runX} y={1330} scale={0.95} mood="scared" gesture="run" {...HERO} />}
          {after && (
            <>
              <Glow cx={540} cy={1050} r={380} color={C.yellow} id="g6" />
              {/* open, empty case */}
              <g transform="translate(540 1150)">
                <rect x={-200} y={0} width={400} height={170} rx={16} fill="#6b4a2f" stroke={C.ink} strokeWidth={10} />
                <path d="M-200 0 L-170 -150 L170 -150 L200 0 Z" fill="#7d5838" stroke={C.ink} strokeWidth={10} />
                <rect x={-170} y={20} width={340} height={120} rx={10} fill="#2a1a10" />
              </g>
              {Array.from({ length: 7 }).map((_, i) => {
                const t = f - 62;
                return <Bill key={i} x={400 + i * 50 + Math.sin(t * 0.2 + i) * 60} y={1100 - t * (9 + i) } r={t * (5 + i)} s={0.9} />;
              })}
            </>
          )}
        </Svg>
      </Camera>
      {after && <BigText text="¿?" y={330} size={240} color={C.white} delay={64} />}
      <Subs line="s06" />
    </AbsoluteFill>
  );
};

/* 7 · Suena el teléfono: el jefe está furioso */
export const SceneTelefono: React.FC = () => {
  const f = useCurrentFrame();
  const split = f > 50;
  const ring = Math.sin(f * 1.6) * 8;
  return (
    <AbsoluteFill style={{ background: C.night }}>
      {!split ? (
        <Camera from={1} to={1.15}>
          <Svg>
            <Glow cx={540} cy={950} r={480} color={C.red} id="g7" />
            {/* 80s phone */}
            <g transform={`translate(540 1000) rotate(${ring})`}>
              <rect x={-220} y={-60} width={440} height={260} rx={50} fill="#e94f37" stroke={C.ink} strokeWidth={12} />
              <path d="M-250 -80 Q-250 -170 -150 -170 L150 -170 Q250 -170 250 -80 L180 -40 L120 -110 L-120 -110 L-180 -40 Z" fill="#ff6b50" stroke={C.ink} strokeWidth={12} strokeLinejoin="round" />
              <circle cx={0} cy={70} r={80} fill="#f4f4f4" stroke={C.ink} strokeWidth={10} />
              {Array.from({ length: 8 }).map((_, i) => (
                <circle key={i} cx={Math.cos((i / 8) * Math.PI * 2) * 52} cy={70 + Math.sin((i / 8) * Math.PI * 2) * 52} r={12} fill={C.ink} />
              ))}
            </g>
          </Svg>
          <BigText text="¡RING!" y={430} size={180} color={C.yellow} rotate={ring} />
        </Camera>
      ) : (
        <>
          <div style={{ position: "absolute", inset: 0, height: 960, background: "#8a0f22", overflow: "hidden" }}>
            <Svg>
              <rect width={1080} height={1920} fill="#8a0f22" />
              {Array.from({ length: 10 }).map((_, i) => (
                <path key={i} d={`M540 600 L${i * 120} 0`} stroke="#b3172e" strokeWidth={40} />
              ))}
              <Muneco x={540} y={820} scale={0.8} gesture="fist" shadow="#14060a" jacket="" shirt="" hair="slick" eyeColor={C.yellow} phase={5} />
              <text x={540} y={900} textAnchor="middle" fontFamily={display} fontSize={110} fill={C.white} stroke={C.ink} strokeWidth={12} paintOrder="stroke" transform={`rotate(${Math.sin(f) * 3} 540 900)`}>
                ¡MI DINERO!
              </text>
            </Svg>
          </div>
          <div style={{ position: "absolute", top: 960, left: 0, right: 0, height: 960, background: "#24305e", overflow: "hidden", borderTop: `12px solid ${C.ink}` }}>
            <Svg>
              <rect width={1080} height={1920} fill="#24305e" />
              <Muneco x={540} y={760} scale={1.05} mood="scared" gesture="phone" {...HERO} />
            </Svg>
          </div>
        </>
      )}
      <Subs line="s07" y={split ? 1600 - 180 : 1430} />
    </AbsoluteFill>
  );
};

/* 8 · Solo en la ciudad, jura venganza */
export const ScenePromesa: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: "#160d2e" }}>
      <Camera from={1.15} to={1.0}>
        <Svg>
          <Skyline y={1150} color="#0d0820" />
          {/* neon sign (generic) */}
          <g opacity={f % 40 < 3 ? 0.3 : 1}>
            <rect x={640} y={520} width={360} height={150} rx={24} fill="none" stroke={C.pink} strokeWidth={10} />
            <text x={820} y={620} textAnchor="middle" fontFamily={display} fontSize={80} fill={C.cyan}>
              MOTEL
            </text>
          </g>
          <rect x={0} y={1150} width={1080} height={770} fill="#221a3d" />
          {/* rain */}
          {Array.from({ length: 50 }).map((_, i) => {
            const rx = (i * 97) % 1080;
            const ry = ((i * 173 + f * 40) % 1900);
            return <path key={i} d={`M${rx} ${ry} l-10 40`} stroke="#9fb7ff" strokeWidth={4} opacity={0.5} />;
          })}
          <Glow cx={540} cy={1000} r={420} color={C.pink} id="g8" />
          <Palm x={140} y={1300} s={0.9} color="#0d0820" />
          <Muneco x={560} y={1340} scale={1.1} mood="angry" gesture="fist" {...HERO} />
        </Svg>
      </Camera>
      <Subs line="s08" />
    </AbsoluteFill>
  );
};

/* 9 · CTA: ¿quién lo traicionó? Sígueme para la parte 2 */
export const SceneCta: React.FC = () => {
  const f = useCurrentFrame();
  const btn = usePop(60, 7);
  const pulse = 1 + Math.sin(f * 0.3) * 0.04;
  return (
    <AbsoluteFill style={{ background: `linear-gradient(${C.purple}, ${C.night})` }}>
      <Camera from={1} to={1.06}>
        <Svg>
          <Glow cx={540} cy={900} r={520} color={C.pink} id="g9" />
          {/* three suspects */}
          {[220, 540, 860].map((sx, i) => (
            <g key={i} opacity={interpolate(f, [i * 8, i * 8 + 10], [0, 1], clamp)}>
              <Muneco x={sx} y={960} scale={0.75} shadow="#0b0618" jacket="" shirt="" hair={i === 1 ? "slick" : "messy"} phase={i * 9} />
              <text x={sx} y={440} textAnchor="middle" fontFamily={display} fontSize={150} fill={C.yellow} stroke={C.ink} strokeWidth={10} paintOrder="stroke">
                ?
              </text>
            </g>
          ))}
        </Svg>
      </Camera>
      <div
        style={{
          position: "absolute",
          top: 1130,
          left: 0,
          right: 0,
          display: "flex",
          justifyContent: "center",
          transform: `scale(${btn * pulse})`,
          opacity: btn > 0.05 ? 1 : 0,
        }}
      >
        <div
          style={{
            fontFamily: display,
            fontSize: 74,
            color: C.white,
            background: C.red,
            border: `9px solid ${C.ink}`,
            borderRadius: 60,
            padding: "14px 46px",
            boxShadow: `0 12px 0 ${C.ink}`,
          }}
        >
          ➕ SÍGUEME · PARTE 2
        </div>
      </div>
      <Subs line="s09" y={1430} />
    </AbsoluteFill>
  );
};
