import React from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from "remotion";
import { Blocky, Look, Pose } from "./Blocky";
import { Grade, Heart } from "./Overlay";
import { C } from "./theme";
import { Billboard, Box, Cam, G, Stage3D } from "./three";
import { GIRL_FLIP, LEAD, ZERO_FLIP } from "./timeline";
import { Bench, Fountain, House, Lamp, Planter, Plaza, Sidewalk, Sky, Tree } from "./Town";
import { VOICE_CAPTIONS } from "./voiceover.generated";

// ---------- helpers ----------

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ease = Easing.bezier(0.45, 0, 0.25, 1);

/** Interpolate between two camera states over a frame range. */
export const camAt = (frame: number, range: [number, number], a: Cam, b: Partial<Cam>): Cam => {
  const t = interpolate(frame, range, [0, 1], { ...clamp, easing: ease });
  const out = { ...a };
  (Object.keys(b) as (keyof Cam)[]).forEach((k) => {
    const from = a[k] ?? 1500;
    out[k] = from + ((b[k] as number) - from) * t;
  });
  return out;
};

export const lerp = (frame: number, range: number[], values: number[]) =>
  interpolate(frame, range, values, { ...clamp, easing: ease });

/** Walk cycle pose for a given frame. */
export const walk = (f: number, speed = 0.32, amp = 30): Pose => {
  const s = Math.sin(f * speed);
  return { legL: s * amp, legR: -s * amp, armL: -s * amp * 0.8, armR: s * amp * 0.8, bob: -Math.abs(Math.cos(f * speed)) * 5 };
};

/** Idle breathing + the odd blink. */
export const idle = (f: number, seed = 0): Pose => ({ bob: Math.sin((f + seed) / 12) * 1.5, armL: Math.sin((f + seed) / 15) * 2, armR: -Math.sin((f + seed) / 15) * 2 });
export const blinking = (f: number, e: React.ComponentProps<typeof Blocky>["face"], seed = 0) =>
  (f + seed) % 70 < 3 ? "blink" : e;

/** Local frame where a caption chunk of a line starts (line placed at LEAD). */
const chunkAt = (line: keyof typeof VOICE_CAPTIONS, i: number) => LEAD + VOICE_CAPTIONS[line][i].from;

// ---------- cast ----------

const OLD_MAN: Look = {
  shirt: C.blue,
  pants: C.greyDark,
  skin: C.skinOld,
  hair: "sides",
  hairColor: "#D9D9D9",
  hat: "flatcap",
  hatColor: "#7C6A52",
  mustache: "#ECECEC",
  brows: "#CFCFCF",
};
const GIRL: Look = { shirt: C.yellow, pants: C.coral, hair: "pigtails", hairColor: "#5A3A26", hat: "bow", hatColor: C.heart, blush: true, shoes: "#C2475A" };
const BAKER: Look = { shirt: C.white, pants: C.greyDark, apron: "#FFFFFF", hat: "chef", hair: "short", hairColor: C.brownDark, mustache: C.brownDark, blush: true };
const TEACHER: Look = { shirt: C.teal, pants: C.navy, hair: "bun", hairColor: "#8A5A3A", glasses: true };
const EXTRAS: Look[] = [
  { shirt: C.coral, pants: C.denim, hair: "short", hairColor: "#3A2A20" },
  { shirt: C.lilac, pants: C.navy, hair: "long", hairColor: "#C98B4E" },
  { shirt: C.green, pants: C.brownDark, hat: "sunhat", hatColor: "#D9B47A", hair: "short", hairColor: "#5A3A26" },
  { shirt: C.pink, pants: C.white, hair: "long", hairColor: "#2E2622" },
  { shirt: C.navy, pants: C.grey, hair: "short", hairColor: "#E0C07A" },
];

// ---------- the town set ----------

const BX = 500;
const BZ = 250;

const Sandwich: React.FC = () => (
  <G z={22} rx={-90}>
    <Box w={54} h={12} d={34} y={-14} color="#E9B872" />
    <Box w={58} h={6} d={38} y={-6} color="#6DBB4F" />
    <Box w={56} h={8} d={36} y={1} color="#E86A5A" />
    <Box w={54} h={12} d={34} y={10} color="#E9B872" />
  </G>
);

const Books: React.FC = () => (
  <G z={28} rx={-90}>
    <Box w={60} h={14} d={46} y={-10} color="#D9534F" />
    <Box w={56} h={14} d={44} y={4} color="#4A7BC8" />
    <Box w={62} h={14} d={46} y={18} color="#F0C24B" />
  </G>
);

