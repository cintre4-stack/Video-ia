import { ThreeCanvas } from "@remotion/three";
import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { AUDIO_AT, FIGHT } from "./timeline";
import { Bubble, Caption, display, env, Flash, HealthBar, Impact, NamePlate } from "../Pueblo/ui";
import { Avatar, Keke, Look, LOOKS } from "./avatar";
import { CamSpec, Lights, PartMesh, Rig, rnd, TextPlane, toScreen, V3 } from "./engine";
import { CAVE, HOUSES, SPEAKER, Town } from "./world";

const cl = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const lerp = (f: number, a: number[], b: number[]) => interpolate(f, a, b, cl);
const mix = (a: V3, b: V3, t: number): V3 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const ease = (t: number) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);

const Canvas3D: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <ThreeCanvas width={1080} height={1920} shadows camera={{ fov: 45, position: [0, 30, 80] }} style={{ position: "absolute", inset: 0 }}>
    {children}
  </ThreeCanvas>
);

const outlineText = (size: number, color = "#FFF") => ({
  fontFamily: display,
  fontSize: size,
  color,
  WebkitTextStroke: `${Math.round(size / 8)}px #14100C`,
  paintOrder: "stroke fill" as const,
});

/** Vecinos paseando (o huyendo) por el pueblo. */
const Villagers: React.FC<{ f: number; scared?: boolean }> = ({ f, scared }) => {
  const routes: [Look, V3, V3, number, number][] = [
    [LOOKS.v1, [-18, 0, 6], [14, 0, 6], 150, 0],
    [LOOKS.v2, [3, 0, -14], [3, 0, 22], 170, 60],
    [LOOKS.v3, [-8, 0, 14], [12, 0, 14], 130, 30],
    [LOOKS.v4, [-6, 0, -6], [-6, 0, 24], 160, 90],
  ];
  return (
    <>
      {routes.map(([look, a, b, period, phase], i) => {
        const sp = scared ? 2.6 : 1;
        const t = ((f * sp + phase) % (period * 2)) / period;
        const k = t < 1 ? t : 2 - t;
        const dir = t < 1 ? 1 : -1;
        const rotY = Math.atan2((b[0] - a[0]) * dir, (b[2] - a[2]) * dir);
        return (
          <Avatar
            key={i}
            look={look}
            p={mix(a, b, k)}
            rotY={rotY}
            pose={{ walk: f * (scared ? 0.6 : 0.3) + i, walkAmp: 1, armL: scared ? 1 : 0, armR: scared ? 1 : 0, mouth: scared ? 0.8 : 0, scared }}
          />
        );
      })}
    </>
  );
};

/* ───────────────────────── 1. Intro ───────────────────────── */
export const SceneIntro: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const a = lerp(f, [0, 120], [-0.5, -0.2]);
  const cam: CamSpec = { pos: [Math.sin(a) * 95, lerp(f, [0, 120], [70, 58]), Math.cos(a) * 95], look: [0, 0, 0] };
  const s = spring({ frame: f - 8, fps, config: { damping: 10, stiffness: 120 } });
  return (
    <AbsoluteFill>
      <Canvas3D>
        <Rig cam={cam} />
        <Lights sky="#FFC7A0" sun="#FFE2C4" />
        <Town>
          <Villagers f={f} />
        </Town>
      </Canvas3D>
      <div style={{ position: "absolute", top: 250, left: 0, right: 0, textAlign: "center", transform: `scale(${s})` }}>
        <div style={{ ...outlineText(120), lineHeight: 1 }}>EL PUEBLO</div>
        <div style={{ ...outlineText(170, "#FFD93B"), lineHeight: 1, transform: "rotate(-4deg)" }}>DEL KEKE</div>
      </div>
      <Caption text="En mi pueblo hay *UNA* regla..." from={50} to={148} y={1520} size={78} />
    </AbsoluteFill>
  );
};

/* ───────────────────────── 2. La regla ───────────────────────── */
const Rings: React.FC<{ p: V3; level: number; f: number }> = ({ p, level, f }) => {
  if (level <= 0.02) return null;
  return (
    <group position={p}>
      {[0, 1, 2].map((i) => {
        const k = ((f * 2 + i * 20) % 60) / 60;
        return (
          <mesh key={i} position={[0, 0, 1 + k * 6]}>
            <torusGeometry args={[1.5 + k * 4, 0.18, 8, 40]} />
            <meshStandardMaterial color="#FFF7B0" emissive="#FFF3A0" emissiveIntensity={1} transparent opacity={Math.min(1, level * 1.6) * (1 - k)} />
          </mesh>
        );
      })}
    </group>
  );
};

