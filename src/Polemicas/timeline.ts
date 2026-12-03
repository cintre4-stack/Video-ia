import { SCENES, type Scene } from "./data";
import { VOICE_FRAMES } from "./voiceover.generated";

/** Frames before the voice starts in every scene (cards land first). */
export const LEAD = 10;
/** Extra lead in the first scene of a case, while the case file drops in. */
export const FILE_LEAD = 54;
const TAIL = 20;
const BRIDGE_TAIL = 32;
/** Hold after the voice in a case's last scene, for the verdict stamp. */
export const VERDICT_HOLD = 96;
/** YouTube end screen (5–20 s): room for the "next video" and subscribe elements. */
export const END_SCREEN = 20 * 30;

export type TimedScene = Scene & {
  index: number;
  from: number;
  frames: number;
  lead: number;
  voiceFrames: number;
};

let cursor = 0;
export const TIMED: TimedScene[] = SCENES.map((scene, index) => {
  const voiceFrames = VOICE_FRAMES[scene.voice];
  const lead = scene.file ? FILE_LEAD : LEAD;
  const frames =
    lead +
    voiceFrames +
    (scene.verdict ? VERDICT_HOLD : scene.bridge ? BRIDGE_TAIL : TAIL);
  const timed = { ...scene, index, from: cursor, frames, lead, voiceFrames };
  cursor += frames;
  return timed;
});

export const END_FROM = cursor;
export const POLEMICAS_FRAMES = cursor + END_SCREEN;

/** Which case (1–8) a scene belongs to, from its voice id ("c3b" → 3). */
export const caseOf = (scene: Scene): number | null => {
  const m = /^c(\d)/.exec(scene.voice);
  return m ? Number(m[1]) : null;
};
