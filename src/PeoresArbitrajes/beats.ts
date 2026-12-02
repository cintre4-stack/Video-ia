import type { Segment, Team } from "./types";

const T: Record<string, Team> = {
  CRO: { name: "CROACIA", abbr: "CRO", c1: "#D8232A", c2: "#FFFFFF" },
  AUS: { name: "AUSTRALIA", abbr: "AUS", c1: "#FFCD00", c2: "#00843D" },
  POR: { name: "PORTUGAL", abbr: "POR", c1: "#C8102E", c2: "#046A38" },
  NED: { name: "HOLANDA", abbr: "NED", c1: "#FF6C00", c2: "#21468B" },
  ENG: { name: "INGLATERRA", abbr: "ENG", c1: "#F4F4F4", c2: "#CF142B" },
  GER: { name: "ALEMANIA", abbr: "GER", c1: "#1A1A1A", c2: "#FFCE00" },
  FRA: { name: "FRANCIA", abbr: "FRA", c1: "#1E3A8A", c2: "#ED2939" },
  IRL: { name: "IRLANDA", abbr: "IRL", c1: "#169B62", c2: "#FF883E" },
  ARG: { name: "ARGENTINA", abbr: "ARG", c1: "#75AADB", c2: "#FFFFFF" },
  CHE: { name: "CHELSEA", abbr: "CHE", c1: "#034694", c2: "#FFFFFF" },
  BAR: { name: "BARCELONA", abbr: "BAR", c1: "#A50044", c2: "#004D98" },
  KOR: { name: "COREA DEL SUR", abbr: "KOR", c1: "#CD2E3A", c2: "#0047A0" },
  ESP: { name: "ESPAÑA", abbr: "ESP", c1: "#AA151B", c2: "#F1BF00" },
  ITA: { name: "ITALIA", abbr: "ITA", c1: "#0066CC", c2: "#FFFFFF" },
};

/**
 * The whole video, top 8 counting down. Each beat is one narration line
 * (id = file in public/voiceover/arbitrajes) and is covered either by
 * public/media/<id>.* (your own clip/photo) or by the animated `visual`.
 */
