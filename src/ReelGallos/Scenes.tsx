import { ThreeCanvas } from "@remotion/three";
import React, { useMemo } from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import * as THREE from "three";
import { Cam, Rig, V3, camMove, lerp3, project, shake } from "./cam";
import { Ball, Coach, Face, Player, Pose, cheerPose, idlePose, runPose } from "./Figure";
import {
  BigText,
  Caption,
  Confetti,
  ResultCard,
  Shield,
  SunsetBackdrop,
  CtaCard,
  Flash,
  MoneyBar,
  NameTag,
  Scoreboard,
  SkyBackdrop,
  Sticker,
  Vignette,
  fmtMoney,
  textStroke,
  usePop,
} from "./Hud";
import { C, DISPLAY, KIT } from "./theme";
import { CAPTIONS, G1_NET, G2_NET, LEAD, V1_NET, V2_VOLLEY, V, captionStarts, wordAt } from "./timeline";
import { LayerCtx, isFg, useLayer, type Layer } from "./layer";
import { Goal, Lights, Pitch, Stadium, Stand, Tree } from "./World";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ip = (f: number, a: number[], b: number[]) => interpolate(f, a, b, clamp);

/* ---------- shared pieces ---------- */

const Shot: React.FC<{ cam: Cam; children: React.ReactNode; overlay?: React.ReactNode; filter?: string; dim?: number; sunset?: boolean }> = ({
  cam,
  children,
  overlay,
  filter,
  dim = 1,
  sunset,
}) => {
  const fogArgs: [string, number, number] = [sunset ? "#B8556A" : "#0E1636", sunset ? 22 : 26, sunset ? 85 : 110];
  const layer = (l: Layer, extra?: React.ReactNode) => (
    <ThreeCanvas width={1080} height={1920} shadows={l === "fg" ? "percentage" : false} gl={{ antialias: true }}>
      <LayerCtx.Provider value={l}>
        <Rig cam={cam} />
        <Lights dim={dim} warm={sunset} focus={cam.look} shadows={l === "fg"} />
        <fog attach="fog" args={fogArgs} />
        {children}
        {extra}
      </LayerCtx.Provider>
    </ThreeCanvas>
  );
  return (
    <AbsoluteFill>
      {sunset ? <SunsetBackdrop /> : <SkyBackdrop />}
      <AbsoluteFill style={{ filter }}>
        {/* far layer: stands, trees, floodlights — soft focus like the series */}
        <AbsoluteFill style={{ filter: "blur(4px) saturate(0.9)" }}>{layer("bg")}</AbsoluteFill>
        <AbsoluteFill>{layer("fg")}</AbsoluteFill>
      </AbsoluteFill>
      {!sunset && (
        <AbsoluteFill
          style={{
            background:
              "radial-gradient(circle at 4% 13%, rgba(255,255,240,0.55) 0%, rgba(255,255,240,0.18) 9%, rgba(255,255,240,0) 22%)",
          }}
        />
      )}
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.42) 100%)" }} />
      {overlay}
    </AbsoluteFill>
  );
};

const Tag: React.FC<{ cam: Cam; num: number; at: V3; from?: number; size?: number }> = ({ cam, num, at, from = 0, size = 1 }) => {
  const frame = useCurrentFrame();
  if (frame < from) return null;
  const p = project(cam, at);
  if (!p.visible) return null;
  return <NameTag num={num} x={p.x} y={p.y} at={from} size={size} />;
};

const Cap: React.FC<{ id: string; offset: number; y?: number }> = ({ id, offset, y }) => (
  <Caption text={CAPTIONS[id]} starts={captionStarts(id)} offset={offset} y={y} />
);

/** Mouth flaps while a voice line plays. */
const talking = (frame: number, from: number, len: number) =>
  frame >= from && frame < from + len - 4 ? 0.25 + 0.75 * Math.abs(Math.sin(frame * 0.85)) : 0;

const bannerTexture = (() => {
  let t: THREE.CanvasTexture | null = null;
  return () => {
    if (t) return t;
    const c = document.createElement("canvas");
    c.width = 4096;
    c.height = 176;
    const g = c.getContext("2d")!;
    g.fillStyle = "#D61F27";
    g.fillRect(0, 0, c.width, c.height);
    g.fillStyle = "white";
    g.font = "bold 118px 'Helvetica Neue', Arial, sans-serif";
    g.textBaseline = "middle";
    g.fillText("FC STUAT", c.width * 0.497, 92);
    t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  };
})();

