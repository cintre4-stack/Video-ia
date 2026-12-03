import React from "react";
import { Easing, interpolate, useCurrentFrame } from "remotion";
import { CASES, type CaseFile, type Note } from "./data";
import { C, display, marker, typewriter } from "./theme";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

/** Hand-drawn marker underline that draws itself. */
const Scribble: React.FC<{
  progress: number;
  width: number;
  color: string;
}> = ({ progress, width, color }) => {
  const len = width * 1.15;
  return (
    <svg
      width={width}
      height={26}
      style={{ display: "block", marginTop: -6 }}
      viewBox={`0 0 ${width} 26`}
    >
      <path
        d={`M4 16 C ${width * 0.3} 6, ${width * 0.6} 22, ${width - 6} 10`}
        fill="none"
        stroke={color}
        strokeWidth={7}
        strokeLinecap="round"
        strokeDasharray={len}
        strokeDashoffset={len * (1 - progress)}
        opacity={0.85}
      />
    </svg>
  );
};

/**
 * Handwritten notes, revealed one by one with a marker wipe.
 * `starts[i]` is the frame (inside the scene) at which note i is written.
 */
export const Notes: React.FC<{
  notes: Note[];
  starts: number[];
  x: number;
  y: number;
  w: number;
  align: "left" | "right";
}> = ({ notes, starts, x, y, w, align }) => {
  const frame = useCurrentFrame();
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        width: w,
        display: "flex",
        flexDirection: "column",
        gap: 26,
        alignItems: align === "left" ? "flex-start" : "flex-end",
        textAlign: align,
      }}
    >
      {notes.map((note, i) => {
        const p = interpolate(frame, [starts[i], starts[i] + 14], [0, 1], {
          ...clamp,
          easing: Easing.out(Easing.quad),
        });
        const under = interpolate(
          frame,
          [starts[i] + 10, starts[i] + 22],
          [0, 1],
          clamp,
        );
        const size = note.big ? 76 : 56;
        return (
          <div
            key={i}
            style={{ transform: `rotate(${i % 2 ? 1.2 : -1.6}deg)` }}
          >
            <div
              style={{
                fontFamily: marker,
                fontSize: size,
                lineHeight: 1.08,
                color: note.red ? C.red : C.ink,
                clipPath: `inset(-20% ${100 - p * 100}% -20% 0)`,
                textShadow: "0 1px 0 rgba(0,0,0,0.08)",
              }}
            >
              {note.text}
            </div>
            {note.red ? (
              <Scribble
                progress={under}
                width={Math.min(w, note.text.length * size * 0.55)}
                color={C.red}
              />
            ) : null}
          </div>
        );
      })}
    </div>
  );
};

