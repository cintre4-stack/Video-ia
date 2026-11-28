import React from "react";
import { AbsoluteFill, Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { C, DISPLAY, PLAYERS } from "./theme";

const stroke = (w: number, color = "#000") =>
  Array.from({ length: 16 }, (_, i) => {
    const a = (i / 16) * Math.PI * 2;
    return `${(Math.cos(a) * w).toFixed(1)}px ${(Math.sin(a) * w).toFixed(1)}px 0 ${color}`;
  }).join(",");

export const textStroke = (w: number, color = "#000") => `${stroke(w, color)}, 0 ${w + 3}px 0 rgba(0,0,0,0.45)`;

export const usePop = (at: number, damping = 11) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return spring({ frame: frame - at, fps, config: { damping, stiffness: 170, mass: 0.7 } });
};

export const SkyBackdrop: React.FC = () => (
  <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 20%, #1A2350 0%, #0A0F2A 55%, #050816 100%)" }}>
    {Array.from({ length: 40 }).map((_, i) => (
      <div
        key={i}
        style={{
          position: "absolute",
          left: (i * 263) % 1080,
          top: (i * 157) % 900,
          width: i % 4 ? 3 : 5,
          height: i % 4 ? 3 : 5,
          borderRadius: 9,
          background: "white",
          opacity: 0.5 + ((i * 37) % 50) / 100,
        }}
      />
    ))}
  </AbsoluteFill>
);

const pill = (bg: string, color: string): React.CSSProperties => ({
  background: bg,
  color,
  borderRadius: 14,
  padding: "4px 18px",
  fontFamily: DISPLAY,
  fontSize: 44,
  border: "4px solid white",
  textShadow: textStroke(2),
});

export const Scoreboard: React.FC<{ home: number; away: number; sub: string; flashAt?: number; side?: "home" | "away" }> = ({
  home,
  away,
  sub,
  flashAt,
  side = "home",
}) => {
  const frame = useCurrentFrame();
  const pop = usePop(flashAt ?? -100, 8);
  const changed = flashAt !== undefined && frame >= flashAt;
  const h = changed && side === "home" ? home : side === "home" && flashAt !== undefined ? home - 1 : home;
  const a = changed && side === "away" ? away : side === "away" && flashAt !== undefined ? away - 1 : away;
  const hot = changed && frame - flashAt! < 40;
  return (
    <div style={{ position: "absolute", top: 70, width: "100%", display: "flex", flexDirection: "column", alignItems: "center" }}>
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 22,
          background: C.ink,
          border: "5px solid white",
          borderRadius: 22,
          padding: "10px 12px",
          boxShadow: "0 10px 0 rgba(0,0,0,0.35)",
        }}
      >
        <div style={pill(C.red, "white")}>FC STUAT</div>
        <div
          style={{
            fontFamily: DISPLAY,
            fontSize: 74,
            color: hot ? C.gold : "white",
            minWidth: 170,
            textAlign: "center",
            transform: `scale(${hot ? 1 + 0.35 * (1 - pop) + 0.08 : 1})`,
            textShadow: textStroke(3),
          }}
        >
          {h} – {a}
        </div>
        <div style={pill(C.gallos, "white")}>REAL GALLOS</div>
      </div>
      <div style={{ marginTop: -4, background: C.gold, color: C.ink, fontFamily: DISPLAY, fontSize: 32, padding: "2px 16px", borderRadius: 8, border: `3px solid ${C.ink}` }}>
        {sub}
      </div>
    </div>
  );
};

/** Word-by-word caption. Words written in CAPS (or with $ / digits) are highlighted gold. */
export const Caption: React.FC<{ text: string; starts: number[]; offset: number; y?: number; size?: number }> = ({
  text,
  starts,
  offset,
  y = 1530,
  size = 56,
}) => {
  const frame = useCurrentFrame() - offset;
  const words = text.split(" ");
  const visible = words.filter((_, i) => (starts[i] ?? starts[starts.length - 1] ?? 0) <= frame);
  if (frame < 0 || visible.length === 0) return null;
  return (
    <div style={{ position: "absolute", top: y, left: 70, right: 70, textAlign: "center", lineHeight: 1.12 }}>
      {visible.map((w, i) => {
        const t = frame - (starts[i] ?? 0);
        const s = interpolate(t, [0, 4, 8], [0.4, 1.18, 1], { extrapolateRight: "clamp", extrapolateLeft: "clamp" });
        const hl = /[$0-9]/.test(w) || (w.replace(/[^A-Za-zÁÉÍÓÚÑ]/g, "").length > 1 && w === w.toUpperCase());
        return (
          <span
            key={i}
            style={{
              display: "inline-block",
              marginRight: size * 0.25,
              fontFamily: DISPLAY,
              fontSize: size,
              color: hl ? C.gold : "white",
              transform: `scale(${s})`,
              textShadow: textStroke(5),
            }}
          >
            {w}
          </span>
        );
      })}
    </div>
  );
};

