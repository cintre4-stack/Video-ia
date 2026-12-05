import { VOICE_FRAMES as V } from "./voiceover.generated";

/** Frames of silence before a line starts in its shot. */
export const LEAD = 5;

type VoiceId = keyof typeof V;
export type Shot = {
  id: string;
  name: string;
  frames: number;
  /** Voice lines placed in this shot, at local frames. */
  voices: { id: VoiceId; at: number }[];
};

const one = (id: string, name: string, v: VoiceId, min: number, tail = 12): Shot => ({
  id,
  name,
  frames: Math.max(min, LEAD + V[v] + tail),
  voices: [{ id: v, at: LEAD }],
});

/** s09b starts after a beat; the counter flips as "uno" lands. */
export const ZERO_B_AT = LEAD + V.s09a + 16;
export const ZERO_FLIP = ZERO_B_AT + V.s09b - 8;
/** Girl: "...ahora tiene dos" — the flip lands at the end of s10b. */
export const GIRL_B_AT = LEAD + V.s10a + 10;
export const GIRL_FLIP = GIRL_B_AT + V.s10b - 6;

export const SHOTS: Shot[] = [
  one("hook", "1 Plaza: todos tienen un número", "s01", 110, 14),
  one("couple", "2 Pareja: los que te quieren", "s02", 80),
  one("baker", "3 Panadero 87", "s03", 72),
  one("teacher", "4 Maestra 212", "s04", 72),
  one("benchWide", "5a Señor del banco (plano general)", "s05a", 48, 6),
  one("benchZero", "5b Primer plano: cero", "s05b", 50, 22),
  one("alone", "6 Treinta años sin hablar", "s06", 84, 16),
  one("girlSits", "7 La niña se sienta", "s07", 88, 14),
  one("sandwich", "8 Medio bocadillo", "s08", 96, 12),
  {
    id: "zeroToOne",
    name: "9 El cero se convierte en uno",
    frames: ZERO_FLIP + 48,
    voices: [
      { id: "s09a", at: LEAD },
      { id: "s09b", at: ZERO_B_AT },
    ],
  },
  {
    id: "girlTwo",
    name: "10 La niña ahora tiene dos",
    frames: GIRL_FLIP + 44,
    voices: [
      { id: "s10a", at: LEAD },
      { id: "s10b", at: GIRL_B_AT },
    ],
  },
  one("cta", "11 CTA: ¿cuántas tendrías tú?", "s11", 130, 36),
];

export const REEL_PUEBLO_FRAMES = SHOTS.reduce((a, s) => a + s.frames, 0);
