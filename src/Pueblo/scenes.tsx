import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { Humanoid, Keke, LOOKS, Look, Pose, Puerro } from "./characters";
import { Boxes, Camera, proj, rnd, WorldItem } from "./iso";
import { AUDIO_AT, FIGHT } from "./timeline";
import { Bubble, Caption, display, env, Flash, HealthBar, Impact, NamePlate, Sky } from "./ui";
import { HOUSES, SoundRings, Town } from "./world";

const cl = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const lerp = (f: number, a: number[], b: number[]) => interpolate(f, a, b, cl);

type Cam = { x: number; y: number; z: number; zoom: number; cy?: number };
/** Pasa un punto de mundo a pantalla con la cámara dada. */
const toScreen = (x: number, y: number, z: number, cam: Cam): [number, number] => {
  const [px, py] = proj(x, y, z);
  const [cx, cyy] = proj(cam.x, cam.y, cam.z);
  return [540 + (px - cx) * cam.zoom, (cam.cy ?? 1000) + (py - cyy) * cam.zoom];
};

const person = (
  key: string,
  look: Look,
  x: number,
  y: number,
  opts: { z?: number; pose?: Pose; scale?: number; facing?: "left" | "right"; tilt?: number; item?: React.ReactNode; itemAngle?: number } = {},
): WorldItem => ({
  key,
  depth: x + y + 0.2,
  node: <Humanoid look={look} x={x} y={y} {...opts} />,
});

/** Ida y vuelta en línea recta: devuelve posición y dirección. */
const patrol = (f: number, a: [number, number], b: [number, number], period: number, phase = 0) => {
  const t = ((f + phase) % (period * 2)) / period;
  const k = t < 1 ? t : 2 - t;
  return { x: a[0] + (b[0] - a[0]) * k, y: a[1] + (b[1] - a[1]) * k, facing: (Math.abs(b[0] - a[0]) > Math.abs(b[1] - a[1]) ? "right" : "left") as "left" | "right" };
};

const villagersWalking = (f: number, scared = false): WorldItem[] => {
  const routes: [Look, [number, number], [number, number], number, number][] = [
    [LOOKS.v1, [2.5, 7.5], [9, 7.5], 140, 0],
    [LOOKS.v2, [7.5, 3], [7.5, 12], 170, 60],
    [LOOKS.v3, [5.5, 8.6], [10, 8.6], 120, 30],
    [LOOKS.v4, [8.6, 5], [8.6, 11], 150, 90],
  ];
  return routes.map(([look, a, b, period, phase], i) => {
    const p = patrol(f * (scared ? 2.6 : 1), a, b, period, phase);
    return person(`vill-${i}`, look, p.x, p.y, {
      facing: p.facing,
      pose: { walk: f * (scared ? 0.7 : 0.35) + i, walkAmp: 1, armL: scared ? 1 : 0, armR: scared ? 1 : 0, mouth: scared ? 0.8 : 0, scared },
    });
  });
};

/* ───────────────────────── 1. Intro ───────────────────────── */
export const SceneIntro: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const zoom = lerp(f, [0, 120], [0.56, 0.66]);
  const s = spring({ frame: f - 8, fps, config: { damping: 10, stiffness: 120 } });
  return (
    <AbsoluteFill>
      <Sky top="#FFB38A" bottom="#BDE6FF" />
      <Camera x={7} y={7} z={0} zoom={zoom} cy={1080}>
        <Town extra={villagersWalking(f)} />
      </Camera>
      <div style={{ position: "absolute", top: 250, left: 0, right: 0, textAlign: "center", transform: `scale(${s})` }}>
        <div style={{ fontFamily: display, fontSize: 120, color: "#FFF", WebkitTextStroke: "16px #14100C", paintOrder: "stroke fill", lineHeight: 1 }}>EL PUEBLO</div>
        <div style={{ fontFamily: display, fontSize: 170, color: "#FFD93B", WebkitTextStroke: "18px #14100C", paintOrder: "stroke fill", lineHeight: 1, transform: "rotate(-4deg)" }}>
          DEL KEKE
        </div>
      </div>
      <Caption text="En este pueblo hay *UNA* regla..." from={66} to={120} y={1520} size={78} />
    </AbsoluteFill>
  );
};

