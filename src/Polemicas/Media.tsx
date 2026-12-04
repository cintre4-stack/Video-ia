import { Video } from "@remotion/media";
import React from "react";
import {
  Img,
  interpolate,
  Easing,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { CASES, SLOTS, type SlotId } from "./data";
import { MEDIA } from "./media.generated";
import { C, typewriter, marker } from "./theme";

/** Volume of the clips' own sound, under the narration. */
const CLIP_VOLUME = 0.12;

const Tape: React.FC<{ style: React.CSSProperties }> = ({ style }) => (
  <div
    style={{
      position: "absolute",
      width: 170,
      height: 46,
      background: C.tape,
      boxShadow: "0 1px 3px rgba(0,0,0,0.12)",
      // Torn ends.
      clipPath:
        "polygon(2% 8%, 6% 0, 12% 10%, 18% 2%, 82% 4%, 88% 0, 94% 9%, 100% 3%, 98% 92%, 93% 100%, 87% 90%, 80% 98%, 20% 96%, 13% 100%, 7% 91%, 0 97%)",
      ...style,
    }}
  />
);

/** Empty slot: tells the editor exactly which clip/photo goes here. */
const Placeholder: React.FC<{ slot: SlotId }> = ({ slot }) => {
  const info = SLOTS[slot];
  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        background: `repeating-linear-gradient(135deg, ${C.hatch} 0 18px, #EFECE4 18px 36px)`,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        gap: 18,
        padding: 60,
        textAlign: "center",
        color: C.inkSoft,
      }}
    >
      <div style={{ fontFamily: marker, fontSize: 54, color: C.red }}>
        {info.kind === "clip" ? "▶ CLIP" : "◼ FOTO"}
      </div>
      <div
        style={{
          fontFamily: typewriter,
          fontSize: 34,
          color: C.ink,
          lineHeight: 1.25,
        }}
      >
        {info.hint}
      </div>
      <div style={{ fontFamily: typewriter, fontSize: 24, opacity: 0.75 }}>
        public/polemicas/{slot}.mp4 / .jpg
      </div>
    </div>
  );
};

/** Set SHOW_PLACEHOLDERS to true to see the editor's hatched "put X here" boxes instead of headline cards. */
const SHOW_PLACEHOLDERS = false;

/**
 * Moments with no real photo: a newspaper headline that says exactly what the narration says,
 * instead of an unrelated picture. [kicker, headline]
 */
const HEADLINES: Partial<Record<string, [string, string]>> = {
  "c1-essien": ["MINUTO 9", "ESSIEN: 1-0"],
  "c1-ovrebo": ["EL ÁRBITRO", "TOM HENNING ØVREBØ"],
  "c1-penaltis": ["CHELSEA RECLAMA", "4 PENALTIS SIN PITAR"],
  "c2-totti": ["MINUTO 103", "TOTTI, EXPULSADO POR «SIMULAR»"],
  "c2-tommasi": ["GOL DE ORO DE TOMMASI", "ANULADO"],
  "c3-arbitro": ["EL ÁRBITRO", "GAMAL AL-GHANDOUR"],
  "c3-baraja": ["GOL DE BARAJA", "ANULADO"],
  "c3-penaltis": ["TANDA DE PENALTIS", "ESPAÑA, ELIMINADA"],
  "c4-arbitro": ["ÁRBITRO: ALÍ BIN NASSER", "GOL VÁLIDO"],
  "c5-repeticion": ["EL BALÓN BOTÓ DENTRO", "NO HAY GOL"],
  "c5-tecnologia": ["DOS AÑOS DESPUÉS", "LLEGA LA TECNOLOGÍA DE GOL"],
  "c7-knysna": ["5 MILLONES € A IRLANDA", "FRANCIA: MOTÍN Y ELIMINADA"],
  "c8-copa": ["3-2 Y 4-2", "INGLATERRA, CAMPEONA DEL MUNDO"],
};

