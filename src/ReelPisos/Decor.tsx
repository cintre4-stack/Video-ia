import React from "react";
import { AbsoluteFill, random, useCurrentFrame } from "remotion";
import { Blocky, Look } from "../ReelPueblo/Blocky";
import { walk } from "../ReelPueblo/Scenes";
import { C } from "../ReelPueblo/theme";
import { Box, Floor, G, shade, Wall } from "../ReelPueblo/three";
import { Bench, Fountain, Grass, House, Lamp, Tree } from "../ReelPueblo/Town";

/** Everything that makes the town feel lived-in, around the main street. */

// ---------- small props ----------

export const Car: React.FC<{ x: number; z: number; ry?: number; color: string }> = ({ x, z, ry = 0, color }) => (
  <G x={x} z={z} ry={ry}>
    <Box w={260} h={60} d={130} y={-58} color={color} />
    <Box
      w={150}
      h={56}
      d={118}
      y={-116}
      x={-10}
      color={color}
      content={{
        front: <div style={{ position: "absolute", inset: 8, background: "linear-gradient(135deg,#CFE4F7,#6E95C6)", borderRadius: 6 }} />,
        back: <div style={{ position: "absolute", inset: 8, background: "linear-gradient(135deg,#CFE4F7,#6E95C6)", borderRadius: 6 }} />,
        left: <div style={{ position: "absolute", inset: 8, background: "linear-gradient(135deg,#CFE4F7,#6E95C6)", borderRadius: 6 }} />,
        right: <div style={{ position: "absolute", inset: 8, background: "linear-gradient(135deg,#CFE4F7,#6E95C6)", borderRadius: 6 }} />,
      }}
    />
    {[-1, 1].map((sx) =>
      [-1, 1].map((sz) => <Box key={`${sx}${sz}`} w={50} h={50} d={22} x={sx * 80} y={-25} z={sz * 62} color="#2A2A30" />),
    )}
    <Box w={8} h={14} d={30} x={131} y={-62} z={-40} color="#FFF4C2" />
    <Box w={8} h={14} d={30} x={131} y={-62} z={40} color="#FFF4C2" />
  </G>
);

export const Bush: React.FC<{ x: number; z: number; s?: number; flowers?: string }> = ({ x, z, s = 1, flowers }) => (
  <G x={x} z={z} s={s}>
    <Box w={90} h={70} d={90} y={-35} color={C.leafDark} radius={16} />
    <Box w={60} h={40} d={60} y={-80} x={10} color={C.leaf} radius={14} />
    {flowers ? (
      <>
        <Box w={14} h={14} d={14} x={-25} y={-74} z={40} color={flowers} />
        <Box w={14} h={14} d={14} x={20} y={-102} z={20} color={flowers} />
        <Box w={14} h={14} d={14} x={40} y={-60} z={-20} color={flowers} />
      </>
    ) : null}
  </G>
);

/** White picket fence along x, centred. */
export const Fence: React.FC<{ x: number; z: number; w: number; ry?: number }> = ({ x, z, w, ry = 0 }) => {
  const n = Math.floor(w / 40);
  return (
    <G x={x} z={z} ry={ry}>
      <Box w={w} h={10} d={8} y={-50} color="#F4F1EA" />
      <Box w={w} h={10} d={8} y={-22} color="#F4F1EA" />
      {new Array(n).fill(0).map((_, i) => (
        <Box key={i} w={14} h={74} d={10} x={-w / 2 + 20 + i * 40} y={-37} color="#FBF9F3" />
      ))}
    </G>
  );
};

export const Mailbox: React.FC<{ x: number; z: number; color?: string }> = ({ x, z, color = "#3F6FB0" }) => (
  <G x={x} z={z}>
    <Box w={10} h={70} d={10} y={-35} color="#5B4636" />
    <Box w={40} h={30} d={56} y={-85} color={color} radius={8} />
    <Box w={4} h={22} d={6} x={22} y={-100} color="#E24C4C" />
  </G>
);