/* ───────────────────────── 2. La regla ───────────────────────── */
export const SceneRegla: React.FC = () => {
  const f = useCurrentFrame();
  const lvl = env("queque", f - AUDIO_AT.quequeRegla);
  // cámara: torre → cueva
  const cam: Cam = {
    x: lerp(f, [70, 100], [7.4, 3.2]),
    y: lerp(f, [70, 100], [1.4, 5.4]),
    z: lerp(f, [70, 100], [3.6, 1.2]),
    zoom: lerp(f, [0, 70, 100], [1.05, 1.15, 1.25]),
  };
  // panadero lleva el keke
  const walkT = lerp(f, [95, 165], [0, 1]);
  const vx = 4.6 + (2.3 - 4.6) * walkT;
  const vy = 7.6 + (5.1 - 7.6) * walkT;
  const carrying = f < 168;
  const back = lerp(f, [175, 210], [0, 1]);
  const bx = 2.3 + 1.6 * back;
  const by = 5.1 + 2 * back;
  const kekeOut = lerp(f, [172, 186], [1, 0]);
  const extra: WorldItem[] = [
    carrying
      ? person("panadero", LOOKS.v4, vx, vy, { pose: { walk: f * 0.4, walkAmp: walkT > 0 && walkT < 1 ? 1 : 0, armL: 1, armR: 1, mouth: 0.2 } })
      : person("panadero", LOOKS.v4, bx, by, { pose: { walk: f * 0.4, walkAmp: back > 0 && back < 1 ? 1 : 0, mouth: 0.5 } }),
  ];
  if (carrying) extra.push({ key: "keke", depth: vx + vy + 0.3, node: <Keke x={vx} y={vy} z={2.55} /> });
  else if (kekeOut > 0) extra.push({ key: "keke", depth: 2.3 + 4.6, node: <g opacity={kekeOut}><Keke x={2.3} y={4.6 - (1 - kekeOut) * 0.5} z={0} /></g> });
  const eyes = f > 150 ? 0.4 + 0.3 * Math.sin(f * 0.3) : 0;
  const [bxS, byS] = toScreen(7.6, 1.9, 4.6, cam);
  const [cxS, cyS] = toScreen(2.4, 4.2, 1.6, cam);
  const nam = lerp(f, [176, 184, 200, 208], [0, 1, 1, 0]);
  return (
    <AbsoluteFill>
      <Sky top="#7EC4FF" bottom="#D9F1FF" />
      <Camera {...cam}>
        <Town caveEyes={eyes} extra={extra} />
        <SoundRings x={7.6} y={1.9} z={4} level={lvl} frame={f} />
      </Camera>
      <Bubble x={Math.min(820, bxS)} y={byS - 230} text="¡QUIERO QUEQUE!" scale={lvl > 0.02 || (f > 18 && f < 70) ? 0.7 + lvl * 0.45 : 0} size={80} />
      <Bubble x={cxS} y={cyS - 150} text="ÑAM ÑAM" scale={nam} size={70} rotate={4} />
      <Caption text="Cada vez que suena *ESTO*..." from={8} to={92} y={260} />
      <Caption text="...hay que llevarle un *KEKE*" from={96} to={210} y={260} />
    </AbsoluteFill>
  );
};

/* ───────────────────────── 3. Turnos ───────────────────────── */
const Card: React.FC<{ look: Look; label: string; done?: boolean; big?: boolean; appear: number; hl?: number }> = ({ look, label, done, big, appear, hl = 0 }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({ frame: f - appear, fps, config: { damping: 11 } });
  const w = big ? 520 : 210;
  return (
    <div
      style={{
        width: w,
        transform: `scale(${s * (1 + hl * 0.06 * Math.sin(f * 0.35))})`,
        background: big ? "#FFD93B" : "#FFF7E6",
        border: `${big ? 12 : 8}px solid #14100C`,
        borderRadius: 18,
        boxShadow: "10px 10px 0 rgba(0,0,0,0.45)",
        position: "relative",
        textAlign: "center",
        paddingBottom: 8,
      }}
    >
      <div style={{ fontFamily: display, fontSize: big ? 84 : 46, color: "#14100C", marginTop: 4 }}>{label}</div>
      <svg width={w - 20} height={big ? 380 : 170} viewBox={big ? "-110 -200 220 230" : "-100 -195 200 215"}>
        <Humanoid look={look} x={0} y={0} pose={{ mouth: big ? 0.3 : 0.1, armR: big ? 1 : 0 }} shadow={false} />
      </svg>
      {done ? (
        <div style={{ position: "absolute", right: -18, top: -24, fontFamily: display, fontSize: 92, color: "#2FB34A", WebkitTextStroke: "10px #14100C", paintOrder: "stroke fill" }}>✔</div>
      ) : null}
    </div>
  );
};