export const SceneRegla: React.FC = () => {
  const f = useCurrentFrame();
  const lvl = env("queque", f - AUDIO_AT.quequeRegla);
  const k = ease(lerp(f, [116, 150], [0, 1]));
  const cam: CamSpec = {
    pos: mix([9, 13, 6], [10, 9, -2], k),
    look: mix([16, 15, -21], [0, 3, -24], k),
  };
  const walkT = lerp(f, [122, 190], [0, 1]);
  const baker = mix([4, 0, 4], [0, 0, -19], walkT);
  const carrying = f < 194;
  const back = lerp(f, [204, 244], [0, 1]);
  const bakerBack = mix([0, 0, -19], [6, 0, -6], back);
  const kekeOut = lerp(f, [198, 214], [1, 0]);
  const eyes = f > 176 ? 0.5 + 0.3 * Math.sin(f * 0.3) : 0;
  const [bx, by] = toScreen(cam, [SPEAKER[0], SPEAKER[1] + 3, SPEAKER[2]]);
  const [cx, cy] = toScreen(cam, [0, 8, -22]);
  const nam = lerp(f, [202, 210, 232, 240], [0, 1, 1, 0]);
  return (
    <AbsoluteFill>
      <Canvas3D>
        <Rig cam={cam} />
        <Lights sky="#8CCBFF" />
        <Town eyes={eyes}>
          <Rings p={SPEAKER} level={lvl} f={f} />
          {carrying ? (
            <Avatar look={LOOKS.v4} p={baker} rotY={Math.PI + 0.2} pose={{ walk: f * 0.35, walkAmp: walkT > 0 && walkT < 1 ? 1 : 0, armL: 1, armR: 1, mouth: 0.2 }} keke />
          ) : (
            <Avatar look={LOOKS.v4} p={bakerBack} rotY={0.4} pose={{ walk: f * 0.35, walkAmp: back > 0 && back < 1 ? 1 : 0, mouth: 0.5 }} />
          )}
          {!carrying && kekeOut > 0 ? (
            <group position={[0, 0, -20.5 - (1 - kekeOut) * 2]} scale={kekeOut}>
              <Keke />
            </group>
          ) : null}
        </Town>
      </Canvas3D>
      <Bubble x={Math.min(800, Math.max(280, bx))} y={Math.max(560, by - 120)} text="¡QUIERO QUEQUE!" scale={lvl > 0.02 || (f > 62 && f < 116) ? 0.7 + lvl * 0.45 : 0} size={80} />
      <Bubble x={cx} y={cy - 80} text="ÑAM ÑAM" scale={nam} size={70} rotate={4} />
      <Caption text="Cada vez que suena *ESTO*..." from={6} to={112} y={260} />
      <Caption text="...hay que llevarle un *KEKE*" from={118} to={268} y={260} />
    </AbsoluteFill>
  );
};

