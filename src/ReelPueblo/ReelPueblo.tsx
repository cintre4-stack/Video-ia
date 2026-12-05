import { Audio } from "@remotion/media";
import React from "react";
import { AbsoluteFill, interpolate, Sequence, Series, staticFile, useVideoConfig } from "remotion";
import { Captions } from "./Overlay";
import { SHOT_COMPONENTS } from "./Scenes";
import { GIRL_FLIP, SHOTS, ZERO_FLIP } from "./timeline";
import { VOICE_CAPTIONS } from "./voiceover.generated";

const Sfx: React.FC<{ file: string; at: number; volume?: number; name: string }> = ({ file, at, volume = 0.5, name }) => (
  <Sequence name={name} from={at} durationInFrames={60} layout="none">
    <Audio src={staticFile(`sfx/${file}`)} volume={volume} />
  </Sequence>
);

/** Shot-local sound effects. */
const SHOT_SFX: Record<string, { file: string; at: number; volume?: number }[]> = {
  baker: [{ file: "pop.wav", at: 0 }],
  benchZero: [{ file: "pop.wav", at: 0, volume: 0.3 }],
  zeroToOne: [{ file: "chime.wav", at: ZERO_FLIP, volume: 0.45 }],
  girlTwo: [{ file: "chime.wav", at: GIRL_FLIP, volume: 0.45 }],
};

/**
 * Reel "El número del cariño": pueblo de juguete en 3D (CSS), números flotantes
 * sobre cada cabeza, subtítulos palabra a palabra, cortes secos. 1080×1920.
 */
export const ReelPueblo: React.FC = () => {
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
                    <Audio src={staticFile(`voiceover/pueblo/${v.id}.mp3`)} volume={0.95} />
                  </Sequence>
                  <Sequence name={`Subtítulos ${v.id}`} from={v.at}>
                    <Captions chunks={VOICE_CAPTIONS[v.id]} offset={0} />
                  </Sequence>
                </React.Fragment>
              ))}
              {(SHOT_SFX[shot.id] ?? []).map((s, i) => (
                <Sfx key={i} name={`Efecto ${s.file}`} file={s.file} at={s.at} volume={s.volume} />
              ))}
            </Series.Sequence>
          );
        })}
      </Series>
      <Audio
        name="Música"
        src={staticFile("sfx/music-pueblo.mp3")}
        volume={(f) =>
          interpolate(f, [0, 15, durationInFrames - 40, durationInFrames], [0, 0.16, 0.16, 0], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          })
        }
      />
    </AbsoluteFill>
  );
};