const TownSet: React.FC<{ t: number; tint?: string }> = ({ t, tint }) => (
  <>
    <Plaza w={7000} d={6000} tint={tint} />
    <Sidewalk w={7000} d={280} z={-640} />
    <House x={-1550} z={-950} wall={C.wallLilac} roof={C.roofBlue} />
    <House x={-760} z={-950} wall={C.wallPink} roof={C.roofRed} sign="PANADERÍA" awning="#E36A62" />
    <House x={0} z={-950} wall={C.wallBlue} roof={C.roofBlue} w={500} />
    <House x={820} z={-960} w={760} h={520} wall={C.wallCream} roof="#C9C2B4" cols={4} sign="ESCUELA" flatRoof door="#3F6FB0" />
    <House x={1700} z={-950} wall={C.wallMint} roof={C.roofGreen} />
    <House x={-2350} z={-200} ry={90} wall={C.brick} roof={C.roofRed} />
    <House x={2500} z={-150} ry={-90} wall={C.wallPink} roof={C.roofBlue} />
    <Tree x={-1150} z={-560} />
    <Tree x={380} z={-560} s={0.9} />
    <Tree x={1300} z={-540} />
    <Tree x={-1500} z={950} />
    <Tree x={1550} z={600} s={1.1} />
    <Lamp x={-420} z={-520} />
    <Lamp x={1130} z={180} />
    <Lamp x={-80} z={420} />
    <Fountain x={-1050} z={780} t={t} />
    <Bench x={BX} z={BZ} w={460} />
    <Planter x={-1350} z={350} />
    <Planter x={1500} z={-50} ry={90} />
  </>
);

/** 3D world + sky + grade, with an optional warm evening look. */
const Shot: React.FC<{ cam: Cam; evening?: boolean; children: React.ReactNode }> = ({ cam, evening, children }) => {
  const t = useCurrentFrame();
  return (
    <AbsoluteFill>
      <Sky variant={evening ? "sunset" : "day"} shift={t * 0.6 - cam.yaw * 12} />
      <Stage3D cam={cam}>
        <TownSet t={t} tint={evening ? "rgba(255,170,110,0.16)" : undefined} />
        {children}
      </Stage3D>
      <Grade warm={evening ? 0.07 : 0} />
    </AbsoluteFill>
  );
};

/** Hearts drifting up in 3D around a point. */
export const FloatingHearts: React.FC<{ x: number; y: number; z: number; n?: number; spread?: number; size?: number }> = ({
  x,
  y,
  z,
  n = 4,
  spread = 220,
  size = 46,
}) => {
  const f = useCurrentFrame();
  return (
    <>
      {new Array(n).fill(0).map((_, i) => {
        const cycle = 70;
        const p = ((f + i * (cycle / n)) % cycle) / cycle;
        const sx = Math.sin(i * 2.3) * spread;
        return (
          <Billboard key={i} x={x + sx + Math.sin(f / 10 + i) * 14} y={y - p * 200} z={z + Math.cos(i * 1.7) * 60}>
            <Heart size={size * (0.6 + 0.4 * Math.sin(p * Math.PI))} style={{ opacity: Math.sin(p * Math.PI) }} />
          </Billboard>
        );
      })}
    </>
  );
};

// ---------- shots ----------

export const ShotHook: React.FC<{ frames: number }> = ({ frames }) => {
  const f = useCurrentFrame();
  const cam = camAt(f, [0, frames], { x: 0, y: -170, z: -40, yaw: -14, pitch: 14, dist: 2500 }, { yaw: -6, pitch: 11, dist: 1950 });
  const appear = chunkAt("s01", 2);
  const walkerX = -900 + f * 4.2;
  return (
    <Shot cam={cam}>
      <Blocky x={walkerX} z={120} ry={90} look={EXTRAS[0]} pose={walk(f)} counter={{ value: 14, size: 120, appearAt: appear }} />
      <Blocky x={260} z={180} ry={-20} look={EXTRAS[1]} pose={{ ...idle(f), liftR: 120 + Math.sin(f / 4) * 18 }} face="happy" counter={{ value: 52, size: 120, appearAt: appear + 4 }} />
      <Blocky x={-260} z={-260} ry={15} look={EXTRAS[2]} pose={idle(f, 20)} face={blinking(f, "smile")} counter={{ value: 230, size: 120, appearAt: appear + 8 }} />
      <Blocky x={700} z={-200} ry={-30} look={{ ...GIRL, shirt: C.green, hat: "none" }} pose={walk(f, 0.4, 20)} counter={{ value: 9, size: 120, appearAt: appear + 12 }} />
      <Blocky x={-800} z={520} ry={30} look={EXTRAS[4]} pose={idle(f, 40)} face={blinking(f, "smile", 30)} counter={{ value: 31, size: 120, appearAt: appear + 16 }} />
      <Blocky x={60} z={-430} ry={0} look={EXTRAS[3]} pose={idle(f, 10)} face="happy" counter={{ value: 77, size: 120, appearAt: appear + 20 }} />
    </Shot>
  );
};