export const BigText: React.FC<{
  text: string;
  at: number;
  y: number;
  size: number;
  color?: string;
  rotate?: number;
  x?: number;
  until?: number;
}> = ({ text, at, y, size, color = "white", rotate = 0, x = 540, until }) => {
  const frame = useCurrentFrame();
  const p = usePop(at, 9);
  if (frame < at || (until !== undefined && frame > until)) return null;
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        transform: `translate(-50%, -50%) rotate(${rotate}deg) scale(${p})`,
        fontFamily: DISPLAY,
        fontSize: size,
        color,
        whiteSpace: "pre",
        textAlign: "center",
        lineHeight: 1,
        textShadow: textStroke(Math.max(4, size / 18)),
      }}
    >
      {text}
    </div>
  );
};

export const Sticker: React.FC<{ text: string; at: number; x: number; y: number; bg?: string; size?: number; rotate?: number; color?: string }> = ({
  text,
  at,
  x,
  y,
  bg = C.red,
  size = 54,
  rotate = -3,
  color = "white",
}) => {
  const frame = useCurrentFrame();
  const p = usePop(at, 10);
  if (frame < at) return null;
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        transform: `translate(-50%, -50%) rotate(${rotate}deg) scale(${p})`,
        background: bg,
        border: "6px solid white",
        borderRadius: 16,
        padding: "6px 26px",
        fontFamily: DISPLAY,
        fontSize: size,
        color,
        whiteSpace: "pre",
        textAlign: "center",
        lineHeight: 1.05,
        textShadow: textStroke(3),
        boxShadow: "0 8px 0 rgba(0,0,0,0.35)",
      }}
    >
      {text}
    </div>
  );
};

export const NameTag: React.FC<{ num: number; x: number; y: number; at?: number; size?: number }> = ({ num, x, y, at = 0, size = 1 }) => {
  const p = usePop(at, 12);
  const name = PLAYERS[num];
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        transform: `translate(-50%, -100%) scale(${p * size})`,
        transformOrigin: "50% 100%",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 8,
          background: C.ink,
          border: "3px solid white",
          borderRadius: 10,
          padding: "4px 12px 4px 4px",
          boxShadow: "0 4px 0 rgba(0,0,0,0.4)",
        }}
      >
        <div style={{ background: C.red, color: "white", fontFamily: DISPLAY, fontSize: 26, borderRadius: 6, padding: "2px 8px", minWidth: 22, textAlign: "center" }}>
          {num}
        </div>
        <div style={{ color: "white", fontFamily: DISPLAY, fontSize: 25, lineHeight: 1.05, whiteSpace: "pre", textAlign: "center" }}>{name}</div>
      </div>
      <div style={{ width: 0, height: 0, borderLeft: "10px solid transparent", borderRight: "10px solid transparent", borderTop: "12px solid white" }} />
    </div>
  );
};

export const Flash: React.FC<{ at: number; len?: number; color?: string }> = ({ at, len = 10, color = "white" }) => {
  const frame = useCurrentFrame();
  const o = interpolate(frame - at, [0, 1, len], [0, 0.9, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  if (o <= 0) return null;
  return <AbsoluteFill style={{ background: color, opacity: o }} />;
};

export const Vignette: React.FC<{ strength?: number; color?: string }> = ({ strength = 0.55, color = "0,0,0" }) => (
  <AbsoluteFill style={{ background: `radial-gradient(ellipse at 50% 50%, rgba(${color},0) 45%, rgba(${color},${strength}) 100%)` }} />
);

export const fmtMoney = (n: number) => "$" + Math.round(n).toLocaleString("de-DE");

export const MoneyBar: React.FC<{ raised: number; goal: number; at: number }> = ({ raised, goal, at }) => {
  const frame = useCurrentFrame();
  const fill = interpolate(frame - at, [0, 40], [0, raised], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) });
  return (
    <div
      style={{
        position: "absolute",
        top: 80,
        left: 70,
        right: 70,
        background: C.ink,
        border: "5px solid white",
        borderRadius: 22,
        padding: "16px 26px 22px",
        boxShadow: "0 10px 0 rgba(0,0,0,0.35)",
      }}
    >
      <div style={{ display: "flex", justifyContent: "space-between", fontFamily: DISPLAY, fontSize: 40 }}>
        <span style={{ color: "white" }}>MEJORAS DEL ESTADIO</span>
        <span style={{ color: C.gold }}>
          {fmtMoney(fill)} / {fmtMoney(goal)}
        </span>
      </div>
      <div style={{ marginTop: 12, height: 30, background: "#2C3358", borderRadius: 16, overflow: "hidden" }}>
        <div style={{ width: `${(fill / goal) * 100}%`, height: "100%", background: `linear-gradient(90deg, ${C.green}, #8BF0A8)`, borderRadius: 16 }} />
      </div>
    </div>
  );
};