/** Typed index card with the facts of the case ("expediente"). */
export const CaseFileCard: React.FC<{
  file: CaseFile;
  x: number;
  y: number;
}> = ({ file, x, y }) => {
  const frame = useCurrentFrame();
  const drop = interpolate(frame, [0, 16], [0, 1], {
    ...clamp,
    easing: Easing.out(Easing.back(1.4)),
  });
  const rows: [string, string][] = [
    ["PARTIDO", file.match],
    ["RESULTADO", file.score],
    ["FECHA", file.date],
    ["TORNEO", file.comp],
    ["ESTADIO", file.venue],
    ["ÁRBITRO", file.referee],
  ];
  // Typewriter: ~1.6 chars per frame after the card lands.
  let budget = Math.max(0, (frame - 14) * 1.6);
  const W = 780;
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        width: W,
        transform: `translateY(${(1 - drop) * -260}px) rotate(${interpolate(drop, [0, 1], [-9, 2])}deg)`,
        opacity: interpolate(frame, [0, 5], [0, 1], clamp),
      }}
    >
      <div
        style={{
          background: `repeating-linear-gradient(180deg, transparent 0 57px, ${C.cardLine} 57px 59px), ${C.card}`,
          backgroundPosition: "0 82px",
          padding: "26px 34px 34px 64px",
          boxShadow:
            "0 18px 38px rgba(30,25,15,0.3), 0 2px 4px rgba(0,0,0,0.12)",
          position: "relative",
        }}
      >
        <div
          style={{
            position: "absolute",
            left: 44,
            top: 0,
            bottom: 0,
            width: 2,
            background: "#E69A9A",
          }}
        />
        <div
          style={{
            fontFamily: typewriter,
            fontSize: 40,
            color: C.red,
            letterSpacing: 2,
            height: 56,
          }}
        >
          EXPEDIENTE Nº {file.n}
        </div>
        {rows.map(([k, v]) => {
          const line = `${k}: ${v}`;
          const shown = line.slice(0, Math.floor(budget));
          budget -= line.length;
          return (
            <div
              key={k}
              style={{
                fontFamily: typewriter,
                fontSize: 29,
                color: C.ink,
                minHeight: 59,
                lineHeight: "59px",
              }}
            >
              <span style={{ color: C.inkSoft }}>
                {shown.slice(0, k.length + 1)}
              </span>
              {shown.slice(k.length + 1)}
            </div>
          );
        })}
      </div>
      <div
        style={{
          position: "absolute",
          left: -20,
          top: -215,
          fontFamily: marker,
          fontSize: 170,
          color: C.red,
          transform: "rotate(-7deg)",
          opacity: interpolate(frame, [10, 18], [0, 1], clamp),
          textShadow: "2px 3px 0 rgba(0,0,0,0.08)",
        }}
      >
        #{file.n}
      </div>
      <div
        style={{
          position: "absolute",
          left: W / 2 - 90,
          top: -22,
          width: 180,
          height: 48,
          background: C.tape,
          transform: "rotate(-3deg)",
          boxShadow: "0 1px 3px rgba(0,0,0,0.12)",
        }}
      />
    </div>
  );
};

/** Red rubber stamp that slams onto the page. */
export const Stamp: React.FC<{
  text: string;
  x: number;
  y: number;
  rotate?: number;
  settled?: boolean;
}> = ({ text, x, y, rotate = -12, settled = false }) => {
  const current = useCurrentFrame();
  const frame = settled ? 30 : current;
  const s = interpolate(frame, [0, 7], [2.6, 1], {
    ...clamp,
    easing: Easing.in(Easing.quad),
  });
  const o = interpolate(frame, [0, 5], [0, 0.92], clamp);
  const shake = frame >= 7 && frame < 13 ? Math.sin(frame * 9) * 6 : 0;
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        transform: `translate(-50%, -50%) translate(${shake}px, ${-shake}px) rotate(${rotate}deg) scale(${s})`,
        opacity: o,
        border: `10px solid ${C.red}`,
        outline: `4px solid ${C.red}`,
        outlineOffset: 8,
        padding: "8px 34px",
        fontFamily: display,
        fontSize: 108,
        letterSpacing: 4,
        color: C.red,
        whiteSpace: "nowrap",
        mixBlendMode: "multiply",
        // Worn ink.
        maskImage:
          "repeating-radial-gradient(circle at 30% 40%, #000 0 3px, rgba(0,0,0,0.75) 3px 4px), linear-gradient(#000, #000)",
        maskComposite: "intersect",
      }}
    >
      {text}
    </div>
  );
};

/** Top bar: which case we are in, and progress through the 8. */
export const Hud: React.FC<{ n: number }> = ({ n }) => {
  const c = CASES[n - 1];
  return (
    <div
      style={{
        position: "absolute",
        left: 60,
        top: 40,
        display: "flex",
        alignItems: "center",
        gap: 26,
      }}
    >
      <div style={{ display: "flex", gap: 10 }}>
        {CASES.map((k) => (
          <div
            key={k.n}
            style={{
              width: 22,
              height: 22,
              borderRadius: 11,
              border: `3px solid ${C.ink}`,
              background: k.n < n ? C.ink : k.n === n ? C.red : "transparent",
              borderColor: k.n === n ? C.red : C.ink,
              opacity: 0.85,
            }}
          />
        ))}
      </div>
      <div
        style={{
          fontFamily: typewriter,
          fontSize: 30,
          color: C.ink,
          opacity: 0.85,
        }}
      >
        EXPEDIENTE {n}/8 · {c.match.toUpperCase()} · {c.date.split(" ").pop()}
      </div>
    </div>
  );
};