export const ShotCouple: React.FC<{ frames: number }> = ({ frames }) => {
  const f = useCurrentFrame();
  const cam = camAt(f, [0, frames], { x: -190, y: -180, z: 300, yaw: -6, pitch: 3, dist: 740 }, { yaw: 4, dist: 640 });
  return (
    <Shot cam={cam}>
      <Blocky x={-262} z={300} ry={12} look={EXTRAS[4]} pose={{ ...idle(f), liftR: 28, armR: 10 }} face="happy" counter={{ value: 48, size: 96, hearts: true }} />
      <Blocky x={-118} z={300} ry={-12} look={EXTRAS[1]} pose={{ ...idle(f, 15), liftL: 28, headYaw: -10 }} face={blinking(f, "grin", 20)} counter={{ value: 51, size: 96, hearts: true }} />
      <FloatingHearts x={-190} y={-200} z={330} n={5} spread={260} />
    </Shot>
  );
};

export const ShotBaker: React.FC<{ frames: number }> = ({ frames }) => {
  const f = useCurrentFrame();
  const cam = camAt(f, [0, frames], { x: -760, y: -190, z: -600, yaw: -10, pitch: -2, dist: 720 }, { yaw: -2, dist: 600 });
  return (
    <Shot cam={cam}>
      <Blocky
        x={-760}
        z={-600}
        look={BAKER}
        pose={{ ...idle(f), liftR: 125 + Math.sin(f / 3.5) * 22 }}
        face="grin"
        counter={{ value: 87, size: 104, appearAt: chunkAt("s03", 2), hearts: true }}
      />
      <Blocky x={-1100 + f * 3} z={-420} ry={90} look={EXTRAS[3]} pose={walk(f)} counter={{ value: 23, size: 80 }} />
    </Shot>
  );
};

export const ShotTeacher: React.FC<{ frames: number }> = ({ frames }) => {
  const f = useCurrentFrame();
  const cam = camAt(f, [0, frames], { x: 820, y: -170, z: -540, yaw: 8, pitch: 4, dist: 900 }, { yaw: 2, dist: 780 });
  return (
    <Shot cam={cam}>
      <Blocky
        x={820}
        z={-600}
        look={TEACHER}
        pose={{ ...idle(f), armL: 60 }}
        holdL={<Books />}
        face={blinking(f, "happy", 10)}
        counter={{ value: 212, size: 104, appearAt: chunkAt("s04", 1), hearts: true }}
      />
      <G s={0.7}>
        <Blocky x={(640 / 0.7) | 0} z={(-430 / 0.7) | 0} ry={-150} look={{ ...GIRL, shirt: C.blue, hat: "none" }} pose={{ ...idle(f, 5), liftL: 130 + Math.sin(f / 3) * 15 }} face="happy" />
        <Blocky x={(1010 / 0.7) | 0} z={(-430 / 0.7) | 0} ry={150} look={{ ...EXTRAS[0], shirt: C.coral }} pose={idle(f, 25)} face="smile" />
      </G>
    </Shot>
  );
};

export const ShotBenchWide: React.FC<{ frames: number }> = ({ frames }) => {
  const f = useCurrentFrame();
  const cam = camAt(f, [0, frames], { x: BX - 60, y: -150, z: BZ, yaw: 22, pitch: 7, dist: 1450 }, { yaw: 16, dist: 1250 });
  return (
    <Shot cam={cam} evening>
      <Blocky x={BX - 105} z={BZ - 4} look={OLD_MAN} pose={{ sit: 1, lean: 8, headPitch: 12, ...idle(f) }} face="sad" counter={{ value: 0, size: 110 }} />
      <Blocky x={-300 + f * 3} z={-250} ry={90} look={EXTRAS[1]} pose={walk(f)} face="happy" counter={{ value: 64, size: 90 }} />
      <Blocky x={-170 + f * 3} z={-250} ry={90} look={EXTRAS[4]} pose={walk(f + 8)} face="happy" counter={{ value: 58, size: 90 }} />
    </Shot>
  );
};

