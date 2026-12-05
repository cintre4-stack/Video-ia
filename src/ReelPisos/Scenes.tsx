import React from "react";
import { AbsoluteFill, Easing, interpolate, random, useCurrentFrame } from "remotion";
import { Blocky, Look } from "../ReelPueblo/Blocky";
import { Counter, Grade } from "../ReelPueblo/Overlay";
import { blinking, camAt, idle, lerp, walk } from "../ReelPueblo/Scenes";
import { C, font } from "../ReelPueblo/theme";
import { Billboard, Cam, G, Stage3D } from "../ReelPueblo/three";
import { Lamp, Plaza, Sidewalk, Sky, Tree } from "../ReelPueblo/Town";
import { Birds, TownDressing } from "./Decor";
import { Cheque, Clouds3D, Confetti, fmt, PlusOne, Stage, Tower, towerHeight } from "./Props";
import { INTRO_POP, LEAD, MONTAGE_START, RACE_START, SPACE_POP, WIN_AT } from "./timeline";
import { VOICE_CAPTIONS } from "./voiceover.generated";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const chunkAt = (line: keyof typeof VOICE_CAPTIONS, i: number) => LEAD + VOICE_CAPTIONS[line][i].from;

/** Storeys → drawn storeys. Log scale up to 50,000 (42 drawn), linear after. */
const visual = (n: number) => {
  if (n <= 6) return n;
  if (n <= 50000) return 6 + (36 * Math.log10(n / 6)) / Math.log10(50000 / 6);
  return 42 + ((n - 50000) / 17000) * 14;
};

const pisos = (n: number, size: number, extra?: Partial<React.ComponentProps<typeof Counter>>) => (
  <Counter value={fmt(n)} suffix={Math.round(n) === 1 ? "piso" : "pisos"} size={size} {...extra} />
);

// ---------- cast (all adults) ----------

const ME: Look = { shirt: "#D9534F", pants: C.denim, hat: "cap", hatColor: "#2F5DA8", hair: "short", hairColor: "#4A3020" };
const CHUY: Look = {
  shirt: C.white,
  pants: C.brown,
  skin: C.skinOld,
  hat: "sunhat",
  hatColor: "#A87A45",
  hair: "sides",
  hairColor: "#9A9A9A",
  mustache: "#2A2A2A",
  brows: "#2A2A2A",
};
const MAYOR: Look = {
  shirt: "#5E6B7A",
  pants: "#3E4652",
  hat: "tophat",
  hatColor: "#2F4A3A",
  sash: { color: "#C8323C", text: "ALCALDE" },
  mustache: "#1E1A1D",
  hair: "short",
  hairColor: "#1E1A1D",
};
const CROWD: Look[] = [
  { shirt: C.coral, pants: C.denim, hair: "short", hairColor: "#3A2A20" },
  { shirt: C.lilac, pants: C.navy, hair: "long", hairColor: "#C98B4E" },
  { shirt: C.green, pants: C.brownDark, hat: "sunhat", hatColor: "#D9B47A" },
  { shirt: C.pink, pants: C.white, hair: "long", hairColor: "#2E2622" },
  { shirt: C.navy, pants: C.grey, hair: "short", hairColor: "#E0C07A" },
  { shirt: C.teal, pants: C.navy, hair: "bun", hairColor: "#8A5A3A", glasses: true },
];

// ---------- the street ----------

const HZ = -300; // house row
const MY_X = 0;
const CHUY_X = 650;
const NEIGHBOURS = [
  { x: -650, floors: 3, wall: C.wallBlue, roof: C.roofBlue },
  { x: -1250, floors: 2, wall: C.wallLilac, roof: C.roofRed },
  { x: -1850, floors: 4, wall: C.wallMint, roof: C.roofGreen },
  { x: 1300, floors: 5, wall: C.wallPink, roof: C.roofBlue },
  { x: 1900, floors: 2, wall: C.wallBlue, roof: C.roofRed },
];
const MY_WALL = "#F6D7A8";
const CHUY_WALL = "#E9B98A";

