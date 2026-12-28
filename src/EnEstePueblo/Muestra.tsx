import { AbsoluteFill, random, staticFile } from "remotion";
import { loadFont } from "@remotion/fonts";
import { Personaje } from "./Personaje";

const FONT = "EnEstePueblo Lilita";
loadFont({ family: FONT, url: staticFile("fonts/LilitaOne.woff2") });

const INK = "#1d1216";

const outlined = (size: number, color: string): React.CSSProperties => ({
  fontFamily: FONT,
  fontSize: size,
  color,
  WebkitTextStroke: `${size * 0.2}px ${INK}`,
  paintOrder: "stroke fill",
  textAlign: "center",
  lineHeight: 1.08,
});

// Cuadro fijo del episodio 1 para aprobar personaje y estilo.
export const Muestra: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: "#1b2147" }}>
    <svg viewBox="0 0 1080 1920" width={1080} height={1920}>
      <defs>
        <radialGradient id="luz">
          <stop offset="0" stopColor="#7f9bff" stopOpacity={0.6} />
          <stop offset="1" stopColor="#7f9bff" stopOpacity={0} />
        </radialGradient>
      </defs>
      <path
        d="M 0 900 L 210 560 L 380 800 L 600 480 L 850 790 L 980 640 L 1080 780 V 1500 H 0 Z"
        fill="#2b3568"
      />
      <path
        d="M 210 560 L 148 660 L 200 640 L 240 676 L 282 662 Z"
        fill="#dfe8ff"
      />
      <path
        d="M 600 480 L 520 596 L 580 580 L 626 620 L 696 599 Z"
        fill="#dfe8ff"
      />

      {/* el edificio de catorce pisos */}
      <g stroke={INK} strokeWidth={12}>
        <rect x={130} y={440} width={820} height={1010} fill="#d9896a" />
        <rect x={112} y={414} width={856} height={44} rx={10} fill="#f4f7ff" />
      </g>
      {Array.from({ length: 14 }, (_, row) =>
        Array.from({ length: 10 }, (__, col) => (
          <rect
            key={`${row}-${col}`}
            x={166 + col * 77}
            y={482 + row * 67}
            width={52}
            height={40}
            rx={5}
            fill={random(`v${row}-${col}`) > 0.42 ? "#ffe07a" : "#3b3a63"}
            stroke={INK}
            strokeWidth={6}
          />
        )),
      )}

      <path
        d="M 0 1440 Q 270 1390 540 1430 T 1080 1420 V 1920 H 0 Z"
        fill="#e8eeff"
        stroke={INK}
        strokeWidth={12}
      />
      <circle cx={540} cy={1000} r={620} fill="url(#luz)" />
      {Array.from({ length: 70 }, (_, i) => (
        <circle
          key={i}
          cx={random(`x${i}`) * 1080}
          cy={random(`y${i}`) * 1920}
          r={4 + random(`r${i}`) * 7}
          fill="#fff"
          opacity={0.8}
        />
      ))}
      <ellipse cx={540} cy={1580} rx={210} ry={30} fill="#b4c0e6" />
      <g transform="translate(540 960)">
        <Personaje />
      </g>
    </svg>
    <div
      style={{
        position: "absolute",
        top: 180,
        width: "100%",
        ...outlined(104, "#ffc933"),
      }}
    >
      EN ESTE PUEBLO...
    </div>
    <div
      style={{
        position: "absolute",
        top: 1330,
        width: "100%",
        ...outlined(112, "#fff"),
      }}
    >
      CASI TODOS VIVEN
    </div>
  </AbsoluteFill>
);
