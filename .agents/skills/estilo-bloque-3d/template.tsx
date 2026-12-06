/**
 * Plantilla de jugada en Estilo Bloque 3D.
 * Copiar a src/Bloque3D/<Nombre>.tsx, renombrar, y rellenar los TODO.
 * Ejemplo completo: src/Bloque3D/CornerBloque3D.tsx.
 */
import { useThree } from "@react-three/fiber";
import { ThreeCanvas } from "@remotion/three";
import React, { useEffect, useLayoutEffect, useState } from "react";
import { AbsoluteFill, Easing, interpolate, Sequence, useCurrentFrame, useDelayRender, useVideoConfig } from "remotion";
import { Vector3 } from "three";
import { Caption } from "../Reel9320/Hud";
import { Sfx } from "../Reel9320/Sfx";
import { C } from "../Reel9320/theme";
import { Ball, Goal, Stadium } from "./Arena";
import { BlockAvatar, faceTowards, Pose } from "./BlockAvatar";
import { AWAY_FANS, B_ORIGI, B_TER_STEGEN, HOME_FANS } from "./looks";

type V3 = [number, number, number];
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const lerp3 = (a: V3, b: V3, t: number): V3 => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
const ease = Easing.inOut(Easing.cubic);

/* TODO: beats de la jugada */
const STRIKE = 60;
export const PLAY_GOAL = 80;
export const PLAY_FRAMES = 160;

const BALL_R = 0.55;
const SHOOTER: [number, number] = [-20, 4];
const FOOT: V3 = [-19.3, BALL_R, 4.6];
const NET: V3 = [0.6, 2.5, 4.5];

/* TODO: trayectoria del balón por tramos */
const ballAt = (f: number): V3 => {
  if (f < STRIKE) return FOOT;
  if (f < PLAY_GOAL) {
    const t = interpolate(f, [STRIKE, PLAY_GOAL], [0, 1], { ...clamp, easing: Easing.out(Easing.quad) });
    return lerp3(FOOT, NET, t);
  }
  const d = f - PLAY_GOAL;
  return [Math.min(NET[0] + d * 0.12, 3.4), Math.max(BALL_R, NET[1] - 0.035 * d * d), NET[2]];
};

/* TODO: tomas de cámara (nunca con |z| > 85 ni x > 10) */
type Shot = { from: number; pos: (f: number) => V3; look: (f: number) => V3; fov: number };
const SHOTS: Shot[] = [
  {
    from: 0,
    pos: (f) => lerp3([-48, 20, -16], [-40, 15, -10], interpolate(f, [0, PLAY_GOAL - 4], [0, 1], { ...clamp, easing: ease })),
    look: (f) => lerp3(ballAt(f), [-10, 0, 2], 0.4),
    fov: 48,
  },
  {
    from: PLAY_GOAL - 4,
    pos: () => [9.5, 2.6, -6],
    look: () => [-10, 2.5, 4],
    fov: 52,
  },
];
const shotAt = (f: number) => [...SHOTS].reverse().find((s) => f >= s.from) ?? SHOTS[0];
const CUTS = SHOTS.slice(1).map((s) => s.from);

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

const Scene: React.FC<{ frame: number }> = ({ frame: f }) => {
  const scored = f >= PLAY_GOAL;
  const excite = scored ? interpolate(f, [PLAY_GOAL, PLAY_GOAL + 8], [0.3, 1], clamp) : 0.12;
  const shooterPose: Pose = scored ? "celebrate" : f >= STRIKE - 8 ? "kick" : "run";
  const dive = interpolate(f, [STRIKE + 4, PLAY_GOAL + 2], [0, 1], clamp);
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
      <Goal t={f} shake={scored ? interpolate(f - PLAY_GOAL, [0, 30], [1, 0], clamp) : 0} />

      {/* TODO: jugadores */}
      <BlockAvatar {...B_ORIGI} position={[SHOOTER[0], 0, SHOOTER[1]]} facing={faceTowards(SHOOTER, [NET[0], NET[2]])}
        pose={shooterPose} action={interpolate(f, [STRIKE - 8, STRIKE + 4], [0, 1], clamp)} t={f}
        mood={scored ? "happy" : "neutral"} />
      <BlockAvatar {...B_TER_STEGEN} position={[-1.8, 0, lerp(0, 3.6, dive)]} facing={-Math.PI / 2}
        pose={dive > 0 ? "dive" : "idle"} action={dive} diveSide={-1} t={f} mood={scored ? "sad" : "neutral"} />

      <Ball position={ballAt(f)} spin={f >= STRIKE ? f * 0.45 : 0} />
      <CameraRig frame={f} />
    </>
  );
};

const useFontsReady = () => {
  const { delayRender, continueRender } = useDelayRender();
  const [handle] = useState(() => delayRender("Loading fonts for 3D textures"));
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const done = () => {
      setReady(true);
      continueRender(handle);
    };
    document.fonts.load("400 64px 'Lilita One'").then(done, done);
  }, [continueRender, handle]);
  return ready;
};

export const PlayBloque3D: React.FC = () => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const ready = useFontsReady();
  const flash = Math.max(
    ...CUTS.map((c) => interpolate(frame - c, [0, 1, 5], [0, 0.35, 0], clamp)),
    interpolate(frame - PLAY_GOAL, [0, 2, 10], [0, 0.85, 0], clamp),
  );
  return (
    <AbsoluteFill style={{ backgroundColor: "#0B1230" }}>
      {ready ? (
        <ThreeCanvas width={width} height={height} shadows gl={{ antialias: true }} camera={{ fov: 50, near: 0.5, far: 600 }}>
          <Scene frame={frame} />
        </ThreeCanvas>
      ) : null}
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 55%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.45) 100%)" }} />
      {/* TODO: textos */}
      <Sequence name="Caption" from={6} durationInFrames={STRIKE} layout="none">
        <Caption name="Caption" delay={0} accentWords="gol" accent={C.gold} style={{ top: 430 }}>
          TODO texto con gol
        </Caption>
      </Sequence>
      <AbsoluteFill style={{ backgroundColor: "#FFFFFF", opacity: flash }} />
      <Sfx name="Remate" file="kick.wav" from={STRIKE} volume={1} />
      <Sfx name="Boom" file="boom.wav" from={PLAY_GOAL} volume={0.9} />
      <Sfx name="Grito" file="roar.wav" from={PLAY_GOAL} volume={0.9} />
    </AbsoluteFill>
  );
};