/* ───────────────────────── 3. Turnos ───────────────────────── */
export const SceneTurnos: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const cam: CamSpec = { pos: [0, 7.5, lerp(f, [0, 150], [52, 48])], look: [0, 4.2, 16] };
  const line: [Look, string][] = [
    [LOOKS.v1, "LUN"],
    [LOOKS.v2, "MAR"],
    [LOOKS.v3, "MIÉ"],
    [LOOKS.v4, "JUE"],
  ];
  const yoStep = ease(lerp(f, [88, 108], [0, 1]));
  const yoP: V3 = [0, 0, 12 + yoStep * 7];
  const [lx, ly] = toScreen(cam, [yoP[0], 6.4, yoP[2]]);
  return (
    <AbsoluteFill>
      <Canvas3D>
        <Rig cam={cam} />
        <Lights sky="#8CCBFF" />
        <Town>
          {line.map(([look], i) => {
            const pop = spring({ frame: f - 8 - i * 8, fps, config: { damping: 10 } });
            const x = [-7.6, -3.9, 3.9, 7.6][i];
            return <Avatar key={i} look={look} p={[x, (1 - pop) * -6, 12]} pose={{ mouth: 0.1 }} />;
          })}
          <Avatar look={LOOKS.yo} p={yoP} pose={{ mouth: f > 96 ? 0.4 : 0, armR: f > 104 ? 1 : 0, walk: f * 0.4, walkAmp: yoStep > 0 && yoStep < 1 ? 1 : 0 }} />
        </Town>
      </Canvas3D>
      {line.map(([, label], i) => {
        const x = [-7.6, -3.9, 3.9, 7.6][i];
        const [sx, sy] = toScreen(cam, [x, 7.4, 12]);
        const pop = spring({ frame: f - 12 - i * 8, fps, config: { damping: 10 } });
        return (
          <div key={i} style={{ position: "absolute", left: sx, top: sy, transform: `translate(-50%,-50%) scale(${pop})`, textAlign: "center" }}>
            <div style={{ background: "#FFF7E6", border: "7px solid #14100C", borderRadius: 14, padding: "2px 16px", ...outlineText(44, "#14100C"), WebkitTextStroke: "0px" }}>{label}</div>
            <div style={{ ...outlineText(70, "#2FB34A"), marginTop: -6 }}>✔</div>
          </div>
        );
      })}
      {f > 94 ? (
        <div style={{ position: "absolute", left: lx, top: ly - 110, transform: `translate(-50%,-50%) scale(${spring({ frame: f - 94, fps, config: { damping: 9 } })})` }}>
          <div style={{ background: "#FFD93B", border: "9px solid #14100C", borderRadius: 18, padding: "4px 28px", ...outlineText(84, "#14100C"), WebkitTextStroke: "0px", whiteSpace: "nowrap" }}>HOY: YO</div>
        </div>
      ) : null}
      <Caption text="Cada día le toca a un *ciudadano nuevo*" from={0} to={90} y={250} size={80} />
      <Caption text="y hoy... *ME TOCABA A MÍ*" from={92} to={158} y={250} size={84} />
    </AbsoluteFill>
  );
};

/* ───────────────────────── 4. Dormido ───────────────────────── */
const Bedroom: React.FC<{ f: number }> = ({ f }) => {
  const breath = Math.sin(f * 0.18);
  return (
    <group>
      <PartMesh part={{ p: [0, -0.5, 0], s: [24, 1, 24], c: "#B78552" }} />
      <PartMesh part={{ p: [0, 7, -12], s: [24, 15, 1], c: "#F1E0C0" }} />
      <PartMesh part={{ p: [-12, 7, 0], s: [1, 15, 24], c: "#E9D5B4" }} />
      {/* ventana */}
      <PartMesh part={{ p: [5, 8, -11.45], s: [7, 5, 0.2], c: "#9FD8FF", emissive: "#5A90B0" }} />
      <PartMesh part={{ p: [5, 8, -11.3], s: [0.3, 5, 0.3], c: "#6B4A2B" }} />
      <PartMesh part={{ p: [5, 8, -11.3], s: [7, 0.3, 0.3], c: "#6B4A2B" }} />
      <PartMesh part={{ p: [5, 5.4, -11.2], s: [7.6, 0.4, 0.8], c: "#6B4A2B" }} />
      <TextPlane text="10:47" w={4} h={1.8} p={[-5, 10, -11.4]} bg="#14100C" fg="#FF4A3D" font="bold 150px monospace" />
      {/* cama */}
      <PartMesh part={{ p: [-5, 1, -3], s: [7, 2, 12], c: "#8A5A36" }} />
      <PartMesh part={{ p: [-5, 3.5, -9], s: [7, 5, 0.8], c: "#8A5A36" }} />
      <PartMesh part={{ p: [-5, 2.4, -3], s: [6.6, 0.8, 11.6], c: "#FFFFFF" }} />
      <PartMesh part={{ p: [-5, 3.0, -7.6], s: [5, 0.5, 2.2], c: "#F4F4FA" }} />
      {/* yo durmiendo: acostado boca arriba */}
      <group position={[-5, 4.0, -7.0]} rotation={[-Math.PI / 2, 0, 0]}>
        <Avatar look={LOOKS.yoPijama} p={[0, -4.6, 0]} pose={{ eyesClosed: true, mouth: 0.15 + 0.15 * breath }} />
      </group>
      <PartMesh part={{ p: [-5, 3.55 + breath * 0.06, -2.0], s: [6.8, 1.1 + breath * 0.12, 9], c: "#5D7FD6" }} />
      <PartMesh part={{ p: [-5, 4.12 + breath * 0.12, -6.3], s: [6.85, 0.2, 0.6], c: "#9FB7F5" }} />
      <PartMesh part={{ p: [2, 1.5, -8], s: [3, 3, 3], c: "#9A6B43" }} />
      <PartMesh part={{ p: [3, 0.06, 5], s: [7, 0.12, 5], c: "#C94A4A" }} />
      <pointLight position={[5, 9, -6]} color="#FFE9B8" intensity={80} distance={30} />
    </group>
  );
};

