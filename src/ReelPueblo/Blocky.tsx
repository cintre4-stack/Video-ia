import React from "react";
import { C } from "./theme";
import { Billboard, Box, Floor, G } from "./three";
import { Counter } from "./Overlay";

/**
 * Original blocky toy character: box torso, box limbs with skin-coloured hands,
 * a big soft head with a drawn face. Standing height ≈ 300 units.
 */

export type Expression = "smile" | "happy" | "sad" | "neutral" | "surprised" | "blink" | "grin";

export type Look = {
  shirt: string;
  pants: string;
  skin?: string;
  shoes?: string;
  hair?: "short" | "long" | "bun" | "pigtails" | "sides" | "none";
  hairColor?: string;
  hat?: "chef" | "flatcap" | "bow" | "sunhat" | "cap" | "tophat" | "none";
  hatColor?: string;
  glasses?: boolean;
  mustache?: string;
  blush?: boolean;
  apron?: string;
  brows?: string;
  /** Diagonal sash across the chest, with a word on it. */
  sash?: { color: string; text: string };
};

export type Pose = {
  /** Arm swing forward (+) / back (−), degrees. */
  armL?: number;
  armR?: number;
  /** Arm raise sideways, degrees (positive = up/out for both arms). */
  liftL?: number;
  liftR?: number;
  legL?: number;
  legR?: number;
  headYaw?: number;
  headPitch?: number;
  /** Small vertical bounce of the whole body (walking/breathing). */
  bob?: number;
  /** Lean of the torso, degrees. */
  lean?: number;
  /** 0 = standing, 1 = seated (legs forward). Can be animated in between. */
  sit?: number;
};

const T = { w: 100, h: 100, d: 52 }; // torso
const L = { w: 49, h: 100, d: 50 }; // leg
const A = { w: 46, h: 100, d: 48 }; // arm
const H = { w: 76, h: 70, d: 68 }; // head

/** The face, drawn on the front of the head (viewBox = head front, 76×70). */
const Face: React.FC<{ e: Expression; look: Look }> = ({ e, look }) => {
  const ink = C.ink;
  const eyes = (() => {
    if (e === "happy" || e === "grin")
      return (
        <g stroke={ink} strokeWidth={3.4} fill="none" strokeLinecap="round">
          <path d="M20 33 q6 -7 12 0" />
          <path d="M44 33 q6 -7 12 0" />
        </g>
      );
    if (e === "blink")
      return (
        <g stroke={ink} strokeWidth={3.2} strokeLinecap="round">
          <path d="M20 31 h11" />
          <path d="M45 31 h11" />
        </g>
      );
    const ry = e === "surprised" ? 6 : 5;
    return (
      <g fill={ink}>
        <ellipse cx={26} cy={31} rx={3.6} ry={ry} />
        <ellipse cx={50} cy={31} rx={3.6} ry={ry} />
        <circle cx={27.2} cy={29} r={1.2} fill="#fff" />
        <circle cx={51.2} cy={29} r={1.2} fill="#fff" />
      </g>
    );
  })();
  const brows =
    e === "sad" ? (
      <g stroke={look.brows ?? ink} strokeWidth={3} strokeLinecap="round">
        <path d="M19 22 l11 -4" />
        <path d="M57 22 l-11 -4" />
      </g>
    ) : look.brows ? (
      <g stroke={look.brows} strokeWidth={3.4} strokeLinecap="round">
        <path d="M19 20 l11 -1" />
        <path d="M57 20 l-11 -1" />
      </g>
    ) : null;
  const mouth = (() => {
    switch (e) {
      case "happy":
      case "grin":
        return (
          <g>
            <path d="M27 45 q11 14 22 0 z" fill="#5A1E22" stroke={ink} strokeWidth={2} strokeLinejoin="round" />
            <path d="M32 51 q6 4 12 0 q-6 -4 -12 0z" fill="#E7727E" />
          </g>
        );
      case "sad":
        return <path d="M30 52 q8 -7 16 0" stroke={ink} strokeWidth={3} fill="none" strokeLinecap="round" />;
      case "surprised":
        return <ellipse cx={38} cy={50} rx={4} ry={5} fill="#5A1E22" stroke={ink} strokeWidth={1.8} />;
      case "neutral":
        return <path d="M32 49 h12" stroke={ink} strokeWidth={3} strokeLinecap="round" />;
      default:
        return <path d="M29 46 q9 9 18 0" stroke={ink} strokeWidth={3} fill="none" strokeLinecap="round" />;
    }
  })();
  return (
    <svg viewBox="0 0 76 70" width={H.w} height={H.h} style={{ position: "absolute", inset: 0 }}>
      {look.blush || e === "grin" ? (
        <g fill="#F08A96" opacity={0.55}>
          <ellipse cx={15} cy={42} rx={6} ry={3.5} />
          <ellipse cx={61} cy={42} rx={6} ry={3.5} />
        </g>
      ) : null}
      {eyes}
      {brows}
      {mouth}
      {look.mustache ? (
        <path
          d="M38 42 c-5 -5 -13 -4 -17 2 c4 -1 8 1 10 3 c3 1 5 0 7 -2 c2 2 4 3 7 2 c2 -2 6 -4 10 -3 c-4 -6 -12 -7 -17 -2z"
          fill={look.mustache}
        />
      ) : null}
      {look.glasses ? (
        <g stroke="#3B2A22" strokeWidth={2.6} fill="rgba(255,255,255,0.25)">
          <circle cx={26} cy={31} r={9} />
          <circle cx={50} cy={31} r={9} />
          <path d="M35 31 h6" />
        </g>
      ) : null}
    </svg>
  );
};

