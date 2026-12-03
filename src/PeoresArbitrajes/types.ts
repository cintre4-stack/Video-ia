export type Team = { name: string; abbr: string; c1: string; c2: string };

export type MediaEntry = {
  file: string;
  type: "video" | "image";
  start?: number;
  volume?: number;
  fit?: "cover" | "contain";
  /** Lower-third name tag over the media. */
  label?: string;
  /** Attribution shown on screen (required by CC BY / CC BY-SA). */
  credit?: string;
  source?: string;
};

/** [fraction of the beat 0..1, text]. Words between *asterisks* are highlighted. */
export type Pop = [number, string];

/** Pitch coordinates: x 0..105 (left→right), y 0..68 (top→bottom). */
export type Dot = {
  x: number;
  y: number;
  team: "h" | "a" | "ref";
  label?: string;
  to?: [number, number];
  /** Put the name under the dot (when two labels would overlap). */
  labelBelow?: boolean;
};

export type CardEv = { color: "yellow" | "red"; label: string; note?: string };

export type Visual =
  | { kind: "split"; left: string; right: string }
  | { kind: "wordwall"; words: string[] }
  | { kind: "title"; top: string; main: string; sub: string }
  | { kind: "subscribe"; text: string }
  | {
      kind: "rank";
      comp: string;
      date: string;
      venue: string;
      score: [number, number];
      note?: string;
    }
  | {
      kind: "ref";
      name: string;
      country: string;
      flag: string[];
      verdict: string;
      extra?: string;
    }
  | {
      kind: "scoreboard";
      events: {
        at: number;
        minute: string;
        score: [number, number];
        text: string;
        side?: "h" | "a" | "x";
      }[];
    }
  | {
      kind: "pitch";
      title: string;
      dots: Dot[];
      ball?: [number, number][];
      ballFrom?: number;
      ballTo?: number;
      mark?: {
        x: number;
        y: number;
        at: number;
        label: string;
        color?: string;
      };
      zoom?: [number, number, number];
    }
  | { kind: "goalline"; title: string; verdict: string }
  | { kind: "cards"; title: string; cards: CardEv[] }
  | { kind: "storm"; yellow: number; red: number; names: string[] }
  | { kind: "quote"; text: string; author: string; sub?: string }
  | {
      kind: "headline";
      kicker: string;
      title: string;
      sub: string;
      stamp?: string;
    }
  | {
      kind: "number";
      value: string;
      label: string;
      sub?: string;
      color?: string;
    }
  | {
      kind: "timeline";
      items: {
        min: string;
        text: string;
        icon: "goal" | "yellow" | "red" | "x" | "whistle" | "save";
      }[];
    }
  | {
      kind: "versus";
      left: { top: string; title: string; sub: string };
      right: { top: string; title: string; sub: string };
    }
  | { kind: "fact"; title: string; lines: string[]; icon?: string };

export type Beat = {
  id: string;
  visual: Visual;
  pops?: Pop[];
  /** Sound effects at a fraction of the beat. */
  sfx?: [number, string, number?][];
};

export type Segment = {
  key: string;
  rank?: number;
  home?: Team;
  away?: Team;
  label?: string;
  referee?: string;
  tint: string;
  beats: Beat[];
};
