import { K } from "../ReelAnfield/Players";
import { SKIN } from "../Reel9320/theme";
import type { Look } from "./BlockAvatar";
import type { Kit3D } from "./textures";

const barca = (number?: number): Kit3D => ({
  shirt: K.barcaBlue,
  shirt2: K.barca,
  pattern: "stripes",
  shorts: K.barcaBlue,
  socks: K.barcaBlue,
  number,
  numberColor: "#FFD23F",
});
const pool = (number?: number): Kit3D => ({ shirt: K.pool, shorts: K.pool, socks: K.pool, number });

// Block caricatures: identified by kit colours, numbers and one trait each.
export const B_TRENT: Look = { kit: pool(66), skin: SKIN.medium, hair: "buzz", hairColor: "#111" };
export const B_ORIGI: Look = { kit: pool(27), skin: SKIN.dark, hair: "buzz", hairColor: "#111" };
export const B_POOL_A: Look = { kit: pool(4), skin: SKIN.medium, hair: "short", hairColor: "#111", beard: true };
export const B_POOL_B: Look = { kit: pool(14), skin: SKIN.light, hair: "short", hairColor: "#6B4A2B" };
export const B_BALL_BOY: Look = { kit: { shirt: "#1F2A44", shorts: "#1F2A44", socks: "#1F2A44" }, skin: SKIN.light, hair: "short", hairColor: "#8A5A2B" };
export const B_TER_STEGEN: Look = {
  kit: { shirt: "#F2A900", shorts: "#222", socks: "#F2A900", number: 1, numberColor: "#111" },
  skin: SKIN.light,
  hair: "short",
  hairColor: "#E8C66A",
  gloves: "#F4F4F4",
};
export const B_BARCA_A: Look = { kit: barca(3), skin: SKIN.light, hair: "short", hairColor: "#2B1B10" };
export const B_BARCA_B: Look = { kit: barca(15), skin: SKIN.medium, hair: "buzz", hairColor: "#111" };
export const B_BARCA_C: Look = { kit: barca(5), skin: SKIN.light, hair: "long", hairColor: "#3B2A1A" };
export const B_BARCA_D: Look = { kit: barca(18), skin: SKIN.light, hair: "curly", hairColor: "#3B2A1A", beard: true };

export const HOME_FANS = [K.pool, K.pool, K.pool, "#FFFFFF", K.poolDark, "#F6EB61"];
export const AWAY_FANS = [K.barca, K.barcaBlue, K.barcaBlue, "#FFD23F"];