export const SceneTurnos: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill>
      <Sky top="#7EC4FF" bottom="#D9F1FF" />
      <Camera x={7} y={7} z={0} zoom={0.62} cy={1100}>
        <Town />
      </Camera>
      <AbsoluteFill style={{ background: "rgba(20,16,30,0.55)" }} />
      <div style={{ position: "absolute", top: 560, left: 0, right: 0, display: "flex", justifyContent: "center", gap: 22 }}>
        <Card look={LOOKS.v1} label="LUN" done appear={8} />
        <Card look={LOOKS.v2} label="MAR" done appear={16} />
        <Card look={LOOKS.v3} label="MIÉ" done appear={24} />
        <Card look={LOOKS.v4} label="JUE" done appear={32} />
      </div>
      <div style={{ position: "absolute", top: 880, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
        <Card look={LOOKS.yo} label="HOY: YO" big appear={52} hl={f > 60 ? 1 : 0} />
      </div>
      <Caption text="Cada día le toca a un *ciudadano nuevo*" from={0} to={84} y={250} size={80} />
      <Caption text="y hoy... *ME TOCABA A MÍ*" from={88} to={150} y={250} size={84} />
    </AbsoluteFill>
  );
};

/* ───────────────────────── 4. Dormido ───────────────────────── */
const roomBoxes = (f: number) => {
  const snore = 0.15 + 0.15 * Math.sin(f * 0.18);
  return [
    { key: "floor", x: 0, y: 0, z: -0.3, w: 6, d: 6, h: 0.3, color: "#B78552" },
    {
      key: "wallL",
      x: -0.3,
      y: 0,
      z: -0.3,
      w: 0.3,
      d: 6,
      h: 4.3,
      color: "#E9D5B4",
    },
    {
      key: "wallB",
      x: -0.3,
      y: -0.3,
      z: -0.3,
      w: 6.3,
      d: 0.3,
      h: 4.3,
      color: "#F1E0C0",
      front: (
        <g>
          {/* ventana con la torre a lo lejos */}
          <rect x={3.2} y={0.9} width={2} height={1.6} fill="#9FD8FF" stroke="#6B4A2B" strokeWidth={0.12} />
          <rect x={4.2} y={1.35} width={0.3} height={1.15} fill="#B7A58F" />
          <rect x={4.1} y={1.2} width={0.5} height={0.2} fill="#E9E3D2" />
          <rect x={3.2} y={2.2} width={2} height={0.3} fill="#5DBB4C" />
          <line x1={4.2} y1={0.9} x2={4.2} y2={2.5} stroke="#6B4A2B" strokeWidth={0.08} />
          {/* reloj */}
          <rect x={0.9} y={0.7} width={1.4} height={0.7} fill="#14100C" rx={0.1} />
          <text x={1.6} y={1.22} fontSize={0.45} fill="#FF4A3D" textAnchor="middle" fontFamily="'Lilita One'">
            10:47
          </text>
        </g>
      ),
    },
    { key: "stand", x: 3.0, y: 1.0, z: 0, w: 0.9, d: 0.9, h: 0.9, color: "#9A6B43" },
    { key: "bed", x: 0.4, y: 1.2, z: 0, w: 2.2, d: 3.6, h: 0.6, color: "#8A5A36" },
    { key: "mat", x: 0.45, y: 1.25, z: 0.6, w: 2.1, d: 3.5, h: 0.25, color: "#FFFFFF" },
    { key: "pillow", x: 0.65, y: 1.35, z: 0.85, w: 1.7, d: 0.75, h: 0.28, color: "#F4F4FA" },
    {
      key: "head",
      x: 1.1,
      y: 1.55,
      z: 0.95,
      w: 0.8,
      d: 0.8,
      h: 0.8,
      color: LOOKS.yo.skin,
      front: (
        <g>
          <rect x={0.14} y={0.34} width={0.18} height={0.04} fill="#1A1210" />
          <rect x={0.48} y={0.34} width={0.18} height={0.04} fill="#1A1210" />
          <ellipse cx={0.4} cy={0.6} rx={0.08} ry={0.04 + snore * 0.2} fill="#5A1414" />
        </g>
      ),
    },
    { key: "cap0", x: 1.05, y: 1.5, z: 1.72, w: 0.9, d: 0.9, h: 0.25, color: "#5D7FD6" },
    { key: "cap1", x: 1.25, y: 1.6, z: 1.97, w: 0.5, d: 0.5, h: 0.25, color: "#5D7FD6" },
    { key: "cap2", x: 1.55, y: 1.7, z: 2.1, w: 0.25, d: 0.25, h: 0.2, color: "#FFFFFF" },
    {
      key: "blanket",
      x: 0.4,
      y: 2.35,
      z: 0.85,
      w: 2.2,
      d: 2.5,
      h: 0.35 + snore * 0.15,
      color: "#5D7FD6",
      front: <rect x={0} y={0.1} width={2.2} height={0.08} fill="#9FB7F5" />,
    },
    { key: "kekeIcon", x: 4.4, y: 3.8, z: 0, w: 1.4, d: 1.0, h: 0.15, color: "#C94A4A" },
  ];
};

