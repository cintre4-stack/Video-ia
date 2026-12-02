import { loadFont } from "@remotion/fonts";
import { staticFile } from "remotion";

// Self-hosted fonts (SIL Open Font License) so renders work offline.
loadFont({
  family: "Lilita One",
  url: staticFile("fonts/LilitaOne.woff2"),
  weight: "400",
});
loadFont({
  family: "Nunito",
  url: staticFile("fonts/Nunito.woff2"),
  weight: "200 1000",
});

export const display = "'Lilita One', sans-serif";
export const body = "Nunito, sans-serif";

export const C = {
  bg: "#07090F",
  panel: "rgba(10,14,24,0.88)",
  white: "#FFFFFF",
  ink: "#05070C",
  yellow: "#FFD400",
  red: "#E8202A",
  card: "#FFE14D",
  green: "#22C55E",
  grass1: "#1F6B33",
  grass2: "#237A3A",
  muted: "rgba(255,255,255,0.6)",
};

export const W = 1920;
export const H = 1080;
export const FPS = 30;

export const clamp = {
  extrapolateLeft: "clamp",
  extrapolateRight: "clamp",
} as const;

/** Heavy outlined caption text, the "YouTube football storytelling" look. */
export const stroke = (px: number, color = C.ink) => ({
  WebkitTextStroke: `${px}px ${color}`,
  paintOrder: "stroke fill" as const,
  textShadow: `0 ${px}px 0 ${color}, 0 ${px * 2}px ${px * 4}px rgba(0,0,0,0.6)`,
});
