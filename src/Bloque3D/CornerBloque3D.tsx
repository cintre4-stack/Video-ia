import { Audio } from "@remotion/media";
import { useThree } from "@react-three/fiber";
import { ThreeCanvas } from "@remotion/three";
import React, { useEffect, useLayoutEffect, useState } from "react";
import { AbsoluteFill, Easing, interpolate, Sequence, staticFile, useCurrentFrame, useDelayRender, useVideoConfig } from "remotion";
import { Vector3 } from "three";
import { Caption } from "../Reel9320/Hud";
import { Sfx } from "../Reel9320/Sfx";
import { C, display } from "../Reel9320/theme";
import { K } from "../ReelAnfield/Players";
import { Ball, CornerFlag, CORNER_Z, Goal, Stadium } from "./Arena";
import { BlockAvatar, faceTowards, Pose } from "./BlockAvatar";
import {
  AWAY_FANS,
  B_BALL_BOY,
  B_BARCA_A,
  B_BARCA_B,
  B_BARCA_C,
  B_BARCA_D,
  B_ORIGI,
  B_POOL_A,
  B_POOL_B,
  B_TER_STEGEN,
  B_TRENT,
  HOME_FANS,
} from "./looks";

type V3 = [number, number, number];
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const lerp3 = (a: V3, b: V3, t: number): V3 => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
const ease = Easing.inOut(Easing.cubic);

/* ───── Beats (same as the 2D QuickCorner, so the narration lines up) ───── */
const TURN = 96;
const CROSS = 108;
const STRIKE = 130;
export const BLOQUE_GOAL = 150;
const VOICE_B = BLOQUE_GOAL - 38;
export const CORNER_BLOQUE_FRAMES = 250;

/* ───── Key spots on the pitch ───── */
const BALL_R = 0.55;
const SPOT: V3 = [-1.2, BALL_R, CORNER_Z - 1.2];
const ORIGI_AT: [number, number] = [-15, 6.5];
const ORIGI_FOOT: V3 = [-14.3, BALL_R, 7.4];
const NET: V3 = [0.6, 4.4, -5.2];
const TRENT_KICK: [number, number] = [-0.9, CORNER_Z + 0.3];
const TRENT_AWAY: [number, number] = [-6, CORNER_Z - 6];

const ballAt = (f: number): V3 => {
  if (f < 18) {
    const t = f / 18;
    const p = lerp3([5, BALL_R, CORNER_Z - 6], SPOT, t);
    return [p[0], p[1] + Math.sin(t * Math.PI) * 4, p[2]];
  }
  if (f < CROSS) return SPOT;
  if (f < STRIKE) {
    const t = interpolate(f, [CROSS, STRIKE], [0, 1], clamp);
    const p = lerp3(SPOT, ORIGI_FOOT, t);
    return [p[0], p[1] + Math.sin(t * Math.PI) * 2.2, p[2]];
  }
  if (f < BLOQUE_GOAL) {
    const t = interpolate(f, [STRIKE, BLOQUE_GOAL], [0, 1], { ...clamp, easing: Easing.out(Easing.quad) });
    return lerp3(ORIGI_FOOT, NET, t);
  }
  // drop into the net and bounce
  const d = f - BLOQUE_GOAL;
  const y = Math.max(BALL_R, NET[1] - 0.035 * d * d);
  const bounce = d > 11 ? Math.abs(Math.sin((d - 11) * 0.35)) * Math.max(0, 1.2 - (d - 11) * 0.04) : 0;
  return [Math.min(NET[0] + d * 0.12, 3.4), y + bounce, NET[2]];
};

/* ───── Camera: four broadcast shots with hard cuts ───── */
type Shot = { from: number; pos: (f: number) => V3; look: (f: number) => V3; fov: number };
const origiRun = (f: number): [number, number] => {
  const t = interpolate(f, [BLOQUE_GOAL + 4, BLOQUE_GOAL + 40], [0, 1], { ...clamp, easing: ease });
  return [lerp(ORIGI_AT[0], -9, t), lerp(ORIGI_AT[1], 22, t)];
};