export const CtaCard: React.FC<{ icon: React.ReactNode; label: string; value: string; at: number; y: number }> = ({ icon, label, value, at, y }) => {
  const frame = useCurrentFrame();
  const p = usePop(at, 10);
  if (frame < at) return null;
  const x = interpolate(p, [0, 1], [700, 0]);
  return (
    <div
      style={{
        position: "absolute",
        right: 50,
        top: y,
        transform: `translateX(${x}px) rotate(-1.5deg)`,
        display: "flex",
        alignItems: "center",
        gap: 18,
        background: "white",
        borderRadius: 22,
        padding: "10px 28px",
        boxShadow: "0 10px 0 rgba(0,0,0,0.35)",
        fontFamily: DISPLAY,
      }}
    >
      {icon}
      <span style={{ fontSize: 54, color: C.ink }}>{label} =</span>
      <span style={{ fontSize: 70, color: "#18B24B", textShadow: textStroke(3, "#0B5A24") }}>{value}</span>
    </div>
  );
};

export const SunsetBackdrop: React.FC = () => (
  <AbsoluteFill style={{ background: "linear-gradient(180deg, #3B2063 0%, #6A2C6E 30%, #B8434F 58%, #F07A3A 78%, #FFB15A 100%)" }} />
);

const CONF_COLORS = ["#FFD23F", "#E0222B", "#3BD16F", "#2F7BEA", "#FFFFFF", "#F28A1E"];

export const Confetti: React.FC<{ from?: number; count?: number }> = ({ from = 0, count = 70 }) => {
  const frame = useCurrentFrame() - from;
  if (frame < 0) return null;
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      {Array.from({ length: count }).map((_, i) => {
        const r = (k: number) => ((Math.sin(i * 12.9898 + k * 78.233) * 43758.5453) % 1 + 1) % 1;
        const speed = 5 + r(1) * 7;
        const y = ((r(2) * 2200 + frame * speed) % 2100) - 120;
        const x = r(3) * 1080 + Math.sin(frame * 0.05 + i) * 30;
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: x,
              top: y,
              width: 12 + r(4) * 10,
              height: 6 + r(5) * 5,
              background: CONF_COLORS[i % CONF_COLORS.length],
              transform: `rotate(${frame * (4 + r(6) * 8) + i * 40}deg)`,
              opacity: 0.95,
            }}
          />
        );
      })}
    </AbsoluteFill>
  );
};

/** Text-only team shield (no real crest). */
export const Shield: React.FC<{ top: string; bottom: string; color: string; x: number; y: number; at: number; dark?: boolean }> = ({
  top,
  bottom,
  color,
  x,
  y,
  at,
}) => {
  const p = usePop(at, 10);
  const shape = "polygon(0% 0%, 100% 0%, 100% 62%, 50% 100%, 0% 62%)";
  return (
    <div style={{ position: "absolute", left: x, top: y, width: 300, height: 340, transform: `translate(-50%,-50%) scale(${p})` }}>
      <div style={{ position: "absolute", inset: 0, background: "white", clipPath: shape }} />
      <div
        style={{
          position: "absolute",
          inset: 12,
          background: color,
          clipPath: shape,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          paddingTop: 34,
          fontFamily: DISPLAY,
          color: "white",
          textShadow: textStroke(3),
          lineHeight: 0.95,
        }}
      >
        <div style={{ fontSize: 96 }}>{top}</div>
        <div style={{ fontSize: 58 }}>{bottom}</div>
      </div>
    </div>
  );
};

export const ResultCard: React.FC<{ title: string; score: string; at: number; y: number }> = ({ title, score, at, y }) => {
  const frame = useCurrentFrame();
  const p = usePop(at, 10);
  if (frame < at) return null;
  return (
    <div
      style={{
        position: "absolute",
        left: 540,
        top: y,
        transform: `translate(-50%,-50%) rotate(-4deg) scale(${p})`,
        background: "white",
        border: `7px solid ${C.red}`,
        borderRadius: 18,
        padding: "10px 60px 4px",
        textAlign: "center",
        boxShadow: "0 10px 0 rgba(0,0,0,0.35)",
      }}
    >
      <div style={{ fontFamily: DISPLAY, fontSize: 52, color: C.red }}>{title}</div>
      <div style={{ fontFamily: DISPLAY, fontSize: 130, lineHeight: 1, color: C.red }}>{score}</div>
    </div>
  );
};