export const ShotBenchZero: React.FC<{ frames: number }> = ({ frames }) => {
  const f = useCurrentFrame();
  const cam = camAt(f, [0, frames], { x: BX - 105, y: -185, z: BZ, yaw: 4, pitch: -4, dist: 580 }, { dist: 480 });
  return (
    <Shot cam={cam} evening>
      <Blocky
        x={BX - 105}
        z={BZ - 4}
        look={OLD_MAN}
        pose={{ sit: 1, lean: 6, headPitch: 8, ...idle(f) }}
        face={blinking(f, "sad", 40)}
        counter={{ value: 0, size: 130, appearAt: chunkAt("s05b", 1) - 2 }}
      />
    </Shot>
  );
};

export const ShotAlone: React.FC<{ frames: number }> = () => {
  const f = useCurrentFrame();
  const manZ = 700 - f * 3.4;
  const cam: Cam = { x: 150, y: -175, z: manZ - 60, yaw: 4 + f * 0.04, pitch: 6, dist: 820 };
  return (
    <Shot cam={cam} evening>
      <Blocky x={150} z={manZ} ry={180} look={OLD_MAN} pose={{ ...walk(f, 0.22, 16), headPitch: 14 }} face="sad" counter={{ value: 0, size: 96 }} />
      <Blocky x={-500 + f * 4.5} z={manZ - 380} ry={90} look={EXTRAS[0]} pose={walk(f)} face="happy" counter={{ value: 19, size: 80 }} />
      <Blocky x={-640 + f * 4.5} z={manZ - 380} ry={90} look={EXTRAS[3]} pose={walk(f + 10)} face="happy" counter={{ value: 26, size: 80 }} />
      <Blocky x={900 - f * 4} z={manZ - 650} ry={-90} look={EXTRAS[2]} pose={walk(f)} face="smile" counter={{ value: 40, size: 80 }} />
    </Shot>
  );
};

export const ShotGirlSits: React.FC<{ frames: number }> = ({ frames }) => {
  const f = useCurrentFrame();
  const cam = camAt(f, [0, frames], { x: BX + 120, y: -170, z: BZ, yaw: -12, pitch: 5, dist: 1150 }, { x: BX, yaw: -4, dist: 900 });
  const arrive = 40;
  const girlX = lerp(f, [0, arrive], [BX + 950, BX + 105]);
  const turn = lerp(f, [arrive - 4, arrive + 8], [-90, 0]);
  const sit = lerp(f, [arrive + 6, arrive + 18], [0, 1]);
  const walking = f < arrive;
  return (
    <Shot cam={cam} evening>
      <Blocky
        x={BX - 105}
        z={BZ - 4}
        look={OLD_MAN}
        pose={{ sit: 1, lean: 6, headPitch: lerp(f, [arrive, arrive + 12], [12, 0]), headYaw: lerp(f, [arrive + 10, arrive + 22], [0, 32]) }}
        face={f > arrive + 12 ? "surprised" : "sad"}
        counter={{ value: 0, size: 100 }}
      />
      <Blocky
        x={girlX}
        z={BZ - 4}
        ry={turn}
        look={GIRL}
        pose={walking ? walk(f, 0.42, 26) : { sit, ...idle(f) }}
        face={blinking(f, "smile")}
        counter={{ value: 1, size: 100 }}
      />
    </Shot>
  );
};

export const ShotSandwich: React.FC<{ frames: number }> = ({ frames }) => {
  const f = useCurrentFrame();
  const cam = camAt(f, [0, frames], { x: BX, y: -180, z: BZ + 30, yaw: 6, pitch: 2, dist: 760 }, { yaw: -2, dist: 660 });
  const give = lerp(f, [chunkAt("s08", 1) - 4, chunkAt("s08", 1) + 10], [0, 1]);
  return (
    <Shot cam={cam} evening>
      <Blocky
        x={BX - 105}
        z={BZ - 4}
        look={OLD_MAN}
        pose={{ sit: 1, headYaw: 34, headPitch: give * 8 }}
        face={give > 0.5 ? "surprised" : blinking(f, "neutral")}
        counter={{ value: 0, size: 96 }}
      />
      <Blocky
        x={BX + 105}
        z={BZ - 4}
        look={GIRL}
        pose={{ sit: 1, ...idle(f), headYaw: -30, armL: 10 + give * 62, liftL: give * 32 }}
        holdL={give > 0 ? <Sandwich /> : null}
        face={blinking(f, give > 0.5 ? "happy" : "smile")}
        counter={{ value: 1, size: 96 }}
      />
    </Shot>
  );
};