export const Hydrant: React.FC<{ x: number; z: number }> = ({ x, z }) => (
  <G x={x} z={z}>
    <Box w={30} h={50} d={30} y={-25} color="#E0463E" />
    <Box w={40} h={10} d={16} y={-30} color="#C23B34" />
    <Box w={22} h={12} d={22} y={-56} color="#C23B34" />
  </G>
);

export const Stall: React.FC<{ x: number; z: number; ry?: number; color: string; goods: string[] }> = ({ x, z, ry = 0, color, goods }) => (
  <G x={x} z={z} ry={ry}>
    <Box w={260} h={90} d={110} y={-45} color="#B07A4A" />
    {goods.map((g, i) => (
      <Box key={i} w={50} h={26} d={40} x={-80 + i * 55} y={-103} z={10} color={g} radius={10} />
    ))}
    {[-1, 1].map((s) => (
      <Box key={s} w={10} h={150} d={10} x={s * 120} y={-165} z={-45} color="#7A5236" />
    ))}
    {[-1, 1].map((s) => (
      <Box key={`f${s}`} w={10} h={110} d={10} x={s * 120} y={-145} z={50} color="#7A5236" />
    ))}
    <G y={-235} z={0}>
      <div
        style={{
          position: "absolute",
          left: -150,
          top: -70,
          width: 300,
          height: 140,
          transform: "rotateX(70deg)",
          background: `repeating-linear-gradient(to right, ${color} 0 30px, #FFFFFF 30px 60px)`,
          backfaceVisibility: "visible",
        }}
      />
    </G>
  </G>
);

/** Low, wide apartment block for the back of town. */
export const Block: React.FC<{ x: number; z: number; w: number; h: number; color: string; ry?: number }> = ({ x, z, w, h, color, ry = 0 }) => (
  <G x={x} z={z} ry={ry}>
    <Box
      w={w}
      h={h}
      d={260}
      y={-h / 2}
      color={color}
      flat
      content={{
        front: (
          <div
            style={{
              position: "absolute",
              inset: "30px 20px 20px 20px",
              backgroundImage:
                "linear-gradient(to bottom, rgba(255,255,255,0) 0 70%, rgba(255,255,255,0) 70%), repeating-linear-gradient(to right, transparent 0 22px, #8FB6E0 22px 78px, transparent 78px 100px)",
              WebkitMaskImage: "repeating-linear-gradient(to bottom, #000 0 70px, transparent 70px 110px)",
            }}
          />
        ),
      }}
    />
    <Box w={w + 20} h={20} d={280} y={-h - 10} color={shade(color, 0.8)} />
    <Box w={60} h={50} d={60} x={w / 3} y={-h - 45} color="#8C8F98" />
  </G>
);

/** Rolling green hills far away, behind everything. */
export const Hills: React.FC = () => (
  <>
    {[
      { x: -2600, w: 5200, h: 1500, c: "#8CC575", z: -5200 },
      { x: 2400, w: 6000, h: 1800, c: "#7DBA68", z: -5600 },
      { x: 0, w: 7000, h: 1100, c: "#9CD083", z: -4600 },
    ].map((hl, i) => (
      <Wall
        key={i}
        w={hl.w}
        h={hl.h}
        x={hl.x}
        y={-hl.h / 2}
        z={hl.z}
        style={{ background: `linear-gradient(to bottom, ${hl.c}, ${shade(hl.c, 0.85)})`, borderRadius: "50% 50% 0 0 / 100% 100% 0 0" }}
      />
    ))}
  </>
);

// ---------- people & traffic ----------

const PASSERS: Look[] = [
  { shirt: "#E9A23B", pants: C.navy, hair: "short", hairColor: "#2E2622" },
  { shirt: "#7BC7C4", pants: C.white, hair: "long", hairColor: "#8A4F2A" },
  { shirt: "#B85C8A", pants: C.denim, hair: "bun", hairColor: "#1E1A1D" },
  { shirt: "#6C8F3F", pants: C.brownDark, hat: "cap", hatColor: "#E24C4C", hair: "short" },
  { shirt: "#F2F2F2", pants: "#3E4652", hair: "sides", hairColor: "#BBBBBB", skin: C.skinOld },
  { shirt: "#5B7BD5", pants: "#C9B48A", hat: "sunhat", hatColor: "#E8D9A8" },
];

