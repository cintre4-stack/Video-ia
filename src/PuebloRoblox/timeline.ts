/** Escenas del video 3D con narrador (30 fps). */
export const FPS = 30;

export const SCENES = {
  intro: { from: 0, dur: 120 },
  regla: { from: 120, dur: 210 },
  turnos: { from: 330, dur: 150 },
  dormido: { from: 480, dur: 180 },
  despertar: { from: 660, dur: 240 },
  destruye: { from: 900, dur: 180 },
  davo: { from: 1080, dur: 260 },
  pelea: { from: 1340, dur: 270 },
  paz: { from: 1610, dur: 300 },
} as const;

export const PUEBLO3D_FRAMES = 1910;

/** Inicio (local a su escena) de cada audio del usuario. */
export const AUDIO_AT = {
  quequeRegla: 15,
  quequeDormido: 40,
  bueee: 110,
  davo: 115,
};

/** Frases del narrador: escena y frame local donde empiezan. */
export const NARRATION: { id: string; scene: keyof typeof SCENES; at: number }[] = [
  { id: "n1", scene: "intro", at: 48 },
  { id: "n2", scene: "regla", at: 78 },
  { id: "n3", scene: "turnos", at: 8 },
  { id: "n4", scene: "dormido", at: 86 },
  { id: "n5", scene: "despertar", at: 2 },
  { id: "n6", scene: "destruye", at: 14 },
  { id: "n7", scene: "davo", at: 2 },
  { id: "n8", scene: "pelea", at: 6 },
  { id: "n9", scene: "pelea", at: 50 + 2 * 60 + 24 },
  { id: "n10", scene: "paz", at: 70 },
];

export const FIGHT = {
  start: 50,
  cycle: 60,
  hitAt: 22,
  koAt: 50 + 2 * 60 + 22,
};