/** Coach in front of a packed stand with the red FC STUAT board behind him. */
const CoachSet: React.FC<{ frame: number; children: React.ReactNode; excite?: number }> = ({ frame, children, excite = 0 }) => {
  const banner = useMemo(() => bannerTexture(), []);
  const fg = isFg(useLayer());
  return (
    <>
      {fg ? (
        <>
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 5.2]} receiveShadow castShadow={false}>
            <planeGeometry args={[60, 19]} />
            <meshStandardMaterial color="#45A84E" roughness={1} />
          </mesh>
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.005, -1.6]}>
            <planeGeometry args={[60, 0.15]} />
            <meshStandardMaterial color="#FFFFFF" />
          </mesh>
          <mesh position={[0, 0.65, -4.2]} receiveShadow>
            <boxGeometry args={[30, 1.3, 0.2]} />
            <meshStandardMaterial map={banner} roughness={0.8} />
          </mesh>
        </>
      ) : (
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, 0]}>
          <planeGeometry args={[120, 120]} />
          <meshStandardMaterial color="#2E7A35" roughness={1} />
        </mesh>
      )}
      <Stand position={[0, 0, -7.5]} length={40} rows={6} seed={21} frame={frame} excite={excite} />
      {children}
    </>
  );
};

const COACH_CAM: Cam = { pos: [1.05, 2.45, 6.8], look: [1.05, 2.45, 0], fov: 50 };

/* ---------- 1. Hook ---------- */

const TEAM_BEHIND: [number, number, number][] = [
  [2, -3.6, -2.6],
  [5, -2.2, -3.6],
  [9, -1.0, -2.4],
  [10, 1.0, -2.5],
  [11, 2.3, -3.5],
  [7, 3.6, -2.5],
  [4, -4.6, -4.2],
  [3, 4.7, -4.3],
];

const TreeLine: React.FC<{ z: number }> = ({ z }) => (
  <>
    {Array.from({ length: 22 }).map((_, i) => (
      <Tree key={i} position={[-26 + i * 2.5 + (i % 3) * 0.6, 0, z - (i % 4) * 1.8]} s={0.9 + (i % 5) * 0.12} />
    ))}
  </>
);

export const SceneHook: React.FC = () => {
  const f = useCurrentFrame();
  const cam = camMove(f, 0, 90, { pos: [0, 2.3, 7.6], look: [0, 2.2, 0], fov: 50 }, { pos: [0, 2.3, 6.6], look: [0, 2.25, 0], fov: 50 });
  const talk = talking(f, LEAD, V.s01);
  return (
    <Shot
      cam={cam}
      sunset
      overlay={
        <>
          <Confetti />
          <Sticker text="PARTE 7" at={LEAD} x={540} y={250} size={66} rotate={2} />
          <BigText text="¡ESTAMOS EN" at={LEAD + wordAt("s01", 2)} x={540} y={370} size={92} color={C.gold} />
          <BigText text="SEMIFINALES!" at={LEAD + wordAt("s01", 4)} x={540} y={480} size={118} color="white" />
          <Cap id="s01" offset={LEAD} />
        </>
      }
    >
      <Pitch zMin={-13} />
      <TreeLine z={-16} />
      <Goal z={-14} />
      {TEAM_BEHIND.map(([n, x, z], i) => (
        <Player key={n} kit={KIT.stuat} number={n} pos={[x, 0, z]} pose={cheerPose(f, i)} face="open" />
      ))}
      <Coach talk={talk} armR={0.2} armRz={2.1 + Math.sin(f * 0.3) * 0.15} armL={0.2} armLz={2.1 + Math.cos(f * 0.3) * 0.15} face="open" bob={Math.abs(Math.sin(f * 0.25)) * 0.12} />
    </Shot>
  );
};

/* ---------- 1b. Matchup card ---------- */

export const SceneMatchup: React.FC = () => {
  const f = useCurrentFrame();
  const cam = camMove(f, 0, 70, { pos: [0, 2.2, 10.5], look: [0, 1.4, 0], fov: 46 }, { pos: [0, 2.0, 9.2], look: [0, 1.4, 0], fov: 46 });
  const rival = LEAD + wordAt("s01b", 4);
  return (
    <Shot
      cam={cam}
      dim={0.75}
      overlay={
        <>
          <BigText text="SEMIFINAL" at={2} x={540} y={300} size={80} color={C.gold} />
          <Shield top="FC" bottom="STUAT" color={C.red} x={300} y={600} at={4} />
          <BigText text="VS" at={LEAD + wordAt("s01b", 2)} x={540} y={640} size={130} color={C.gold} rotate={-6} />
          <Shield top="REAL" bottom="GALLOS" color={C.gallos} x={790} y={600} at={rival} />
          <Cap id="s01b" offset={LEAD} />
        </>
      }
    >
      <Stadium frame={f} />
      {[3, 4, 5, 6, 7].map((n, i) => (
        <Player key={n} kit={KIT.stuat} number={n} pos={[-5.2 + i * 1.05, 0, -0.4 * (i % 2)]} pose={idlePose(f, i)} face="smile" />
      ))}
      {[7, 8, 9, 10, 11].map((n, i) => (
        <Player
          key={n}
          kit={KIT.gallos}
          number={n}
          comb
          pos={[1.0 + i * 1.05, 0, -0.4 * (i % 2)]}
          pose={f >= rival ? { ...idlePose(f, i), armLz: 1.4, armRz: 1.4 } : idlePose(f, i)}
          face="angry"
        />
      ))}
    </Shot>
  );
};