export const SceneDormido: React.FC = () => {
  const f = useCurrentFrame();
  const cam: Cam = { x: 1.6, y: 2.8, z: 1.0, zoom: lerp(f, [0, 180], [1.9, 2.3]), cy: 1050 };
  const lvl = env("queque", f - AUDIO_AT.quequeDormido);
  const [hx, hy] = toScreen(1.5, 2.3, 2, cam);
  const [wx, wy] = toScreen(4.3, -0.3, 3.2, cam);
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ background: "linear-gradient(#2B2140, #4A3B6B)" }} />
      <Camera {...cam}>
        {/* orden manual: la cama se dibuja capa por capa */}
        {roomBoxes(f).map((b) => <Boxes key={b.key} boxes={[b]} />)}
      </Camera>
      {[0, 1, 2].map((i) => {
        const t = ((f + i * 25) % 75) / 75;
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: hx + 60 + t * 140,
              top: hy - 80 - t * 260,
              fontFamily: display,
              fontSize: 60 + t * 60,
              color: "#FFF",
              WebkitTextStroke: "8px #14100C",
              paintOrder: "stroke fill",
              opacity: 1 - t,
            }}
          >
            Z
          </div>
        );
      })}
      <Bubble x={Math.min(780, wx)} y={Math.max(560, wy - 60)} text="¡QUIERO QUEQUE!" scale={lvl > 0.02 || (f > 42 && f < 92) ? 0.6 + lvl * 0.3 : 0} size={64} rotate={5} />
      <Caption text="...pero me quedé *DORMIDO*" from={4} to={110} y={260} />
      <Caption text="y nadie le llevó *el keke*..." from={114} to={180} y={260} color="#FF6B5E" />
    </AbsoluteFill>
  );
};

/* ───────────────────────── 5. Despertar ───────────────────────── */
const COBRA_AT = { x: 2.4, y: 3.1 };

export const SceneDespertar: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const lvl = env("bueee", f - AUDIO_AT.bueee);
  const boomAt = 60;
  const explodeT = lerp(f, [boomAt, boomAt + 40], [0, 1]);
  const grow = spring({ frame: f - boomAt - 2, fps, config: { damping: 12, stiffness: 90 } });
  const cam: Cam =
    f < boomAt
      ? { x: 2.3, y: 4.3, z: 1, zoom: lerp(f, [0, boomAt], [1.25, 1.5]) }
      : f < 110
        ? { x: 2.6, y: 3.4, z: 4.5, zoom: lerp(f, [boomAt, 110], [0.9, 0.85]) }
        : { x: COBRA_AT.x, y: COBRA_AT.y, z: 6.5, zoom: lerp(f, [110, 240], [1.0, 1.25]), cy: 1050 };
  const rumble = f < boomAt ? lerp(f, [0, boomAt], [1, 9]) : f < boomAt + 25 ? 26 : lvl * 22;
  const sx = Math.sin(f * 2.3) * rumble;
  const sy = Math.cos(f * 3.1) * rumble;
  const eyes = f < boomAt ? lerp(f, [5, 40], [0.2, 1]) : 0;
  const yelling = f >= AUDIO_AT.bueee;
  const extra: WorldItem[] = [];
  if (f >= boomAt) {
    extra.push(
      person("cobra", LOOKS.cobra, COBRA_AT.x, COBRA_AT.y, {
        scale: 3.2 * grow,
        pose: { mouth: yelling ? lvl : 0.25, angry: true, armL: yelling ? 0.2 + lvl * 0.35 : 0.1, armR: yelling ? 0.2 + lvl * 0.35 : 0.1 },
      }),
    );
  }
  const redness = lerp(f, [0, boomAt, 110], [0, 0.4, 0.75]);
  const letters = Math.max(0, Math.min(14, Math.floor((f - 132) / 6)));
  return (
    <AbsoluteFill>
      <Sky top="#7EC4FF" bottom="#D9F1FF" clouds={false} />
      <AbsoluteFill style={{ background: "linear-gradient(#3A0A12, #B3341E)", opacity: redness }} />
      <Camera {...cam} shakeX={sx} shakeY={sy}>
        <Town caveEyes={eyes} mountainExplode={explodeT} tint={-redness * 0.35} extra={extra} />
      </Camera>
      <Flash at={boomAt} dur={16} />
      <Caption text="Entonces... se *despertó*" from={4} to={boomAt} y={260} color="#FF6B5E" />
      <NamePlate name="LA COBRA" sub="¡Y SE DESPERTÓ CON HAMBRE!" from={boomAt + 8} to={130} color="#E0303A" y={1360} />
      {f >= 132 ? (
        <div
          style={{
            position: "absolute",
            top: 1430,
            left: 0,
            right: 0,
            textAlign: "center",
            fontFamily: display,
            fontSize: 150 + lvl * 50,
            color: "#FFD93B",
            WebkitTextStroke: "18px #14100C",
            paintOrder: "stroke fill",
            transform: `rotate(${Math.sin(f * 0.9) * 4 * lvl}deg) translate(${sx * 0.6}px,${sy * 0.6}px)`,
            whiteSpace: "nowrap",
          }}
        >
          BU{"E".repeat(2 + letters)}
        </div>
      ) : null}
    </AbsoluteFill>
  );
};