const SHOTS: Shot[] = [
  {
    // wide establishing view of the corner, slowly descending
    from: 0,
    pos: (f) => lerp3([-78, 44, 22], [-56, 30, 40], interpolate(f, [0, 46], [0, 1], { ...clamp, easing: ease })),
    look: () => [-6, 0, 60],
    fov: 50,
  },
  {
    // low over-the-shoulder behind the corner flag
    from: 46,
    pos: (f) => lerp3([7, 4.6, CORNER_Z + 15], [5, 3.8, CORNER_Z + 11], interpolate(f, [46, CROSS], [0, 1], clamp)),
    look: (f) => lerp3([-8, 2, 52], [-11, 1.5, 42], interpolate(f, [46, CROSS], [0, 1], clamp)),
    fov: 48,
  },
  {
    // high camera behind the box, looking up the pitch at the incoming cross
    from: CROSS,
    pos: (f) => lerp3([-36, 22, -16], [-33, 17, -8], interpolate(f, [CROSS, STRIKE - 4], [0, 1], clamp)),
    look: (f) => lerp3([-8, 0, 44], lerp3(ballAt(f), [-10, 0, 20], 0.4), interpolate(f, [CROSS, CROSS + 8], [0, 1], { ...clamp, easing: ease })),
    fov: 50,
  },
  {
    // side camera behind Origi for the first-time finish
    from: STRIKE - 4,
    pos: (f) => lerp3([-39, 18, 23], [-35.5, 16.5, 18], interpolate(f, [STRIKE - 4, BLOQUE_GOAL - 4], [0, 1], { ...clamp, easing: ease })),
    look: (f) => {
      const b = ballAt(f);
      return [b[0] * 0.7 - 3, 1.5, b[2] * 0.7 + 2];
    },
    fov: 46,
  },
  {
    // reverse angle from behind the net
    from: BLOQUE_GOAL - 4,
    pos: (f) => lerp3([9, 2.4, -9.5], [10.5, 3, -11], interpolate(f, [BLOQUE_GOAL - 4, BLOQUE_GOAL + 26], [0, 1], clamp)),
    look: () => [-8, 2.6, 3],
    fov: 52,
  },
  {
    // orbit around the celebration
    from: BLOQUE_GOAL + 26,
    pos: (f) => {
      const [x, z] = origiRun(f);
      const a = interpolate(f, [BLOQUE_GOAL + 26, CORNER_BLOQUE_FRAMES], [-0.6, 0.9]);
      return [x - Math.cos(a) * 14, 5.5, z + Math.sin(a) * 14];
    },
    look: (f) => {
      const [x, z] = origiRun(f);
      return [x, 4.6, z];
    },
    fov: 46,
  },
];
const shotAt = (f: number) => [...SHOTS].reverse().find((s) => f >= s.from) ?? SHOTS[0];
export const SHOT_CUTS = SHOTS.slice(1).map((s) => s.from);

const CameraRig: React.FC<{ frame: number }> = ({ frame }) => {
  const camera = useThree((s) => s.camera);
  useLayoutEffect(() => {
    const shot = shotAt(frame);
    camera.position.set(...shot.pos(frame));
    camera.lookAt(new Vector3(...shot.look(frame)));
    if ("fov" in camera) {
      camera.fov = shot.fov;
      camera.updateProjectionMatrix();
    }
  }, [camera, frame]);
  return null;
};