/* ---------- 2. Lineup ---------- */

const FORMATION: [number, number, number][] = [
  [1, 0, 21.5],
  [2, -7, 16],
  [3, 0, 16.5],
  [4, 7, 16],
  [5, -7.5, 7],
  [6, 0, 7.5],
  [7, 7.5, 7],
  [8, -3.8, -1],
  [9, 3.8, -1],
  [10, -4.5, -9],
  [11, 4.5, -9],
];

export const SceneLineup: React.FC = () => {
  const f = useCurrentFrame();
  const cam = camMove(f, 0, 110, { pos: [0, 30, 44], look: [0, 0, 4], fov: 47 }, { pos: [0, 28, 41], look: [0, 0, 4.5], fov: 47 });
  return (
    <Shot
      cam={cam}
      overlay={
        <>
          {FORMATION.map(([n, x, z], i) => (
            <Tag key={n} cam={cam} num={n} at={[x, 3.0, z]} from={8 + i * 5} size={0.95} />
          ))}
          <div
            style={{
              position: "absolute",
              top: 60,
              left: 90,
              right: 90,
              background: C.ink,
              border: "5px solid white",
              borderRadius: 24,
              padding: "16px 0 18px",
              textAlign: "center",
              transform: `scale(${usePop(0)})`,
            }}
          >
            <div style={{ fontFamily: DISPLAY, fontSize: 76, color: C.gold, textShadow: textStroke(3) }}>NUESTRO ONCE</div>
            <div style={{ fontFamily: DISPLAY, fontSize: 40, color: "white" }}>FC STUAT · ida de semis</div>
          </div>
          <Cap id="s02" offset={LEAD} y={1690} />
        </>
      }
    >
      <Stadium frame={f} />
      <Goal z={32} />
      <Goal z={-32} />
      {FORMATION.map(([n, x, z], i) => (
        <Player
          key={n}
          kit={n === 1 ? KIT.stuatGk : KIT.stuat}
          number={n}
          gloves={n === 1}
          pos={[x, 0, z]}
          pose={{ ...idlePose(f, i), rotY: 0 }}
          face="smile"
        />
      ))}
    </Shot>
  );
};

/* ---------- goals for FC STUAT ---------- */

const Bulge = (f: number, at: number) => ip(f, [at - 1, at + 3, at + 16], [0, 1.0, 0.15]);

const ballFlight = (f: number, t0: number, t1: number, a: V3, b: V3, arc: number): V3 => {
  const t = ip(f, [t0, t1], [0, 1]);
  const p = lerp3(a, b, t);
  return [p[0], p[1] + Math.sin(t * Math.PI) * arc, p[2]];
};

const kickLeg = (f: number, k: number) => ip(f, [k - 8, k - 2, k + 4, k + 10], [0, -1.0, 1.4, 0.2]);