/* ───────────────────────── 6. Destrucción ───────────────────────── */
const BREAKS: Record<string, number> = { a: 18, c: 48, b: 80, d: 112, yo: 400 };

export const SceneDestruye: React.FC = () => {
  const f = useCurrentFrame();
  const t = lerp(f, [0, 170], [0, 1]);
  const cx = COBRA_AT.x + (6.2 - COBRA_AT.x) * t;
  const cy = COBRA_AT.y + (6.2 - COBRA_AT.y) * t;
  const stomp = Math.abs(Math.sin(f * 0.16));
  const destroyed: Record<string, number> = {};
  for (const h of HOUSES) destroyed[h.id] = lerp(f, [BREAKS[h.id], BREAKS[h.id] + 34], [0, 1]);
  const lastBreak = Math.max(...Object.values(BREAKS).filter((b) => b <= f), -100);
  const shake = Math.max(0, 22 - (f - lastBreak) * 1.2) + stomp * 4;
  const extra: WorldItem[] = [
    person("cobra", LOOKS.cobra, cx, cy, {
      scale: 3.0,
      pose: { walk: f * 0.16, walkAmp: 1, angry: true, mouth: 0.6 + 0.3 * Math.sin(f * 0.4), armL: 0.5 + 0.5 * Math.sin(f * 0.2), armR: 0.5 - 0.5 * Math.sin(f * 0.2) },
    }),
    ...villagersWalking(f, true),
  ];
  const meOut = lerp(f, [120, 140], [0, 1]);
  if (f > 118) extra.push(person("yo", LOOKS.yoPijama, 11.6, 13.3, { pose: { mouth: 0.8, scared: true, armL: meOut, armR: meOut } }));
  const cam: Cam = f < 118 ? { x: 6.5, y: 6.5, z: 2.5, zoom: lerp(f, [0, 118], [0.72, 0.8]), cy: 1080 } : { x: lerp(f, [118, 135], [6.5, 10.5]), y: lerp(f, [118, 135], [6.5, 12.2]), z: 1.5, zoom: lerp(f, [118, 135], [0.62, 1.0]), cy: 1080 };
  const [mx, my] = toScreen(11.6, 13.3, 3, cam);
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ background: "linear-gradient(#3A0A12, #C2451F)" }} />
      <Camera {...cam} shakeX={Math.sin(f * 2.1) * shake} shakeY={Math.cos(f * 2.7) * shake}>
        <Town destroyed={destroyed} hideMountain tint={-0.25} extra={extra} />
      </Camera>
      <Caption text="...y empezó a *DESTRUIR* el pueblo" from={0} to={116} y={260} color="#FF6B5E" />
      <Bubble x={Math.max(260, Math.min(820, mx))} y={my - 120} text="¿¡QUÉ PASÓ!?" scale={meOut} size={72} />
      <Caption text="*(yo recién me despertaba)*" from={140} to={180} y={1560} size={60} color="#FFD93B" />
    </AbsoluteFill>
  );
};

/* ───────────────────────── 7. Llega Davo ───────────────────────── */
const DAVO_AT = { x: 8.0, y: 8.4 };

