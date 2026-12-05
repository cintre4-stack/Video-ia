import React from "react";
import { AbsoluteFill } from "remotion";
import { Blocky } from "../ReelPueblo/Blocky";
import { Heart } from "../ReelPueblo/Overlay";
import { C, font } from "../ReelPueblo/theme";
import { Stage3D } from "../ReelPueblo/three";
import { Bush, Fence } from "../ReelPisos/Decor";
import { Tower } from "../ReelPisos/Props";
import { Plaza } from "../ReelPueblo/Town";

export const CHANNEL_NAME = ["PUEBLO", "BLOQUE"];

const outline = (size: number, stroke: number): React.CSSProperties => ({
  fontFamily: font,
  fontWeight: 900,
  fontSize: size,
  lineHeight: 0.92,
  color: "#FFFFFF",
  WebkitTextStroke: `${stroke}px #18161A`,
  paintOrder: "stroke fill",
  letterSpacing: "-0.01em",
  textShadow: `0 ${size * 0.05}px 0 rgba(0,0,0,0.3)`,
  whiteSpace: "nowrap",
});

/** The little scene: a tall house, a blocky neighbour waving, a hedge. */
const Scene: React.FC = () => (
  <Stage3D cam={{ x: 0, y: -380, z: 0, yaw: -16, pitch: 6, dist: 2900, lens: 1500 }}>
    <Plaza w={9000} d={7000} />
    <Tower x={-60} z={-300} floors={6} wall="#F6D7A8" roof={C.roofRed} door="#3F6FB0" w={340} d={300} />
    <Tower x={-480} z={-250} floors={3} wall={C.wallBlue} roof={C.roofBlue} w={280} d={260} />
    <Tower x={400} z={-250} floors={4} wall={C.wallPink} roof={C.roofGreen} w={280} d={260} />
    <Fence x={-60} z={-110} w={280} />
    <Bush x={-250} z={-90} flowers="#F5A3C7" />
    <Bush x={190} z={-90} flowers="#FFD447" />
    <Blocky
      x={230}
      z={60}
      ry={-18}
      look={{ shirt: "#D9534F", pants: C.denim, hat: "cap", hatColor: "#2F5DA8", hair: "short", hairColor: "#4A3020" }}
      face="grin"
      pose={{ liftR: 150, armL: 0 }}
    />
  </Stage3D>
);

/** Square profile picture (works as a circle crop). */
export const LogoAvatar: React.FC = () => (
  <AbsoluteFill style={{ background: "linear-gradient(to bottom, #7FBDF0 0%, #BFE0F7 55%, #E8F3F8 100%)", overflow: "hidden" }}>
    <div style={{ position: "absolute", left: 90, top: 150, width: 380, height: 120, borderRadius: 120, background: "#fff", opacity: 0.95 }} />
    <div style={{ position: "absolute", left: 640, top: 110, width: 330, height: 104, borderRadius: 120, background: "#fff", opacity: 0.95 }} />
    <AbsoluteFill style={{ transform: "translateY(-120px)" }}>
      <Scene />
    </AbsoluteFill>
    {/* floating counter, the channel's signature */}
    <div style={{ position: "absolute", left: 690, top: 190, transform: "rotate(6deg)" }}>
      <div style={outline(100, 15)}>+1</div>
      <Heart size={48} style={{ position: "absolute", right: -42, top: -26 }} />
    </div>
    <div style={{ position: "absolute", left: 0, right: 0, bottom: 150, textAlign: "center" }}>
      <div style={outline(124, 20)}>{CHANNEL_NAME[0]}</div>
      <div style={{ ...outline(124, 20), color: "#FFE15A" }}>{CHANNEL_NAME[1]}</div>
    </div>
  </AbsoluteFill>
);

/** Wide wordmark for banners / video intros (transparent-friendly, no background scene). */
export const LogoWordmark: React.FC = () => (
  <AbsoluteFill style={{ background: "linear-gradient(to bottom, #7FBDF0, #E8F3F8)", justifyContent: "center", alignItems: "center", flexDirection: "row", gap: 60 }}>
    <div style={{ width: 520, height: 520, position: "relative", overflow: "hidden", borderRadius: 60, background: "linear-gradient(to bottom, #7FBDF0, #E8F3F8)", boxShadow: "0 0 0 10px #18161A" }}>
      <AbsoluteFill style={{ transform: "scale(0.62) translate(-10px, 30px)" }}>
        <Scene />
      </AbsoluteFill>
    </div>
    <div>
      <div style={outline(250, 32)}>{CHANNEL_NAME[0]}</div>
      <div style={{ ...outline(250, 32), color: "#FFE15A" }}>{CHANNEL_NAME[1]}</div>
    </div>
  </AbsoluteFill>
);
