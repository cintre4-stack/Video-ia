import { loadFont } from "@remotion/fonts";
import { staticFile } from "remotion";

// Self-hosted so renders work offline. Permanent Marker & Special Elite: Apache 2.0 (Google Fonts).
loadFont({
  family: "Permanent Marker",
  url: staticFile("fonts/PermanentMarker.ttf"),
  weight: "400",
});
loadFont({
  family: "Special Elite",
  url: staticFile("fonts/SpecialElite.ttf"),
  weight: "400",
});
loadFont({
  family: "Lilita One",
  url: staticFile("fonts/LilitaOne.woff2"),
  weight: "400",
});

export const marker = "'Permanent Marker', cursive";
export const typewriter = "'Special Elite', monospace";
export const display = "'Lilita One', sans-serif";

export const C = {
  ink: "#1E1D1B",
  inkSoft: "#4A4741",
  red: "#D0231F",
  tape: "rgba(233, 222, 190, 0.78)",
  card: "#FBF8EE",
  cardLine: "#A9C3DD",
  hatch: "#E4E1D8",
};

export const FPS = 30;
export const W = 1920;
export const H = 1080;