export const SceneDavo: React.FC = () => {
  const f = useCurrentFrame();
  const land = 30;
  const lvl = env("davo", f - AUDIO_AT.davo);
  const dz = f < land ? lerp(f, [0, land], [14, 0]) : 0;
  const squash = f >= land && f < land + 8 ? 1 : 0;
  const cam: Cam =
    f < land + 4
      ? { x: 6.8, y: 9, z: 3, zoom: 0.78, cy: 1050 }
      : { x: DAVO_AT.x, y: DAVO_AT.y, z: 2.6, zoom: lerp(f, [land + 4, 210], [1.3, 1.45]), cy: 950 };
  const shake = f >= land && f < land + 14 ? (land + 14 - f) * 2 : 0;
  const destroyed = Object.fromEntries(HOUSES.map((h) => [h.id, h.id === "yo" ? 0 : 1]));
  const extra: WorldItem[] = [
    person("cobra", LOOKS.cobra, 4.4, 6.4, { scale: 3.0, facing: "left", pose: { angry: true, mouth: 0.3 } }),
    person("davo", LOOKS.davo, DAVO_AT.x, DAVO_AT.y, {
      z: dz,
      scale: 1.25,
      pose: { mouth: lvl, armR: f < land ? 1 : 0.85, armL: squash ? 0.5 : 0, angry: true },
      item: <Puerro glow={f > land ? 0.6 + 0.4 * Math.sin(f * 0.3) : 1} />,
      itemAngle: f < land ? 0 : 8,
    }),
  ];
  const rays = lerp(f, [0, 20, 60], [0, 1, 0.5]);
  const [dx, dy] = toScreen(DAVO_AT.x, DAVO_AT.y, 0, cam);
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ background: "linear-gradient(#3A0A12, #C2451F)" }} />
      <AbsoluteFill style={{ background: "linear-gradient(#FFE58A, #FFB347)", opacity: rays * 0.8 }} />
      <Camera {...cam} shakeX={Math.sin(f * 2) * shake} shakeY={Math.cos(f * 3) * shake}>
        <Town destroyed={destroyed} hideMountain tint={-0.15 + rays * 0.1} extra={extra} />
      </Camera>
      {f >= land && f < land + 20 ? (
        <div
          style={{
            position: "absolute",
            left: dx - 300,
            top: dy - 80,
            width: 600,
            height: 160,
            borderRadius: "50%",
            background: "rgba(240,220,180,0.8)",
            transform: `scale(${1 + (f - land) * 0.08})`,
            opacity: 1 - (f - land) / 20,
          }}
        />
      ) : null}
      <Flash at={land} dur={10} color="#FFF6C8" />
      <Caption text="Hasta que llegó..." from={0} to={34} y={260} />
      <NamePlate name="DAVO" sub="EL PUERRO MERCENARIO" from={land + 6} to={210} color="#4DAE44" y={1420} />
    </AbsoluteFill>
  );
};

/* ───────────────────────── 8. Pelea ───────────────────────── */
const VsScreen: React.FC<{ f: number }> = ({ f }) => {
  const { fps } = useVideoConfig();
  const s = spring({ frame: f, fps, config: { damping: 12 } });
  const vs = spring({ frame: f - 10, fps, config: { damping: 8 } });
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ background: "#E0303A", clipPath: "polygon(0 0, 100% 0, 100% 38%, 0 62%)", transform: `translateX(${(1 - s) * -1080}px)` }} />
      <AbsoluteFill style={{ background: "#3FA33A", clipPath: "polygon(0 62%, 100% 38%, 100% 100%, 0 100%)", transform: `translateX(${(1 - s) * 1080}px)` }} />
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <g transform={`translate(${300 - (1 - s) * 800},860) scale(3.3)`}>
          <Humanoid look={LOOKS.cobra} x={0} y={0} facing="right" pose={{ angry: true, mouth: 0.8, armL: 1, armR: 1 }} shadow={false} />
        </g>
        <g transform={`translate(${760 + (1 - s) * 800},1700) scale(3.3)`}>
          <Humanoid look={LOOKS.davo} x={0} y={0} pose={{ angry: true, mouth: 0.3, armR: 1 }} shadow={false} item={<Puerro glow={1} />} itemAngle={10} />
        </g>
      </svg>
      <div style={{ position: "absolute", top: 330, left: 60, fontFamily: display, fontSize: 110, color: "#FFF", WebkitTextStroke: "14px #14100C", paintOrder: "stroke fill", transform: `translateX(${(1 - s) * -900}px)` }}>
        LA COBRA
      </div>
      <div style={{ position: "absolute", top: 1480, right: 60, fontFamily: display, fontSize: 110, color: "#FFF", WebkitTextStroke: "14px #14100C", paintOrder: "stroke fill", transform: `translateX(${(1 - s) * 900}px)` }}>
        DAVO
      </div>
      <div
        style={{
          position: "absolute",
          top: 860,
          left: 0,
          right: 0,
          textAlign: "center",
          fontFamily: display,
          fontSize: 260,
          color: "#FFD93B",
          WebkitTextStroke: "22px #14100C",
          paintOrder: "stroke fill",
          transform: `scale(${vs}) rotate(-8deg)`,
        }}
      >
        VS
      </div>
    </AbsoluteFill>
  );
};

const COBRA_F = { x: 4.4, y: 8.4 };
const DAVO_F = { x: 9.2, y: 8.6 };