const GoalScene: React.FC<{
  num: number;
  net: number;
  start: V3;
  spot: V3;
  target: V3;
  cam0: Cam;
  cam1: Cam;
  voice: string;
  big: string;
  home: number;
  gkDive: number;
}> = ({ num, net, start, spot, target, cam0, cam1, voice, big, home, gkDive }) => {
  const f = useCurrentFrame();
  const k = net - 10;
  const runT = ip(f, [0, k - 1], [0, 1]);
  const stop = ip(f, [k, k + 14], [0, 0.8]);
  const behind: V3 = [spot[0] - (target[0] - spot[0]) * 0.05, 0, spot[2] + 0.55];
  const runPos = lerp3(start, behind, runT);
  const pos: V3 = [runPos[0] + (target[0] - spot[0]) * 0.06 * stop, 0, runPos[2] - stop];
  const heading = Math.atan2(behind[0] - start[0], behind[2] - start[2]);
  const celebrating = f > net + 8;
  const turn = ip(f, [net + 8, net + 18], [0, 1]);
  let pose: Pose = f < k - 6 ? runPose(f * 0.55) : { lean: 0.15, legR: kickLeg(f, k), armL: 0.6, armRz: 0.5 };
  pose = { ...pose, rotY: heading + turn * (Math.PI - heading + 0.0) };
  if (celebrating) pose = { ...cheerPose(f), rotY: heading + turn * Math.PI };
  const ball = f < k ? spot : f <= net ? ballFlight(f, k, net, spot, target, 0.6) : ([target[0], ip(f, [net, net + 10], [target[1], 0.2]), target[2] - 0.4] as V3);
  const gkT = ip(f, [k + 1, k + 9], [0, 1]);
  const gk: Pose = { rotZ: gkDive * 1.25 * gkT, lift: Math.sin(gkT * Math.PI) * 0.7 + gkT * 0.25, armLz: 2.4 * gkT, armRz: 2.4 * gkT };
  const cam = shake(camMove(f, 0, net + 30, cam0, cam1), f, net, 0.3);
  const head: V3 = [pos[0], 3.0 + (pose.lift ?? 0), pos[2]];
  return (
    <Shot
      cam={cam}
      overlay={
        <>
          <Scoreboard home={home} away={0} sub="SEMIFINAL · IDA" flashAt={net} side="home" />
          <Tag cam={cam} num={num} at={head} from={6} />
          <BigText text={big} at={net + 2} x={770} y={470} size={230} color={C.gold} rotate={-7} />
          <Flash at={net} />
          <Cap id={voice} offset={net} />
        </>
      }
    >
      <Stadium frame={f} excite={f > net ? 1 : 0} />
      <Goal z={-32} bulge={Bulge(f, net)} bulgeX={target[0]} bulgeY={target[1]} />
      <Player kit={KIT.stuat} number={num} pos={pos} pose={pose} face={celebrating ? "open" : "flat"} />
      <Player kit={KIT.stuat} number={num === 10 ? 9 : 7} pos={[-5 + f * 0.02, 0, -19 - f * 0.03]} pose={{ ...(f > net + 6 ? cheerPose(f, 2) : runPose(f * 0.5 + 1)), rotY: Math.PI }} />
      <Player kit={KIT.gallos} number={4} comb pos={[-4.5, 0, -27]} pose={{ ...idlePose(f), rotY: 0.3 }} face={f > net ? "sad" : "angry"} />
      <Player kit={KIT.gallos} number={5} comb pos={[4.5, 0, -26.5]} pose={{ ...idlePose(f, 2), rotY: -0.4 }} face={f > net ? "sad" : "angry"} />
      <Player kit={KIT.gallosGk} number={1} gloves pos={[gkDive * -1.9 * gkT, 0, -31.2]} pose={gk} face="o" />
      <Ball pos={ball} spin={f * 0.6} />
    </Shot>
  );
};

export const SceneGoal1: React.FC = () => (
  <GoalScene
    num={10}
    net={G1_NET}
    start={[0.8, 0, -13]}
    spot={[0, 0.2, -20.5]}
    target={[2.6, 1.3, -33.4]}
    cam0={{ pos: [1.4, 2.6, -11], look: [0.4, 1.4, -30], fov: 50 }}
    cam1={{ pos: [0.8, 2.5, -14.5], look: [0.8, 1.6, -30], fov: 46 }}
    voice="s03"
    big="¡1!"
    home={1}
    gkDive={1}
  />
);

export const SceneGoal2: React.FC = () => (
  <GoalScene
    num={11}
    net={G2_NET}
    start={[6, 0, -15]}
    spot={[3, 0.2, -22.5]}
    target={[-2.7, 0.6, -33.4]}
    cam0={{ pos: [8.5, 3.2, -10.5], look: [0.5, 1.3, -30], fov: 48 }}
    cam1={{ pos: [6.8, 2.9, -13], look: [0, 1.3, -30], fov: 46 }}
    voice="s04"
    big="¡2!"
    home={2}
    gkDive={-1}
  />
);

/* ---------- 5. Real Gallos wakes up ---------- */

export const SceneGallos: React.FC = () => {
  const f = useCurrentFrame();
  const hit = LEAD + wordAt("s05", 4);
  const cam = camMove(f, 0, 60, { pos: [0, 1.4, 10], look: [0, 2.1, 0], fov: 44 }, { pos: [0, 1.9, 6.6], look: [0, 2.2, 0], fov: 44 });
  const stomp = (i: number): Pose => {
    if (f < hit) return { ...idlePose(f, i), armLz: 0.5, armRz: 0.5 };
    return { lift: Math.abs(Math.sin((f - hit) * 0.35 + i)) * 0.35, armLz: 1.5, armRz: 1.5, armL: 0.6, armR: 0.6 };
  };
  const row: [number, V3][] = [
    [7, [-3.4, 0, -1]],
    [8, [-1.7, 0, 0]],
    [10, [1.7, 0, 0]],
    [11, [3.4, 0, -1]],
  ];
  return (
    <Shot
      cam={shake(cam, f, hit, 0.15)}
      filter="saturate(0.85) contrast(1.08)"
      overlay={
        <>
          <Vignette strength={0.55 + 0.25 * Math.abs(Math.sin(f * 0.15))} color="140,0,0" />
          <Scoreboard home={2} away={0} sub="SEMIFINAL · IDA" />
          <Sticker text="PERO..." at={LEAD} x={540} y={350} size={70} bg={C.ink} />
          <BigText text={"EL REAL GALLOS"} at={LEAD + wordAt("s05", 2)} x={540} y={490} size={100} color={C.gallos} />
          <BigText text="¡DESPERTÓ!" at={hit} x={540} y={620} size={130} color="white" rotate={-4} />
          <Cap id="s05" offset={LEAD} />
        </>
      }
    >
      <Stadium frame={f} trees />
      {row.map(([n, p], i) => (
        <Player key={n} kit={KIT.gallos} number={n} comb pos={p} pose={{ ...stomp(i), rotY: -p[0] * 0.08 }} face="angry" />
      ))}
      <Player kit={KIT.gallos} number={9} comb pos={[0, 0, 1.3]} pose={stomp(5)} face={f > hit ? "open" : "angry"} scale={1.05} />
    </Shot>
  );
};