export const ShotZeroToOne: React.FC<{ frames: number }> = ({ frames }) => {
  const f = useCurrentFrame();
  const cam = camAt(f, [0, frames], { x: BX - 105, y: -185, z: BZ, yaw: 10, pitch: -4, dist: 580 }, { yaw: 4, dist: 480 });
  const flipped = f >= ZERO_FLIP;
  return (
    <Shot cam={cam} evening>
      <Blocky
        x={BX - 105}
        z={BZ - 4}
        look={{ ...OLD_MAN, blush: flipped }}
        pose={{ sit: 1, armR: 55, headYaw: flipped ? 18 : 6, bob: flipped ? Math.sin(f / 5) * 2 : 0 }}
        holdR={<Sandwich />}
        face={flipped ? "grin" : blinking(f, "surprised")}
        counter={{ value: 1, from: 0, changeAt: ZERO_FLIP, size: 130, hearts: flipped }}
      />
      <Blocky x={BX + 105} z={BZ - 4} look={GIRL} pose={{ sit: 1, ...idle(f), headYaw: -30 }} face="happy" counter={{ value: 1, size: 96 }} />
      {flipped ? <FloatingHearts x={BX - 105} y={-300} z={BZ + 60} n={5} spread={200} /> : null}
    </Shot>
  );
};

export const ShotGirlTwo: React.FC<{ frames: number }> = ({ frames }) => {
  const f = useCurrentFrame();
  const cam = camAt(f, [0, frames], { x: BX + 60, y: -185, z: BZ, yaw: -12, pitch: -3, dist: 700 }, { x: BX + 105, yaw: -5, dist: 490 });
  const flipped = f >= GIRL_FLIP;
  return (
    <Shot cam={cam} evening>
      <Blocky
        x={BX - 105}
        z={BZ - 4}
        look={{ ...OLD_MAN, blush: true }}
        pose={{ sit: 1, armR: 55, headYaw: 30 }}
        holdR={<Sandwich />}
        face={blinking(f, "happy", 12)}
        counter={{ value: 1, size: 100, hearts: true }}
      />
      <Blocky
        x={BX + 105}
        z={BZ - 4}
        look={GIRL}
        pose={{ sit: 1, ...idle(f), headYaw: flipped ? -6 : -26, bob: flipped ? -Math.abs(Math.sin(f / 4)) * 8 : 0, liftR: flipped ? 140 : 0 }}
        face={flipped ? "grin" : blinking(f, "smile", 7)}
        counter={{ value: 2, from: 1, changeAt: GIRL_FLIP, size: 130, hearts: flipped }}
      />
      {flipped ? <FloatingHearts x={BX + 105} y={-300} z={BZ + 60} n={5} spread={200} /> : null}
    </Shot>
  );
};

export const ShotCta: React.FC<{ frames: number }> = ({ frames }) => {
  const f = useCurrentFrame();
  const cam = camAt(f, [0, frames], { x: BX, y: -180, z: BZ, yaw: 0, pitch: 4, dist: 700 }, { yaw: -16, pitch: 15, dist: 2300, y: -150 });
  return (
    <Shot cam={cam} evening>
      <Blocky
        x={BX - 105}
        z={BZ - 4}
        look={{ ...OLD_MAN, blush: true }}
        pose={{ sit: 1, armR: 55, headYaw: 20 }}
        holdR={<Sandwich />}
        face={blinking(f, "happy")}
        counter={{ value: 1, size: 110, hearts: true }}
      />
      <Blocky x={BX + 105} z={BZ - 4} look={GIRL} pose={{ sit: 1, ...idle(f), headYaw: -20 }} face="grin" counter={{ value: 2, size: 110, hearts: true }} />
      <FloatingHearts x={BX} y={-280} z={BZ + 60} n={7} spread={320} />
    </Shot>
  );
};

export const SHOT_COMPONENTS: Record<string, React.FC<{ frames: number }>> = {
  hook: ShotHook,
  couple: ShotCouple,
  baker: ShotBaker,
  teacher: ShotTeacher,
  benchWide: ShotBenchWide,
  benchZero: ShotBenchZero,
  alone: ShotAlone,
  girlSits: ShotGirlSits,
  sandwich: ShotSandwich,
  zeroToOne: ShotZeroToOne,
  girlTwo: ShotGirlTwo,
  cta: ShotCta,
};