export const SceneDormido: React.FC = () => {
  const f = useCurrentFrame();
  const cam: CamSpec = { pos: [lerp(f, [0, 210], [9, 6]), lerp(f, [0, 210], [17, 14]), lerp(f, [0, 210], [4, 1])], look: [-5, 3.5, -6] };
  const lvl = env("queque", f - AUDIO_AT.quequeDormido);
  const [hx, hy] = toScreen(cam, [-5, 5.2, -7.2]);
  const [wx, wy] = toScreen(cam, [5, 11, -11]);
  return (
    <AbsoluteFill>
      <Canvas3D>
        <Rig cam={cam} />
        <Lights sky="#3B2E5A" ground="#2a1f3a" sunI={1.2} fog={false} />
        <Bedroom f={f} />
      </Canvas3D>
      {[0, 1, 2].map((i) => {
        const t = ((f + i * 25) % 75) / 75;
        return (
          <div key={i} style={{ position: "absolute", left: hx + 40 + t * 140, top: hy - 60 - t * 260, ...outlineText(60 + t * 60), opacity: 1 - t }}>
            Z
          </div>
        );
      })}
      <Bubble x={Math.min(800, wx)} y={Math.max(520, wy - 40)} text="¡QUIERO QUEQUE!" scale={lvl > 0.02 || (f > 82 && f < 136) ? 0.6 + lvl * 0.3 : 0} size={64} rotate={5} />
      <Caption text="...pero me quedé *DORMIDO*" from={4} to={76} y={260} />
      <Caption text="y nadie le llevó *el keke*..." from={138} to={206} y={260} color="#FF6B5E" />
    </AbsoluteFill>
  );
};

/* ───────────────────────── 5. Despertar ───────────────────────── */
const COBRA_SCALE = 3.4;