/* ---------- 6. Volley 1 (slow motion) ---------- */

const V1_C = 34; // contact, in animation time
const SLOW = 0.4;
const slowT = (f: number) =>
  interpolate(f, [0, V1_C - 8, V1_C - 8 + 11 / SLOW, 400], [0, V1_C - 8, V1_C + 3, 400 - (11 / SLOW - 11)], clamp);

export const SceneVolley1: React.FC = () => {
  const f = useCurrentFrame();
  const t = slowT(f);
  const netT = V1_C + 7;
  const crossFrom: V3 = [-13, 0.3, 21];
  const contact: V3 = [0.6, 1.5, 23.4];
  const target: V3 = [-2.9, 2.3, 33.3];
  const ball: V3 =
    t < 10 ? crossFrom : t <= V1_C ? ballFlight(t, 10, V1_C, crossFrom, contact, 4.5) : t <= netT ? ballFlight(t, V1_C, netT, contact, target, 0.3) : [target[0], ip(t, [netT, netT + 10], [target[1], 0.2]), target[2] - 0.3];
  const jump = ip(t, [V1_C - 8, V1_C, V1_C + 6], [0, 1, 0.35]);
  const down = ip(t, [V1_C + 6, V1_C + 9], [0, 1]);
  const up = ip(t, [netT + 12, netT + 20], [0, 1]);
  let atk: Pose =
    t < V1_C - 8
      ? { ...runPose(t * 0.5, 0.6), rotY: 0 }
      : { rotY: 0.2, rotZ: -1.25 * jump - 0.3 * down, lift: 1.2 * jump * (1 - down) + 0.3 * down, legR: ip(t, [V1_C - 6, V1_C, V1_C + 4], [-0.6, 1.9, 1.2]), legL: -0.4, armLz: 1.2, armRz: 0.6 };
  if (up > 0) atk = { ...cheerPose(t, 1), rotY: ip(up, [0, 1], [0.2, Math.PI]) };
  const atkX = ip(t, [0, V1_C - 8], [1.6, 0.9]);
  const atkZ = ip(t, [0, V1_C - 8], [19.5, 22.9]);
  const gkT = ip(t, [V1_C + 2, netT + 2], [0, 1]);
  const camA: Cam = { pos: [5.5, 3.4, 11.5], look: [0, 1.6, 28], fov: 48 };
  const camB: Cam = { pos: [4.6, 3.0, 13.8], look: [-0.5, 1.8, 29], fov: 46 };
  const fNet = V1_NET;
  const cam = shake(camMove(f, 6, fNet - 6, camA, camB), f, fNet, 0.3);
  const slowmo = f > V1_C - 8 && f < V1_C - 8 + 11 / SLOW;
  return (
    <Shot
      cam={cam}
      filter={slowmo ? "saturate(0.75) contrast(1.1)" : undefined}
      overlay={
        <>
          {slowmo && <Vignette strength={0.6} />}
          <Scoreboard home={2} away={1} sub="SEMIFINAL · IDA" flashAt={fNet} side="away" />
          <Tag cam={cam} num={1} at={[-1.6 * gkT, 3.0, 31.3]} from={4} />
          <BigText text="¡GOLAZO!" at={fNet + 2} x={540} y={470} size={150} color={C.gallos} rotate={-6} />
          <Flash at={fNet} />
          <Cap id="s06" offset={fNet} />
        </>
      }
    >
      <Stadium frame={f} />
      <Goal z={32} bulge={Bulge(f, fNet)} bulgeX={-target[0]} bulgeY={target[1]} />
      <Player kit={KIT.gallos} number={9} comb pos={[atkX, 0, atkZ]} pose={atk} face={jump > 0.2 ? "open" : "angry"} />
      <Player kit={KIT.gallos} number={7} comb pos={[-12 + Math.min(t, 10) * 0.1, 0, 20.5]} pose={{ ...(t < 10 ? { legR: 1.2 } : idlePose(f)), rotY: 1.4 }} face="angry" />
      <Player kit={KIT.stuat} number={4} pos={[2.8, 0, 26]} pose={{ ...runPose(t * 0.4, 0.4), rotY: Math.PI - 0.3 }} face="o" />
      <Player kit={KIT.stuat} number={3} pos={[-2.5, 0, 27.2]} pose={{ ...idlePose(f), rotY: Math.PI + 0.4 }} face="o" />
      <Player
        kit={KIT.stuatGk}
        number={1}
        gloves
        pos={[-1.6 * gkT, 0, 31.3]}
        pose={{ rotY: Math.PI, rotZ: 1.2 * gkT, lift: Math.sin(gkT * Math.PI) * 0.9, armLz: 2.4 * gkT, armRz: 2.4 * gkT }}
        face="o"
      />
      <Ball pos={ball} spin={t * 0.7} />
    </Shot>
  );
};