/** Big title for the intro. */
export const TitleBlock: React.FC<{ x: number; y: number }> = ({ x, y }) => {
  const frame = useCurrentFrame();
  const a = interpolate(frame, [4, 18], [0, 1], {
    ...clamp,
    easing: Easing.out(Easing.back(1.6)),
  });
  const b = interpolate(frame, [16, 30], [0, 1], clamp);
  const c = interpolate(frame, [30, 44], [0, 1], clamp);
  return (
    <div style={{ position: "absolute", left: x, top: y, width: 760 }}>
      <div
        style={{
          fontFamily: typewriter,
          fontSize: 40,
          color: C.inkSoft,
          opacity: b,
          letterSpacing: 3,
        }}
      >
        LAS
      </div>
      <div
        style={{
          fontFamily: marker,
          fontSize: 300,
          lineHeight: 0.9,
          color: C.red,
          transform: `scale(${a}) rotate(-4deg)`,
          transformOrigin: "left center",
        }}
      >
        8
      </div>
      <div
        style={{
          fontFamily: marker,
          fontSize: 70,
          lineHeight: 1.05,
          color: C.ink,
          clipPath: `inset(0 ${100 - b * 100}% 0 0)`,
        }}
      >
        MAYORES POLÉMICAS ARBITRALES
      </div>
      <div
        style={{
          fontFamily: typewriter,
          fontSize: 40,
          color: C.inkSoft,
          marginTop: 18,
          opacity: c,
        }}
      >
        de la historia del fútbol
      </div>
    </div>
  );
};

/** YouTube end screen: empty, labelled areas for the end-screen elements. */
export const EndScreen: React.FC = () => {
  const frame = useCurrentFrame();
  const o = interpolate(frame, [0, 15], [0, 1], clamp);
  const box: React.CSSProperties = {
    position: "absolute",
    border: `6px dashed ${C.ink}`,
    opacity: 0.55,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontFamily: typewriter,
    fontSize: 34,
    color: C.ink,
  };
  return (
    <div style={{ position: "absolute", inset: 0, opacity: o }}>
      <div
        style={{
          position: "absolute",
          top: 110,
          width: "100%",
          textAlign: "center",
          fontFamily: marker,
          fontSize: 96,
          color: C.ink,
        }}
      >
        ¿Quieres más <span style={{ color: C.red }}>expedientes</span>?
      </div>
      <div style={{ ...box, left: 200, top: 360, width: 880, height: 495 }}>
        [ VIDEO RECOMENDADO ]
      </div>
      <div
        style={{
          ...box,
          left: 1270,
          top: 430,
          width: 360,
          height: 360,
          borderRadius: 180,
        }}
      >
        [ SUSCRÍBETE ]
      </div>
    </div>
  );
};

/** Big handwritten line between cases ("puente"), centred on the paper. */
export const BridgeText: React.FC<{ text: string }> = ({ text }) => {
  const frame = useCurrentFrame();
  const p = interpolate(frame, [6, 30], [0, 1], {
    ...clamp,
    easing: Easing.out(Easing.quad),
  });
  const u = interpolate(frame, [28, 44], [0, 1], clamp);
  const arrow = interpolate(frame, [40, 52], [0, 1], clamp);
  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        transform: "rotate(-2deg)",
      }}
    >
      <div
        style={{
          fontFamily: marker,
          fontSize: 120,
          color: C.ink,
          textAlign: "center",
          maxWidth: 1500,
          lineHeight: 1.1,
          clipPath: `inset(-20% ${100 - p * 100}% -20% 0)`,
        }}
      >
        {text}
      </div>
      <Scribble progress={u} width={900} color={C.red} />
      <svg
        width={220}
        height={90}
        viewBox="0 0 220 90"
        style={{
          marginTop: 16,
          opacity: arrow,
          transform: `translateX(${(1 - arrow) * -60}px)`,
        }}
      >
        <path
          d="M10 50 C 70 38, 130 58, 190 44 M 150 14 L 196 44 L 152 76"
          fill="none"
          stroke={C.red}
          strokeWidth={10}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </div>
  );
};