export const SEGMENTS: Segment[] = [
  {
    key: "intro",
    tint: "#E8202A",
    beats: [
      {
        id: "i01",
        visual: { kind: "split", left: "UN GOLAZO", right: "UN ÁRBITRO" },
        sfx: [
          [0, "whistle.wav", 0.7],
          [0.55, "boom.wav", 0.8],
        ],
      },
      {
        id: "i02",
        visual: {
          kind: "wordwall",
          words: [
            "PENALTIS INVENTADOS",
            "GOLES FANTASMA",
            "3 AMARILLAS",
            "LA MANO",
            "16 AMARILLAS",
            "¿FUERA DE JUEGO?",
            "ROBO",
            "ESCÁNDALO",
          ],
        },
        pops: [
          [0.05, "PENALTIS *QUE NO EXISTIERON*"],
          [0.35, "GOLES *FANTASMA*"],
          [0.6, "*MANOS* QUE CAMBIARON MUNDIALES"],
        ],
      },
      {
        id: "i03",
        visual: {
          kind: "title",
          top: "TOP 8",
          main: "LOS PARTIDOS PEOR ARBITRADOS",
          sub: "DE LA HISTORIA DEL FÚTBOL",
        },
        sfx: [[0.02, "boom.wav", 1]],
        pops: [[0.72, "EL #1 *TODAVÍA DUELE*"]],
      },
      {
        id: "i04",
        visual: {
          kind: "subscribe",
          text: "¿CUÁL ES EL ROBO QUE MÁS TE DOLIÓ?",
        },
        sfx: [[0.15, "ding.wav", 0.8]],
      },
    ],
  },

  {
    key: "a",
    rank: 8,
    home: T.CRO,
    away: T.AUS,
    label: "MUNDIAL 2006",
    referee: "GRAHAM POLL",
    tint: "#D8232A",
    beats: [
      {
        id: "a01",
        visual: {
          kind: "rank",
          comp: "MUNDIAL 2006 · FASE DE GRUPOS",
          date: "22 JUNIO 2006",
          venue: "STUTTGART",
          score: [2, 2],
        },
        pops: [[0.62, "ÁRBITRO: *GRAHAM POLL*"]],
      },
      {
        id: "a02",
        visual: {
          kind: "timeline",
          items: [
            { min: "85'", text: "ROJA A DARIO ŠIMIĆ", icon: "red" },
            { min: "87'", text: "ROJA A BRETT EMERTON", icon: "red" },
            { min: "FINAL", text: "CROACIA 2-2 AUSTRALIA", icon: "whistle" },
          ],
        },
        pops: [[0.2, "POLL *PIERDE EL CONTROL*"]],
      },
      {
        id: "a03",
        visual: {
          kind: "cards",
          title: "JOSIP ŠIMUNIĆ",
          cards: [
            { color: "yellow", label: "61'", note: "1ª AMARILLA" },
            { color: "yellow", label: "90'", note: "2ª AMARILLA… ¿Y LA ROJA?" },
          ],
        },
        sfx: [
          [0.3, "whistle.wav", 0.6],
          [0.6, "whistle.wav", 0.6],
          [0.9, "groan.wav", 0.7],
        ],
        pops: [[0.88, "*NO LO EXPULSA*"]],
      },
      {
        id: "a04",
        visual: {
          kind: "cards",
          title: "JOSIP ŠIMUNIĆ",
          cards: [
            { color: "yellow", label: "61'", note: "1ª" },
            { color: "yellow", label: "90'", note: "2ª" },
            { color: "yellow", label: "90+3'", note: "3ª" },
            { color: "red", label: "ROJA", note: "POR FIN" },
          ],
        },
        sfx: [
          [0.55, "whistle-final.wav", 0.6],
          [0.8, "boom.wav", 0.8],
        ],
        pops: [[0.25, "SIGUE JUGANDO *COMO SI NADA*"]],
      },
      {
        id: "a05",
        visual: {
          kind: "fact",
          icon: "?",
          title: "¿EL MOTIVO DEL DESPISTE?",
          lines: [
            "Šimunić nació en Canberra, Australia",
            "Poll oyó su acento australiano",
            "Apuntó la 2ª amarilla a un jugador de Australia",
          ],
        },
      },
      {
        id: "a06",
        visual: {
          kind: "number",
          value: "3",
          label: "AMARILLAS A UN MISMO JUGADOR",
          sub: "Poll no volvió a pitar en un gran torneo internacional",
          color: "#FFE14D",
        },
        sfx: [[0.02, "boom.wav", 0.9]],
      },
    ],
  },

  {
    key: "b",
    rank: 7,
    home: T.POR,
    away: T.NED,
    label: "MUNDIAL 2006",
    referee: "VALENTIN IVANOV",
    tint: "#FF6C00",
    beats: [
      {
        id: "b01",
        visual: {
          kind: "rank",
          comp: "MUNDIAL 2006 · OCTAVOS",
          date: "25 JUNIO 2006",
          venue: "NÚREMBERG",
          score: [1, 0],
        },
        pops: [[0.68, "ÁRBITRO: *VALENTIN IVANOV*"]],
      },
      {
        id: "b02",
        visual: {
          kind: "pitch",
          title: "7' · BOULAHROUZ SOBRE CRISTIANO",
          dots: [
            {
              x: 30,
              y: 52,
              team: "h",
              label: "CR",
              to: [37, 57],
              labelBelow: true,
            },
            { x: 22, y: 46, team: "a", label: "BOU", to: [35, 54] },
            { x: 40, y: 40, team: "a" },
            { x: 45, y: 25, team: "h" },
            { x: 18, y: 30, team: "a" },
            { x: 55, y: 34, team: "ref", label: "ÁRB" },
          ],
          ball: [
            [30, 52],
            [37, 56],
          ],
          ballFrom: 0.05,
          ballTo: 0.3,
          mark: {
            x: 36,
            y: 55,
            at: 0.3,
            label: "TACOS · SOLO AMARILLA",
            color: "#FFE14D",
          },
          zoom: [1.6, 36, 52],
        },
        sfx: [
          [0.3, "kick.wav", 1],
          [0.33, "groan.wav", 0.6],
        ],
        pops: [[0.72, "AQUÍ *SE PUEDE PEGAR*"]],
      },
      {
        id: "b03",
        visual: {
          kind: "scoreboard",
          events: [
            {
              at: 0.05,
              minute: "23'",
              score: [1, 0],
              text: "GOL DE MANICHE",
              side: "h",
            },
            {
              at: 0.45,
              minute: "31'",
              score: [1, 0],
              text: "TÁNGANA",
              side: "x",
            },
            {
              at: 0.7,
              minute: "46'",
              score: [1, 0],
              text: "OTRA AMARILLA",
              side: "x",
            },
          ],
        },
        sfx: [[0.05, "roar.wav", 0.5]],
        pops: [[0.4, "YA NADIE *JUEGA AL FÚTBOL*"]],
      },
      {
        id: "b04",
        visual: {
          kind: "storm",
          yellow: 16,
          red: 4,
          names: ["COSTINHA", "BOULAHROUZ", "DECO", "VAN BRONCKHORST"],
        },
        sfx: [
          [0.05, "whistle.wav", 0.5],
          [0.4, "whistle.wav", 0.5],
          [0.85, "boom.wav", 0.8],
        ],
        pops: [[0.85, "*RÉCORD* EN LOS MUNDIALES"]],
      },
      {
        id: "b05",
        visual: {
          kind: "versus",
          left: { top: "PORTUGAL", title: "DECO", sub: "EXPULSADO 78'" },
          right: {
            top: "HOLANDA",
            title: "VAN BRONCKHORST",
            sub: "EXPULSADO 90+5'",
          },
        },
        pops: [
          [0.4, "COMPAÑEROS *EN EL BARÇA*"],
          [0.75, "VIENDO EL FINAL *DESDE FUERA*"],
        ],
      },
      {
        id: "b06",
        visual: {
          kind: "quote",
          text: "El árbitro debería haberse sacado una amarilla a sí mismo.",
          author: "SEPP BLATTER",
          sub: "Presidente de la FIFA",
        },
        pops: [[0.08, "LA *BATALLA DE NÚREMBERG*"]],
      },
    ],
  },

  {
    key: "c",
    rank: 6,
    home: T.ENG,
    away: T.GER,
    label: "MUNDIAL 2010",
    referee: "JORGE LARRIONDA",
    tint: "#CF142B",
    beats: [
      {
        id: "c01",
        visual: {
          kind: "rank",
          comp: "MUNDIAL 2010 · OCTAVOS",
          date: "27 JUNIO 2010",
          venue: "BLOEMFONTEIN",
          score: [1, 4],
        },
        pops: [[0.68, "ÁRBITRO: *JORGE LARRIONDA*"]],
      },
      {
        id: "c02",
        visual: {
          kind: "scoreboard",
          events: [
            {
              at: 0.02,
              minute: "32'",
              score: [0, 2],
              text: "ALEMANIA GANA 0-2",
              side: "a",
            },
            {
              at: 0.35,
              minute: "37'",
              score: [1, 2],
              text: "GOL DE UPSON",
              side: "h",
            },
            {
              at: 0.75,
              minute: "38'",
              score: [1, 2],
              text: "DISPARA LAMPARD…",
              side: "x",
            },
          ],
        },
        sfx: [
          [0.35, "roar.wav", 0.4],
          [0.8, "kick.wav", 1],
        ],
      },
      {
        id: "c03",
        visual: { kind: "goalline", title: "38' · LAMPARD", verdict: "NO GOL" },
        sfx: [
          [0.12, "kick.wav", 0.9],
          [0.3, "ding.wav", 0.9],
          [0.85, "groan.wav", 0.8],
        ],
        pops: [
          [0.6, "LO VIO *TODO EL ESTADIO*"],
          [0.82, "MENOS *EL ÁRBITRO*"],
        ],
      },
      {
        id: "c04",
        visual: {
          kind: "versus",
          left: { top: "LO QUE DEBIÓ SER", title: "2-2", sub: "AL DESCANSO" },
          right: { top: "LO QUE FUE", title: "1-4", sub: "FINAL" },
        },
      },
      {
        id: "c05",
        visual: {
          kind: "versus",
          left: {
            top: "WEMBLEY 1966",
            title: "GOL QUE NO ENTRÓ",
            sub: "INGLATERRA CAMPEONA",
          },
          right: {
            top: "BLOEMFONTEIN 2010",
            title: "GOL QUE NO SUBIÓ",
            sub: "44 AÑOS DESPUÉS",
          },
        },
        pops: [[0.78, "EL FÚTBOL *LE DEVOLVIÓ LA JUGADA*"]],
      },
      {
        id: "c06",
        visual: {
          kind: "timeline",
          items: [
            {
              min: "2010",
              text: "BLATTER PIDE PERDÓN A INGLATERRA",
              icon: "x",
            },
            {
              min: "2012",
              text: "LA FIFA APRUEBA LA TECNOLOGÍA DE GOL",
              icon: "whistle",
            },
            {
              min: "2014",
              text: "DEBUT EN EL MUNDIAL DE BRASIL",
              icon: "goal",
            },
          ],
        },
      },
    ],
  },

  {
    key: "d",
    rank: 5,
    home: T.FRA,
    away: T.IRL,
    label: "REPESCA MUNDIAL 2010",
    referee: "MARTIN HANSSON",
    tint: "#169B62",
    beats: [
      {
        id: "d01",
        visual: {
          kind: "rank",
          comp: "REPESCA MUNDIAL 2010 · VUELTA",
          date: "18 NOVIEMBRE 2009",
          venue: "STADE DE FRANCE",
          score: [1, 1],
        },
        pops: [[0.7, "ÁRBITRO: *MARTIN HANSSON*"]],
      },
      {
        id: "d02",
        visual: {
          kind: "timeline",
          items: [
            { min: "IDA", text: "IRLANDA 0-1 FRANCIA (ANELKA)", icon: "goal" },
            {
              min: "33'",
              text: "GOL DE ROBBIE KEANE · 1-1 GLOBAL",
              icon: "goal",
            },
            { min: "90'", text: "PRÓRROGA", icon: "whistle" },
          ],
        },
        sfx: [[0.45, "roar.wav", 0.4]],
      },
      {
        id: "d03",
        visual: {
          kind: "pitch",
          title: "103' · LA MANO DE HENRY",
          dots: [
            { x: 99, y: 44, team: "h", label: "HENRY", labelBelow: true },
            { x: 97, y: 40, team: "a" },
            { x: 103, y: 34, team: "a", label: "GK" },
            {
              x: 96,
              y: 33,
              team: "h",
              label: "GAL",
              to: [100, 36],
            },
            { x: 94, y: 30, team: "a" },
            { x: 92, y: 37, team: "a" },
          ],
          ball: [
            [78, 58],
            [99, 44],
            [99.5, 45],
            [100, 35],
            [105, 33],
          ],
          ballFrom: 0.1,
          ballTo: 0.85,
          mark: {
            x: 99,
            y: 44,
            at: 0.45,
            label: "MANO · DOS VECES",
            color: "#E8202A",
          },
          zoom: [1.8, 97, 40],
        },
        sfx: [
          [0.1, "whistle.wav", 0.4],
          [0.45, "ding.wav", 0.8],
          [0.85, "roar.wav", 0.5],
        ],
        pops: [[0.88, "GOL DE *GALLAS*"]],
      },
      {
        id: "d04",
        visual: {
          kind: "versus",
          left: { top: "FRANCIA", title: "AL MUNDIAL", sub: "2-1 GLOBAL" },
          right: {
            top: "IRLANDA",
            title: "A CASA",
            sub: "SIN VAR, SIN REPETICIÓN",
          },
        },
        pops: [[0.05, "HANSSON *NO VE NADA*"]],
      },
      {
        id: "d05",
        visual: {
          kind: "fact",
          icon: "✋",
          title: "DESPUÉS DEL PARTIDO",
          lines: [
            "Henry admite la mano",
            "Irlanda pide repetir el partido",
            "…o ser la selección nº 33 del Mundial",
            "La FIFA dice que no",
          ],
        },
      },
      {
        id: "d06",
        visual: {
          kind: "number",
          value: "5M €",
          label: "PAGADOS POR LA FIFA A IRLANDA",
          sub: "Para evitar una demanda (se supo en 2015)",
          color: "#22C55E",
        },
        sfx: [[0.02, "boom.wav", 0.8]],
        pops: [[0.7, "FRANCIA: *FUERA EN PRIMERA FASE*"]],
      },
    ],
  },

  {
    key: "e",
    rank: 4,
    home: T.ARG,
    away: T.ENG,
    label: "MUNDIAL 1986",
    referee: "ALI BIN NASSER",
    tint: "#75AADB",
    beats: [
      {
        id: "e01",
        visual: {
          kind: "rank",
          comp: "MÉXICO 86 · CUARTOS DE FINAL",
          date: "22 JUNIO 1986",
          venue: "ESTADIO AZTECA",
          score: [2, 1],
        },
        pops: [[0.68, "ÁRBITRO: *ALI BIN NASSER*"]],
      },
      {
        id: "e02",
        visual: {
          kind: "headline",
          kicker: "CONTEXTO",
          title: "MUCHO MÁS QUE FÚTBOL",
          sub: "Cuatro años después de la guerra de las Malvinas (1982)",
        },
      },
      {
        id: "e03",
        visual: {
          kind: "pitch",
          title: "51' · SHILTON VS MARADONA",
          dots: [
            {
              x: 101,
              y: 33,
              team: "a",
              label: "SHI",
              to: [99.5, 36],
              labelBelow: true,
            },
            { x: 92, y: 32, team: "h", label: "D10", to: [97.5, 33] },
            { x: 90, y: 40, team: "a" },
            { x: 95, y: 26, team: "a" },
            { x: 86, y: 30, team: "h" },
          ],
          ball: [
            [88, 24],
            [92, 26],
            [97.5, 32.5],
            [105, 34],
          ],
          ballFrom: 0.1,
          ballTo: 0.78,
          mark: {
            x: 97.5,
            y: 33,
            at: 0.66,
            label: "¡CON LA MANO!",
            color: "#E8202A",
          },
          zoom: [1.9, 96, 32],
        },
        sfx: [
          [0.66, "ding.wav", 0.8],
          [0.78, "roar.wav", 0.5],
        ],
        pops: [[0.4, "*20 CM* MÁS BAJO"]],
      },
      {
        id: "e04",
        visual: {
          kind: "ref",
          name: "ALI BIN NASSER",
          country: "TÚNEZ",
          flag: ["#E70013", "#FFFFFF", "#E70013"],
          verdict: "GOL VÁLIDO",
          extra: "Asistente: Bogdan Dochev (Bulgaria)",
        },
        sfx: [[0.75, "whistle.wav", 0.6]],
        pops: [[0.6, "*NINGUNO* PITA NADA"]],
      },
      {
        id: "e05",
        visual: {
          kind: "timeline",
          items: [
            { min: "51'", text: "LA MANO DE DIOS · 1-0", icon: "x" },
            { min: "55'", text: "EL GOL DEL SIGLO · 2-0", icon: "goal" },
            { min: "81'", text: "LINEKER · 2-1", icon: "goal" },
            {
              min: "29 JUN",
              text: "ARGENTINA, CAMPEONA DEL MUNDO",
              icon: "whistle",
            },
          ],
        },
        sfx: [[0.2, "roar.wav", 0.4]],
      },
      {
        id: "e06",
        visual: {
          kind: "quote",
          text: "Un poco con la cabeza de Maradona y otro poco con la mano de Dios.",
          author: "DIEGO ARMANDO MARADONA",
          sub: "Tras el partido",
        },
      },
    ],
  },

  {
    key: "f",
    rank: 3,
    home: T.CHE,
    away: T.BAR,
    label: "CHAMPIONS 2008-09",
    referee: "TOM HENNING ØVREBØ",
    tint: "#034694",
    beats: [
      {
        id: "f01",
        visual: {
          kind: "rank",
          comp: "CHAMPIONS · SEMIFINAL VUELTA",
          date: "6 MAYO 2009",
          venue: "STAMFORD BRIDGE",
          score: [1, 1],
        },
        pops: [[0.66, "ÁRBITRO: *TOM HENNING ØVREBØ*"]],
      },
      {
        id: "f02",
        visual: {
          kind: "scoreboard",
          events: [
            {
              at: 0.02,
              minute: "IDA",
              score: [0, 0],
              text: "0-0 EN EL CAMP NOU",
              side: "x",
            },
            {
              at: 0.4,
              minute: "9'",
              score: [1, 0],
              text: "¡VOLEA DE ESSIEN!",
              side: "h",
            },
          ],
        },
        sfx: [
          [0.4, "kick.wav", 1],
          [0.42, "roar.wav", 0.6],
        ],
        pops: [[0.8, "EMPIEZA *LA POLÉMICA*"]],
      },
      {
        id: "f03",
        visual: {
          kind: "cards",
          title: "PENALTIS RECLAMADOS",
          cards: [
            { color: "red", label: "✗", note: "Mano de Piqué" },
            { color: "red", label: "✗", note: "Abidal sobre Drogba" },
            { color: "red", label: "✗", note: "Entrada a Malouda" },
            { color: "red", label: "✗", note: "Mano de Eto'o" },
          ],
        },
        sfx: [
          [0.12, "whistle.wav", 0.4],
          [0.32, "whistle.wav", 0.4],
          [0.52, "whistle.wav", 0.4],
          [0.7, "whistle.wav", 0.4],
        ],
        pops: [[0.85, "*NINGUNO* PITADO"]],
      },
      {
        id: "f04",
        visual: {
          kind: "ref",
          name: "TOM HENNING ØVREBØ",
          country: "NORUEGA",
          flag: ["#BA0C2F", "#FFFFFF", "#00205B"],
          verdict: "ROJA A ABIDAL",
          extra: "66' · Acción sobre Anelka casi sin contacto",
        },
        sfx: [[0.3, "whistle.wav", 0.6]],
      },
      {
        id: "f05",
        visual: {
          kind: "scoreboard",
          events: [
            {
              at: 0.02,
              minute: "90+3'",
              score: [1, 0],
              text: "ÚLTIMO ATAQUE DEL BARÇA",
              side: "x",
            },
            {
              at: 0.28,
              minute: "90+3'",
              score: [1, 1],
              text: "¡INIESTA!",
              side: "a",
            },
            {
              at: 0.6,
              minute: "FINAL",
              score: [1, 1],
              text: "EL BARÇA A LA FINAL (GOL FUERA)",
              side: "a",
            },
          ],
        },
        sfx: [
          [0.28, "kick.wav", 1],
          [0.3, "roar.wav", 0.8],
          [0.6, "whistle-final.wav", 0.5],
        ],
      },
      {
        id: "f06",
        visual: {
          kind: "quote",
          text: "It's a disgrace!",
          author: "DIDIER DROGBA",
          sub: 'A la cámara, persiguiendo al árbitro ("¡es una vergüenza!")',
        },
        pops: [
          [0.6, "SALIÓ *ESCOLTADO*"],
          [0.82, "AMENAZAS *DE MUERTE*"],
        ],
      },
    ],
  },

  {
    key: "g",
    rank: 2,
    home: T.KOR,
    away: T.ESP,
    label: "MUNDIAL 2002",
    referee: "GAMAL AL-GHANDOUR",
    tint: "#F1BF00",
    beats: [
      {
        id: "g01",
        visual: {
          kind: "rank",
          comp: "MUNDIAL 2002 · CUARTOS DE FINAL",
          date: "22 JUNIO 2002",
          venue: "GWANGJU",
          score: [0, 0],
          note: "5-3 PEN.",
        },
        pops: [[0.7, "ÁRBITRO: *GAMAL AL-GHANDOUR*"]],
      },
      {
        id: "g02",
        visual: {
          kind: "headline",
          kicker: "SEGUNDA PARTE",
          title: "GOL DE BARAJA… ANULADO",
          sub: "Por una falta que nadie vio",
          stamp: "ANULADO",
        },
        sfx: [
          [0.45, "roar.wav", 0.4],
          [0.7, "whistle.wav", 0.6],
        ],
      },
      {
        id: "g03",
        visual: {
          kind: "pitch",
          title: "PRÓRROGA · JOAQUÍN Y MORIENTES",
          dots: [
            { x: 78, y: 62, team: "a", label: "JOA", to: [99, 66] },
            { x: 92, y: 30, team: "a", label: "MOR", to: [100, 33] },
            { x: 103, y: 34, team: "h", label: "GK" },
            { x: 96, y: 38, team: "h" },
            { x: 95, y: 28, team: "h" },
          ],
          ball: [
            [78, 62],
            [99, 66.5],
            [100, 33],
            [105, 32],
          ],
          ballFrom: 0.05,
          ballTo: 0.55,
          mark: {
            x: 99,
            y: 66.5,
            at: 0.62,
            label: '"FUERA" · NO SALIÓ',
            color: "#E8202A",
          },
          zoom: [1.5, 92, 50],
        },
        sfx: [
          [0.5, "roar.wav", 0.6],
          [0.62, "whistle.wav", 0.7],
          [0.7, "groan.wav", 0.7],
        ],
        pops: [[0.85, "LA REPETICIÓN *DICE QUE NO*"]],
      },
      {
        id: "g04",
        visual: {
          kind: "timeline",
          items: [
            { min: "120'", text: "0-0 · PENALTIS", icon: "whistle" },
            { min: "PEN", text: "FALLA JOAQUÍN", icon: "save" },
            { min: "5-3", text: "COREA, EN SEMIFINALES", icon: "goal" },
          ],
        },
        sfx: [[0.4, "groan.wav", 0.7]],
      },
      {
        id: "g05",
        visual: {
          kind: "headline",
          kicker: "ESPAÑA NO OLVIDA",
          title: "EL ROBO DE COREA",
          sub: "Pero lo peor de ese Mundial había pasado 4 días antes…",
        },
        sfx: [[0.75, "heartbeat.wav", 0.8]],
      },
    ],
  },

  {
    key: "h",
    rank: 1,
    home: T.KOR,
    away: T.ITA,
    label: "MUNDIAL 2002",
    referee: "BYRON MORENO",
    tint: "#0066CC",
    beats: [
      {
        id: "h01",
        visual: {
          kind: "rank",
          comp: "MUNDIAL 2002 · OCTAVOS DE FINAL",
          date: "18 JUNIO 2002",
          venue: "DAEJEON",
          score: [2, 1],
          note: "GOL DE ORO",
        },
        pops: [[0.7, "ÁRBITRO: *BYRON MORENO*"]],
        sfx: [[0.02, "heartbeat.wav", 0.6]],
      },
      {
        id: "h02",
        visual: {
          kind: "scoreboard",
          events: [
            {
              at: 0.02,
              minute: "5'",
              score: [0, 0],
              text: "PENALTI… ¡LO PARA BUFFON!",
              side: "a",
            },
            {
              at: 0.42,
              minute: "18'",
              score: [0, 1],
              text: "GOL DE VIERI",
              side: "a",
            },
            {
              at: 0.75,
              minute: "88'",
              score: [1, 1],
              text: "EMPATA COREA",
              side: "h",
            },
          ],
        },
        sfx: [
          [0.42, "roar.wav", 0.4],
          [0.75, "roar.wav", 0.6],
        ],
      },
      {
        id: "h03",
        visual: {
          kind: "fact",
          icon: "!",
          title: "LO QUE MORENO DEJÓ PASAR",
          lines: [
            "Patadas y codazos sin tarjeta",
            "Zambrotta se retira lesionado",
            "Y lo peor… en la prórroga",
          ],
        },
        sfx: [[0.3, "kick.wav", 0.8]],
      },
      {
        id: "h04",
        visual: {
          kind: "cards",
          title: "FRANCESCO TOTTI · 103'",
          cards: [
            { color: "yellow", label: "2ª", note: '"Piscinazo"' },
            { color: "red", label: "ROJA", note: "Totti a la calle" },
          ],
        },
        sfx: [
          [0.5, "whistle.wav", 0.7],
          [0.7, "boom.wav", 0.8],
        ],
      },
      {
        id: "h05",
        visual: {
          kind: "pitch",
          title: "PRÓRROGA · TOMMASI SOLO",
          dots: [
            { x: 80, y: 34, team: "a", label: "TOM", to: [96, 34] },
            { x: 82, y: 22, team: "h" },
            { x: 79, y: 46, team: "h", label: "ÚLT." },
            { x: 103, y: 34, team: "h", label: "GK" },
            { x: 66, y: 30, team: "a" },
          ],
          ball: [
            [66, 30],
            [80, 34],
            [96, 34],
            [105, 35],
          ],
          ballFrom: 0.05,
          ballTo: 0.5,
          mark: {
            x: 80,
            y: 34,
            at: 0.58,
            label: '"FUERA DE JUEGO" · NO LO ERA',
            color: "#E8202A",
          },
          zoom: [1.4, 84, 34],
        },
        sfx: [
          [0.5, "roar.wav", 0.5],
          [0.58, "whistle.wav", 0.8],
          [0.65, "groan.wav", 0.8],
        ],
      },
      {
        id: "h06",
        visual: {
          kind: "scoreboard",
          events: [
            {
              at: 0.02,
              minute: "117'",
              score: [2, 1],
              text: "GOL DE ORO DE AHN JUNG-HWAN",
              side: "h",
            },
            {
              at: 0.35,
              minute: "FINAL",
              score: [2, 1],
              text: "ITALIA ELIMINADA",
              side: "x",
            },
            {
              at: 0.6,
              minute: "PERUGIA",
              score: [2, 1],
              text: "SU CLUB ANUNCIA QUE LO DESPIDE",
              side: "x",
            },
          ],
        },
        sfx: [
          [0.02, "roar.wav", 0.8],
          [0.35, "whistle-final.wav", 0.5],
        ],
      },
      {
        id: "h07",
        visual: {
          kind: "ref",
          name: "BYRON MORENO",
          country: "ECUADOR",
          flag: ["#FFDD00", "#034EA2", "#ED1C24"],
          verdict: "DETENIDO EN 2010",
          extra:
            "Suspendido en Ecuador por un descuento inexplicable (2002) · 6 kg de heroína en el aeropuerto JFK (2010)",
        },
        sfx: [[0.7, "boom.wav", 0.8]],
        pops: [[0.06, "¿Y *BYRON MORENO*?"]],
      },
    ],
  },

  {
    key: "outro",
    tint: "#E8202A",
    beats: [
      {
        id: "o01",
        visual: {
          kind: "title",
          top: "HOY EXISTE EL VAR",
          main: "Y SEGUIMOS DISCUTIENDO",
          sub: "CADA FIN DE SEMANA",
        },
      },
      {
        id: "o02",
        visual: { kind: "subscribe", text: "¿CUÁL FALTA EN LA LISTA?" },
        sfx: [[0.6, "ding.wav", 0.8]],
      },
    ],
  },
];