/* ---------- 7. Volley 2, last minute: seen from behind our net ---------- */

export const SceneVolley2: React.FC = () => {
  const f = useCurrentFrame();
  const vv = V2_VOLLEY;
  const net = vv + 6;
  const crossFrom: V3 = [12, 0.3, 24];
  const contact: V3 = [-1.0, 1.4, 22.6];
  const target: V3 = [1.7, 1.7, 33.9];
  const ball: V3 =
    f < vv - 24 ? crossFrom : f <= vv ? ballFlight(f, vv - 24, vv, crossFrom, contact, 4) : f <= net ? ballFlight(f, vv, net, contact, target, 0.2) : [target[0], ip(f, [net, net + 10], [target[1], 0.2]), target[2] - 0.2];
  const jump = ip(f, [vv - 7, vv, vv + 6], [0, 1, 0.35]);
  const down = ip(f, [vv + 6, vv + 9], [0, 1]);
  const cheer = ip(f, [net + 14, net + 22], [0, 1]);
  let atk: Pose =
    f < vv - 7
      ? { ...runPose(f * 0.5, 0.7), rotY: 0.15 }
      : { rotY: 0, rotZ: 1.2 * jump + 0.3 * down, lift: 1.1 * jump * (1 - down) + 0.3 * down, legL: ip(f, [vv - 6, vv, vv + 4], [-0.6, 1.9, 1.1]), legR: -0.4, armLz: 0.6, armRz: 1.2 };
  if (cheer > 0) atk = cheerPose(f, 1);
  const atkPos: V3 = [ip(f, [0, vv - 7], [-3.2, -1.3]), 0, ip(f, [0, vv - 7], [15, 22.3])];
  const gkT = ip(f, [vv + 1, net + 3], [0, 1]);
  const cam0: Cam = { pos: [-2.8, 2.1, 38.6], look: [-1.0, 1.4, 22], fov: 52 };
  const cam1: Cam = { pos: [-2.2, 2.0, 37.4], look: [-1.0, 1.5, 22], fov: 48 };
  const cam = shake(camMove(f, 0, vv, cam0, cam1), f, net, 0.45, 18);
  const card = usePop(net + 8, 10);
  return (
    <Shot
      cam={cam}
      overlay={
        <>
          <Scoreboard home={2} away={2} sub="SEMIFINAL · IDA" flashAt={net} side="away" />
          <Sticker text="ÚLTIMO MINUTO" at={LEAD} x={540} y={350} size={60} bg={C.red} />
          <BigText text="90'" at={LEAD + 4} x={540} y={500} size={190} color="white" until={vv + 2} />
          <Tag cam={cam} num={1} at={[1.2 + 1.4 * gkT, 3.0, 31.4]} from={4} />
          <Flash at={net} />
          {f >= net + 8 && (
            <div
              style={{
                position: "absolute",
                left: 540,
                top: 560,
                transform: `translate(-50%,-50%) rotate(-5deg) scale(${card})`,
                background: "white",
                border: `8px solid ${C.green}`,
                borderRadius: 26,
                padding: "14px 60px 6px",
                textAlign: "center",
                boxShadow: "0 12px 0 rgba(0,0,0,0.35)",
              }}
            >
              <div style={{ fontFamily: DISPLAY, fontSize: 64, color: C.ink }}>¡EMPATE!</div>
              <div style={{ fontFamily: DISPLAY, fontSize: 150, lineHeight: 1, color: C.green, textShadow: textStroke(4, "#0B5A24") }}>2 – 2</div>
            </div>
          )}
          <Cap id="s07" offset={LEAD} />
        </>
      }
    >
      <Stadium frame={f} excite={f > net ? 0.6 : 0} />
      <Goal z={32} bulge={Bulge(f, net) * 1.3} bulgeX={target[0]} bulgeY={target[1]} />
      <Player kit={KIT.gallos} number={10} comb pos={atkPos} pose={atk} face={jump > 0.2 || cheer > 0 ? "open" : "angry"} />
      <Player kit={KIT.stuat} number={5} pos={[1.8, 0, 24.5]} pose={{ ...idlePose(f), rotY: Math.PI - 0.8 }} face="o" />
      <Player kit={KIT.stuat} number={2} pos={[-4.5, 0, 26.5]} pose={{ ...runPose(f * 0.4, 0.4), rotY: Math.PI + 0.6 }} face="o" />
      <Player kit={KIT.gallos} number={11} comb pos={[5, 0, 20]} pose={{ ...(f > net ? cheerPose(f, 3) : idlePose(f)), rotY: -0.6 }} face={f > net ? "open" : "angry"} />
      <Player
        kit={KIT.stuatGk}
        number={1}
        gloves
        pos={[1.2 + 1.4 * gkT, 0, 31.4]}
        pose={{ rotY: Math.PI, rotZ: 1.2 * gkT, lift: Math.sin(gkT * Math.PI) * 0.9, armLz: 2.4 * gkT, armRz: 2.4 * gkT }}
        face="o"
      />
      <Ball pos={ball} spin={f * 0.7} />
    </Shot>
  );
};

