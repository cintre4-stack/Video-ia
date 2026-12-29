import g1 from "../../guiones/en-este-pueblo/01-gravedad.json";
import g2 from "../../guiones/en-este-pueblo/02-perros.json";
import g3 from "../../guiones/en-este-pueblo/03-tacos.json";
import g4 from "../../guiones/en-este-pueblo/04-pedro.json";
import g5 from "../../guiones/en-este-pueblo/05-lava.json";
import { crearEpisodio } from "./Episodio";
import { PLANOS } from "./Planos";
import { PLANOS_LAVA } from "./PlanosLava";
import { PLANOS_PEDRO } from "./PlanosPedro";
import { PLANOS_PERROS } from "./PlanosPerros";
import { PLANOS_TACOS } from "./PlanosTacos";
import { VOICE_FRAMES as v1 } from "./voz-gravedad.generated";
import { VOICE_FRAMES as v5 } from "./voz-lava.generated";
import { VOICE_FRAMES as v4 } from "./voz-pedro.generated";
import { VOICE_FRAMES as v2 } from "./voz-perros.generated";
import { VOICE_FRAMES as v3 } from "./voz-tacos.generated";

export const EPISODIOS = {
  "Pueblo-Gravedad": crearEpisodio({
    lines: g1.lines,
    voice: v1,
    audio: "gravedad",
    planos: PLANOS,
    pausa: { s07: 14, s12: 16, s14: 12, s17: 26 },
    clave:
      /gravedad|ancla|globo|volando|vacas|taxi|ramón|palanca|alcalde|luz|recibo|nueve|like/i,
    destello: { line: "s14", at: 0 },
    sonidos: [
      { file: "ding.wav", line: "s06" },
      { file: "boom.wav", line: "s06", at: 0.42, volume: 0.6 },
      { file: "kick.wav", line: "s13", mas: 20, volume: 1 },
      { file: "kick.wav", line: "s14", at: 0.28, mas: 5 },
      { file: "kick.wav", line: "s14", at: 0.28, mas: 11 },
      { file: "kick.wav", line: "s14", at: 0.28, mas: 17 },
      { file: "boom.wav", line: "s14", at: 0.68, mas: 9 },
    ],
  }),
  "Pueblo-Perros": crearEpisodio({
    lines: g2.lines,
    voice: v2,
    audio: "perros",
    planos: PLANOS_PERROS,
    pausa: { s08: 10, s12: 16, s17: 26 },
    clave:
      /perros?|galleta|chihuahua|correa|firulais|palo|alcalde|muertito|apuesta|pelota|like/i,
    sonidos: [
      { file: "ding.wav", line: "s03", mas: 12, volume: 0.6 },
      { file: "boom.wav", line: "s12", volume: 0.5 },
      { file: "kick.wav", line: "s14", volume: 1 },
    ],
  }),
  "Pueblo-Tacos": crearEpisodio({
    lines: g3.lines,
    voice: v3,
    audio: "tacos",
    planos: PLANOS_TACOS,
    pausa: { s07: 12, s12: 14, s17: 26 },
    clave:
      /tacos?|pastor|piña|paraguas|salsa|globos|taquería|ramón|chueca|alcalde|quinientos|like/i,
    sonidos: [
      { file: "kick.wav", line: "s06", mas: 14, volume: 1 },
      { file: "groan.wav", line: "s08", mas: 20, volume: 0.6 },
      { file: "kick.wav", line: "s15", mas: 20, volume: 1 },
      { file: "roar.wav", line: "s16", volume: 0.5 },
    ],
  }),
  "Pueblo-Pedro": crearEpisodio({
    lines: g4.lines,
    voice: v4,
    audio: "pedro",
    planos: PLANOS_PEDRO,
    pausa: { s11: 14, s16: 26 },
    clave:
      /pedro|beto|cartero|alcalde|ley|tazas?|marcador|lupita|toño|kevin|rigoberto|nombre/i,
    sonidos: [
      { file: "kick.wav", line: "s07", mas: 22, volume: 1 },
      { file: "boom.wav", line: "s11", volume: 0.5 },
      { file: "ding.wav", line: "s13", mas: 10, volume: 0.6 },
    ],
  }),
  "Pueblo-Lava": crearEpisodio({
    lines: g5.lines,
    voice: v5,
    audio: "lava",
    planos: PLANOS_LAVA,
    hora: 12,
    pausa: { s07: 12, s11: 14, s17: 26 },
    clave:
      /lava|campana|techos|zancos|sillón|banca|bote|vaca|chile|totopos?|salsa|taquería|alcalde|botas|doce|like/i,
    sonidos: [
      { file: "ding.wav", line: "s02" },
      { file: "kick.wav", line: "s08", mas: 12 },
      { file: "kick.wav", line: "s08", mas: 40 },
      { file: "boom.wav", line: "s11", volume: 0.5 },
      { file: "groan.wav", line: "s15", volume: 0.6 },
      { file: "roar.wav", line: "s16", at: 0.5, volume: 0.5 },
    ],
  }),
};