const Hair: React.FC<{ look: Look }> = ({ look }) => {
  const c = look.hairColor ?? C.brownDark;
  const top = -H.h / 2;
  switch (look.hair) {
    case "none":
    case undefined:
      return null;
    case "sides":
      // Bald-ish: tufts at the sides and back (older man).
      return (
        <>
          <Box w={10} h={34} d={52} x={-H.w / 2 - 3} y={-2} z={-6} color={c} />
          <Box w={10} h={34} d={52} x={H.w / 2 + 3} y={-2} z={-6} color={c} />
          <Box w={H.w + 6} h={36} d={10} y={-4} z={-H.d / 2 - 4} color={c} />
        </>
      );
    default: {
      const longBack = look.hair === "long";
      return (
        <>
          {/* cap */}
          <Box w={H.w + 8} h={16} d={H.d + 8} y={top - 4} color={c} />
          {/* fringe */}
          <Box w={H.w + 8} h={12} d={12} y={top + 10} z={H.d / 2 - 2} color={c} />
          {/* back */}
          <Box w={H.w + 8} h={longBack ? 104 : 52} d={12} y={longBack ? top + 52 : top + 24} z={-H.d / 2 - 2} color={c} />
          {/* sides */}
          <Box w={10} h={longBack ? 84 : 34} d={H.d} x={-H.w / 2 - 3} y={longBack ? top + 42 : top + 16} color={c} />
          <Box w={10} h={longBack ? 84 : 34} d={H.d} x={H.w / 2 + 3} y={longBack ? top + 42 : top + 16} color={c} />
          {look.hair === "bun" ? <Box w={38} h={34} d={34} y={top - 18} z={-14} color={c} radius={10} /> : null}
          {look.hair === "pigtails" ? (
            <>
              <Box w={22} h={44} d={22} x={-H.w / 2 - 16} y={top + 40} z={-8} color={c} radius={8} />
              <Box w={22} h={44} d={22} x={H.w / 2 + 16} y={top + 40} z={-8} color={c} radius={8} />
            </>
          ) : null}
        </>
      );
    }
  }
};

const Hat: React.FC<{ look: Look }> = ({ look }) => {
  const top = -H.h / 2;
  const c = look.hatColor ?? C.white;
  switch (look.hat) {
    case "chef":
      return (
        <>
          <Box w={H.w + 4} h={40} d={H.d + 4} y={top - 14} color={c} />
          <Box w={H.w + 22} h={34} d={H.d + 20} y={top - 48} color={c} radius={12} />
        </>
      );
    case "flatcap":
      return (
        <>
          <Box w={H.w + 10} h={18} d={H.d + 10} y={top - 6} color={c} />
          <Box w={H.w - 6} h={7} d={26} y={top + 2} z={H.d / 2 + 14} color={c} />
        </>
      );
    case "sunhat":
      return (
        <>
          <Box w={H.w + 6} h={30} d={H.d + 6} y={top - 12} color={c} />
          <Box w={H.w + 70} h={6} d={H.d + 70} y={top + 2} color={c} radius={40} />
        </>
      );
    case "cap":
      return (
        <>
          <Box w={H.w + 8} h={20} d={H.d + 8} y={top - 6} color={c} />
          <Box w={H.w - 4} h={6} d={40} y={top + 4} z={H.d / 2 + 20} color={c} />
        </>
      );
    case "tophat":
      return (
        <>
          <Box w={H.w + 50} h={8} d={H.d + 50} y={top - 2} color={c} radius={30} />
          <Box w={H.w - 4} h={14} d={H.d - 4} y={top - 13} color={look.sash?.color ?? "#C9A23A"} />
          <Box w={H.w - 4} h={70} d={H.d - 4} y={top - 55} color={c} />
        </>
      );
    case "bow":
      return (
        <>
          <Box w={20} h={18} d={14} x={-14} y={top - 8} z={8} color={c} radius={6} />
          <Box w={20} h={18} d={14} x={14} y={top - 8} z={8} color={c} radius={6} />
          <Box w={12} h={12} d={16} y={top - 8} z={8} color={c} />
        </>
      );
    default:
      return null;
  }
};