/* ---------- 8. Coach: see you in the second leg ---------- */

export const SceneCoach: React.FC = () => {
  const f = useCurrentFrame();
  const cam = camMove(f, 0, 90, { ...COACH_CAM, pos: [1.05, 2.45, 6.4] }, { ...COACH_CAM, pos: [1.05, 2.45, 7.0] });
  const thumbs = ip(f, [LEAD + wordAt("s08", 2), LEAD + wordAt("s08", 2) + 8], [0, 1]);
  return (
    <Shot
      cam={cam}
      overlay={
        <>
          <Scoreboard home={2} away={2} sub="FINAL · IDA" />
          {f < LEAD + wordAt("s08", 2) && <ResultCard title="IDA DE SEMIS" score="2 – 2" at={2} y={440} />}
          <Sticker text={"NOS VEMOS EN\nLA VUELTA"} at={LEAD + wordAt("s08", 2)} x={540} y={470} size={78} rotate={-3} />
          <Cap id="s08" offset={LEAD} />
        </>
      }
    >
      <CoachSet frame={f}>
        <Coach rotY={0.22} talk={talking(f, LEAD, V.s08)} armR={0.4 + thumbs * 1.0} armRz={0.2 + thumbs * 0.4} armL={0.2} armLz={0.3} face="smile" />
      </CoachSet>
    </Shot>
  );
};

/* ---------- 9. Money ---------- */

export const RAISED = 14000 - 10534;

export const SceneMoney: React.FC = () => {
  const f = useCurrentFrame();
  const amount = LEAD + wordAt("s09", 3);
  const day = LEAD + wordAt("s09", 14);
  const cam = camMove(f, 0, 140, COACH_CAM, { ...COACH_CAM, pos: [1.05, 2.45, 6.2] });
  const pulse = f > day ? 1 + Math.sin((f - day) * 0.5) * 0.04 : 1;
  return (
    <Shot
      cam={cam}
      overlay={
        <>
          <MoneyBar raised={RAISED} goal={14000} at={0} />
          <Sticker text="NOS FALTAN" at={LEAD + wordAt("s09", 1)} x={540} y={330} size={60} />
          <BigText text={fmtMoney(10534)} at={amount} x={540} y={470} size={175} color={C.gold} />
          {f >= day && (
            <div style={{ position: "absolute", left: 0, right: 0, top: 650, display: "flex", justifyContent: "center", transform: `scale(${pulse})` }}>
              <Sticker text="¡SOLO QUEDA 1 DÍA!" at={day} x={540} y={0} size={70} rotate={-6} bg="#B3121B" />
            </div>
          )}
          <Cap id="s09" offset={LEAD} />
        </>
      }
    >
      <CoachSet frame={f}>
        <Coach rotY={0.22} talk={talking(f, LEAD, V.s09)} worried={1} face="sad" armR={0.3} armRz={2.3} armL={0.1} armLz={0.25} />
      </CoachSet>
    </Shot>
  );
};

/* ---------- 10. CTA ---------- */

