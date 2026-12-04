import type { VOICE_FRAMES } from "./voiceover.generated";
import mediaJson from "../../guiones/polemicas-media.json";

export type VoiceId = keyof typeof VOICE_FRAMES;
export type SlotId = keyof typeof mediaJson.slots;
export const SLOTS = mediaJson.slots as Record<
  SlotId,
  { kind: "clip" | "foto"; hint: string }
>;

/** A short handwritten note next to the media. `red` = red marker, `big` = headline size. */
export type Note = { text: string; red?: boolean; big?: boolean };

export type CaseFile = {
  n: number;
  match: string;
  score: string;
  date: string;
  comp: string;
  venue: string;
  referee: string;
  /** Text of the red rubber stamp shown at the end of the case. */
  verdict: string;
};

export type Scene = {
  voice: VoiceId;
  media: SlotId[];
  notes?: Note[];
  /** First scene of a case: shows the typed case file instead of notes. */
  file?: CaseFile;
  /** Last scene of a case: slams the verdict stamp and holds a bit longer. */
  verdict?: string;
  /** Shows the big video title instead of notes. */
  title?: boolean;
  /** Retention bridge between cases: a big handwritten line, no media. */
  bridge?: string;
};

export const CASES: CaseFile[] = [
  {
    n: 1,
    match: "Chelsea vs. Barcelona",
    score: "1 - 1",
    date: "6 de mayo de 2009",
    comp: "Champions League · Semifinal (vuelta)",
    venue: "Stamford Bridge, Londres",
    referee: "Tom Henning Øvrebø (NOR)",
    verdict: "4 PENALTIS",
  },
  {
    n: 2,
    match: "Corea del Sur vs. Italia",
    score: "2 - 1 (g.o.)",
    date: "18 de junio de 2002",
    comp: "Mundial 2002 · Octavos de final",
    venue: "Estadio Mundialista de Daejeon",
    referee: "Byron Moreno (ECU)",
    verdict: "ESCÁNDALO",
  },
  {
    n: 3,
    match: "Corea del Sur vs. España",
    score: "0 - 0 (5-3 pen.)",
    date: "22 de junio de 2002",
    comp: "Mundial 2002 · Cuartos de final",
    venue: "Estadio Mundialista de Gwangju",
    referee: "Gamal Al-Ghandour (EGY)",
    verdict: "2 GOLES ANULADOS",
  },
  {
    n: 4,
    match: "Argentina vs. Inglaterra",
    score: "2 - 1",
    date: "22 de junio de 1986",
    comp: "Mundial 1986 · Cuartos de final",
    venue: "Estadio Azteca, Ciudad de México",
    referee: "Ali Bin Nasser (TUN)",
    verdict: "MANO DE DIOS",
  },
  {
    n: 5,
    match: "Alemania vs. Inglaterra",
    score: "4 - 1",
    date: "27 de junio de 2010",
    comp: "Mundial 2010 · Octavos de final",
    venue: "Free State Stadium, Bloemfontein",
    referee: "Jorge Larrionda (URU)",
    verdict: "GOL FANTASMA",
  },
  {
    n: 6,
    match: "Argentina vs. México",
    score: "3 - 1",
    date: "27 de junio de 2010",
    comp: "Mundial 2010 · Octavos de final",
    venue: "Soccer City, Johannesburgo",
    referee: "Roberto Rosetti (ITA)",
    verdict: "FUERA DE JUEGO",
  },
  {
    n: 7,
    match: "Francia vs. Irlanda",
    score: "1 - 1 (pr.)",
    date: "18 de noviembre de 2009",
    comp: "Repesca Mundial 2010 · Vuelta",
    venue: "Stade de France, París",
    referee: "Martin Hansson (SWE)",
    verdict: "MANO DE HENRY",
  },
  {
    n: 8,
    match: "Inglaterra vs. Alemania Federal",
    score: "4 - 2 (pr.)",
    date: "30 de julio de 1966",
    comp: "Mundial 1966 · FINAL",
    venue: "Estadio de Wembley, Londres",
    referee: "Gottfried Dienst (SUI)",
    verdict: "¿ENTRÓ?",
  },
];

const C = (n: number) => CASES[n - 1];

