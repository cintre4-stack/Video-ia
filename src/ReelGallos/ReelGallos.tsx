import { Audio } from "@remotion/media";
import { linearTiming, TransitionSeries } from "@remotion/transitions";
import { fade } from "@remotion/transitions/fade";
import { slide } from "@remotion/transitions/slide";
import { wipe } from "@remotion/transitions/wipe";
import React from "react";
import { AbsoluteFill, interpolate, Sequence, staticFile, useVideoConfig } from "remotion";
import {
  SceneCoach,
  SceneComenta,
  SceneMatchup,
  SceneCta,
  SceneGallos,
  SceneGoal1,
  SceneGoal2,
  SceneHook,
  SceneLineup,
  SceneMoney,
  SceneVolley1,
  SceneVolley2,
} from "./Scenes";
import { G1_NET, G2_NET, LEAD, SCENE_FRAMES, T, V1_NET, V2_VOLLEY } from "./timeline";

const Voice: React.FC<{ id: string; from: number }> = ({ id, from }) => (
  <Sequence name={`Voz ${id}`} from={from} layout="none">
    <Audio src={staticFile(`voiceover/gallos/${id}.mp3`)} volume={1} />
  </Sequence>
);

const Sfx: React.FC<{ name: string; from: number; volume?: number }> = ({ name, from, volume = 0.5 }) => (
  <Sequence name={`sfx ${name}`} from={Math.max(0, from)} layout="none">
    <Audio src={staticFile(`sfx/${name}.wav`)} volume={volume} />
  </Sequence>
);

const Whoosh = () => <Sfx name="whoosh" from={0} volume={0.35} />;

/**
 * Reel "Parte 7": FC STUAT 2-2 Real Gallos, semifinal de ida.
 * Mismo look que la parte 6 (muñecos 3D, cancha nocturna, HUD rojo) hecho con @remotion/three.
 */
export const ReelGallos: React.FC = () => {
  const { durationInFrames } = useVideoConfig();
  const S = SCENE_FRAMES;
  const tr = linearTiming({ durationInFrames: T });
  return (
    <AbsoluteFill style={{ backgroundColor: "#0A0F2A" }}>
      <TransitionSeries>
        <TransitionSeries.Sequence name="1 Parte 7" durationInFrames={S.hook}>
          <SceneHook />
          <Voice id="s01" from={LEAD} />
          <Sfx name="whistle" from={2} volume={0.35} />
          <Sfx name="roar" from={0} volume={0.35} />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition presentation={fade()} timing={tr} />
        <TransitionSeries.Sequence name="1b Semifinal vs Real Gallos" durationInFrames={S.matchup}>
          <SceneMatchup />
          <Whoosh />
          <Voice id="s01b" from={LEAD} />
          <Sfx name="boom" from={4} volume={0.3} />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition presentation={slide({ direction: "from-right" })} timing={tr} />
        <TransitionSeries.Sequence name="2 Nuestro once" durationInFrames={S.lineup}>
          <SceneLineup />
          <Whoosh />
          <Voice id="s02" from={LEAD} />
          {Array.from({ length: 11 }).map((_, i) => (
            <Sfx key={i} name="ding" from={8 + i * 5} volume={0.12} />
          ))}
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition presentation={fade()} timing={tr} />
        <TransitionSeries.Sequence name="3 Gol 1-0" durationInFrames={S.goal1}>
          <SceneGoal1 />
          <Sfx name="kick" from={G1_NET - 10} volume={0.7} />
          <Sfx name="roar" from={G1_NET} volume={0.55} />
          <Sfx name="boom" from={G1_NET} volume={0.4} />
          <Voice id="s03" from={G1_NET} />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition presentation={wipe({ direction: "from-left" })} timing={tr} />
        <TransitionSeries.Sequence name="4 Gol 2-0" durationInFrames={S.goal2}>
          <SceneGoal2 />
          <Whoosh />
          <Sfx name="kick" from={G2_NET - 10} volume={0.7} />
          <Sfx name="roar" from={G2_NET} volume={0.55} />
          <Sfx name="boom" from={G2_NET} volume={0.4} />
          <Voice id="s04" from={G2_NET} />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition presentation={fade()} timing={tr} />
        <TransitionSeries.Sequence name="5 Despierta el Real Gallos" durationInFrames={S.gallos}>
          <SceneGallos />
          <Sfx name="heartbeat" from={0} volume={0.6} />
          <Voice id="s05" from={LEAD} />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition presentation={slide({ direction: "from-bottom" })} timing={tr} />
        <TransitionSeries.Sequence name="6 Volea 2-1" durationInFrames={S.volley1}>
          <SceneVolley1 />
          <Sfx name="kick" from={8} volume={0.4} />
          <Sfx name="kick" from={V1_NET - 6} volume={0.9} />
          <Sfx name="groan" from={V1_NET} volume={0.5} />
          <Sfx name="boom" from={V1_NET} volume={0.4} />
          <Voice id="s06" from={V1_NET} />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition presentation={wipe({ direction: "from-right" })} timing={tr} />
        <TransitionSeries.Sequence name="7 Volea 2-2" durationInFrames={S.volley2}>
          <SceneVolley2 />
          <Sfx name="heartbeat" from={0} volume={0.4} />
          <Sfx name="kick" from={V2_VOLLEY} volume={0.9} />
          <Sfx name="boom" from={V2_VOLLEY + 6} volume={0.5} />
          <Sfx name="groan" from={V2_VOLLEY + 6} volume={0.5} />
          <Voice id="s07" from={LEAD} />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition presentation={fade()} timing={tr} />
        <TransitionSeries.Sequence name="8 Nos vemos en la vuelta" durationInFrames={S.coach}>
          <SceneCoach />
          <Sfx name="whistle-final" from={0} volume={0.3} />
          <Voice id="s08" from={LEAD} />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition presentation={slide({ direction: "from-right" })} timing={tr} />
        <TransitionSeries.Sequence name="9 Nos faltan $10.534" durationInFrames={S.money}>
          <SceneMoney />
          <Whoosh />
          <Sfx name="heartbeat" from={60} volume={0.35} />
          <Voice id="s09" from={LEAD} />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition presentation={fade()} timing={tr} />
        <TransitionSeries.Sequence name="10 Like / comentario / suscripción" durationInFrames={S.cta}>
          <SceneCta />
          <Voice id="s10" from={LEAD} />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition presentation={fade()} timing={tr} />
        <TransitionSeries.Sequence name="11 ¡Comenta ya!" durationInFrames={S.comenta}>
          <SceneComenta />
          <Sfx name="roar" from={0} volume={0.3} />
          <Voice id="s11" from={LEAD} />
        </TransitionSeries.Sequence>
      </TransitionSeries>
      <Audio
        name="Ambiente estadio"
        src={staticFile("sfx/crowd.wav")}
        loop
        volume={(f) =>
          interpolate(f, [0, 20, durationInFrames - 30, durationInFrames], [0, 0.14, 0.14, 0], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          })
        }
      />
    </AbsoluteFill>
  );
};
