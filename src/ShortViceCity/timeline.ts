export const FPS = 30;
export const T = 8;

/** Narración única (ElevenLabs, aportada por el usuario) y tramos de voz [inicio, fin] en segundos. */
export const NARRATION_FILE = "voiceover/vicecity/narracion.mp3";
export const NARRATION_SECONDS = 43.546;
export const LINE_TIMES = {
  s01: [0, 4.768],
  s02: [5.265, 9.103],
  s03: [9.455, 15.914],
  s04: [16.35, 20.525],
  s05: [20.881, 23.142],
  s06: [23.445, 29.26],
  s07: [29.713, 35.324],
  s08: [35.681, 39.95],
  s09: [40.273, 43.546],
} as const;

export type LineId = keyof typeof LINE_TIMES;
const IDS = Object.keys(LINE_TIMES) as LineId[];
const KEYS = ["hook", "salida", "ciudad", "maleta", "emboscada", "huida", "telefono", "promesa", "cta"];

/** Cada escena empieza en la pausa que precede a su frase, para que imagen y voz coincidan. */
const boundary = (i: number) =>
  i === 0 ? 0 : (LINE_TIMES[IDS[i - 1]][1] + LINE_TIMES[IDS[i]][0]) / 2;
const TAIL_FRAMES = 24;
const END = Math.round(NARRATION_SECONDS * FPS) + TAIL_FRAMES;

export const SCENES: { key: string; line: LineId; frames: number }[] = IDS.map((line, i) => {
  const a = Math.round(boundary(i) * FPS);
  const b = i === IDS.length - 1 ? END : Math.round(boundary(i + 1) * FPS);
  return { key: KEYS[i], line, frames: b - a + (i === IDS.length - 1 ? 0 : T) };
});

/** Frame global en que empieza cada escena (las transiciones se solapan T frames). */
export const SCENE_START = SCENES.reduce<number[]>((acc, _s, i) => {
  acc.push(i === 0 ? 0 : acc[i - 1] + SCENES[i - 1].frames - T);
  return acc;
}, []);

export const SHORT_VICE_CITY_FRAMES = SCENE_START[SCENES.length - 1] + SCENES[SCENES.length - 1].frames;

/** Tiempos de subtítulos relativos al inicio de su escena: arranque y duración de la voz en frames. */
export const SUB_TIMING = Object.fromEntries(
  IDS.map((line, i) => [
    line,
    {
      lead: Math.round(LINE_TIMES[line][0] * FPS) - SCENE_START[i],
      frames: Math.round((LINE_TIMES[line][1] - LINE_TIMES[line][0]) * FPS),
    },
  ]),
) as Record<LineId, { lead: number; frames: number }>;

/** Ventana de voz global [inicio, fin] en frames, para bajar la música bajo el narrador. */
export const VOICE_WINDOWS = [[0, Math.round(NARRATION_SECONDS * FPS)]];

/** Subtítulos: bloques de 2-4 palabras por línea, repartidos por longitud dentro del audio. */
export const SUBS: Record<LineId, string[]> = {
  s01: ["15 AÑOS", "EN PRISIÓN...", "Y EN SU PRIMER", "DÍA LIBRE", "LO PIERDE TODO"],
  s02: ["1986.", "TOMMY VERCETTI", "SALE DE", "LA CÁRCEL"],
  s03: ["SU JEFE,", "SONNY FORELLI,", "LO MANDA", "A VICE CITY", "SOL, PALMERAS...", "Y UN NEGOCIO", "MUY SUCIO"],
  s04: ["TOMMY LLEGA", "CON SU ABOGADO,", "KEN ROSENBERG,", "Y UNA MALETA", "LLENA DE DINERO"],
  s05: ["PERO EN MITAD", "DEL TRATO...", "¡EMBOSCADA!", "DISPAROS", "POR TODAS PARTES"],
  s06: ["TOMMY ESCAPA", "CON VIDA", "PERO EL DINERO", "Y LA MERCANCÍA...", "¡DESAPARECEN!"],
  s07: ["ENTONCES", "SUENA EL TELÉFONO", "ES SONNY", "Y ESTÁ FURIOSO", "QUIERE SU", "DINERO DE VUELTA"],
  s08: ["SOLO,", "EN UNA CIUDAD", "QUE NO CONOCE,", "JURA ENCONTRAR", "A LOS TRAIDORES"],
  s09: ["¿QUIÉN LE TENDIÓ", "LA TRAMPA?", "¡SÍGUEME PARA", "LA PARTE 2!"],
};
