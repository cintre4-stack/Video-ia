import { VOICE_FRAMES as V } from "./voiceover.generated";

export const LEAD = 5;
/** Length of the long moan clip (public/sfx/gemido-largo.mp3), frames. */
export const LONG_SFX = 176;
/** Short moan (public/sfx/gemido-corto.mp3), frames. */
export const SHORT_SFX = 43;

type VoiceId = keyof typeof V;
export type Sfx = { file: string; at: number; volume?: number };
export type Shot = { id: string; name: string; frames: number; voices: { id: VoiceId; at: number }[]; sfx?: Sfx[] };

const one = (id: string, name: string, v: VoiceId, min: number, tail = 12): Shot => ({
  id,
  name,
  frames: Math.max(min, LEAD + V[v] + tail),
  voices: [{ id: v, at: LEAD }],
});

const moanShort = (at: number, volume = 1): Sfx => ({ file: "gemido-corto.mp3", at, volume });
const moanLong = (at: number, volume = 1): Sfx => ({ file: "gemido-largo.mp3", at, volume });

/** Intro: after the line, one house grows a storey. */
export const INTRO_POP = LEAD + V.s01 + 6;
/** Montage: when the long moan and the growth start. */
export const MONTAGE_START = 8;
/** Race: when the two houses start growing (after "Y empezó la competencia"). */
export const RACE_START = LEAD + V.s10 + 6;
/** Win shot: the moment I hit 67,000. */
export const WIN_AT = 12;
/** Space: the very last storey. */
export const SPACE_POP = LEAD + V.s12 + 26;

export const SHOTS: Shot[] = [
  { ...one("intro", "1 Cada paja, un piso", "s01", 0), frames: INTRO_POP + SHORT_SFX + 8, sfx: [moanShort(INTRO_POP)] },
  one("chuy", "2 Don Chuy: 50,000 pisos", "s02", 165, 20),
  one("me", "3 Yo: un piso, el predeterminado", "s03", 120, 10),
  one("crowd", "4 El alcalde dijo", "s04", 56, 4),
  one("mayor", "5 Un millón de dólares", "s05", 110, 16),
  one("decide", "6 Me puse a darle", "s06", 80, 8),
  { id: "montage", name: "7 Montaje: 1 → 50,000", frames: MONTAGE_START + LONG_SFX + 6, voices: [], sfx: [moanLong(MONTAGE_START)] },
  one("equal", "8 Hasta las cincuenta mil", "s07", 66, 14),
  {
    id: "dare",
    name: "9 Don Chuy: el primero a 67,000",
    frames: LEAD + V.s08 + 8 + V.s09 + 14,
    voices: [
      { id: "s08", at: LEAD },
      { id: "s09", at: LEAD + V.s08 + 8 },
    ],
  },
  {
    id: "race",
    name: "10 La competencia",
    frames: RACE_START + LONG_SFX,
    voices: [{ id: "s10", at: LEAD }],
    sfx: [
      moanLong(RACE_START),
      moanShort(RACE_START + 34, 0.7),
      moanShort(RACE_START + 94, 0.7),
    ],
  },
  {
    ...one("win", "11 Gané", "s11", 0),
    voices: [{ id: "s11", at: WIN_AT + 16 }],
    frames: WIN_AT + 16 + V.s11 + 70,
    sfx: [{ file: "roar.wav", at: WIN_AT, volume: 0.5 }, { file: "chime.wav", at: WIN_AT, volume: 0.5 }],
  },
  { ...one("space", "12 Se ve desde el espacio", "s12", 0), frames: SPACE_POP + SHORT_SFX + 30, sfx: [moanShort(SPACE_POP)] },
];

export const REEL_PISOS_FRAMES = SHOTS.reduce((a, s) => a + s.frames, 0);