export const SCENES: Scene[] = [
  // ── Intro ───────────────────────────────────────────────────────────
  {
    voice: "i01",
    media: ["i01-mano", "i01-lampard", "i01-moreno"],
    notes: [
      { text: "Un gol con la mano" },
      { text: "Un gol que no subió" },
      { text: "Un árbitro detenido", red: true },
    ],
  },
  { voice: "i02", media: ["i02-portada"], title: true },
  {
    voice: "i03",
    media: ["i03-grada"],
    notes: [
      { text: "¿Cuál fue el mayor robo?", big: true },
      { text: "Te leo en comentarios ↓", red: true },
    ],
  },

  // ── 1. Chelsea – Barcelona 2009 ─────────────────────────────────────
  { voice: "c1a", media: ["c1-portada"], file: C(1) },
  {
    voice: "c1b",
    media: ["c1-essien", "c1-ovrebo"],
    notes: [
      { text: "Min 9' · Essien 1-0" },
      { text: "Árbitro: Øvrebø", red: true },
    ],
  },
  {
    voice: "c1c",
    media: ["c1-penaltis", "c1-etoo"],
    notes: [
      { text: "✗ Abidal → Drogba" },
      { text: "✗ Mano de Piqué" },
      { text: "✗ Alves → Malouda" },
      { text: "✗ Mano de Eto'o", red: true },
    ],
  },
  {
    voice: "c1d",
    media: ["c1-iniesta"],
    notes: [
      { text: "Min 93'", red: true },
      { text: "1 tiro a puerta = 1 gol" },
      { text: "Iniesta 1-1", big: true },
    ],
  },
  {
    voice: "c1e",
    media: ["c1-acoso", "c1-drogba"],
    notes: [
      { text: '"It\'s a disgrace!"', big: true },
      { text: "Amenazas de muerte al árbitro", red: true },
    ],
    verdict: C(1).verdict,
  },
  { voice: "t1", media: [], bridge: "Esto solo es el principio..." },

  // ── 2. Corea – Italia 2002 ─────────────────────────────────────────
  { voice: "c2a", media: ["c2-portada", "c2-moreno"], file: C(2) },
  {
    voice: "c2b",
    media: ["c2-vieri"],
    notes: [
      { text: "Vieri 0-1" },
      { text: "Min 88' · 1-1" },
      { text: "GOL DE ORO", red: true },
    ],
  },
  {
    voice: "c2c",
    media: ["c2-totti", "c2-tommasi"],
    notes: [
      { text: "Totti: 2ª amarilla", red: true },
      { text: "Tommasi: gol anulado" },
      { text: "(no era fuera de juego)" },
    ],
  },
  {
    voice: "c2d",
    media: ["c2-ahn"],
    notes: [
      { text: "Min 117' · Ahn 2-1", big: true },
      { text: "Jugaba en el Perugia", red: true },
    ],
  },
  {
    voice: "c2e",
    media: ["c2-detenido"],
    notes: [
      { text: "Nueva York, 2010" },
      { text: "6 kg de heroína", red: true, big: true },
    ],
    verdict: C(2).verdict,
  },
  { voice: "t2", media: [], bridge: "4 días después: ESPAÑA" },

  // ── 3. Corea – España 2002 ─────────────────────────────────────────
  { voice: "c3a", media: ["c3-portada", "c3-arbitro"], file: C(3) },
  {
    voice: "c3b",
    media: ["c3-baraja", "c3-morientes"],
    notes: [
      { text: "✗ Gol de Baraja" },
      { text: "✗ Gol de oro de Morientes", red: true },
      { text: "El balón NO salió" },
    ],
  },
  {
    voice: "c3c",
    media: ["c3-penaltis"],
    notes: [
      { text: "Penaltis 5-3" },
      { text: "Corea, semifinalista", red: true },
    ],
    verdict: C(3).verdict,
  },
  { voice: "t3", media: [], bridge: "Un gol que SÍ subió. Con la mano." },

  // ── 4. Argentina – Inglaterra 1986 ─────────────────────────────────
  { voice: "c4a", media: ["c4-portada"], file: C(4) },
  {
    voice: "c4b",
    media: ["c4-mano"],
    notes: [
      { text: "Min 51'" },
      { text: "Shilton 1,85 m" },
      { text: "Maradona 1,65 m", red: true },
    ],
  },
  {
    voice: "c4c",
    media: ["c4-arbitro"],
    notes: [
      { text: "El linier no dice nada" },
      { text: "GOL", red: true, big: true },
    ],
  },
  {
    voice: "c4d",
    media: ["c4-golsiglo", "c4-regate"],
    notes: [
      { text: "Min 55' · Gol del siglo" },
      { text: '"La mano de Dios"', red: true, big: true },
    ],
    verdict: C(4).verdict,
  },
  { voice: "t4", media: [], bridge: "+24 años" },

  // ── 5. Alemania – Inglaterra 2010 ──────────────────────────────────
  { voice: "c5a", media: ["c5-portada"], file: C(5) },
  {
    voice: "c5b",
    media: ["c5-lampard", "c5-repeticion"],
    notes: [
      { text: "Min 38' · Lampard" },
      { text: "Bota DENTRO", red: true, big: true },
    ],
  },
  {
    voice: "c5c",
    media: ["c5-blatter"],
    notes: [
      { text: "Debió ser 2-2" },
      { text: "Final: 4-1", red: true, big: true },
      { text: "Blatter pide perdón" },
    ],
  },
  {
    voice: "c5d",
    media: ["c5-tecnologia"],
    notes: [
      { text: "2012: tecnología de gol" },
      { text: "Ese mismo día...", red: true },
    ],
    verdict: C(5).verdict,
  },

  // ── 6. Argentina – México 2010 ─────────────────────────────────────
  { voice: "c6a", media: ["c6-portada", "c6-rosetti"], file: C(6) },
  {
    voice: "c6b",
    media: ["c6-tevez"],
    notes: [
      { text: "Min 26'" },
      { text: "Tévez en fuera de juego", red: true },
      { text: "Clarísimo", big: true },
    ],
  },
  {
    voice: "c6c",
    media: ["c6-pantalla"],
    notes: [
      { text: "Lo repiten en la pantalla del estadio" },
      { text: "Gol válido", red: true, big: true },
    ],
  },
  {
    voice: "c6d",
    media: ["c6-rosetti"],
    notes: [{ text: "Final: 3-1" }, { text: "Rosetti, a casa", red: true }],
    verdict: C(6).verdict,
  },
  { voice: "t6", media: [], bridge: "Un país entero sin Mundial" },

  // ── 7. Francia – Irlanda 2009 ──────────────────────────────────────
  { voice: "c7a", media: ["c7-portada"], file: C(7) },
  {
    voice: "c7b",
    media: ["c7-henry"],
    notes: [
      { text: "Min 103'" },
      { text: "Mano. Dos veces.", red: true, big: true },
      { text: "Gol de Gallas" },
    ],
  },
  {
    voice: "c7c",
    media: ["c7-protestas"],
    notes: [
      { text: 'Henry: "Fue mano"' },
      { text: "FIFA: no se repite", red: true },
    ],
  },
  {
    voice: "c7d",
    media: ["c7-knysna"],
    notes: [
      { text: "5.000.000 € a Irlanda", red: true, big: true },
      { text: "Francia: fuera en la 1ª fase" },
    ],
    verdict: C(7).verdict,
  },
  { voice: "t7", media: [], bridge: "El último expediente" },

  // ── 8. Inglaterra – Alemania Federal 1966 ──────────────────────────
  { voice: "c8a", media: ["c8-portada"], file: C(8) },
  {
    voice: "c8b",
    media: ["c8-hurst"],
    notes: [
      { text: "Min 101' · Hurst" },
      { text: "Larguero → línea → fuera" },
      { text: "¿ENTRÓ?", red: true, big: true },
    ],
  },
  {
    voice: "c8c",
    media: ["c8-bahramov", "c8-copa"],
    notes: [
      { text: 'Bahramov: "gol"', red: true },
      { text: "Hurst: triplete en una final" },
      { text: "Inglaterra campeona" },
    ],
  },
  {
    voice: "c8d",
    media: ["c8-estadio"],
    notes: [
      { text: "El balón no entró del todo", red: true },
      { text: "Estadio Tofiq Bahramov, Bakú" },
    ],
    verdict: C(8).verdict,
  },

  // ── Cierre ─────────────────────────────────────────────────────────
  {
    voice: "o01",
    media: ["o01-lampard", "c8-hurst"],
    notes: [
      { text: "1966 → 2010" },
      { text: "44 años después", red: true, big: true },
    ],
  },
  {
    voice: "o02",
    media: ["o02-var"],
    notes: [
      { text: "¿Cuál fue el mayor robo?", big: true },
      { text: "Te leo en comentarios", red: true },
    ],
  },
];