const Clipping: React.FC<{ slot: SlotId }> = ({ slot }) => {
  const m = /^c(\d)-/.exec(slot);
  const c = m ? CASES[Number(m[1]) - 1] : null;
  const [kicker, headline] = HEADLINES[slot] ?? [
    c ? c.date.toUpperCase() : "",
    c ? c.match.toUpperCase() : "¿ROBO?",
  ];
  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        background: "#F4F0E6",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        gap: 26,
        padding: 70,
        textAlign: "center",
        color: C.ink,
      }}
    >
      {c ? (
        <div
          style={{
            fontFamily: typewriter,
            fontSize: 28,
            opacity: 0.6,
            borderBottom: `3px double ${C.ink}`,
            paddingBottom: 12,
            width: "100%",
          }}
        >
          {c.match.toUpperCase()} · {c.date.slice(-4)}
        </div>
      ) : null}
      <div style={{ fontFamily: typewriter, fontSize: 40, color: C.red }}>
        {kicker}
      </div>
      <div style={{ fontFamily: marker, fontSize: 92, lineHeight: 1.05 }}>
        {headline}
      </div>
    </div>
  );
};

const Content: React.FC<{ slot: SlotId; frames: number }> = ({
  slot,
  frames,
}) => {
  const frame = useCurrentFrame();
  const file = MEDIA[slot];
  if (!file)
    return SHOW_PLACEHOLDERS ? <Placeholder slot={slot} /> : <Clipping slot={slot} />;
  const style: React.CSSProperties = {
    position: "absolute",
    inset: 0,
    width: "100%",
    height: "100%",
    objectFit: "cover",
  };
  if (file.type === "video") {
    return (
      <Video
        src={staticFile(file.src)}
        loop
        volume={CLIP_VOLUME}
        objectFit="cover"
        style={style}
      />
    );
  }
  // Slow Ken Burns on photos.
  const zoom = interpolate(frame, [0, frames], [1.02, 1.12], {
    extrapolateRight: "clamp",
  });
  const pan = interpolate(frame, [0, frames], [-1.5, 1.5], {
    extrapolateRight: "clamp",
  });
  return (
    <Img
      src={staticFile(file.src)}
      style={{ ...style, transform: `scale(${zoom}) translateX(${pan}%)` }}
    />
  );
};

/**
 * A photo/clip taped onto the paper. It drops in (scale + rotation settle) at frame 0
 * of its Sequence; `frames` is how long it stays, for the Ken Burns.
 */
export const TapedMedia: React.FC<{
  slot: SlotId;
  x: number;
  y: number;
  w: number;
  h: number;
  rotate: number;
  frames: number;
  dim?: number;
  /** Skip the drop-in animation (for stills). */
  settled?: boolean;
}> = ({ slot, x, y, w, h, rotate, frames, dim = 0, settled = false }) => {
  const current = useCurrentFrame();
  const frame = settled ? 30 : current;
  const { fps } = useVideoConfig();
  const t = interpolate(frame, [0, 0.45 * fps], [0, 1], {
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.back(1.3)),
  });
  const scale = interpolate(t, [0, 1], [1.12, 1]);
  const rot = interpolate(t, [0, 1], [rotate * 3.2, rotate]);
  const opacity = interpolate(frame, [0, 6], [0, 1], {
    extrapolateRight: "clamp",
  });
  const shadow = interpolate(t, [0, 1], [40, 14]);
  return (
    <div
      style={{
        position: "absolute",
        left: x - w / 2,
        top: y - h / 2,
        width: w,
        height: h,
        transform: `rotate(${rot}deg) scale(${scale})`,
        opacity,
        background: "#fff",
        padding: 14,
        boxShadow: `0 ${shadow * 0.6}px ${shadow * 2}px rgba(30,25,15,0.35), 0 2px 4px rgba(0,0,0,0.15)`,
      }}
    >
      <div
        style={{
          position: "relative",
          width: "100%",
          height: "100%",
          overflow: "hidden",
          background: "#222",
        }}
      >
        <Content slot={slot} frames={frames} />
        {dim > 0 ? (
          <div
            style={{
              position: "absolute",
              inset: 0,
              background: `rgba(246,243,236,${dim})`,
            }}
          />
        ) : null}
      </div>
      <Tape style={{ left: -40, top: -14, transform: "rotate(-32deg)" }} />
      <Tape style={{ right: -40, top: -14, transform: "rotate(30deg)" }} />
      <Tape
        style={{
          right: -36,
          bottom: -12,
          transform: "rotate(-28deg)",
          width: 130,
        }}
      />
    </div>
  );
};
