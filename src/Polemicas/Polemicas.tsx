import { Audio } from "@remotion/media";
import React from "react";
import {
  AbsoluteFill,
  Img,
  Sequence,
  interpolate,
  staticFile,
  useCurrentFrame,
} from "remotion";
import { TapedMedia } from "./Media";
import {
  BridgeText,
  CaseFileCard,
  EndScreen,
  Hud,
  Notes,
  Stamp,
  TitleBlock,
} from "./Overlays";
import {
  END_FROM,
  END_SCREEN,
  TIMED,
  caseOf,
  type TimedScene,
} from "./timeline";
import { H, W } from "./theme";
import { VOICE_DIR } from "./voiceover.generated";
import "./theme";

/** Crumpled white paper, breathing very slightly so it doesn't look frozen. */
const Paper: React.FC = () => {
  const frame = useCurrentFrame();
  const s = 1.03 + 0.012 * Math.sin(frame / 140);
  return (
    <AbsoluteFill style={{ overflow: "hidden", background: "#EEEBE4" }}>
      <Img
        src={staticFile("polemicas/_ui/papel.jpg")}
        style={{
          width: W,
          height: H,
          transform: `scale(${s}) translate(${Math.sin(frame / 210) * 6}px, ${Math.cos(frame / 260) * 4}px)`,
        }}
      />
    </AbsoluteFill>
  );
};

const Sfx: React.FC<{ name: string; at: number; volume?: number }> = ({
  name,
  at,
  volume = 0.5,
}) => (
  <Sequence from={at} layout="none" name={`sfx ${name}`}>
    <Audio src={staticFile(`sfx/${name}.wav`)} volume={volume} />
  </Sequence>
);

const SceneView: React.FC<{ scene: TimedScene }> = ({ scene }) => {
  const frame = useCurrentFrame();
  // Media alternates sides so consecutive scenes don't look the same.
  const mediaLeft = scene.index % 2 === 0;
  const wide = !scene.notes && !scene.file && !scene.title && !scene.bridge;
  const mw = wide ? 1400 : scene.file ? 980 : 1060;
  const mh = Math.round(((mw - 28) * 9) / 16) + 28;
  const mx = wide
    ? W / 2
    : scene.file
      ? mediaLeft
        ? 570
        : W - 570
      : mediaLeft
        ? 640
        : W - 640;
  const my = 570;
  const side = mediaLeft ? 1230 : 110;

  // Several media in one scene: each new photo/clip drops on top of the previous one.
  const count = scene.media.length;
  const slice = Math.floor(
    (scene.lead + scene.voiceFrames) / Math.max(1, count),
  );
  const n = caseOf(scene);

  const fadeOut = interpolate(frame, [scene.frames - 8, scene.frames], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const noteStarts = (scene.notes ?? []).map(
    (_, i, arr) =>
      scene.lead + Math.round((i * scene.voiceFrames * 0.78) / arr.length),
  );

  return (
    <AbsoluteFill style={{ opacity: fadeOut }}>
      {scene.media.map((slot, i) => {
        const from = i * slice;
        return (
          <Sequence
            key={slot + i}
            from={from}
            durationInFrames={scene.frames - from}
            layout="none"
            name={slot}
          >
            <TapedMedia
              slot={slot}
              x={mx + (i - (count - 1)) * 34}
              y={my + (i - (count - 1)) * 22}
              w={mw}
              h={mh}
              rotate={(scene.index + i) % 2 ? 1.8 : -1.6}
              frames={scene.frames - from}
            />
          </Sequence>
        );
      })}

      {scene.file ? (
        <Sequence from={4} layout="none" name="expediente">
          <CaseFileCard file={scene.file} x={mediaLeft ? 1100 : 50} y={300} />
        </Sequence>
      ) : null}

      {scene.title ? (
        <Sequence layout="none" name="titulo">
          <TitleBlock x={mediaLeft ? 1220 : 90} y={150} />
        </Sequence>
      ) : null}

      {scene.notes ? (
        <Notes
          notes={scene.notes}
          starts={noteStarts}
          x={side}
          y={300}
          w={590}
          align={mediaLeft ? "left" : "right"}
        />
      ) : null}

      {scene.bridge ? <BridgeText text={scene.bridge} /> : null}

      {n ? <Hud n={n} /> : null}

      {scene.verdict ? (
        <Sequence
          from={scene.lead + scene.voiceFrames + 4}
          layout="none"
          name="sello"
        >
          <Stamp text={scene.verdict} x={mx} y={my} />
        </Sequence>
      ) : null}
    </AbsoluteFill>
  );
};

export const Polemicas: React.FC = () => {
  return (
    <AbsoluteFill>
      <Paper />
      {TIMED.map((scene) => (
        <Sequence
          key={scene.voice}
          from={scene.from}
          durationInFrames={scene.frames}
          name={`${scene.voice}`}
        >
          <SceneView scene={scene} />
          <Sequence from={scene.lead} layout="none" name={`voz ${scene.voice}`}>
            <Audio
              src={staticFile(`${VOICE_DIR}/${scene.voice}.mp3`)}
              volume={0.95}
            />
          </Sequence>
          {scene.file ? (
            <Sfx name="whoosh" at={2} volume={0.45} />
          ) : (
            <Sfx name="whoosh" at={0} volume={0.18} />
          )}
          {scene.verdict ? (
            <Sfx
              name="boom"
              at={scene.lead + scene.voiceFrames + 9}
              volume={0.55}
            />
          ) : null}
        </Sequence>
      ))}
      <Sfx name="whistle" at={2} volume={0.35} />
      {/* Synth tension bed (scripts: see guiones/polemicas-arbitrales.md). Louder on the end screen. */}
      <Audio
        src={staticFile("music/tension-bed.mp3")}
        loop
        volume={(f) =>
          interpolate(
            f,
            [
              0,
              45,
              END_FROM - 30,
              END_FROM + 15,
              END_FROM + END_SCREEN - 60,
              END_FROM + END_SCREEN,
            ],
            [0, 0.16, 0.16, 0.4, 0.4, 0],
            {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            },
          )
        }
      />
      <Sequence
        from={END_FROM}
        durationInFrames={END_SCREEN}
        name="pantalla final"
      >
        <EndScreen />
      </Sequence>
    </AbsoluteFill>
  );
};
