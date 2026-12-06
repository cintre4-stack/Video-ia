/** Escenas del video (30 fps). Cada audio se coloca en frames absolutos. */
export const FPS = 30;

export const SCENES = {
  intro: { from: 0, dur: 120 },
  regla: { from: 120, dur: 210 },
  turnos: { from: 330, dur: 150 },
  dormido: { from: 480, dur: 180 },
  despertar: { from: 660, dur: 240 },
  destruye: { from: 900, dur: 180 },
  davo: { from: 1080, dur: 210 },
  pelea: { from: 1290, dur: 270 },
  paz: { from: 1560, dur: 240 },
} as const;

export const PUEBLO_FRAMES = 1800;

/** Inicio (local a su escena) de cada audio del usuario. */
export const AUDIO_AT = {
  quequeRegla: 15, // escena regla
  quequeDormido: 40, // escena dormido
  bueee: 110, // escena despertar
  davo: 40, // escena davo
};

/** Golpes de la pelea (frames locales de la escena pelea). */
export const FIGHT = {
  start: 50,
  cycle: 60,
  hitAt: 22,
  koAt: 50 + 2 * 60 + 22,
};