/** People strolling left/right along lanes, wrapping around. */
export const Passers: React.FC = () => {
  const f = useCurrentFrame();
  const lanes = [
    { z: 5, dir: 1, start: -2600 },
    { z: -45, dir: -1, start: 1800 },
    { z: 600, dir: 1, start: -400 },
    { z: 700, dir: -1, start: 2300 },
    { z: -1250, dir: 1, start: -900 },
    { z: 1350, dir: -1, start: 600 },
  ];
  const span = 5600;
  return (
    <>
      {lanes.map((l, i) => {
        const x = (((l.start + 2800 + l.dir * f * 3.2) % span) + span) % span - 2800;
        return <Blocky key={i} x={x} z={l.z} ry={l.dir * 90} look={PASSERS[i]} pose={walk(f + i * 7)} face="smile" />;
      })}
    </>
  );
};

/** Cars driving on the back road (behind the main street). */
export const Traffic: React.FC = () => {
  const f = useCurrentFrame();
  const span = 7000;
  return (
    <>
      {[
        { z: -1430, dir: 1, start: -3000, c: "#E24C4C" },
        { z: -1430, dir: 1, start: 300, c: "#F2C14E" },
        { z: -1610, dir: -1, start: 1500, c: "#4F86D9" },
        { z: -1610, dir: -1, start: -1800, c: "#F2F2F2" },
      ].map((car, i) => {
        const x = (((car.start + 3500 + car.dir * f * 9) % span) + span) % span - 3500;
        return <Car key={i} x={x} z={car.z} ry={car.dir > 0 ? 0 : 180} color={car.c} />;
      })}
    </>
  );
};

// ---------- the dressing itself ----------

