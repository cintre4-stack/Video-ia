import guion from "../../guiones/reel-fcstuat-real-gallos.json";
import { VOICE_FRAMES, VOICE_WORDS } from "./voiceover.generated";

export const LEAD = 6;
const TAIL = 14;
export const T = 8;

const LINES = Object.fromEntries(guion.lines as [string, string][]);
export const CAPTIONS = guion.captions as Record<string, string>;

/** Spoken word starts (frames from clip start). Falls back to a syllable estimate. */
export const spokenStarts = (id: string): number[] => {
  const real = VOICE_WORDS[id];
  if (real && real.length) return real;
  const words = LINES[id].split(" ");
  const syl = words.map((w) => Math.max(1, (w.toLowerCase().match(/[aeiouáéíóúü]+/g) ?? []).length) + (/[.,!?]$/.test(w) ? 1.2 : 0));
  const total = syl.reduce((a, b) => a + b, 0);
  const dur = VOICE_FRAMES[id] - 6;
  let acc = 0;
  return syl.map((s) => {
    const at = Math.round(3 + (acc / total) * dur);
    acc += s;
    return at;
  });
};

/** Caption word i -> spoken word index, for lines where the caption uses digits. */
const CAPTION_MAP: Record<string, number[]> = {
  s09: [0, 1, 2, 3, 10, 11, 12, 13, 14, 15],
  s10: [0, 1, 2, 4, 5, 6, 7, 8, 9, 10],
};

export const captionStarts = (id: string): number[] => {
  const sp = spokenStarts(id);
  const n = CAPTIONS[id].split(" ").length;
  const map = CAPTION_MAP[id];
  return Array.from({ length: n }, (_, i) => sp[map ? map[i] : Math.min(i, sp.length - 1)]);
};

/** Start of the spoken word `index` of line `id`, in frames from clip start. */
export const wordAt = (id: string, index: number) => spokenStarts(id)[index] ?? 0;

export const V = VOICE_FRAMES;

// Shot beats (scene-local frames)
export const G1_NET = 46; // goal 1: ball hits the net, voice "¡Y gol!" starts here
export const G2_NET = 52;
export const V1_NET = 58; // volley 1 (in output frames, after slow motion)
export const V2_VOLLEY = LEAD + wordAt("s07", 5); // "¡otra volea!"

export const SCENE_FRAMES = {
  hook: Math.max(84, LEAD + V.s01 + TAIL),
  matchup: Math.max(80, LEAD + V.s01b + TAIL),
  lineup: Math.max(118, LEAD + V.s02 + TAIL),
  goal1: G1_NET + V.s03 + 26,
  goal2: G2_NET + V.s04 + 22,
  gallos: Math.max(70, LEAD + V.s05 + TAIL),
  volley1: V1_NET + V.s06 + 18,
  volley2: Math.max(V2_VOLLEY + 70, LEAD + V.s07 + TAIL + 10),
  coach: LEAD + V.s08 + TAIL + 6,
  money: LEAD + V.s09 + TAIL + 30,
  cta: LEAD + V.s10 + 20,
  comenta: LEAD + V.s11 + 40,
};

export const REEL_GALLOS_FRAMES =
  Object.values(SCENE_FRAMES).reduce((a, b) => a + b, 0) - (Object.keys(SCENE_FRAMES).length - 1) * T;
