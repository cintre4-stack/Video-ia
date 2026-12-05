import React from "react";
import { useCurrentFrame } from "remotion";
import { C, OUTLINE } from "./theme";

export type Mood = "neutral" | "happy" | "sad" | "surprised" | "angry" | "thinking" | "scared";
export type Gesture = "idle" | "point" | "armsUp" | "phone" | "case" | "run" | "fist" | "shrug";

export type MunecoProps = {
  x: number;
  /** baseline of the feet */
  y: number;
  scale?: number;
  facing?: "left" | "right";
  mood?: Mood;
  gesture?: Gesture;
  jacket: string;
  shirt: string;
  pants?: string;
  stripes?: boolean;
  hair?: "slick" | "messy" | "none";
  hairColor?: string;
  glasses?: boolean;
  shades?: boolean;
  talking?: boolean;
  phase?: number;
  /** silhouette mode: all shapes ink-colored (villains, the boss) */
  shadow?: string;
  eyeColor?: string;
};

const ink = C.ink;
const W = OUTLINE;

/**
 * Muñeco cabezón original: cabeza blanca circular (~40% del alto), torso cápsula,
 * extremidades de línea curva y zapatos ovalados. Caja local 400x620, pies en y=600.
 */
export const Muneco: React.FC<MunecoProps> = ({
  x,
  y,
  scale = 1,
  facing = "right",
  mood = "neutral",
  gesture = "idle",
  jacket,
  shirt,
  pants = "#2b2d42",
  stripes,
  hair = "slick",
  hairColor = "#24160f",
  glasses,
  shades,
  talking,
  phase = 0,
  shadow,
  eyeColor,
}) => {
  const f = useCurrentFrame() + phase;
  const run = gesture === "run";
  const bounce = run ? Math.abs(Math.sin(f * 0.45)) * -22 : Math.sin(f * 0.12) * 5;
  const blink = f % 90 < 4;
  const mouthOpen = talking ? (Math.sin(f * 0.9) + 1) / 2 : 0;

  const fill = (c: string) => shadow ?? c;
  const stroke = shadow ? "none" : ink;
  const headFill = shadow ?? "#ffffff";

  // Arms: shoulder -> hand, with a control point for the curve.
  const wave = Math.sin(f * 0.25);
  type Arm = { hx: number; hy: number; cx: number; cy: number };
  const armsFor = (): [Arm, Arm] => {
    switch (gesture) {
      case "point":
        return [
          { hx: 110, hy: 470, cx: 120, cy: 420 },
          { hx: 380, hy: 300 + wave * 8, cx: 330, cy: 330 },
        ];
      case "armsUp":
        return [
          { hx: 60, hy: 200 + wave * 14, cx: 90, cy: 300 },
          { hx: 340, hy: 200 - wave * 14, cx: 310, cy: 300 },
        ];
      case "phone":
        return [
          { hx: 110, hy: 470, cx: 120, cy: 420 },
          { hx: 350, hy: 205, cx: 370, cy: 310 },
        ];
      case "case":
        return [
          { hx: 100, hy: 470, cx: 110, cy: 410 },
          { hx: 300, hy: 500, cx: 310, cy: 420 },
        ];
      case "run":
        return [
          { hx: 110 + wave * 40, hy: 440, cx: 100, cy: 380 },
          { hx: 290 - wave * 40, hy: 440, cx: 300, cy: 380 },
        ];
      case "fist":
        return [
          { hx: 110, hy: 470, cx: 120, cy: 420 },
          { hx: 330, hy: 230 + Math.abs(wave) * -20, cx: 340, cy: 330 },
        ];
      case "shrug":
        return [
          { hx: 50, hy: 330 + wave * 6, cx: 90, cy: 400 },
          { hx: 350, hy: 330 - wave * 6, cx: 310, cy: 400 },
        ];
      default:
        return [
          { hx: 115, hy: 480 + wave * 4, cx: 110, cy: 410 },
          { hx: 285, hy: 480 - wave * 4, cx: 290, cy: 410 },
        ];
    }
  };
  const [la, ra] = armsFor();

  // Legs
  const step = run ? Math.sin(f * 0.45) * 40 : 0;
  const legs = [
    { hip: 170, foot: 160 - step },
    { hip: 230, foot: 240 + step },
  ];

  const brows = (() => {
    switch (mood) {
      case "angry":
        return [
          [130, 105, 180, 128],
          [270, 105, 220, 128],
        ];
      case "sad":
      case "scared":
        return [
          [135, 125, 180, 108],
          [265, 125, 220, 108],
        ];
      case "surprised":
        return [
          [135, 92, 180, 86],
          [265, 92, 220, 86],
        ];
      case "thinking":
        return [
          [135, 112, 180, 112],
          [265, 98, 220, 108],
        ];
      default:
        return [
          [135, 108, 180, 102],
          [265, 108, 220, 102],
        ];
    }
  })();

  const eyeRy = mood === "surprised" || mood === "scared" ? 26 : 21;
  const mouth = (() => {
    if (talking && mouthOpen > 0.25) {
      return <ellipse cx={200} cy={212} rx={22} ry={6 + mouthOpen * 14} fill="#7a1d2b" stroke={stroke} strokeWidth={6} />;
    }
    switch (mood) {
      case "happy":
        return <path d="M165 200 Q200 240 235 200" fill="#7a1d2b" stroke={stroke} strokeWidth={7} strokeLinejoin="round" />;
      case "sad":
        return <path d="M170 222 Q200 196 230 222" fill="none" stroke={stroke} strokeWidth={7} strokeLinecap="round" />;
      case "surprised":
      case "scared":
        return <ellipse cx={200} cy={214} rx={18} ry={24} fill="#7a1d2b" stroke={stroke} strokeWidth={7} />;
      case "angry":
        return <path d="M168 220 Q200 204 232 220" fill="none" stroke={stroke} strokeWidth={8} strokeLinecap="round" />;
      case "thinking":
        return <path d="M180 212 L225 206" fill="none" stroke={stroke} strokeWidth={7} strokeLinecap="round" />;
      default:
        return <path d="M175 208 Q200 222 225 208" fill="none" stroke={stroke} strokeWidth={7} strokeLinecap="round" />;
    }
  })();

  const flip = facing === "left" ? -1 : 1;

  return (
    <g transform={`translate(${x} ${y + bounce * scale}) scale(${scale * flip} ${scale}) translate(-200 -600)`}>
      {/* ground shadow */}
      <ellipse cx={200} cy={604 - bounce} rx={120} ry={16} fill="rgba(0,0,0,0.28)" />
      {/* legs */}
      {legs.map((l, i) => (
        <g key={i}>
          <path
            d={`M${l.hip} 440 Q${(l.hip + l.foot) / 2 + (i ? 12 : -12)} 520 ${l.foot} 580`}
            fill="none"
            stroke={shadow ?? ink}
            strokeWidth={22}
            strokeLinecap="round"
          />
          <path
            d={`M${l.hip} 440 Q${(l.hip + l.foot) / 2 + (i ? 12 : -12)} 520 ${l.foot} 580`}
            fill="none"
            stroke={fill(pants)}
            strokeWidth={shadow ? 22 : 8}
            strokeLinecap="round"
          />
          <ellipse cx={l.foot + 14} cy={588} rx={36} ry={18} fill={fill("#ffffff")} stroke={stroke} strokeWidth={W} />
        </g>
      ))}
      {/* back arm */}
      <path d={`M150 330 Q${la.cx} ${la.cy} ${la.hx} ${la.hy}`} fill="none" stroke={shadow ?? ink} strokeWidth={14} strokeLinecap="round" />
      <circle cx={la.hx} cy={la.hy} r={16} fill={fill("#ffffff")} stroke={stroke} strokeWidth={7} />
      {/* torso capsule */}
      <rect x={130} y={290} width={140} height={170} rx={60} fill={fill(jacket)} stroke={stroke} strokeWidth={W} />
      {!shadow && (
        <>
          <path d="M178 296 L200 380 L222 296 Z" fill={shirt} stroke={ink} strokeWidth={6} strokeLinejoin="round" />
          {stripes && [330, 370, 410, 445].map((sy) => (
            <path key={sy} d={`M136 ${sy} L264 ${sy}`} stroke={ink} strokeWidth={10} opacity={0.75} />
          ))}
          <path d="M200 380 L200 452" stroke={ink} strokeWidth={5} opacity={0.5} />
        </>
      )}
      {/* front arm */}
      <path d={`M250 330 Q${ra.cx} ${ra.cy} ${ra.hx} ${ra.hy}`} fill="none" stroke={shadow ?? ink} strokeWidth={14} strokeLinecap="round" />
      {gesture === "case" && (
        <g transform={`translate(${ra.hx - 55} ${ra.hy})`}>
          <rect x={0} y={0} width={120} height={84} rx={10} fill={fill("#6b4a2f")} stroke={stroke} strokeWidth={W} />
          <rect x={40} y={-16} width={40} height={18} rx={6} fill="none" stroke={shadow ?? ink} strokeWidth={8} />
          <rect x={0} y={34} width={120} height={8} fill={shadow ?? "#caa35a"} />
        </g>
      )}
      {gesture === "phone" && (
        <rect x={ra.hx - 18} y={ra.hy - 70} width={36} height={92} rx={14} fill={fill("#e94f37")} stroke={stroke} strokeWidth={7} />
      )}
      <circle cx={ra.hx} cy={ra.hy} r={16} fill={fill("#ffffff")} stroke={stroke} strokeWidth={7} />
      {/* head */}
      <circle cx={200} cy={160} r={132} fill={headFill} stroke={stroke} strokeWidth={W} />
      {hair === "slick" && (
        <path
          d="M72 150 Q70 40 200 30 Q330 36 330 140 Q300 80 220 78 Q150 76 120 110 Q96 126 72 150 Z"
          fill={fill(hairColor)}
          stroke={stroke}
          strokeWidth={W}
          strokeLinejoin="round"
        />
      )}
      {hair === "messy" && (
        <path
          d="M76 150 Q50 100 90 70 Q90 30 140 36 Q170 6 210 26 Q250 6 280 36 Q330 40 322 90 Q350 120 324 150 Q300 100 250 96 Q200 80 150 100 Q100 104 76 150 Z"
          fill={fill(hairColor)}
          stroke={stroke}
          strokeWidth={W}
          strokeLinejoin="round"
        />
      )}
      {shadow ? (
        <>
          <ellipse cx={160} cy={160} rx={18} ry={10} fill={eyeColor ?? C.red} />
          <ellipse cx={240} cy={160} rx={18} ry={10} fill={eyeColor ?? C.red} />
        </>
      ) : (
        <>
          {/* eyes */}
          {shades ? (
            <g>
              <path d="M118 140 L282 140 L272 186 Q240 196 214 176 L186 176 Q160 196 128 186 Z" fill={ink} />
              <path d="M140 150 L170 150" stroke="#9ff" strokeWidth={6} strokeLinecap="round" opacity={0.7} />
            </g>
          ) : (
            <>
              {[158, 242].map((ex) =>
                blink ? (
                  <path key={ex} d={`M${ex - 16} 160 L${ex + 16} 160`} stroke={ink} strokeWidth={7} strokeLinecap="round" />
                ) : (
                  <ellipse key={ex} cx={ex} cy={158} rx={15} ry={eyeRy} fill={ink} />
                ),
              )}
              {!blink && [158, 242].map((ex) => <circle key={`h${ex}`} cx={ex + 5} cy={148} r={5} fill="#fff" />)}
              {brows.map(([x1, y1, x2, y2], i) => (
                <path key={i} d={`M${x1} ${y1} L${x2} ${y2}`} stroke={ink} strokeWidth={9} strokeLinecap="round" />
              ))}
              {glasses && (
                <g fill="none" stroke={ink} strokeWidth={6}>
                  <circle cx={158} cy={158} r={34} />
                  <circle cx={242} cy={158} r={34} />
                  <path d="M192 156 L208 156" />
                </g>
              )}
            </>
          )}
          {mouth}
          {(mood === "scared" || mood === "sad") && (
            <path d="M296 110 Q306 130 296 140 Q286 130 296 110 Z" fill="#7fd3ff" stroke={ink} strokeWidth={4} />
          )}
        </>
      )}
    </g>
  );
};
