import { loadFont } from "@remotion/fonts";
import { staticFile } from "remotion";

// Self-hosted fonts (SIL Open Font License) so renders work offline.
loadFont({ family: "Lilita One", url: staticFile("fonts/LilitaOne.woff2"), weight: "400" });
loadFont({ family: "Nunito", url: staticFile("fonts/Nunito.woff2"), weight: "200 1000" });

export const display = "'Lilita One', sans-serif";

/** Estilo muñeco cabezón + paleta neón ochentera (original, sin arte del juego). */
export const C = {
  ink: "#1d1216",
  night: "#1b2147",
  night2: "#2a2f66",
  pink: "#ff4fa3",
  cyan: "#2fe0e8",
  purple: "#6b3fa0",
  sunset1: "#ff8a3d",
  sunset2: "#ff4f7b",
  yellow: "#ffc933",
  blue: "#2f7de1",
  white: "#ffffff",
  gray: "#8b8fa8",
  red: "#ff3b3b",
  money: "#4caf50",
};

export const OUTLINE = 9;
