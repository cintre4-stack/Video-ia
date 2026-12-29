import { loadFont } from "@remotion/fonts";
import { Audio } from "@remotion/media";
import React from "react";
import {
  AbsoluteFill,
  interpolate,
  Sequence,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { Sfx } from "../Reel9320/Sfx";
import { Hora } from "./Bloques";
import type { Plano } from "./Planos";
import { Escenario } from "./Pueblo";

const FONT = "Montserrat Black";
loadFont({
  family: FONT,
  url: staticFile("fonts/Montserrat-Black.woff2"),
  weight: "900",
});

export type Sonido = {
  file: string;
  line: string;
  /** Mismo valor que el "at" del plano; por defecto 0. */
  at?: number;
  /** Cuadros después del inicio del plano. */
  mas?: number;
  volume?: number;
};

export type Episodio = {
  /** Líneas [id, texto] del guion en guiones/en-este-pueblo. */
  lines: string[][];
  voice: Record<string, number>;
  /** Carpeta dentro de public/voiceover. */
  audio: string;
  planos: Plano[];
  /** Aire extra tras una frase, en cuadros (por defecto 5). */
  pausa?: Record<string, number>;
  clave: RegExp;
  sonidos?: Sonido[];
  destello?: { line: string; at: number };
  /** Hora que marca el reloj de la torre (por defecto las 9). */
  hora?: number;
};

const trocear = (text: string) => {
  const chunks: string[] = [];
  let cur = "";
  for (const w of text.split(" ")) {
    if (cur && (cur + w).length > 14) {
      chunks.push(cur);
      cur = w;
    } else cur = cur ? `${cur} ${w}` : w;
    if (/[.,!?:]$/.test(w)) {
      chunks.push(cur);
      cur = "";
    }
  }
  if (cur) chunks.push(cur);
  return chunks;
};

const armar = (ep: Episodio) => {
  const start: Record<string, number> = {};
  const len: Record<string, number> = {};
  let total = 0;
  for (const [id] of ep.lines) {
    start[id] = total;
    len[id] = ep.voice[id] + (ep.pausa?.[id] ?? 5);
    total += len[id];
  }
  const shots = ep.planos.map((p) => ({
    ...p,
    from: start[p.line] + Math.round(p.at * len[p.line]),
  }));
  // Subtítulos de 1 a 3 palabras, repartidos según el largo del texto.
  const subs = ep.lines.flatMap(([id, text]) => {
    const chunks = trocear(text);
    const weight = (c: string) => c.length + (/[.,!?:]$/.test(c) ? 4 : 0);
    const sum = chunks.reduce((a, c) => a + weight(c), 0);
    let acc = 0;
    return chunks.map((c, i) => {
      const from = start[id] + Math.round((acc / sum) * ep.voice[id]);
      acc += weight(c);
      const end =
        i === chunks.length - 1
          ? start[id] + len[id]
          : start[id] + Math.round((acc / sum) * ep.voice[id]);
      return { from, end, text: c.replace(/[.,:]$/, "") };
    });
  });
  return { start, len, total, shots, subs };
};

type Sub = { from: number; end: number; text: string };
const Subtitulo: React.FC<{ subs: Sub[]; clave: RegExp }> = ({
  subs,
  clave,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sub = subs.find((s) => frame >= s.from && frame < s.end);
  if (!sub) return null;
  const pop = spring({
    frame: frame - sub.from,
    fps,
    config: { damping: 14, stiffness: 260 },
    durationInFrames: 9,
  });
  return (
    <div
      style={{
        position: "absolute",
        top: 1370,
        width: "100%",
        textAlign: "center",
        fontFamily: FONT,
        fontWeight: 900,
        fontSize: 82,
        color: "#fff",
        WebkitTextStroke: "18px #0c0c12",
        paintOrder: "stroke fill",
        strokeLinejoin: "round",
        textShadow: "0 8px 0 rgba(0,0,0,.35)",
        transform: `scale(${interpolate(pop, [0, 1], [0.82, 1])})`,
      }}
    >
      {sub.text.split(" ").map((w, i) => (
        <span key={i} style={{ color: clave.test(w) ? "#ffb52e" : "#fff" }}>
          {i ? " " : ""}
          {w}
        </span>
      ))}
    </div>
  );
};

const Like: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({ frame, fps, config: { damping: 11 } });
  return (
    <div
      style={{
        position: "absolute",
        top: 330,
        left: 440,
        transform: `scale(${s}) rotate(${Math.sin(frame * 0.3) * 8}deg)`,
      }}
    >
      <svg width={200} height={200} viewBox="0 0 100 100">
        <circle
          cx={50}
          cy={50}
          r={45}
          fill="#2f8bff"
          stroke="#0c0c12"
          strokeWidth={5}
        />
        <path
          d="M 28 47 H 38 V 74 H 28 Z M 42 47 L 52 24 Q 61 24 59 34 L 57 43 H 71 Q 77 45 75 52 L 70 69 Q 68 74 62 74 H 42 Z"
          fill="#fff"
        />
      </svg>
    </div>
  );
};

/** Crea la composición completa de un episodio a partir de sus datos. */
export const crearEpisodio = (ep: Episodio) => {
  const { start, len, total, shots, subs } = armar(ep);
  const inicio = (line: string, at = 0) => {
    const s = shots.find((x) => x.line === line && x.at === at);
    if (!s) throw new Error(`No hay plano ${line} en ${at}`);
    return s.from;
  };
  const ultima = ep.lines[ep.lines.length - 1][0];
  const golpe = ep.destello ? inicio(ep.destello.line, ep.destello.at) : -100;
  const sonidos = (ep.sonidos ?? []).map((s) => ({
    ...s,
    from: inicio(s.line, s.at) + (s.mas ?? 0),
  }));

  const Video: React.FC = () => {
    const frame = useCurrentFrame();
    const idx = shots.filter((s) => frame >= s.from).length - 1;
    const shot = shots[idx];
    const end = shots[idx + 1]?.from ?? total;
    const f = frame - shot.from;
    const v = shot.ver(f / Math.max(1, end - shot.from - 1), f);
    const flash = interpolate(frame - golpe, [-3, 0, 7], [0, 0.85, 0], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
    return (
      <AbsoluteFill style={{ backgroundColor: "#0b1233" }}>
        <Escenario
          cam={v.cam}
          night={v.night ?? false}
          focus={v.focus}
          reach={v.reach}
          cielo={v.cielo}
        >
          <Hora.Provider value={ep.hora ?? 9}>
            <group key={idx}>{v.node}</group>
          </Hora.Provider>
        </Escenario>
        <AbsoluteFill
          style={{
            background: "radial-gradient(transparent 62%, rgba(5,8,30,.38))",
          }}
        />
        <AbsoluteFill style={{ backgroundColor: "#fff", opacity: flash }} />
        <Sequence from={start[ultima] + 4} durationInFrames={40} layout="none">
          <Like />
        </Sequence>
        <Subtitulo subs={subs} clave={ep.clave} />

        <Audio src={staticFile("sfx/pueblo-music.wav")} volume={0.16} />
        {ep.lines.map(([id]) => (
          <Sequence
            key={id}
            name={`Voz ${id}`}
            from={start[id]}
            durationInFrames={len[id]}
            layout="none"
          >
            <Audio
              src={staticFile(`voiceover/${ep.audio}/${id}.mp3`)}
              volume={1}
            />
          </Sequence>
        ))}
        {shots.slice(1).map((s) => (
          <Sfx
            key={s.from}
            name="Corte"
            file="whoosh.wav"
            from={s.from - 3}
            volume={0.28}
            durationInFrames={20}
          />
        ))}
        {sonidos.map((s, i) => (
          <Sfx
            key={i}
            name={s.file}
            file={s.file}
            from={s.from}
            volume={s.volume ?? 0.8}
          />
        ))}
        <Sfx
          name="Like"
          file="ding.wav"
          from={start[ultima] + 4}
          volume={0.7}
        />
      </AbsoluteFill>
    );
  };
  return { Video, frames: total };
};