/* ───── 3D scene ───── */
const Scene: React.FC<{ frame: number }> = ({ frame }) => {
  const f = frame;
  const scored = f >= BLOQUE_GOAL;
  const late = f >= STRIKE;
  const ball = ballAt(f);
  const excite = scored ? interpolate(f, [BLOQUE_GOAL, BLOQUE_GOAL + 8], [0.3, 1], clamp) : 0.12;

  // Trent: waits, walks away as if leaving it, spins and crosses.
  let trent: [number, number] = TRENT_KICK;
  let trentPose: Pose = "idle";
  let trentFacing = faceTowards(TRENT_KICK, [ORIGI_AT[0], ORIGI_AT[1]]);
  if (f >= 40 && f < TURN) {
    const t = interpolate(f, [40, TURN], [0, 1], clamp);
    trent = [lerp(TRENT_KICK[0], TRENT_AWAY[0], t), lerp(TRENT_KICK[1], TRENT_AWAY[1], t)];
    trentPose = "walk";
    trentFacing = faceTowards(TRENT_KICK, TRENT_AWAY);
  } else if (f >= TURN && f < CROSS - 6) {
    const t = interpolate(f, [TURN, CROSS - 6], [0, 1], clamp);
    trent = [lerp(TRENT_AWAY[0], TRENT_KICK[0], t), lerp(TRENT_AWAY[1], TRENT_KICK[1], t)];
    trentPose = "run";
    trentFacing = faceTowards(TRENT_AWAY, TRENT_KICK);
  } else if (f >= CROSS - 6 && !scored) {
    trentPose = "kick";
  } else if (scored) {
    trentPose = "celebrate";
  }
  const trentAction = interpolate(f, [CROSS - 6, CROSS + 4], [0, 1], clamp);

  const origi = scored ? origiRun(f) : ORIGI_AT;
  const origiRunning = scored && f < BLOQUE_GOAL + 40;
  const origiPose: Pose = scored ? (origiRunning ? "run" : "celebrate") : f >= STRIKE - 8 ? "kick" : "idle";
  const origiFacing = scored
    ? origiRunning
      ? faceTowards(ORIGI_AT, [-9, 22])
      : interpolate(f, [BLOQUE_GOAL + 40, BLOQUE_GOAL + 60], [faceTowards(ORIGI_AT, [-9, 22]), -0.9], clamp)
    : f >= CROSS
      ? faceTowards(ORIGI_AT, [NET[0], NET[2]])
      : faceTowards(ORIGI_AT, [-1, CORNER_Z]);

  const dive = interpolate(f, [STRIKE + 4, BLOQUE_GOAL + 2], [0, 1], { ...clamp, easing: Easing.out(Easing.quad) });

  // Barça defenders, backs turned, react far too late
  const turnBack = interpolate(f, [STRIKE, STRIKE + 12], [0, 1], { ...clamp, easing: ease });
  const barca = [
    { look: B_BARCA_A, at: [-9, -5] as [number, number], phase: 3 },
    { look: B_BARCA_B, at: [-17, 1.5] as [number, number], phase: 11 },
    { look: B_BARCA_C, at: [-11, 15] as [number, number], phase: 19 },
    { look: B_BARCA_D, at: [-22, -9] as [number, number], phase: 27 },
  ];

  return (
    <>
      <color attach="background" args={["#0B1230"]} />
      <fog attach="fog" args={["#0B1230", 140, 330]} />
      <hemisphereLight args={["#CFE2FF", "#234A2A", 1.4]} />
      <ambientLight intensity={0.25} />
      <directionalLight
        position={[-40, 90, 70]}
        intensity={2.6}
        castShadow
        shadow-mapSize={[4096, 4096]}
        shadow-camera-left={-110}
        shadow-camera-right={110}
        shadow-camera-top={110}
        shadow-camera-bottom={-110}
        shadow-camera-far={300}
        shadow-bias={-0.0004}
      />
      <directionalLight position={[60, 40, -60]} intensity={0.7} color="#FFE7C2" />

      <Stadium t={f} excite={excite} palette={HOME_FANS} awayPalette={AWAY_FANS} />
      <Goal t={f} shake={scored ? interpolate(f - BLOQUE_GOAL, [0, 30], [1, 0], clamp) : 0} />
      <CornerFlag z={CORNER_Z} t={f} />
      <CornerFlag z={-CORNER_Z} t={f} />

      <BlockAvatar {...B_BALL_BOY} position={[6.5, 0, CORNER_Z - 6]} facing={faceTowards([6.5, CORNER_Z - 6], [SPOT[0], SPOT[2]])}
        pose={f < 16 ? "kick" : "idle"} action={interpolate(f, [0, 12], [0.3, 1], clamp)} t={f} mood="happy" scale={0.85} />
      <BlockAvatar {...B_TRENT} position={[trent[0], 0, trent[1]]} facing={trentFacing} pose={trentPose} action={trentAction} t={f}
        mood={scored ? "happy" : f >= TURN ? "shout" : "neutral"} />
      <BlockAvatar {...B_ORIGI} position={[origi[0], 0, origi[1]]} facing={origiFacing} pose={origiPose} t={f}
        action={interpolate(f, [STRIKE - 8, STRIKE + 4], [0, 1], clamp)} mood={scored ? (origiRunning ? "shout" : "happy") : "neutral"} phase={7} />
      <BlockAvatar {...B_TER_STEGEN} position={[-1.8, 0, lerp(-0.5, -3.6, dive)]} facing={-Math.PI / 2}
        pose={dive > 0 ? "dive" : "idle"} action={dive} diveSide={1} t={f} mood={late ? "shout" : "neutral"} />
      {barca.map((b) => (
        <BlockAvatar key={b.phase} {...b.look} position={[b.at[0], 0, b.at[1]]}
          facing={lerp(-Math.PI / 2, faceTowards(b.at, [ball[0], ball[2]]), turnBack)}
          pose={scored ? "sad" : "idle"} t={f} phase={b.phase} mood={late ? "worried" : "neutral"} />
      ))}
      <BlockAvatar {...B_POOL_A} position={[-24, 0, 10]} facing={scored ? 0.4 : faceTowards([-24, 10], [-1, CORNER_Z])}
        pose={scored ? "celebrate" : "idle"} t={f} phase={5} mood={scored ? "happy" : "neutral"} />
      <BlockAvatar {...B_POOL_B} position={[-6, 0, 3]} facing={faceTowards([-6, 3], [-1, CORNER_Z])}
        pose={scored ? "celebrate" : "idle"} t={f} phase={15} mood={scored ? "happy" : "neutral"} />

      <Ball position={ball} spin={f >= CROSS ? f * 0.45 : 0} />
      <CameraRig frame={f} />
    </>
  );
};