export const ScenePelea: React.FC = () => {
  const f = useCurrentFrame();
  if (f < FIGHT.start) return <VsScreen f={f} />;
  const g = f - FIGHT.start;
  const cycle = Math.min(2, Math.floor(g / FIGHT.cycle));
  const c = g - cycle * FIGHT.cycle;
  const ko = f >= FIGHT.koAt;
  // salto de Davo
  let dx = DAVO_F.x;
  let dz = 0;
  if (c < FIGHT.hitAt) {
    const k = c / FIGHT.hitAt;
    dx = DAVO_F.x + (6.1 - DAVO_F.x) * k;
    dz = 4.6 * Math.sin((k * Math.PI) / 2) + Math.sin(k * Math.PI) * 1.2;
  } else if (!(ko && cycle === 2)) {
    const k = Math.min(1, (c - FIGHT.hitAt) / 22);
    dx = 6.1 + (DAVO_F.x - 6.1) * k;
    dz = 4.6 * (1 - k * k);
  } else {
    const k = Math.min(1, (f - FIGHT.koAt) / 25);
    dx = 6.1 + (7.4 - 6.1) * k;
    dz = 4.6 * (1 - k * k);
  }
  const angle = c < FIGHT.hitAt - 4 ? 45 : c < FIGHT.hitAt + 2 ? lerp(c, [FIGHT.hitAt - 4, FIGHT.hitAt + 2], [45, -115]) : lerp(c, [FIGHT.hitAt + 2, FIGHT.hitAt + 22], [-115, 20]);
  const hits = [0, 1, 2].map((i) => FIGHT.start + i * FIGHT.cycle + FIGHT.hitAt);
  const hitsDone = hits.filter((h) => f >= h).length;
  const cobraHp = 100 - hitsDone * 34;
  const counter = [0, 1].map((i) => FIGHT.start + i * FIGHT.cycle + 48);
  const davoHp = 100 - counter.filter((h) => f >= h).length * 15;
  const sinceHit = f - Math.max(...hits.filter((h) => f >= h), -999);
  const flinch = sinceHit < 14 ? -12 * (1 - sinceHit / 14) : 0;
  const fall = ko ? lerp(f, [FIGHT.koAt + 3, FIGHT.koAt + 26], [0, -84]) : 0;
  const roaring = !ko && c > 30 && c < 50;
  const extra: WorldItem[] = [
    person("cobra", LOOKS.cobra, COBRA_F.x, COBRA_F.y, {
      scale: 2.7,
      facing: "right",
      tilt: ko ? fall : flinch,
      pose: { angry: !ko, eyesClosed: ko && f > FIGHT.koAt + 20, mouth: ko ? 0.9 : roaring ? 0.9 : 0.3, armL: roaring ? 1 : 0.3, armR: roaring ? 1 : 0.3 },
    }),
    person("davo", LOOKS.davo, dx, DAVO_F.y, {
      z: dz,
      scale: 1.3,
      pose: { angry: true, mouth: c > FIGHT.hitAt - 4 && c < FIGHT.hitAt + 10 ? 0.9 : 0.2, armR: 1, armL: 0.3 },
      item: <Puerro glow={0.8} />,
      itemAngle: angle,
    }),
  ];
  const cam: Cam = { x: 6.8, y: 8.5, z: 2.6, zoom: ko ? lerp(f, [FIGHT.koAt, FIGHT.koAt + 30], [1.08, 0.95]) : 1.08, cy: 1100 };
  const shake = sinceHit < 12 ? (12 - sinceHit) * 2.5 : 0;
  const koShake = ko && f > FIGHT.koAt + 24 && f < FIGHT.koAt + 40 ? 24 : 0;
  const [hx, hy] = toScreen(5.9, 8.6, 5.4, cam);
  const [ox, oy] = toScreen(DAVO_F.x, DAVO_F.y, 2.5, cam);
  const destroyed = Object.fromEntries(HOUSES.map((h) => [h.id, h.id === "yo" ? 0 : 1]));
  const words = ["¡PUM!", "¡ZAS!", "¡PUERRAZO!"];
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ background: "linear-gradient(#41162B, #D9682B)" }} />
      <Camera {...cam} shakeX={Math.sin(f * 2.2) * (shake + koShake)} shakeY={Math.cos(f * 2.9) * (shake + koShake)}>
        <Town destroyed={destroyed} hideMountain tint={-0.12} extra={extra} />
      </Camera>
      <HealthBar name="LA COBRA" value={cobraHp} x={50} color="#E0303A" />
      <HealthBar name="DAVO" value={davoHp} x={590} flip color="#4DAE44" />
      {hits.map((h, i) => (
        <Impact key={i} x={Math.max(280, Math.min(800, hx))} y={hy} text={words[i]} t={(f - h) / 26} />
      ))}
      {counter.map((h, i) => (
        <Impact key={`c${i}`} x={ox} y={oy} text="¡BUEE!" t={(f - h) / 22} color="#FF8A3D" />
      ))}
      {ko ? (
        <div
          style={{
            position: "absolute",
            top: 1380,
            left: 0,
            right: 0,
            textAlign: "center",
            fontFamily: display,
            fontSize: 230,
            color: "#FFD93B",
            WebkitTextStroke: "22px #14100C",
            paintOrder: "stroke fill",
            transform: `scale(${lerp(f, [FIGHT.koAt + 20, FIGHT.koAt + 30], [3, 1])})`,
            opacity: lerp(f, [FIGHT.koAt + 20, FIGHT.koAt + 22], [0, 1]),
          }}
        >
          K.O.
        </div>
      ) : null}
    </AbsoluteFill>
  );
};

