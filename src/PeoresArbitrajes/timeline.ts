import { SEGMENTS } from "./beats";
import type { Beat } from "./types";
import { VOICE_FRAMES } from "./voiceover.generated";

/** Frames of silence before / after each narration line. */
export const LEAD = 8;
const TAIL = 14;
/** Countdown sting before each ranked match. */
export const STINGER = 36;
/** Extra breathing room on the first beat of each match (rank card). */
const RANK_HOLD = 20;

export type PlannedBeat = {
  beat: Beat;
  from: number;
  dur: number;
  voiceFrom: number;
};
export type PlannedSegment = {
  segIndex: number;
  from: number;
  dur: number;
  beats: PlannedBeat[];
};

const voice = (id: string): number => {
  const v = (VOICE_FRAMES as Record<string, number>)[id];
  if (v === undefined)
    throw new Error(
      `Missing voiceover for ${id}; run scripts/voiceover-piper.py`,
    );
  return v;
};

let cursor = 0;
export const PLAN: PlannedSegment[] = SEGMENTS.map((seg, segIndex) => {
  let local = seg.rank ? STINGER : 0;
  const beats = seg.beats.map((beat, i) => {
    const lead = seg.rank && i === 0 ? LEAD + 10 : LEAD;
    const dur =
      lead + voice(beat.id) + TAIL + (seg.rank && i === 0 ? RANK_HOLD : 0);
    const planned = { beat, from: local, dur, voiceFrom: lead };
    local += dur;
    return planned;
  });
  const planned = { segIndex, from: cursor, dur: local, beats };
  cursor += local;
  return planned;
});

export const PEORES_ARBITRAJES_FRAMES = cursor;
