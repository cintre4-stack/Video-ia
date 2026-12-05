import { loadFont } from "@remotion/fonts";
import { staticFile } from "remotion";

// Nunito: SIL Open Font License (Google Fonts), self-hosted in public/fonts.
loadFont({ family: "Nunito", url: staticFile("fonts/Nunito.woff2"), weight: "200 1000" });

export const font = "Nunito, sans-serif";

/** Soft, toy-like palette: pastel buildings, saturated clothes. */
export const C = {
  skin: "#F2CFA6",
  skinOld: "#EBC59C",
  ink: "#1E1A1D",
  // clothes
  blue: "#3E6FC4",
  navy: "#2B3F73",
  denim: "#355A9E",
  yellow: "#EDCB6B",
  green: "#4FA37A",
  teal: "#3E9C9A",
  coral: "#E97A5A",
  pink: "#EE9DB5",
  lilac: "#9C8AD1",
  white: "#F6F4EE",
  grey: "#8C8F98",
  greyDark: "#55585F",
  brown: "#7A5236",
  brownDark: "#4E3424",
  // town
  wallCream: "#F2E6CE",
  wallPink: "#F1B7B0",
  wallMint: "#BFE3C8",
  wallBlue: "#B7D0EE",
  wallLilac: "#C9BCEB",
  brick: "#C4664E",
  roofBlue: "#4A6FA8",
  roofRed: "#B8504A",
  roofGreen: "#4F8C5A",
  window: "#8FB6E0",
  wood: "#B07A4A",
  lamp: "#2E3550",
  leaf: "#5DAA4F",
  leafDark: "#3F8A3E",
  grass: "#7CC062",
  heart: "#F0475A",
};
