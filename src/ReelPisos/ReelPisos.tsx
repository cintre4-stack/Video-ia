import { Audio } from "@remotion/media";
import React from "react";
import { AbsoluteFill, interpolate, Sequence, Series, staticFile, useVideoConfig } from "remotion";
import { Captions } from "../ReelPueblo/Overlay";
import { SHOT_COMPONENTS } from "./Scenes";
import { SHOTS } from "./timeline";
import { VOICE_CAPTIONS } from "./voiceover.generated";

/**
 * Reel "Los pisos de don Chuy": humor de doble sentido en el pueblo de bloques.
 * Cada piso nuevo suena con el audio de referencia a todo volumen. 1080×1920.
 */
export const ReelPisos: React.FC = () => {
  const { durationInFrames } = useVideoConfig();
  return (
    <AbsoluteFill style={{ backgroundColor: "#B9DAF4" }}>
      <Series>
        {SHOTS.map((shot) => {
          const Comp = SHOT_COMPONENTS[shot.id];
          return (
            <Series.Sequence key={shot.id} name={shot.name} durationInFrames={shot.frames}>
              <Comp frames={shot.frames} />
              {shot.voices.map((v) => (
                <React.Fragment key={v.id}>
                  <Sequence name={`Voz ${v.id}`} from={v.at} layout="none">
                    <Audio src={staticFile(`voiceover/pisos/${v.id}.mp3`)} volume={1} />
                  </Sequence>
                  <Sequence name={`Subtítulos ${v.id}`} from={v.at}>
                    <Captions chunks={VOICE_CAPTIONS[v.id]} offset={0} />
                  </Sequence>
                </React.Fragment>
              ))}
              {(shot.sfx ?? []).map((s, i) => (
                <Sequence key={i} name={`Efecto ${s.file}`} from={s.at} layout="none">
                  <Audio src={staticFile(`sfx/${s.file}`)} volume={s.volume ?? 1} />
                </Sequence>
              ))}
            </Series.Sequence>
          );
        })}
      </Series>
      <Audio
        name="Música"
        src={staticFile("sfx/music-pueblo.mp3")}
        volume={(f) =>
          interpolate(f, [0, 15, durationInFrames - 40, durationInFrames], [0, 0.12, 0.12, 0], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          })
        }
      />
    </AbsoluteFill>
  );
};
