import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import { TapedMedia } from "./Media";
import { Stamp } from "./Overlays";
import { C, marker } from "./theme";
import "./theme";

/** YouTube thumbnail (1280x720). Render with: npx remotion still Polemicas-Miniatura out/miniatura.png */
export const Thumbnail: React.FC = () => (
  <AbsoluteFill style={{ overflow: "hidden" }}>
    <Img
      src={staticFile("polemicas/_ui/papel.jpg")}
      style={{ width: 1280, height: 720, objectFit: "cover" }}
    />
    <TapedMedia
      slot="mini-2"
      x={1060}
      y={540}
      w={400}
      h={250}
      rotate={5}
      frames={1}
      settled
    />
    <TapedMedia
      slot="mini-1"
      x={870}
      y={300}
      w={700}
      h={430}
      rotate={-3}
      frames={1}
      settled
    />
    <div
      style={{
        position: "absolute",
        left: 36,
        top: 60,
        width: 560,
        transform: "rotate(-4deg)",
      }}
    >
      <div
        style={{
          fontFamily: marker,
          fontSize: 150,
          lineHeight: 0.95,
          color: C.red,
          whiteSpace: "nowrap",
          textShadow: "4px 5px 0 rgba(0,0,0,0.15)",
        }}
      >
        8 ROBOS
      </div>
      <div
        style={{
          fontFamily: marker,
          fontSize: 72,
          lineHeight: 1.05,
          color: C.ink,
          marginTop: 24,
        }}
      >
        QUE EL FÚTBOL NO OLVIDA
      </div>
    </div>
    <Stamp text="¿ROBO?" x={760} y={600} rotate={-12} settled />
  </AbsoluteFill>
);