const Street: React.FC<{
  my: number;
  chuy: number;
  myShake?: number;
  chuyShake?: number;
  labels?: "all" | "towers" | "none";
  labelSize?: number;
  myLabel?: React.ReactNode;
  chuyLabel?: React.ReactNode;
  neighbourBonus?: number;
  myRoof?: React.ReactNode;
  chuyRoof?: React.ReactNode;
  /** How far the two tower counters are pushed apart (left / right). */
  spreadLabels?: number;
  /** Passers-by on the sidewalk (off for close shots, so nobody walks through the frame). */
  people?: boolean;
}> = ({ my, chuy, myShake = 0, chuyShake = 0, labels = "none", labelSize = 110, myLabel, chuyLabel, neighbourBonus = 0, myRoof, chuyRoof, spreadLabels = 0, people = true }) => (
  <>
    <Plaza w={9000} d={7000} />
    <TownDressing people={people} />
    <Sidewalk w={9000} d={240} z={HZ + 260} />
    {NEIGHBOURS.map((n, i) => {
      const fl = n.floors + (i === 0 ? neighbourBonus : 0);
      return (
        <Tower
          key={n.x}
          x={n.x}
          z={HZ}
          floors={fl}
          wall={n.wall}
          roof={n.roof}
          shake={i === 0 && neighbourBonus > 0 && neighbourBonus < 1 ? 5 : 0}
          label={labels === "all" ? pisos(Math.floor(fl + 0.001), labelSize) : undefined}
        />
      );
    })}
    <Tower
      x={MY_X}
      z={HZ}
      floors={visual(my)}
      wall={MY_WALL}
      roof={C.roofRed}
      door="#3F6FB0"
      shake={myShake}
      label={myLabel ?? (labels !== "none" ? pisos(my, labelSize) : undefined)}
      labelX={-spreadLabels}
      onRoof={myRoof}
    />
    <Tower
      x={CHUY_X}
      z={HZ}
      floors={visual(chuy)}
      wall={CHUY_WALL}
      roof={C.roofGreen}
      shake={chuyShake}
      label={chuyLabel ?? (labels !== "none" ? pisos(chuy, labelSize) : undefined)}
      labelX={spreadLabels}
      onRoof={chuyRoof}
    />
    <Tree x={-950} z={200} />
    <Tree x={1000} z={250} s={0.9} />
    <Tree x={-1500} z={700} s={1.1} />
    <Lamp x={1050} z={60} />
    <Lamp x={-1050} z={60} />
    <Clouds3D y={-3600} cx={300} cz={HZ} n={9} spread={2600} seed="low" />
    <Clouds3D y={-6200} cx={300} cz={HZ} n={9} spread={3000} seed="high" />
  </>
);

const Shot: React.FC<{ cam: Cam; children: React.ReactNode; sky?: "day" | "sunset" }> = ({ cam, children, sky = "day" }) => {
  const t = useCurrentFrame();
  return (
    <AbsoluteFill>
      <Sky variant={sky} shift={t * 0.6 - cam.yaw * 12} />
      <Birds />
      <Stage3D cam={cam}>{children}</Stage3D>
      <Grade />
    </AbsoluteFill>
  );
};

/** A row of "+1" popping out of a roof every few frames from `from` to `to`. */
const PlusOnes: React.FC<{ from: number; to: number; every?: number; size?: number }> = ({ from, to, every = 7, size = 90 }) => {
  const out: React.ReactNode[] = [];
  for (let at = from; at < to; at += every) {
    out.push(
      <div key={at} style={{ position: "absolute", left: (random(`p${at}`) - 0.5) * 260, top: 0 }}>
        <PlusOne at={at} text="+1" size={size} />
      </div>,
    );
  }
  return <>{out}</>;
};

// ---------- shots ----------