export const Blocky: React.FC<{
  x?: number;
  z?: number;
  y?: number;
  ry?: number;
  look: Look;
  pose?: Pose;
  face?: Expression;
  counter?: React.ComponentProps<typeof Counter>;
  /** Extra things held in the right hand (rendered at the hand, follows the arm). */
  holdR?: React.ReactNode;
  holdL?: React.ReactNode;
  shadow?: boolean;
  name?: string;
}> = ({ x = 0, y = 0, z = 0, ry = 0, look, pose = {}, face = "smile", counter, holdR, holdL, shadow = true, name }) => {
  const skin = look.skin ?? C.skin;
  const shoes = look.shoes ?? C.brownDark;
  const sit = pose.sit ?? 0;
  const hipY = -L.h + (L.h - 88) * sit;
  const bob = pose.bob ?? 0;
  const legRx = (v?: number) => (v ?? 0) * (1 - sit) + 90 * sit;
  const arm = (side: -1 | 1, swing: number, lift: number, hold?: React.ReactNode) => (
    <G x={side * (T.w / 2 + A.w / 2 + 1)} y={-T.h + 4} rx={swing} rz={-side * lift}>
      <Box w={A.w} h={68} d={A.d} y={30} color={look.shirt} />
      <Box w={A.w - 2} h={32} d={A.d - 2} y={80} color={skin} hide={[]} />
      {hold ? <G y={100}>{hold}</G> : null}
    </G>
  );
  const leg = (side: -1 | 1, rx: number) => (
    <G x={side * (L.w / 2 + 0.5)} rx={rx}>
      <Box w={L.w} h={L.h - 14} d={L.d} y={(L.h - 14) / 2} color={look.pants} />
      <Box w={L.w + 2} h={14} d={L.d + 4} y={L.h - 7} z={1} color={shoes} hide={[]} />
    </G>
  );
  return (
    <G x={x} y={y} z={z} ry={ry} name={name}>
      {shadow ? (
        <Floor
          w={sit > 0.5 ? 170 : 150}
          d={sit > 0.5 ? 150 : 110}
          y={-1}
          z={sit > 0.5 ? 30 : 0}
          style={{ background: "radial-gradient(closest-side, rgba(40,40,70,0.38), rgba(40,40,70,0))" }}
        />
      ) : null}
      <G y={hipY + bob}>
        {leg(-1, legRx(pose.legL))}
        {leg(1, legRx(pose.legR))}
        <G rx={pose.lean ?? 0}>
          <Box w={T.w} h={T.h} d={T.d} y={-T.h / 2} color={look.shirt} />
          {look.apron ? <Box w={T.w - 20} h={T.h - 18} d={4} y={-T.h / 2 + 9} z={T.d / 2 + 2} color={look.apron} /> : null}
          {look.sash ? (
            <G y={-T.h / 2} z={T.d / 2 + 3} rz={-38}>
              <Box
                w={26}
                h={150}
                d={4}
                color={look.sash.color}
                content={{
                  front: (
                    <div
                      style={{
                        position: "absolute",
                        inset: 0,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        writingMode: "vertical-rl",
                        fontFamily: "Nunito, sans-serif",
                        fontWeight: 900,
                        fontSize: 15,
                        color: "#FFFFFF",
                        letterSpacing: 1,
                      }}
                    >
                      {look.sash.text}
                    </div>
                  ),
                }}
              />
            </G>
          ) : null}
          {arm(-1, pose.armL ?? 0, pose.liftL ?? 0, holdL)}
          {arm(1, pose.armR ?? 0, pose.liftR ?? 0, holdR)}
          <G y={-T.h - 4} ry={pose.headYaw ?? 0} rx={pose.headPitch ?? 0}>
            <G y={-H.h / 2}>
              <Box
                w={H.w}
                h={H.h}
                d={H.d}
                color={skin}
                radius={14}
                content={{ front: <Face e={face} look={look} /> }}
              />
              <Hair look={look} />
              <Hat look={look} />
            </G>
          </G>
          {counter ? (
            <Billboard y={-T.h - H.h - (look.hat === "chef" || look.hat === "tophat" ? 150 : 110)}>
              <Counter {...counter} />
            </Billboard>
          ) : null}
        </G>
      </G>
    </G>
  );
};