export const TownDressing: React.FC<{ people?: boolean }> = ({ people = true }) => {
  const t = useCurrentFrame();
  const backRow = [
    { x: -2250, wall: C.wallPink, roof: C.roofBlue, h: 380 },
    { x: -1550, wall: C.wallCream, roof: C.roofRed, h: 460 },
    { x: -950, wall: C.wallMint, roof: C.roofGreen, h: 400 },
    { x: -330, wall: C.wallLilac, roof: C.roofBlue, h: 360 },
    { x: 330, wall: C.brick, roof: C.roofRed, h: 440 },
    { x: 980, wall: C.wallBlue, roof: C.roofRed, h: 380 },
    { x: 1600, wall: C.wallCream, roof: C.roofGreen, h: 460 },
    { x: 2250, wall: C.wallPink, roof: C.roofBlue, h: 400 },
  ];
  return (
    <>
      {/* grass beyond the back road and far in front */}
      <Grass w={12000} d={4000} z={-3800} />
      <Grass w={12000} d={3000} z={3200} />
      <Hills />
      {/* back road */}
      <Floor w={12000} d={420} z={-1520} y={-1} style={{ background: "#4A4F5C" }}>
        <div
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            top: "50%",
            height: 10,
            marginTop: -5,
            backgroundImage: "repeating-linear-gradient(to right, #E8E4D8 0 140px, transparent 140px 240px)",
          }}
        />
      </Floor>
      <Traffic />
      {/* second row of houses, behind the towers */}
      {backRow.map((h, i) => (
        <House key={h.x} x={h.x} z={-1000} w={460} h={h.h} d={300} wall={h.wall} roof={h.roof} cols={i % 2 ? 3 : 2} rows={2} />
      ))}
      {/* apartment blocks further back */}
      <Block x={-2600} z={-2300} w={900} h={900} color="#D9CBB4" />
      <Block x={-1200} z={-2500} w={700} h={1200} color="#C7D3E3" />
      <Block x={600} z={-2400} w={1000} h={800} color="#E3C9C0" />
      <Block x={2300} z={-2300} w={800} h={1050} color="#CFE0CF" />
      {/* side streets */}
      <House x={-2900} z={-200} ry={90} wall={C.brick} roof={C.roofRed} />
      <House x={-2900} z={450} ry={90} wall={C.wallBlue} roof={C.roofBlue} />
      <House x={2950} z={-150} ry={-90} wall={C.wallPink} roof={C.roofBlue} />
      <House x={2950} z={500} ry={-90} wall={C.wallMint} roof={C.roofGreen} />
      {/* front gardens: fences, bushes, mailboxes */}
      {[-1850, -1250, -650, 0, 650, 1300, 1900].map((x, i) => (
        <React.Fragment key={x}>
          <Fence x={x - 120} z={-150} w={80} />
          <Fence x={x + 120} z={-150} w={80} />
          <Bush x={x - 210} z={-120} s={0.8} flowers={i % 2 ? "#F5A3C7" : "#FFD447"} />
          <Bush x={x + 210} z={-120} s={0.7} />
          <Mailbox x={x + 175} z={-125} color={["#3F6FB0", "#E24C4C", "#3E8E5A"][i % 3]} />
        </React.Fragment>
      ))}
      {/* parked cars along the street */}
      <Car x={-1550} z={110} color="#4F86D9" />
      <Car x={-330} z={110} ry={180} color="#F2C14E" />
      <Car x={1630} z={110} color="#E24C4C" />
      <Car x={2250} z={110} ry={180} color="#9C8AD1" />
      <Hydrant x={-980} z={70} />
      <Hydrant x={1150} z={70} />
      {/* plaza life */}
      <Fountain x={-1500} z={1000} t={t} />
      <Bench x={-1950} z={1000} ry={90} />
      <Bench x={-1050} z={1000} ry={-90} />
      <Stall x={1400} z={980} color="#E36A62" goods={["#F2C14E", "#E86A5A", "#6DBB4F", "#F5A3C7"]} />
      <Stall x={1800} z={1050} ry={-15} color="#4F86D9" goods={["#FFE7A8", "#C98B4E", "#F2F2F2", "#E9B872"]} />
      <Tree x={-2200} z={250} />
      <Tree x={2100} z={300} s={1.1} />
      <Tree x={-650} z={1150} s={0.9} />
      <Tree x={900} z={1250} />
      <Tree x={-2600} z={-1250} s={1.2} />
      <Tree x={-300} z={-1250} />
      <Tree x={1300} z={-1250} s={1.1} />
      <Tree x={2700} z={-1250} />
      <Lamp x={-2400} z={60} />
      <Lamp x={2450} z={60} />
      {[-2000, -700, 700, 2000].map((x) => (
        <Bush key={x} x={x} z={1100} s={1.1} flowers="#F0475A" />
      ))}
      {people ? <Passers /> : null}
    </>
  );
};

/** Birds flapping across the sky (2D, behind the 3D world). */
export const Birds: React.FC<{ seed?: string }> = ({ seed = "b" }) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      {new Array(5).fill(0).map((_, i) => {
        const x = ((random(`${seed}x${i}`) * 1400 + f * (1.6 + i * 0.3)) % 1500) - 200;
        const y = 120 + random(`${seed}y${i}`) * 420 + Math.sin(f / 12 + i) * 10;
        const flap = Math.sin(f / 2.5 + i) * 8;
        return (
          <svg key={i} viewBox="0 0 40 20" width={34} height={17} style={{ position: "absolute", left: x, top: y }}>
            <path d={`M2 ${10 - flap} Q11 ${4 - flap} 20 10 Q29 ${4 - flap} 38 ${10 - flap}`} stroke="#3B3F55" strokeWidth={3} fill="none" strokeLinecap="round" />
          </svg>
        );
      })}
    </AbsoluteFill>
  );
};
