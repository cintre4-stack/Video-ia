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
import guion from "../../guiones/en-este-pueblo/01-gravedad.json";
import { Sfx } from "../Reel9320/Sfx";
import { PLANOS } from "./Planos";
import { Escenario } from "./Pueblo";
import { VOICE_FRAMES } from "./voiceover.generated";

const FONT = "Montserrat Black";
loadFont({
  family: FONT,
  url: staticFile("fonts/Montserrat-Black.woff2"),
  weight: "900",
});

type Id = keyof typeof VOICE_FRAMES;
const lines = guion.lines as [Id, string][];

// Aire después de cada frase; las muy cortas necesitan más para leerse.
const PAUSA: Partial<Record<Id, number>> = {
  s07: 14,
  s12: 16,
  s14: 12,
  s17: 26,
};
const START = {} as Record<Id, number>;
const LEN = {} as Record<Id, number>;
let cursor = 0;
for (const [id] of lines) {
  START[id] = cursor;
  LEN[id] = VOICE_FRAMES[id] + (PAUSA[id] ?? 5);
  cursor += LEN[id];
}
export const PUEBLO_FRAMES = cursor;

const shots = PLANOS.map((p) => ({
  ...p,
  from: START[p.line] + Math.round(p.at * LEN[p.line]),
}));
const shotFrom = (line: Id, at: number) =>
  shots.find((s) => s.line === line && s.at === at)!.from;

// Subtítulos de 1 a 3 palabras, repartidos según el largo del texto.
const subs = lines.flatMap(([id, text]) => {
  const chunks: string[] = [];
  let cur = "";
  for (const w of text.split(" ")) {
    if (cur && (cur + w).length > 14) {
      chunks.push(cur);
      cur = w;
    } else cur = cur ? `${cur} ${w}` : w;
    if (/[.,!?]$/.test(w)) {
      chunks.push(cur);
      cur = "";
    }
  }
  if (cur) chunks.push(cur);
  const weight = (c: string) => c.length + (/[.,!?]$/.test(c) ? 4 : 0);
  const total = chunks.reduce((a, c) => a + weight(c), 0);
  let acc = 0;
  return chunks.map((c, i) => {
    const from = START[id] + Math.round((acc / total) * VOICE_FRAMES[id]);
    acc += weight(c);
    const end =
      i === chunks.length - 1
        ? START[id] + LEN[id]
        : START[id] + Math.round((acc / total) * VOICE_FRAMES[id]);
    return { from, end, text: c.replace(/[.,]$/, "") };
  });
});

const CLAVE =
  /gravedad|ancla|globo|volando|vacas|taxi|ramón|palanca|alcalde|luz|recibo|nueve|like/i;

const Subtitulo: React.FC = () => {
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
        <span key={i} style={{ color: CLAVE.test(w) ? "#ffb52e" : "#fff" }}>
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

export const EnEstePueblo: React.FC = () => {
  const frame = useCurrentFrame();
  const idx = shots.filter((s) => frame >= s.from).length - 1;
  const shot = shots[idx];
  const end = shots[idx + 1]?.from ?? PUEBLO_FRAMES;
  const f = frame - shot.from;
  const v = shot.ver(f / Math.max(1, end - shot.from - 1), f);
  const flash = interpolate(
    frame - shotFrom("s14", 0),
    [-3, 0, 7],
    [0, 0.85, 0],
    {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    },
  );
  return (
    <AbsoluteFill style={{ backgroundColor: "#0b1233" }}>
      <Escenario
        cam={v.cam}
        night={v.night ?? false}
        focus={v.focus}
        reach={v.reach}
      >
        <group key={idx}>{v.node}</group>
      </Escenario>
      <AbsoluteFill
        style={{
          background: "radial-gradient(transparent 62%, rgba(5,8,30,.38))",
        }}
      />
      <AbsoluteFill style={{ backgroundColor: "#fff", opacity: flash }} />
      <Sequence from={START.s17 + 4} durationInFrames={40} layout="none">
        <Like />
      </Sequence>
      <Subtitulo />

      <Audio src={staticFile("sfx/pueblo-music.wav")} volume={0.16} />
      {lines.map(([id]) => (
        <Sequence
          key={id}
          name={`Voz ${id}`}
          from={START[id]}
          durationInFrames={LEN[id]}
          layout="none"
        >
          <Audio src={staticFile(`voiceover/gravedad/${id}.mp3`)} volume={1} />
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
      <Sfx name="Campana" file="ding.wav" from={START.s06} volume={0.9} />
      <Sfx
        name="Techo roto"
        file="boom.wav"
        from={shotFrom("s06", 0.42)}
        volume={0.6}
      />
      <Sfx name="Palanca" file="kick.wav" from={START.s13 + 20} volume={1} />
      {[5, 11, 17].map((d) => (
        <Sfx
          key={d}
          name="Vaca al agua"
          file="kick.wav"
          from={shotFrom("s14", 0.28) + d}
          volume={0.9}
        />
      ))}
      <Sfx
        name="Choque del taxi"
        file="boom.wav"
        from={shotFrom("s14", 0.68) + 9}
        volume={0.8}
      />
      <Sfx name="Like" file="ding.wav" from={START.s17 + 4} volume={0.7} />
    </AbsoluteFill>
  );
};
