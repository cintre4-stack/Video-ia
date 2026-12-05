import { VOICE_FRAMES } from "./voiceover.generated";

export const VOICE_LEAD = 6;
const VOICE_TAIL = 12;
export const T = 8;

export type LineId = keyof typeof VOICE_FRAMES;

const fit = (base: number, id: LineId) => Math.max(base, VOICE_LEAD + VOICE_FRAMES[id] + VOICE_TAIL);

/** Escenas en orden: id de la línea de voz y duración en frames. */
export const SCENES: { key: string; line: LineId; frames: number }[] = [
  { key: "hook", line: "s01", frames: fit(120, "s01") },
  { key: "salida", line: "s02", frames: fit(110, "s02") },
  { key: "ciudad", line: "s03", frames: fit(150, "s03") },
  { key: "maleta", line: "s04", frames: fit(120, "s04") },
  { key: "emboscada", line: "s05", frames: fit(110, "s05") },
  { key: "huida", line: "s06", frames: fit(120, "s06") },
  { key: "telefono", line: "s07", frames: fit(150, "s07") },
  { key: "promesa", line: "s08", frames: fit(120, "s08") },
  { key: "cta", line: "s09", frames: fit(90, "s09") + 45 },
];

/** Frame global en que empieza cada escena (las transiciones se solapan T frames). */
export const SCENE_START = SCENES.reduce<number[]>((acc, s, i) => {
  acc.push(i === 0 ? 0 : acc[i - 1] + SCENES[i - 1].frames - T);
  return acc;
}, []);

export const SHORT_VICE_CITY_FRAMES = SCENE_START[SCENES.length - 1] + SCENES[SCENES.length - 1].frames;

/** Ventanas [inicio, fin] de voz en frames globales, para bajar la música bajo el narrador. */
export const VOICE_WINDOWS = SCENES.map((s, i) => [
  SCENE_START[i] + VOICE_LEAD,
  SCENE_START[i] + VOICE_LEAD + VOICE_FRAMES[s.line],
]);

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
