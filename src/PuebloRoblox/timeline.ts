/** Escenas del video 3D (30 fps), medidas contra el diálogo grabado en ElevenLabs (voz Dan). */
export const FPS = 30;

export const SCENES = {
  intro: { from: 0, dur: 150 },
  regla: { from: 150, dur: 270 },
  turnos: { from: 420, dur: 160 },
  dormido: { from: 580, dur: 210 },
  despertar: { from: 790, dur: 290 },
  destruye: { from: 1080, dur: 190 },
  davo: { from: 1270, dur: 300 },
  pelea: { from: 1570, dur: 290 },
  paz: { from: 1860, dur: 250 },
} as const;

export const PUEBLO3D_FRAMES = 2110;

/** Inicio (local a su escena) de cada audio del usuario. */
export const AUDIO_AT = {
  quequeRegla: 60,
  quequeDormido: 80,
  bueee: 134,
  davo: 150,
};

/**
 * Frases del narrador, recortadas del audio único en public/voiceover/pueblo-dan/.
 * `at` es el frame local de la escena donde empieza cada una.
 */
export const NARRATION: { id: string; scene: keyof typeof SCENES; at: number }[] = [
  { id: "n1", scene: "intro", at: 40 },
  { id: "n2a", scene: "regla", at: 6 },
  { id: "n2b", scene: "regla", at: 118 },
  { id: "n3", scene: "turnos", at: 8 },
  { id: "n4a", scene: "dormido", at: 4 },
  { id: "n4b", scene: "dormido", at: 138 },
  { id: "n5", scene: "despertar", at: 4 },
  { id: "n6", scene: "destruye", at: 6 },
  { id: "n7", scene: "davo", at: 4 },
  { id: "n8", scene: "pelea", at: 4 },
  { id: "n9", scene: "pelea", at: 166 },
  { id: "n10", scene: "paz", at: 10 },
];

export const FIGHT = {
  start: 66,
  cycle: 60,
  hitAt: 22,
  koAt: 66 + 2 * 60 + 22,
};