const Heart = () => (
  <svg width="64" height="58" viewBox="0 0 32 29">
    <path d="M16 28 C 6 20, 0 14, 0 8 A 8 8 0 0 1 16 5 A 8 8 0 0 1 32 8 C 32 14, 26 20, 16 28 Z" fill="#E8232E" />
  </svg>
);
const Bubble = () => (
  <svg width="64" height="58" viewBox="0 0 32 29">
    <path d="M4 2 H28 A4 4 0 0 1 32 6 V18 A4 4 0 0 1 28 22 H12 L5 28 V22 H4 A4 4 0 0 1 0 18 V6 A4 4 0 0 1 4 2 Z" fill="#2F7BEA" />
    {[9, 16, 23].map((x) => (
      <circle key={x} cx={x} cy={12} r={2.3} fill="white" />
    ))}
  </svg>
);
const Bell = () => (
  <svg width="64" height="58" viewBox="0 0 32 29">
    <rect x="0" y="0" width="32" height="29" rx="7" fill="#E8232E" />
    <path d="M16 5 C 11 5, 9 9, 9 13 V18 L6.5 21 H25.5 L23 18 V13 C 23 9, 21 5, 16 5 Z" fill="white" />
    <circle cx="16" cy="23.5" r="2.4" fill="white" />
  </svg>
);

export const SceneCta: React.FC = () => {
  const f = useCurrentFrame();
  const cam = camMove(f, 0, 160, { ...COACH_CAM, pos: [1.05, 2.45, 7.2] }, { ...COACH_CAM, pos: [1.05, 2.45, 6.7] });
  const end = LEAD + V.s10;
  return (
    <Shot
      cam={cam}
      overlay={
        <>
          <MoneyBar raised={RAISED} goal={14000} at={-60} />
          <CtaCard icon={<Heart />} label="1 LIKE" value="$1" at={LEAD + wordAt("s10", 1)} y={300} />
          <CtaCard icon={<Bubble />} label="1 COMENT." value="$10" at={LEAD + wordAt("s10", 5)} y={430} />
          <CtaCard icon={<Bell />} label="1 SUSCRIP." value="$100" at={LEAD + wordAt("s10", 9)} y={560} />
          <BigText text="¡AYÚDANOS!" at={end + 2} x={540} y={760} size={120} color={C.gold} rotate={-4} />
          <Cap id="s10" offset={LEAD} />
        </>
      }
    >
      <CoachSet frame={f} excite={f > end ? 1 : 0.3}>
        <Coach rotY={0.22} talk={talking(f, LEAD, V.s10)} armR={0.2} armRz={2.2 + Math.sin(f * 0.25) * 0.15} face={f > end ? "open" : "smile"} bob={f > end ? Math.abs(Math.sin(f * 0.3)) * 0.2 : 0} />
      </CoachSet>
    </Shot>
  );
};

/* ---------- 11. ¡Comenta ya! ---------- */

const Chip: React.FC<{ icon: React.ReactNode; text: string }> = ({ icon, text }) => (
  <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
    <div style={{ transform: "scale(0.85)", width: 56, height: 50, display: "flex", alignItems: "center", justifyContent: "center" }}>{icon}</div>
    <span style={{ fontFamily: DISPLAY, fontSize: 50, color: "#18B24B" }}>{text}</span>
  </div>
);

export const SceneComenta: React.FC = () => {
  const f = useCurrentFrame();
  const cam = camMove(f, 0, 90, { pos: [0, 2.3, 8.6], look: [0, 2.0, 0], fov: 50 }, { pos: [0, 2.3, 7.8], look: [0, 2.0, 0], fov: 50 });
  const chips = usePop(6, 11);
  const arrow = Math.sin(f * 0.35) * 14;
  return (
    <Shot
      cam={cam}
      overlay={
        <>
          <Confetti count={45} />
          <MoneyBar raised={RAISED} goal={14000} at={-60} />
          <BigText text="¡COMENTA YA!" at={2} x={540} y={330} size={120} color={C.gold} />
          <div
            style={{
              position: "absolute",
              left: 540,
              top: 430,
              transform: `translate(-50%,0) scale(${chips})`,
              display: "flex",
              gap: 26,
              background: "white",
              borderRadius: 18,
              padding: "6px 24px",
              boxShadow: "0 6px 0 rgba(0,0,0,0.35)",
            }}
          >
            <Chip icon={<Heart />} text="$1" />
            <Chip icon={<Bubble />} text="$10" />
            <Chip icon={<Bell />} text="$100" />
          </div>
          <div
            style={{
              position: "absolute",
              right: 40 - arrow,
              top: 1230,
              fontFamily: DISPLAY,
              fontSize: 64,
              color: C.gold,
              textShadow: textStroke(4),
            }}
          >
            AQUÍ →
          </div>
          <Cap id="s11" offset={LEAD} />
        </>
      }
    >
      <Pitch zMin={-11} />
      <TreeLine z={-14} />
      <Goal z={-12} />
      <Coach talk={talking(f, LEAD, V.s11)} armR={0.1} armRz={1.5 + Math.sin(f * 0.3) * 0.12} armL={0.2} armLz={0.25} face="smile" rotY={-0.15} />
      <Ball pos={[1.35, 0.25, 0.5]} spin={f * 0.1} r={0.25} />
    </Shot>
  );
};

export type { Face };