export const SceneDespertar: React.FC = () => {
  const f = useCurrentFrame();
  const lvl = env("bueee", f - AUDIO_AT.bueee);
  const boomAt = 84;
  const explodeT = lerp(f, [boomAt, boomAt + 45], [0, 1]);
  const rise = ease(lerp(f, [boomAt + 4, boomAt + 40], [0, 1]));
  const cobraY = -19 + 19 * rise;
  const cam: CamSpec =
    f < boomAt
      ? { pos: [0, 9, lerp(f, [0, boomAt], [12, 2])], look: [0, 5, -23] }
      : f < boomAt + 50
        ? { pos: [14, 16, 22], look: [0, 10, -28] }
        : { pos: [lerp(f, [boomAt + 50, boomAt + 200], [5, 3]), 15.5, lerp(f, [boomAt + 50, boomAt + 200], [2, -6])], look: [0, 15.5, -28] };
  const rumble = f < boomAt ? lerp(f, [0, boomAt], [0.05, 0.4]) : f < boomAt + 25 ? 1.2 : lvl * 0.9;
  const shake: [number, number] = [Math.sin(f * 2.3) * rumble, Math.cos(f * 3.1) * rumble];
  const eyes = f < boomAt ? lerp(f, [10, 70], [0.2, 1]) : 0;
  const yelling = f >= AUDIO_AT.bueee;
  const red = lerp(f, [0, boomAt, boomAt + 50], [0, 0.5, 1]);
  const sky = red > 0.5 ? "#7A1E18" : red > 0.2 ? "#B05040" : "#8CCBFF";
  const letters = Math.max(0, Math.min(14, Math.floor((f - 134) / 6)));
  return (
    <AbsoluteFill>
      <Canvas3D>
        <Rig cam={cam} shake={shake} />
        <Lights sky={sky} sun={red > 0.3 ? "#FF9A70" : "#FFFFFF"} />
        <Town eyes={eyes} mountainExplode={explodeT}>
          {f >= boomAt ? (
            <Avatar
              look={LOOKS.cobra}
              p={[CAVE[0], cobraY, CAVE[2]]}
              scale={COBRA_SCALE}
              pose={{ mouth: yelling ? lvl : 0.3, angry: true, armL: yelling ? 0.15 + lvl * 0.5 : 0.1, armR: yelling ? 0.15 + lvl * 0.5 : 0.1, spread: yelling ? lvl : 0.3 }}
            />
          ) : null}
        </Town>
      </Canvas3D>
      <Flash at={boomAt} dur={16} />
      <Caption text="Entonces... se *despertó*" from={4} to={boomAt} y={260} color="#FF6B5E" />
      <NamePlate name="LA COBRA" sub="¡Y SE DESPERTÓ CON HAMBRE!" from={boomAt + 8} to={boomAt + 52} color="#E0303A" y={1360} />
      {f >= 134 ? (
        <div
          style={{
            position: "absolute",
            top: 1430,
            left: 0,
            right: 0,
            textAlign: "center",
            ...outlineText(150 + lvl * 50, "#FFD93B"),
            transform: `rotate(${Math.sin(f * 0.9) * 4 * lvl}deg) translate(${shake[0] * 14}px,${shake[1] * 14}px)`,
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
const BREAKS: Record<string, number> = { a: 18, e: 34, b: 48, f: 64, c: 80, g: 96, d: 112, yo: 9999 };

export const SceneDestruye: React.FC = () => {
  const f = useCurrentFrame();
  const t = lerp(f, [0, 170], [0, 1]);
  const cobraP = mix([CAVE[0], 0, CAVE[2]], [0, 0, -2], t);
  const destroyed: Record<string, number> = {};
  for (const h of HOUSES) destroyed[h.id] = lerp(f, [BREAKS[h.id], BREAKS[h.id] + 34], [0, 1]);
  const lastBreak = Math.max(...Object.values(BREAKS).filter((b) => b <= f), -100);
  const shakeK = Math.max(0, 1.4 - (f - lastBreak) * 0.07) + Math.abs(Math.sin(f * 0.16)) * 0.2;
  const meOut = lerp(f, [120, 140], [0, 1]);
  const meP: V3 = [11, 0, 40];
  const cam: CamSpec =
    f < 118
      ? { pos: [lerp(f, [0, 118], [-50, -30]), 48, 70], look: [0, 8, -8] }
      : { pos: [9, 9, 58], look: [10, 5, 36] };
  const [mx, my] = toScreen(cam, [meP[0], 7.5, meP[2]]);
  return (
    <AbsoluteFill>
      <Canvas3D>
        <Rig cam={cam} shake={[Math.sin(f * 2.1) * shakeK, Math.cos(f * 2.7) * shakeK]} />
        <Lights sky="#7A1E18" sun="#FF9A70" />
        <Town destroyed={destroyed} hideMountain>
          <Avatar
            look={LOOKS.cobra}
            p={cobraP}
            scale={COBRA_SCALE}
            pose={{ walk: f * 0.15, walkAmp: 1, angry: true, mouth: 0.6 + 0.3 * Math.sin(f * 0.4), armL: 0.5 + 0.4 * Math.sin(f * 0.2), armR: 0.5 - 0.4 * Math.sin(f * 0.2) }}
          />
          <Villagers f={f} scared />
          {f > 118 ? <Avatar look={LOOKS.yoPijama} p={meP} rotY={0.3} pose={{ mouth: 0.8, scared: true, armL: meOut, armR: meOut }} /> : null}
        </Town>
      </Canvas3D>
      <Caption text="...y empezó a *DESTRUIR* el pueblo" from={0} to={116} y={260} color="#FF6B5E" />
      <Bubble x={Math.max(260, Math.min(820, mx))} y={my - 110} text="¿¡QUÉ PASÓ!?" scale={meOut} size={72} />
      <Caption text="*(yo recién me despertaba)*" from={140} to={180} y={1560} size={60} />
    </AbsoluteFill>
  );
};

/* ───────────────────────── 7. Llega Davo ───────────────────────── */
const DAVO_P: V3 = [7, 0, 18];

export const SceneDavo: React.FC = () => {
  const f = useCurrentFrame();
  const land = 66;
  const lvl = env("davo", f - AUDIO_AT.davo);
  const dy = f < land ? lerp(f, [0, land], [60, 0]) : 0;
  const cam: CamSpec =
    f < land + 4
      ? { pos: [12, 14, 48], look: [6, 14, 14] }
      : { pos: [lerp(f, [land, 300], [10, 9]), 5.5, lerp(f, [land, 300], [34, 31])], look: [6.5, 5.5, 16] };
  const shake = f >= land && f < land + 14 ? (land + 14 - f) * 0.12 : 0;
  const destroyed = Object.fromEntries(HOUSES.map((h) => [h.id, h.id === "yo" ? 0 : 1]));
  const dust = f >= land && f < land + 24 ? (f - land) / 24 : -1;
  const glow = f > land ? 0.7 + 0.3 * Math.sin(f * 0.3) : 1;
  return (
    <AbsoluteFill>
      <Canvas3D>
        <Rig cam={cam} shake={[Math.sin(f * 2) * shake, Math.cos(f * 3) * shake]} />
        <Lights sky={f < land ? "#E0A040" : "#C05A30"} sun="#FFE0A0" sunI={2.6} />
        <Town destroyed={destroyed} hideMountain>
          <Avatar look={LOOKS.cobra} p={[-8, 0, -8]} rotY={0.6} scale={COBRA_SCALE} pose={{ angry: true, mouth: 0.3 }} />
          <Avatar
            look={LOOKS.davo}
            p={[DAVO_P[0], dy, DAVO_P[2]]}
            rotY={-0.25}
            scale={1.15}
            pose={{ mouth: lvl, armR: 0.5, armL: f < land ? 0.8 : 0, angry: true, spread: 0.9 }}
            leek
            leekGlow={glow}
          />
          {dust >= 0 ? (
            <mesh position={[DAVO_P[0], 0.4, DAVO_P[2]]} rotation={[-Math.PI / 2, 0, 0]}>
              <torusGeometry args={[2 + dust * 9, 0.7 * (1 - dust), 8, 40]} />
              <meshStandardMaterial color="#E8D8B8" transparent opacity={1 - dust} />
            </mesh>
          ) : null}
          {f < land ? <pointLight position={[DAVO_P[0], dy + 8, DAVO_P[2]]} color="#FFF2A0" intensity={300} distance={40} /> : null}
        </Town>
      </Canvas3D>
      <Flash at={land} dur={10} color="#FFF6C8" />
      <Caption text="Hasta que llegó..." from={0} to={80} y={260} />
      <NamePlate name="DAVO" sub="EL PUERRO MERCENARIO" from={land + 6} to={296} color="#4DAE44" y={1420} />
    </AbsoluteFill>
  );
};

/* ───────────────────────── 8. Pelea ───────────────────────── */
const VsScreen: React.FC<{ f: number }> = ({ f }) => {
  const { fps } = useVideoConfig();
  const s = spring({ frame: f, fps, config: { damping: 12 } });
  const vs = spring({ frame: f - 10, fps, config: { damping: 8 } });
  const cam: CamSpec = { pos: [0, 6, 30], look: [0, 6, 0], fov: 50 };
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ background: "#E0303A", clipPath: "polygon(0 0, 100% 0, 100% 38%, 0 62%)", transform: `translateX(${(1 - s) * -1080}px)` }} />
      <AbsoluteFill style={{ background: "#3FA33A", clipPath: "polygon(0 62%, 100% 38%, 100% 100%, 0 100%)", transform: `translateX(${(1 - s) * 1080}px)` }} />
      <ThreeCanvas width={1080} height={1920} shadows={false} gl={{ alpha: true }} style={{ position: "absolute", inset: 0 }}>
        <Rig cam={cam} />
        <Lights sky="#FFFFFF" background={false} fog={false} />
        <Avatar look={LOOKS.cobra} p={[-3 - (1 - s) * 20, 6.5, 0]} rotY={0.5} scale={1.5} pose={{ angry: true, mouth: 0.8, armL: 0.8, armR: 0.8, spread: 0.5 }} />
        <Avatar look={LOOKS.davo} p={[3.5 + (1 - s) * 20, -6.5, 4]} rotY={-0.5} scale={1.5} pose={{ angry: true, mouth: 0.3, armR: 0.5 }} leek leekGlow={1} />
      </ThreeCanvas>
      <div style={{ position: "absolute", top: 330, right: 60, ...outlineText(110), transform: `translateX(${(1 - s) * -900}px)` }}>LA COBRA</div>
      <div style={{ position: "absolute", top: 1540, left: 60, ...outlineText(110), transform: `translateX(${(1 - s) * 900}px)` }}>DAVO</div>
      <div style={{ position: "absolute", top: 830, left: 0, right: 0, textAlign: "center", ...outlineText(260, "#FFD93B"), transform: `scale(${vs}) rotate(-8deg)` }}>VS</div>
    </AbsoluteFill>
  );
};

const COBRA_F: V3 = [-5.5, 0, 20];
const DAVO_F: V3 = [7, 0, 25];
const HIT_P: V3 = [-1.8, 9.5, 23];

export const ScenePelea: React.FC = () => {
  const f = useCurrentFrame();
  if (f < FIGHT.start) return <VsScreen f={f} />;
  const g = f - FIGHT.start;
  const cycle = Math.min(2, Math.floor(g / FIGHT.cycle));
  const c = g - cycle * FIGHT.cycle;
  const ko = f >= FIGHT.koAt;
  let dp: V3;
  if (c < FIGHT.hitAt) {
    const k = c / FIGHT.hitAt;
    dp = mix(DAVO_F, HIT_P, k);
    dp[1] = HIT_P[1] * Math.sin((k * Math.PI) / 2) + Math.sin(k * Math.PI) * 3;
  } else if (!(ko && cycle === 2)) {
    const k = Math.min(1, (c - FIGHT.hitAt) / 22);
    dp = mix(HIT_P, DAVO_F, k);
    dp[1] = HIT_P[1] * (1 - k * k);
  } else {
    const k = Math.min(1, (f - FIGHT.koAt) / 25);
    dp = mix(HIT_P, [2, 0, 25], k);
    dp[1] = HIT_P[1] * (1 - k * k);
  }
  // swing: brazo arriba (puerro atrás) → golpe hacia abajo
  const armR = c < FIGHT.hitAt - 5 ? 1.05 : c < FIGHT.hitAt + 1 ? lerp(c, [FIGHT.hitAt - 5, FIGHT.hitAt + 1], [1.05, 0.15]) : lerp(c, [FIGHT.hitAt + 1, FIGHT.hitAt + 20], [0.15, 0.5]);
  const hits = [0, 1, 2].map((i) => FIGHT.start + i * FIGHT.cycle + FIGHT.hitAt);
  const hitsDone = hits.filter((h) => f >= h).length;
  const counter = [0, 1].map((i) => FIGHT.start + i * FIGHT.cycle + 48);
  const sinceHit = f - Math.max(...hits.filter((h) => f >= h), -999);
  const flinch = sinceHit < 14 ? 0.25 * (1 - sinceHit / 14) : 0;
  const fall = ko ? lerp(f, [FIGHT.koAt + 3, FIGHT.koAt + 26], [0, Math.PI / 2 - 0.05]) : flinch;
  const roaring = !ko && c > 30 && c < 50;
  const cam: CamSpec = ko
    ? { pos: [lerp(f, [FIGHT.koAt, FIGHT.koAt + 70], [2, 8]), 15, lerp(f, [FIGHT.koAt, FIGHT.koAt + 70], [62, 68])], look: [-3, 4, 20] }
    : { pos: [0.5, 14, 80], look: [0.5, 8, 21] };
  const shk = (sinceHit < 12 ? (12 - sinceHit) * 0.1 : 0) + (ko && f > FIGHT.koAt + 24 && f < FIGHT.koAt + 40 ? 1 : 0);
  const [hx, hy] = toScreen(cam, [-4, 13, 21]);
  const [ox, oy] = toScreen(cam, [DAVO_F[0], 4, DAVO_F[2]]);
  const destroyed = Object.fromEntries(HOUSES.map((h) => [h.id, h.id === "yo" ? 0 : 1]));
  const words = ["¡PUM!", "¡ZAS!", "¡PUERRAZO!"];
  return (
    <AbsoluteFill>
      <Canvas3D>
        <Rig cam={cam} shake={[Math.sin(f * 2.2) * shk, Math.cos(f * 2.9) * shk]} />
        <Lights sky="#9A3A30" sun="#FFB27A" sunI={2.4} />
        <Town destroyed={destroyed} hideMountain>
          <Avatar
            look={LOOKS.cobra}
            p={COBRA_F}
            rotY={0.9}
            scale={2.7}
            fall={fall}
            pose={{ angry: !ko, eyesClosed: ko && f > FIGHT.koAt + 20, mouth: ko ? 0.9 : roaring ? 0.9 : 0.3, armL: roaring ? 0.9 : 0.2, armR: roaring ? 0.9 : 0.2, spread: roaring ? 0.6 : 0.1 }}
          />
          <Avatar look={LOOKS.davo} p={dp} rotY={-1.2} scale={1.25} pose={{ angry: true, mouth: c > FIGHT.hitAt - 4 && c < FIGHT.hitAt + 10 ? 0.9 : 0.2, armR, armL: 0.3 }} leek leekGlow={0.8} />
        </Town>
      </Canvas3D>
      <HealthBar name="LA COBRA" value={100 - hitsDone * 34} x={50} color="#E0303A" />
      <HealthBar name="DAVO" value={100 - counter.filter((h) => f >= h).length * 15} x={590} flip color="#4DAE44" />
      {hits.map((h, i) => (
        <Impact key={i} x={Math.max(280, Math.min(800, hx))} y={hy} text={words[i]} t={(f - h) / 26} />
      ))}
      {counter.map((h, i) => (
        <Impact key={`c${i}`} x={Math.max(280, Math.min(800, ox))} y={oy} text="¡BUEE!" t={(f - h) / 22} color="#FF8A3D" />
      ))}
      {ko ? (
        <div
          style={{
            position: "absolute",
            top: 1380,
            left: 0,
            right: 0,
            textAlign: "center",
            ...outlineText(230, "#FFD93B"),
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
  const jump = (i: number) => Math.abs(Math.sin(f * 0.2 + i)) * 2.2;
  const a = lerp(f, [0, 300], [0.35, 0.0]);
  const cam: CamSpec = { pos: [Math.sin(a) * 60, lerp(f, [0, 300], [36, 24]), Math.cos(a) * 60 + 6], look: [0, 6, 2] };
  const [cvx, cvy] = toScreen(cam, [0, 14, -24]);
  const crowd: [Look, V3, number][] = [
    [LOOKS.v1, [-8, 0, 12], 0.4],
    [LOOKS.v2, [8, 0, 13], -0.4],
    [LOOKS.v3, [-12, 0, 4], 0.7],
    [LOOKS.v4, [12, 0, 3], -0.7],
  ];
  const confetti = Array.from({ length: 70 }, (_, i) => {
    const x = (rnd(i) - 0.5) * 50;
    const z = (rnd(i + 30) - 0.5) * 40;
    const sp = 0.12 + rnd(i + 50) * 0.12;
    const y = 40 - ((f * sp + rnd(i + 9) * 40) % 40);
    const cols = ["#FFD93B", "#E0303A", "#4DAE44", "#3F7FD1", "#FFFFFF"];
    return <PartMesh key={i} shadow={false} part={{ p: [x, y, z], s: [0.6, 0.6, 0.15], c: cols[i % 5], r: [f * 0.1 + i, f * 0.07, i] }} />;
  });
  return (
    <AbsoluteFill>
      <Canvas3D>
        <Rig cam={cam} />
        <Lights sky="#FFB98A" sun="#FFD8A8" />
        <Town destroyed={destroyed} mountainExplode={rebuild}>
          <Avatar look={LOOKS.davo} p={[0, jump(0) * 0.4, 6 + 6]} scale={1.2} pose={{ mouth: 0.6, armR: 0.5 + Math.sin(f * 0.2) * 0.1, armL: 1 }} leek leekGlow={1} />
          {crowd.map(([look, p, r], i) => (
            <Avatar key={i} look={look} p={[p[0], jump(i + 1), p[2]]} rotY={r} pose={{ mouth: 0.7, armL: 1, armR: 1 }} />
          ))}
          <Avatar look={LOOKS.yo} p={[4.5, 0, 16]} rotY={-0.6} pose={{ mouth: 0.5, armL: 1, armR: 1 }} keke />
          {confetti}
        </Town>
      </Canvas3D>
      {f > 70
        ? [0, 1, 2].map((i) => {
            const t = ((f + i * 30) % 90) / 90;
            return (
              <div key={i} style={{ position: "absolute", left: cvx + t * 120, top: cvy - t * 200, ...outlineText(44 + t * 40), opacity: 1 - t }}>
                z
              </div>
            );
          })
        : null}
      <Caption text="¡Y GANÓ *DAVO*!" from={0} to={38} y={260} size={110} color="#7BE36A" />
      <Caption text="y el pueblo ahora está *EN PAZ*" from={40} to={126} y={260} size={90} />
      <Caption text="(mañana le toca a otro ciudadano...)" from={130} to={250} y={1580} size={52} />
    </AbsoluteFill>
  );
};
