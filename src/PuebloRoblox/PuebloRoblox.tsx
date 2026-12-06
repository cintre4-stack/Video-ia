import { Audio } from "@remotion/media";
import React from "react";
import { AbsoluteFill, Sequence, staticFile } from "remotion";
import {
  SceneDavo,
  SceneDespertar,
  SceneDestruye,
  SceneDormido,
  SceneIntro,
  ScenePaz,
  ScenePelea,
  SceneRegla,
  SceneTurnos,
} from "./scenes";
import { AUDIO_AT, FIGHT, NARRATION, SCENES } from "./timeline";

const Clip: React.FC<{ name: string; file: string; at: number; volume?: number; dur?: number }> = ({ name, file, at, volume = 1, dur = 400 }) => (
  <Sequence name={name} from={at} durationInFrames={dur} layout="none">
    <Audio src={staticFile(file)} volume={volume} />
  </Sequence>
);

const sfx = (f: string) => `sfx/${f}.wav`;

/**
 * "El pueblo del keke" en 3D real (three.js): avatares de bloques de plástico, 1080x1920.
 * Usa los tres audios del usuario: "quiero queque", el "bueee" de La Cobra y Davo.
 */
export const PuebloRoblox: React.FC = () => {
  const S = SCENES;
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <Sequence name="1 Intro" from={S.intro.from} durationInFrames={S.intro.dur}><SceneIntro /></Sequence>
      <Sequence name="2 La regla" from={S.regla.from} durationInFrames={S.regla.dur}><SceneRegla /></Sequence>
      <Sequence name="3 Turnos" from={S.turnos.from} durationInFrames={S.turnos.dur}><SceneTurnos /></Sequence>
      <Sequence name="4 Dormido" from={S.dormido.from} durationInFrames={S.dormido.dur}><SceneDormido /></Sequence>
      <Sequence name="5 Despierta la Cobra" from={S.despertar.from} durationInFrames={S.despertar.dur}><SceneDespertar /></Sequence>
      <Sequence name="6 Destrucción" from={S.destruye.from} durationInFrames={S.destruye.dur}><SceneDestruye /></Sequence>
      <Sequence name="7 Llega Davo" from={S.davo.from} durationInFrames={S.davo.dur}><SceneDavo /></Sequence>
      <Sequence name="8 Pelea" from={S.pelea.from} durationInFrames={S.pelea.dur}><ScenePelea /></Sequence>
      <Sequence name="9 Paz" from={S.paz.from} durationInFrames={S.paz.dur}><ScenePaz /></Sequence>

      {/* Música de fondo (del video de referencia), bajita para que se oiga la voz */}
      <Clip name="Música de fondo" file="pueblo/musica.mp3" at={0} volume={0.22} dur={2110} />

      {/* Narrador (diálogo ElevenLabs, recortado por frases) */}
      {NARRATION.map((n) => (
        <Clip key={n.id} name={`Narrador ${n.id}`} file={`voiceover/pueblo-dan/${n.id}.mp3`} at={S[n.scene].from + n.at} volume={1} />
      ))}

      {/* Audios del usuario */}
      <Clip name="Audio 1: quiero queque" file="pueblo/queque.mp3" at={S.regla.from + AUDIO_AT.quequeRegla} />
      <Clip name="Audio 1 (de lejos)" file="pueblo/queque.mp3" at={S.dormido.from + AUDIO_AT.quequeDormido} volume={0.45} />
      <Clip name="Audio 2: bueee" file="pueblo/bueee.mp3" at={S.despertar.from + AUDIO_AT.bueee} />
      <Clip name="Audio 3: Davo" file="pueblo/davo.mp3" at={S.davo.from + AUDIO_AT.davo} />

      {/* Efectos */}
      <Clip name="ding título" file={sfx("ding")} at={10} volume={0.4} />
      <Clip name="whoosh regla" file={sfx("whoosh")} at={S.regla.from + 116} volume={0.35} />
      <Clip name="ñam" file={sfx("kick")} at={S.regla.from + 202} volume={0.45} />
      <Clip name="ñam 2" file={sfx("kick")} at={S.regla.from + 212} volume={0.45} />
      {[12, 20, 28, 36, 94].map((t) => <Clip key={t} name="ding carta" file={sfx("ding")} at={S.turnos.from + t} volume={0.35} />)}
      <Clip name="latido" file={sfx("heartbeat")} at={S.despertar.from} volume={0.4} dur={84} />
      <Clip name="explosión cueva" file={sfx("boom")} at={S.despertar.from + 84} volume={0.8} />
      {[18, 34, 48, 64, 80, 96, 112].map((t) => <Clip key={t} name="casa rota" file={sfx("boom")} at={S.destruye.from + t} volume={0.35} />)}
      <Clip name="gritos" file={sfx("crowd")} at={S.destruye.from} volume={0.15} dur={S.destruye.dur} />
      <Clip name="whoosh davo" file={sfx("whoosh")} at={S.davo.from + 36} volume={0.5} />
      <Clip name="aterrizaje" file={sfx("boom")} at={S.davo.from + 66} volume={0.6} />
      <Clip name="whoosh VS" file={sfx("whoosh")} at={S.pelea.from} volume={0.5} />
      <Clip name="ding VS" file={sfx("ding")} at={S.pelea.from + 14} volume={0.5} />
      {[0, 1, 2].map((i) => <Clip key={i} name="puerrazo" file={sfx("kick")} at={S.pelea.from + FIGHT.start + i * FIGHT.cycle + FIGHT.hitAt} volume={0.8} />)}
      {[0, 1].map((i) => <Clip key={i} name="contra" file={sfx("kick")} at={S.pelea.from + FIGHT.start + i * FIGHT.cycle + 48} volume={0.4} />)}
      <Clip name="caída cobra" file={sfx("boom")} at={S.pelea.from + FIGHT.koAt + 24} volume={0.7} />
      <Clip name="silbato" file={sfx("whistle-final")} at={S.pelea.from + FIGHT.koAt + 30} volume={0.35} />
      <Clip name="festejo" file={sfx("crowd")} at={S.paz.from} volume={0.18} dur={S.paz.dur} />
    </AbsoluteFill>
  );
};