/* ───── 2D overlays in the same chunky toy style ───── */
const Shout: React.FC<{ text: string; at: number; until: number; color?: string; top: number; size?: number; rotate?: number }> = ({
  text,
  at,
  until,
  color = C.gold,
  top,
  size = 190,
  rotate = -6,
}) => {
  const frame = useCurrentFrame();
  if (frame < at || frame >= until) return null;
  return (
    <div
      style={{
        position: "absolute",
        left: 0,
        right: 0,
        top,
        textAlign: "center",
        fontFamily: display,
        fontSize: size,
        color,
        WebkitTextStroke: `${size / 9}px ${C.ink}`,
        paintOrder: "stroke fill",
        textShadow: `0 ${size / 14}px 0 rgba(0,0,0,0.4)`,
        scale: `${interpolate(frame - at, [0, 6, 12], [0, 1.25, 1], clamp)}`,
        rotate: `${rotate}deg`,
        opacity: interpolate(frame, [until - 8, until], [1, 0], clamp),
      }}
    >
      {text}
    </div>
  );
};

/** Scoreboard as a plastic brick with studs on top. */
const BrickScore: React.FC = () => {
  const frame = useCurrentFrame();
  const scored = frame >= BLOQUE_GOAL;
  const pop = scored ? interpolate(frame - BLOQUE_GOAL, [0, 5, 14], [1, 1.18, 1], clamp) : 1;
  const enter = interpolate(frame, [0, 12], [-260, 0], { ...clamp, easing: Easing.out(Easing.back(1.6)) });
  const cell = (bg: string, children: React.ReactNode, w: number) => (
    <div style={{ width: w, height: 104, background: bg, display: "flex", alignItems: "center", justifyContent: "center",
      boxShadow: "inset 0 -10px 0 rgba(0,0,0,0.25), inset 0 6px 0 rgba(255,255,255,0.25)" }}>
      {children}
    </div>
  );
  return (
    <div style={{ position: "absolute", top: 250, left: 0, right: 0, display: "flex", justifyContent: "center", translate: `0 ${enter}px` }}>
      <div style={{ position: "relative", scale: `${pop}` }}>
        <div style={{ position: "absolute", top: -22, left: 0, right: 0, display: "flex", justifyContent: "space-around", padding: "0 30px" }}>
          {Array.from({ length: 6 }, (_, i) => (
            <div key={i} style={{ width: 54, height: 26, borderRadius: "10px 10px 0 0", background: "#1E2436", boxShadow: "inset 0 6px 0 rgba(255,255,255,0.18)" }} />
          ))}
        </div>
        <div style={{ display: "flex", borderRadius: 22, overflow: "hidden", border: `7px solid ${C.ink}`, fontFamily: display, fontSize: 60, color: C.white }}>
          {cell(K.pool, "LIV", 190)}
          {cell("#1E2436", <span style={{ color: scored ? C.gold : C.white }}>{scored ? "4-0" : "3-0"}</span>, 210)}
          {cell(K.barcaBlue, "BAR", 190)}
          {cell("#FFD23F", <span style={{ color: C.ink }}>79'</span>, 140)}
        </div>
      </div>
    </div>
  );
};

const useFontsReady = () => {
  const { delayRender, continueRender } = useDelayRender();
  const [handle] = useState(() => delayRender("Loading fonts for 3D textures"));
  const [ready, setReady] = useState(false);
  useEffect(() => {
    document.fonts
      .load("400 64px 'Lilita One'")
      .then(() => {
        setReady(true);
        continueRender(handle);
      })
      .catch(() => {
        setReady(true);
        continueRender(handle);
      });
  }, [continueRender, handle]);
  return ready;
};

/**
 * "Estilo Bloque 3D": the quick corner (Trent → Origi, Anfield 2019) rebuilt
 * with blocky plastic avatars in a toy stadium. 1080x1920, 30 fps.
 */
export const CornerBloque3D: React.FC = () => {
  const frame = useCurrentFrame();
  const { width, height, durationInFrames } = useVideoConfig();
  const ready = useFontsReady();
  const cutFlash = Math.max(...SHOT_CUTS.map((c) => interpolate(frame - c, [0, 1, 5], [0, 0.35, 0], clamp)));
  const goalFlash = interpolate(frame - BLOQUE_GOAL, [0, 2, 10], [0, 0.85, 0], clamp);

  return (
    <AbsoluteFill style={{ backgroundColor: "#0B1230" }}>
      {ready ? (
        <ThreeCanvas width={width} height={height} shadows gl={{ antialias: true }} camera={{ fov: 50, near: 0.5, far: 600 }}>
          <Scene frame={frame} />
        </ThreeCanvas>
      ) : null}
      {/* vignette */}
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 55%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.45) 100%)" }} />
      <BrickScore />
      <Sequence name="Caption córner" from={8} durationInFrames={TURN - 8} layout="none">
        <Caption name="Córner despistado" delay={0} accentWords="despistado." accent={C.gold} style={{ top: 430 }}>
          Córner. El Barça, despistado.
        </Caption>
      </Sequence>
      <Shout text="¡RÁPIDO!" at={TURN} until={STRIKE} top={470} size={150} />
      <Shout text="¡ORIGI!" at={BLOQUE_GOAL} until={BLOQUE_GOAL + 60} top={820} color="#FFFFFF" />
      <Sequence name="Caption final" from={BLOQUE_GOAL + 56} layout="none">
        <Caption name="Global" delay={0} accentWords="4-3" accent={K.pool} style={{ top: 430 }}>
          4-0 · Global 4-3
        </Caption>
      </Sequence>
      <AbsoluteFill style={{ backgroundColor: "#FFFFFF", opacity: Math.max(cutFlash, goalFlash) }} />

      <Sequence name="Voz s08a" from={2} layout="none">
        <Audio src={staticFile("voiceover/anfield/s08a.mp3")} volume={0.8} />
      </Sequence>
      <Sequence name="Voz s08b" from={VOICE_B} layout="none">
        <Audio src={staticFile("voiceover/anfield/s08b.mp3")} volume={0.8} />
      </Sequence>
      <Sfx name="Recogepelotas" file="whoosh.wav" from={0} volume={0.5} />
      <Sfx name="Centro Trent" file="kick.wav" from={CROSS} volume={0.7} />
      <Sfx name="Remate Origi" file="kick.wav" from={STRIKE} volume={1} />
      <Sfx name="Boom" file="boom.wav" from={BLOQUE_GOAL} volume={0.9} />
      <Sfx name="Anfield explota" file="roar.wav" from={BLOQUE_GOAL} volume={0.9} />
      <Audio
        name="Ambiente estadio"
        src={staticFile("sfx/crowd.wav")}
        volume={(fr) => interpolate(fr, [0, 15, durationInFrames - 20, durationInFrames], [0, 0.14, 0.14, 0], clamp)}
      />
    </AbsoluteFill>
  );
};