/* ───────────────────────── 9. Paz ───────────────────────── */
export const ScenePaz: React.FC = () => {
  const f = useCurrentFrame();
  const rebuild = lerp(f, [10, 60], [1, 0]);
  const destroyed = Object.fromEntries(HOUSES.map((h) => [h.id, h.id === "yo" ? 0 : rebuild]));
  const jump = (i: number) => Math.abs(Math.sin(f * 0.22 + i)) * 0.8;
  const extra: WorldItem[] = [
    person("davo", LOOKS.davo, 8.5, 8.7, { scale: 1.2, z: jump(0) * 0.4, pose: { mouth: 0.6, armR: 1, armL: 1 }, item: <Puerro glow={1} />, itemAngle: Math.sin(f * 0.2) * 12 }),
    person("v1", LOOKS.v1, 5.8, 9.4, { z: jump(1), pose: { mouth: 0.7, armL: 1, armR: 1 } }),
    person("v2", LOOKS.v2, 9.8, 6.6, { z: jump(2), facing: "right", pose: { mouth: 0.7, armL: 1, armR: 1 } }),
    person("v3", LOOKS.v3, 7.2, 10.8, { z: jump(3), pose: { mouth: 0.7, armL: 1, armR: 1 } }),
    person("v4", LOOKS.v4, 10.6, 8.2, { z: jump(4), facing: "right", pose: { mouth: 0.7, armL: 1, armR: 1 } }),
    person("yo", LOOKS.yo, 9.6, 10.3, { pose: { mouth: 0.5, armL: 1, armR: 1 } }),
    { key: "keke-yo", depth: 9.6 + 10.3 + 0.3, node: <Keke x={9.6} y={10.3} z={2.55} /> },
  ];
  const cam: Cam = { x: 7.4, y: 7.6, z: 1, zoom: lerp(f, [0, 240], [0.8, 0.95]), cy: 1100 };
  const [cvx, cvy] = toScreen(2.2, 4.2, 4.5, cam);
  return (
    <AbsoluteFill>
      <Sky top="#FF9A6B" bottom="#FFE3A3" />
      <Camera {...cam}>
        <Town destroyed={destroyed} mountainExplode={rebuild} extra={extra} />
      </Camera>
      {f > 70
        ? [0, 1, 2].map((i) => {
            const t = ((f + i * 30) % 90) / 90;
            return (
              <div key={i} style={{ position: "absolute", left: cvx + t * 120, top: cvy - t * 200, fontFamily: display, fontSize: 44 + t * 40, color: "#FFF", WebkitTextStroke: "6px #14100C", paintOrder: "stroke fill", opacity: 1 - t }}>
                z
              </div>
            );
          })
        : null}
      {Array.from({ length: 40 }, (_, i) => {
        const x = rnd(i) * 1080;
        const sp = 4 + rnd(i + 50) * 6;
        const y = ((f * sp + rnd(i + 9) * 1900) % 2000) - 80;
        const cols = ["#FFD93B", "#E0303A", "#4DAE44", "#3F7FD1", "#FFFFFF"];
        return <div key={i} style={{ position: "absolute", left: x, top: y, width: 22, height: 22, background: cols[i % 5], border: "4px solid #14100C", transform: `rotate(${f * 6 + i * 20}deg)` }} />;
      })}
      <Caption text="¡Y GANÓ *DAVO*!" from={0} to={96} y={260} size={110} color="#7BE36A" />
      <Caption text="y el pueblo ahora está *EN PAZ*" from={100} to={240} y={260} size={90} />
      <Caption text="(mañana le toca a otro ciudadano...)" from={150} to={240} y={1580} size={52} />
    </AbsoluteFill>
  );
};