export const ShotIntro: React.FC<{ frames: number }> = ({ frames }) => {
  const f = useCurrentFrame();
  const cam = camAt(f, [0, frames], { x: 150, y: -420, z: HZ + 200, yaw: -10, pitch: 5, dist: 2100 }, { yaw: -3, dist: 1800 });
  const bonus = lerp(f, [INTRO_POP, INTRO_POP + 10], [0, 1]);
  return (
    <Shot cam={cam}>
      <Street my={1} chuy={50000} labels="all" labelSize={120} neighbourBonus={bonus} />
      <G x={-650} z={HZ}>
        <Billboard y={-towerHeight(4) - 420}>
          <PlusOne at={INTRO_POP + 4} size={110} />
        </Billboard>
      </G>
      <Blocky x={-900 + f * 3.4} z={150} ry={90} look={CROWD[0]} pose={walk(f)} />
      <Blocky x={500 - f * 3} z={330} ry={-90} look={CROWD[3]} pose={walk(f + 6)} />
      <Blocky x={-250} z={40} ry={20} look={CROWD[4]} pose={idle(f)} face={blinking(f, "smile")} />
    </Shot>
  );
};

export const ShotChuy: React.FC<{ frames: number }> = ({ frames }) => {
  const f = useCurrentFrame();
  const top = towerHeight(visual(50000));
  const rise = interpolate(f, [chunkAt("s02", 3), frames - 24], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  const cam: Cam = {
    x: CHUY_X - 60,
    y: -240 - rise * (top + 150 - 240),
    z: HZ + 280 - rise * 280,
    yaw: -8 + rise * 14,
    pitch: 2 + rise * 4,
    dist: 860 + rise * 950,
  };
  return (
    <Shot cam={cam}>
      <Street my={1} chuy={50000} people={false} chuyLabel={pisos(50000, 190, { appearAt: chunkAt("s02", 5) })} />
      <Blocky
        x={CHUY_X - 60}
        z={HZ + 230}
        look={CHUY}
        pose={{ ...idle(f), liftR: 25, liftL: 25, armL: -15, armR: -15 }}
        face={blinking(f, "grin")}
      />
    </Shot>
  );
};

export const ShotMe: React.FC<{ frames: number }> = ({ frames }) => {
  const f = useCurrentFrame();
  const cam = camAt(f, [0, frames], { x: MY_X, y: -230, z: HZ + 220, yaw: 6, pitch: -2, dist: 900 }, { yaw: 1, dist: 700 });
  const lbl = chunkAt("s03", 3);
  return (
    <Shot cam={cam}>
      <Street my={1} chuy={50000} people={false} myLabel={pisos(1, 120, { appearAt: lbl })} />
      <Blocky x={MY_X} z={HZ + 230} look={ME} pose={{ ...idle(f), headPitch: 8 }} face={blinking(f, "sad", 20)} />
    </Shot>
  );
};

const StageScene: React.FC<{ f: number; mayorWave: number; cheque?: number; crowd?: boolean }> = ({ f, mayorWave, cheque = 0, crowd = true }) => (
  <>
    <Stage x={0} z={350} />
    <Blocky x={-40} y={-80} z={360} look={MAYOR} pose={{ ...idle(f), liftR: mayorWave }} face={mayorWave > 60 ? "happy" : blinking(f, "smile")} />
    {cheque > 0 ? (
      <G x={300} y={-80} z={380}>
        <G y={-150} s={cheque}>
          <Cheque />
        </G>
      </G>
    ) : null}
    {(crowd ? [
      [-360, 820],
      [-120, 860],
      [140, 830],
      [380, 850],
      [-250, 1050],
      [20, 1080],
      [280, 1060],
    ] : []).map(([x, z], i) => (
      <Blocky key={i} x={x} z={z} ry={180} look={i === 3 ? ME : CROWD[i % CROWD.length]} pose={idle(f, i * 9)} />
    ))}
  </>
);

export const ShotCrowd: React.FC<{ frames: number }> = ({ frames }) => {
  const f = useCurrentFrame();
  const cam = camAt(f, [0, frames], { x: 0, y: -260, z: 700, yaw: 4, pitch: 6, dist: 1500 }, { dist: 1250 });
  return (
    <Shot cam={cam}>
      <Street my={1} chuy={50000} />
      <StageScene f={f} mayorWave={0} />
    </Shot>
  );
};

export const ShotMayor: React.FC<{ frames: number }> = ({ frames }) => {
  const f = useCurrentFrame();
  const cam = camAt(f, [0, frames], { x: 120, y: -290, z: 360, yaw: -6, pitch: -3, dist: 1000 }, { yaw: 2, dist: 860 });
  const wave = lerp(f, [4, 14], [0, 150]) + Math.sin(f / 3) * 10;
  const cheque = interpolate(f, [chunkAt("s05", 3) - 2, chunkAt("s05", 3) + 6, chunkAt("s05", 3) + 10], [0, 1.15, 1], clamp);
  return (
    <Shot cam={cam}>
      <Street my={1} chuy={50000} people={false} />
      <StageScene f={f} mayorWave={wave} cheque={cheque} crowd={false} />
    </Shot>
  );
};

export const ShotDecide: React.FC<{ frames: number }> = ({ frames }) => {
  const f = useCurrentFrame();
  const cam = camAt(f, [0, frames], { x: MY_X, y: -250, z: HZ + 230, yaw: 0, pitch: -2, dist: 560 }, { dist: 760, y: -220 });
  const go = chunkAt("s06", 1);
  const turn = lerp(f, [go, go + 8], [0, 180]);
  const z = HZ + 230 - Math.max(0, f - go - 8) * 7;
  return (
    <Shot cam={cam}>
      <Street my={1} chuy={50000} people={false} />
      <Blocky
        x={MY_X}
        z={Math.max(HZ + 130, z)}
        ry={turn}
        look={ME}
        pose={f > go + 6 ? walk(f, 0.6, 38) : idle(f)}
        face={f < chunkAt("s06", 0) + 10 ? "surprised" : "grin"}
      />
    </Shot>
  );
};

export const ShotMontage: React.FC<{ frames: number }> = ({ frames }) => {
  const f = useCurrentFrame();
  const p = interpolate(f, [MONTAGE_START + 4, frames - 14], [0, 1], { ...clamp, easing: Easing.in(Easing.quad) });
  const n = f < MONTAGE_START + 4 ? 1 : Math.min(50000, Math.round(Math.pow(50000, p)));
  const h = towerHeight(visual(n));
  const cam: Cam = { x: 325, y: -Math.max(400, h - 250), z: HZ, yaw: -6 + p * 10, pitch: 3, dist: 2000 + p * 900 };
  return (
    <Shot cam={cam}>
      <Street
        my={n}
        chuy={50000}
        myShake={f > MONTAGE_START && f < frames - 10 ? 7 : 0}
        myLabel={pisos(n, 170)}
        chuyLabel={pisos(50000, 170)}
        spreadLabels={p > 0.4 ? 280 : 0}
        myRoof={
          <Billboard y={-120}>
            <PlusOnes from={MONTAGE_START + 4} to={frames - 14} every={5} size={100} />
          </Billboard>
        }
      />
    </Shot>
  );
};

export const ShotEqual: React.FC<{ frames: number }> = ({ frames }) => {
  const f = useCurrentFrame();
  const top = towerHeight(visual(50000));
  const cam = camAt(f, [0, frames], { x: 325, y: -top * 0.52, z: HZ, yaw: -6, pitch: -2, dist: 7800 }, { yaw: 2, dist: 7200 });
  return (
    <Shot cam={cam}>
      <Street my={50000} chuy={50000} labels="towers" labelSize={300} spreadLabels={760} />
    </Shot>
  );
};

export const ShotDare: React.FC<{ frames: number }> = ({ frames }) => {
  const f = useCurrentFrame();
  const cam = camAt(f, [0, frames], { x: 345, y: -220, z: HZ + 260, yaw: -6, pitch: -2, dist: 1150 }, { yaw: 4, dist: 950 });
  const point = lerp(f, [chunkAt("s09", 0), chunkAt("s09", 0) + 8], [0, 1]);
  return (
    <Shot cam={cam}>
      <Street my={50000} chuy={50000} people={false} />
      <Blocky x={170} z={HZ + 260} ry={60} look={ME} pose={idle(f)} face={blinking(f, "surprised")} />
      <Blocky
        x={520}
        z={HZ + 260}
        ry={-60}
        look={CHUY}
        pose={{ ...idle(f, 10), armR: point * 88 }}
        face={point > 0.5 ? "neutral" : blinking(f, "smile")}
      />
    </Shot>
  );
};

/** Race curves: Chuy leads early, I overtake at the very end. */
const raceN = (p: number, who: "me" | "chuy") =>
  who === "me" ? 50000 + 16998 * Math.pow(p, 1.7) : 50000 + 16996 * Math.pow(p, 0.75);

const AerialTops: React.FC<{ me: number; chuy: number; shake: boolean; yaw: number; extra?: React.ReactNode; myLabel?: React.ReactNode }> = ({
  me,
  chuy,
  shake,
  yaw,
  extra,
  myLabel,
}) => {
  const top = Math.max(towerHeight(visual(me)), towerHeight(visual(chuy)));
  const cam: Cam = { x: 325, y: -top + 120, z: HZ, yaw, pitch: 9, dist: 2700 };
  return (
    <Shot cam={cam}>
      <Street
        my={me}
        chuy={chuy}
        myShake={shake ? 7 : 0}
        chuyShake={shake ? 7 : 0}
        myLabel={myLabel ?? pisos(me, 110)}
        chuyLabel={pisos(chuy, 110)}
        spreadLabels={300}
      />
      <Clouds3D y={-top + 900} cx={325} cz={HZ} n={12} spread={2200} seed="race" />
      {extra}
    </Shot>
  );
};

export const ShotRace: React.FC<{ frames: number }> = ({ frames }) => {
  const f = useCurrentFrame();
  const p = interpolate(f, [RACE_START, frames - 4], [0, 1], clamp);
  const racing = f >= RACE_START;
  return (
    <AerialTops
      me={raceN(p, "me")}
      chuy={raceN(p, "chuy")}
      shake={racing}
      yaw={-14 + (f / frames) * 20}
      extra={
        racing ? (
          <>
            <G x={MY_X} z={HZ} y={-towerHeight(visual(raceN(p, "me")))}>
              <Billboard y={-120}>
                <PlusOnes from={RACE_START} to={frames} every={6} size={90} />
              </Billboard>
            </G>
            <G x={CHUY_X} z={HZ} y={-towerHeight(visual(raceN(p, "chuy")))}>
              <Billboard y={-120}>
                <PlusOnes from={RACE_START + 3} to={frames} every={6} size={90} />
              </Billboard>
            </G>
          </>
        ) : null
      }
    />
  );
};

export const ShotWin: React.FC<{ frames: number }> = () => {
  const f = useCurrentFrame();
  const me = f < WIN_AT ? 66998 : 67000;
  const ground = f >= WIN_AT + 50;
  if (!ground) {
    return (
      <>
        <AerialTops
          me={me}
          chuy={66999}
          shake={false}
          yaw={6}
          myLabel={pisos(me, 130, { from: "66,998", value: "67,000", changeAt: WIN_AT })}
        />
        <Confetti at={WIN_AT} />
      </>
    );
  }
  const g = f - WIN_AT - 50;
  const cam = camAt(g, [0, 80], { x: 80, y: -240, z: HZ + 300, yaw: -4, pitch: -2, dist: 1350 }, { dist: 1150 });
  return (
    <>
      <Shot cam={cam}>
        <Street my={67000} chuy={66999} people={false} />
        <Blocky x={-250} z={HZ + 300} look={ME} pose={{ ...idle(f), liftR: 150 + Math.sin(f / 3) * 15, liftL: 150 - Math.sin(f / 3) * 15, bob: -Math.abs(Math.sin(f / 4)) * 10 }} face="grin" />
        <Blocky x={420} z={HZ + 290} ry={-25} look={MAYOR} pose={idle(f)} face="happy" />
        <G x={60} y={-260} z={HZ + 330}>
          <Cheque />
        </G>
        <Blocky x={760} z={HZ + 200} ry={-30} look={CHUY} pose={{ headPitch: 10 }} face="sad" />
      </Shot>
      <Confetti at={WIN_AT + 50} n={60} />
    </>
  );
};

/** 2D: the planet from orbit, my house poking out of the atmosphere. */
export const ShotSpace: React.FC<{ frames: number }> = ({ frames }) => {
  const f = useCurrentFrame();
  const zoom = interpolate(f, [0, frames], [1.08, 1], clamp);
  const popped = f >= SPACE_POP;
  const shake = popped && f < SPACE_POP + 40 ? Math.sin(f * 2.3) * 5 : 0;
  const stars = new Array(120).fill(0).map((_, i) => ({ x: random(`sx${i}`) * 1080, y: random(`sy${i}`) * 1400, r: 1 + random(`sr${i}`) * 2.6 }));
  return (
    <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 100%, #1B2A5C 0%, #0A0F26 55%, #04050F 100%)", overflow: "hidden" }}>
      {stars.map((s, i) => (
        <div
          key={i}
          style={{
            position: "absolute",
            left: s.x,
            top: s.y,
            width: s.r * 2,
            height: s.r * 2,
            borderRadius: s.r,
            background: "#FFFFFF",
            opacity: 0.5 + 0.5 * Math.sin(f / 8 + i),
          }}
        />
      ))}
      {/* moon */}
      <div style={{ position: "absolute", left: 790, top: 220, width: 130, height: 130, borderRadius: 65, background: "radial-gradient(circle at 35% 35%, #F4F1E6, #B9B4A6)" }} />
      <AbsoluteFill style={{ transform: `scale(${zoom})`, transformOrigin: "50% 80%" }}>
        {/* tower */}
        <div style={{ position: "absolute", left: 540 - 26 + shake, top: 560, width: 52, height: 1000, background: "repeating-linear-gradient(to bottom, #F6D7A8 0 18px, #86AEDD 18px 26px)", boxShadow: "inset -14px 0 0 rgba(0,0,0,0.15)" }} />
        <div style={{ position: "absolute", left: 540 - 40 + shake, top: 520, width: 80, height: 44, background: "#B8504A", clipPath: "polygon(50% 0, 100% 100%, 0 100%)" }} />
        {/* planet */}
        <div
          style={{
            position: "absolute",
            left: -900,
            top: 1240,
            width: 2880,
            height: 2880,
            borderRadius: "50%",
            background: "radial-gradient(circle at 50% 8%, #5DB0F0 0%, #2D73C7 20%, #1D4C99 45%)",
            boxShadow: "0 -20px 60px 20px rgba(120,190,255,0.55)",
          }}
        >
          {[
            [1180, 40, 380, 120],
            [1700, 110, 300, 160],
            [820, 160, 260, 110],
          ].map(([x, y, w, h], i) => (
            <div key={i} style={{ position: "absolute", left: x, top: y, width: w, height: h, borderRadius: 60, background: "#5DAA4F" }} />
          ))}
        </div>
        {/* label */}
        <div style={{ position: "absolute", left: 0, right: 0, top: 330, display: "flex", justifyContent: "center" }}>
          {pisos(popped ? 67001 : 67000, 130, { from: "67,000", value: "67,001", changeAt: SPACE_POP })}
        </div>
        <div style={{ position: "absolute", left: 0, right: 0, top: 230, display: "flex", justifyContent: "center" }}>
          <PlusOne at={SPACE_POP + 2} text="+1" size={110} />
        </div>
      </AbsoluteFill>
      <div style={{ position: "absolute", left: 40, top: 60, fontFamily: font, fontWeight: 800, fontSize: 30, color: "rgba(255,255,255,0.6)" }}>
        VISTA DESDE LA ESTACIÓN ESPACIAL
      </div>
    </AbsoluteFill>
  );
};

export const SHOT_COMPONENTS: Record<string, React.FC<{ frames: number }>> = {
  intro: ShotIntro,
  chuy: ShotChuy,
  me: ShotMe,
  crowd: ShotCrowd,
  mayor: ShotMayor,
  decide: ShotDecide,
  montage: ShotMontage,
  equal: ShotEqual,
  dare: ShotDare,
  race: ShotRace,
  win: ShotWin,
  space: ShotSpace,
};
