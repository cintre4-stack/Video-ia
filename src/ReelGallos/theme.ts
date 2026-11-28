import { loadFont } from "@remotion/fonts";
import { staticFile } from "remotion";

export const DISPLAY = "Lilita One";

loadFont({ family: DISPLAY, url: staticFile("fonts/LilitaOne.woff2") }).catch(() => undefined);

export const C = {
  sky: "#0A0F2A",
  red: "#E0222B",
  redDark: "#A3121A",
  gallos: "#F2851E",
  gallosDark: "#B85A08",
  gold: "#FFD23F",
  green: "#3BD16F",
  white: "#FFFFFF",
  ink: "#101426",
  panel: "#151A33",
};

/** Equipos solo por colores: FC STUAT rojo/blanco, Real Gallos naranja/negro. */
export const KIT = {
  stuat: { shirt: "#D91F26", shorts: "#F4F4F4", socks: "#F4F4F4", num: "#FFFFFF" },
  stuatGk: { shirt: "#F2D43A", shorts: "#1B1B1B", socks: "#1B1B1B", num: "#FFFFFF" },
  gallos: { shirt: "#F28A1E", shorts: "#1C1C22", socks: "#1C1C22", num: "#1C1C22" },
  gallosGk: { shirt: "#2FA35A", shorts: "#14431F", socks: "#14431F", num: "#FFFFFF" },
};

export type Kit = (typeof KIT)[keyof typeof KIT];

export const PLAYERS: Record<number, string> = {
  1: "@David\nAlarcon-k6c",
  2: "@Carlosalejandro\nDominguez-h3t",
  3: "@Jose-g8h5z",
  4: "@lucilarivera\n3502",
  5: "@irmaguadalupe\ncastellanosar5763",
  6: "@Mikeandike2023",
  7: "@Valentino\nTellecheao",
  8: "@AlejandoSantay",
  9: "@saulayuquearaujo\n5998",
  10: "@Dylanalexander\nCortes-k2d",
  11: "@Carlos\nMalagueño-w8s",
};
