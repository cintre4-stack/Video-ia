import { Audio } from "@remotion/media";
import { linearTiming, TransitionSeries } from "@remotion/transitions";
import { fade } from "@remotion/transitions/fade";
import { slide } from "@remotion/transitions/slide";
import { wipe } from "@remotion/transitions/wipe";
import React from "react";
import { AbsoluteFill, interpolate, Sequence, staticFile, useVideoConfig } from "remotion";
import { Badge } from "./Parts";
import { VhsOverlay } from "./Vapor";
import {
  SceneCiudad,
  SceneCta,
  SceneEmboscada,
  SceneHook,
  SceneHuida,
  SceneMaleta,
  ScenePromesa,
  SceneSalida,
  SceneTelefono,
} from "./Scenes";
import { SCENES, T, VOICE_LEAD, VOICE_WINDOWS } from "./timeline";

const COMPONENTS: Record<string, React.FC> = {
  hook: SceneHook,
  salida: SceneSalida,
  ciudad: SceneCiudad,
  maleta: SceneMaleta,
  emboscada: SceneEmboscada,
  huida: SceneHuida,
  telefono: SceneTelefono,
  promesa: ScenePromesa,
  cta: SceneCta,
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const TRANSITIONS: any[] = [
  fade(),
  slide({ direction: "from-right" }),
  wipe({ direction: "from-left" }),
  fade(),
  slide({ direction: "from-bottom" }),
  wipe({ direction: "from-right" }),
  fade(),
  slide({ direction: "from-left" }),
];

/** Música de fondo: más baja mientras habla el narrador (ducking). */
const MUSIC_UP = 0.42;
const MUSIC_DOWN = 0.16;
const musicVolume = (f: number, total: number) => {
  let duck = 0;
  for (const [a, b] of VOICE_WINDOWS) {
    duck = Math.max(duck, interpolate(f, [a - 6, a, b, b + 8], [0, 1, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }));
  }
  const base = MUSIC_UP - (MUSIC_UP - MUSIC_DOWN) * duck;
  const fadeIo = interpolate(f, [0, 10, total - 40, total], [0, 1, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return base * fadeIo;
};

/**
 * Short vertical: resumen del capítulo 1 de Vice City en estilo muñeco cabezón 2D.
 * Personajes y escenarios originales; música de fondo aportada por el usuario.
 */
export const ShortViceCity: React.FC = () => {
  const { durationInFrames } = useVideoConfig();
  return (
    <AbsoluteFill style={{ backgroundColor: "#1b2147" }}>
      <TransitionSeries>
        {SCENES.flatMap((s, i) => {
          const Comp = COMPONENTS[s.key];
          const seq = (
            <TransitionSeries.Sequence key={s.key} name={`${i + 1} ${s.key}`} durationInFrames={s.frames}>
              <Comp />
              <Sequence name={`Voz ${s.line}`} from={VOICE_LEAD} layout="none">
                <Audio src={staticFile(`voiceover/vicecity/${s.line}.mp3`)} volume={1} />
              </Sequence>
            </TransitionSeries.Sequence>
          );
          return i < SCENES.length - 1
            ? [
                seq,
                <TransitionSeries.Transition
                  key={`t${i}`}
                  presentation={TRANSITIONS[i]}
                  timing={linearTiming({ durationInFrames: T })}
                />,
              ]
            : [seq];
        })}
      </TransitionSeries>
      <Badge />
      <VhsOverlay />
      <Audio name="Música de fondo" src={staticFile("music/vicecity-fondo.mp3")} volume={(f) => musicVolume(f, durationInFrames)} />
    </AbsoluteFill>
  );
};
