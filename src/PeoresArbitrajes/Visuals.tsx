import React from "react";
import {
  AbsoluteFill,
  Easing,
  interpolate,
  random,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { Backdrop } from "./Backdrop";
import { body, C, clamp, display, stroke } from "./theme";
import type { CardEv, Segment, Team, Visual } from "./types";

type P<K extends Visual["kind"]> = {
  v: Extract<Visual, { kind: K }>;
  dur: number;
  seg: Segment;
};

const NEUTRAL_H: Team = { name: "", abbr: "", c1: "#888", c2: "#fff" };

const usePop = (start: number, damping = 12) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  return spring({
    frame: f - start,
    fps,
    config: { damping, stiffness: 180, mass: 0.7 },
  });
};

/** Text with *highlighted* words. */
export const Rich: React.FC<{ text: string; hi?: string }> = ({
  text,
  hi = C.yellow,
}) => (
  <>
    {text.split("*").map((part, i) => (
      <span key={i} style={{ color: i % 2 === 1 ? hi : undefined }}>
        {part}
      </span>
    ))}
  </>
);

const Panel: React.FC<{
  children: React.ReactNode;
  style?: React.CSSProperties;
}> = ({ children, style }) => (
  <div
    style={{
      background: C.panel,
      border: "3px solid rgba(255,255,255,0.12)",
      borderRadius: 26,
      boxShadow: "0 30px 80px rgba(0,0,0,0.6)",
      ...style,
    }}
  >
    {children}
  </div>
);

// ---------------------------------------------------------------- intro / outro

const Split: React.FC<P<"split">> = ({ v, dur }) => {
  const f = useCurrentFrame();
  const a = usePop(4);
  const b = usePop(Math.round(dur * 0.5), 9);
  const shake = f > dur * 0.5 && f < dur * 0.5 + 10 ? Math.sin(f * 3) * 12 : 0;
  return (
    <AbsoluteFill style={{ translate: `${shake}px 0` }}>
      <div
        style={{
          position: "absolute",
          inset: 0,
          width: "52%",
          background: "linear-gradient(135deg,#0F3D1E,#06180C)",
          clipPath: "polygon(0 0,100% 0,88% 100%,0 100%)",
        }}
      />
      <div
        style={{
          position: "absolute",
          inset: 0,
          left: "44%",
          background: "linear-gradient(135deg,#7A0A10,#2A0204)",
          clipPath: "polygon(12% 0,100% 0,100% 100%,0 100%)",
          opacity: interpolate(f, [dur * 0.48, dur * 0.52], [0.25, 1], clamp),
        }}
      />
      <div
        style={{
          position: "absolute",
          left: 120,
          top: 380,
          fontFamily: display,
          fontSize: 150,
          color: C.white,
          scale: `${a}`,
          ...stroke(6),
        }}
      >
        {v.left}
        <div
          style={{
            fontFamily: body,
            fontWeight: 900,
            fontSize: 40,
            color: C.muted,
            textShadow: "none",
            WebkitTextStroke: 0,
          }}
        >
          SE RECUERDA POR…
        </div>
      </div>
      <div
        style={{
          position: "absolute",
          right: 110,
          top: 520,
          fontFamily: display,
          fontSize: 160,
          color: C.yellow,
          scale: `${b}`,
          rotate: "-4deg",
          ...stroke(7),
        }}
      >
        {v.right}
      </div>
    </AbsoluteFill>
  );
};

const WordWall: React.FC<P<"wordwall">> = ({ v, dur }) => {
  const f = useCurrentFrame();
  const step = (dur * 0.8) / v.words.length;
  return (
    <AbsoluteFill>
      <Backdrop tint={C.red} seed="ww" />
      {v.words.map((w, i) => {
        const start = 4 + i * step;
        const s = spring({
          frame: f - start,
          fps: 30,
          config: { damping: 10, stiffness: 220 },
        });
        const col = i % 4;
        const row = Math.floor(i / 4);
        const rot = (random(`r${i}`) - 0.5) * 14;
        return (
          <div
            key={w}
            style={{
              position: "absolute",
              left: 80 + col * 450 + random(`x${i}`) * 40,
              top: 200 + row * 330 + random(`y${i}`) * 60,
              width: 420,
              padding: "18px 10px",
              textAlign: "center",
              fontFamily: display,
              fontSize: 54,
              lineHeight: 1,
              color: i % 3 === 0 ? C.ink : C.white,
              background:
                i % 3 === 0
                  ? C.yellow
                  : i % 3 === 1
                    ? C.red
                    : "rgba(255,255,255,0.08)",
              border: "4px solid rgba(255,255,255,0.8)",
              rotate: `${rot}deg`,
              scale: `${interpolate(s, [0, 1], [2.4, 1])}`,
              opacity: s,
            }}
          >
            {w}
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

const Title: React.FC<P<"title">> = ({ v, seg }) => {
  const f = useCurrentFrame();
  const a = usePop(2, 10);
  const b = usePop(10, 12);
  const c = usePop(18, 14);
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
      <Backdrop tint={seg.tint} seed="title" />
      <RedCard
        style={{
          position: "absolute",
          right: 170,
          top: 140,
          rotate: `${14 + Math.sin(f / 15) * 6}deg`,
          scale: `${a}`,
        }}
      />
      <RedCard
        yellow
        style={{
          position: "absolute",
          left: 170,
          bottom: 120,
          rotate: `${-18 + Math.sin(f / 18) * 6}deg`,
          scale: `${c}`,
        }}
      />
      <div style={{ textAlign: "center", position: "relative" }}>
        <div
          style={{
            display: "inline-block",
            background: C.yellow,
            color: C.ink,
            fontFamily: display,
            fontSize: 70,
            padding: "6px 40px",
            scale: `${a}`,
            rotate: "-3deg",
          }}
        >
          {v.top}
        </div>
        <div
          style={{
            fontFamily: display,
            fontSize: 140,
            color: C.white,
            lineHeight: 1,
            marginTop: 30,
            maxWidth: 1600,
            scale: `${b}`,
            ...stroke(8),
          }}
        >
          {v.main}
        </div>
        <div
          style={{
            fontFamily: body,
            fontWeight: 900,
            fontSize: 58,
            color: C.yellow,
            marginTop: 24,
            letterSpacing: 6,
            opacity: c,
          }}
        >
          {v.sub}
        </div>
      </div>
    </AbsoluteFill>
  );
};

const Subscribe: React.FC<P<"subscribe">> = ({ v, dur, seg }) => {
  const f = useCurrentFrame();
  const click = Math.round(dur * 0.35);
  const done = f > click;
  const btn = usePop(6);
  const cursorX = interpolate(f, [8, click], [1500, 1080], {
    ...clamp,
    easing: Easing.out(Easing.cubic),
  });
  const cursorY = interpolate(f, [8, click], [1000, 640], {
    ...clamp,
    easing: Easing.out(Easing.cubic),
  });
  const press = f > click - 2 && f < click + 4 ? 0.92 : 1;
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
      <Backdrop tint={seg.tint} seed="sub" />
      <div
        style={{
          fontFamily: display,
          fontSize: 96,
          color: C.white,
          textAlign: "center",
          maxWidth: 1600,
          position: "absolute",
          top: 230,
          ...stroke(6),
        }}
      >
        {v.text}
      </div>
      <div
        style={{
          display: "flex",
          gap: 40,
          alignItems: "center",
          marginTop: 160,
          scale: `${btn * press}`,
        }}
      >
        <div
          style={{
            fontFamily: body,
            fontWeight: 1000,
            fontSize: 64,
            padding: "26px 70px",
            borderRadius: 60,
            background: done ? "#3A3A3A" : C.red,
            color: C.white,
          }}
        >
          {done ? "SUSCRITO ✓" : "SUSCRÍBETE"}
        </div>
        <div
          style={{
            fontSize: 90,
            rotate: done
              ? `${Math.sin(f / 2) * 18 * Math.max(0, 1 - (f - click) / 30)}deg`
              : "0deg",
          }}
        >
          🔔
        </div>
        <div
          style={{
            fontSize: 90,
            scale: done
              ? `${1 + 0.2 * Math.max(0, 1 - (f - click - 10) / 15)}`
              : "1",
          }}
        >
          👍
        </div>
      </div>
      <svg
        width="70"
        height="90"
        viewBox="0 0 70 90"
        style={{ position: "absolute", left: cursorX, top: cursorY }}
      >
        <path
          d="M5 5 L5 70 L22 55 L34 84 L46 79 L34 51 L58 51 Z"
          fill="#fff"
          stroke="#000"
          strokeWidth="5"
          strokeLinejoin="round"
        />
      </svg>
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- match cards

const TeamBlock: React.FC<{
  t: Team;
  align: "left" | "right";
  delay: number;
}> = ({ t, align, delay }) => {
  const s = usePop(delay);
  return (
    <div
      style={{
        display: "flex",
        flexDirection: align === "left" ? "row" : "row-reverse",
        alignItems: "center",
        gap: 26,
        translate: `${(1 - s) * (align === "left" ? -300 : 300)}px 0`,
        opacity: s,
      }}
    >
      <div
        style={{
          width: 130,
          height: 130,
          borderRadius: 24,
          background: `linear-gradient(135deg, ${t.c1} 50%, ${t.c2} 50%)`,
          border: "5px solid #fff",
          boxShadow: "0 10px 30px rgba(0,0,0,0.5)",
        }}
      />
      <div
        style={{
          fontFamily: display,
          fontSize: 76,
          color: C.white,
          ...stroke(4),
        }}
      >
        {t.name}
      </div>
    </div>
  );
};

const Rank: React.FC<P<"rank">> = ({ v, seg }) => {
  const f = useCurrentFrame();
  const n = usePop(0, 9);
  const sc = usePop(22, 10);
  const h = seg.home ?? NEUTRAL_H;
  const a = seg.away ?? NEUTRAL_H;
  return (
    <AbsoluteFill>
      <Backdrop tint={seg.tint} seed={`rank${seg.key}`} />
      <div
        style={{
          position: "absolute",
          left: 60,
          top: 90,
          fontFamily: display,
          fontSize: 560,
          lineHeight: 1,
          color: "transparent",
          WebkitTextStroke: `10px ${C.yellow}`,
          scale: `${interpolate(n, [0, 1], [3, 1])}`,
          opacity: n,
          rotate: "-6deg",
          textShadow: `0 0 80px ${C.yellow}55`,
        }}
      >
        #{seg.rank}
      </div>
      <Panel
        style={{
          position: "absolute",
          right: 90,
          top: 150,
          width: 1100,
          padding: "46px 56px",
        }}
      >
        <div
          style={{
            fontFamily: body,
            fontWeight: 1000,
            fontSize: 34,
            color: C.yellow,
            letterSpacing: 4,
          }}
        >
          {v.comp}
        </div>
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: 26,
            marginTop: 34,
          }}
        >
          <TeamBlock t={h} align="left" delay={8} />
          <TeamBlock t={a} align="left" delay={14} />
        </div>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 30,
            marginTop: 40,
          }}
        >
          <div
            style={{
              fontFamily: display,
              fontSize: 120,
              color: C.ink,
              background: C.white,
              padding: "0 40px",
              borderRadius: 18,
              scale: `${sc}`,
            }}
          >
            {v.score[0]} - {v.score[1]}
          </div>
          {v.note ? (
            <div
              style={{
                fontFamily: display,
                fontSize: 52,
                color: C.yellow,
                opacity: sc,
              }}
            >
              {v.note}
            </div>
          ) : null}
        </div>
        <div
          style={{
            fontFamily: body,
            fontWeight: 800,
            fontSize: 36,
            color: C.muted,
            marginTop: 30,
            opacity: interpolate(f, [30, 45], [0, 1], clamp),
          }}
        >
          {v.date} · {v.venue}
        </div>
      </Panel>
    </AbsoluteFill>
  );
};

const RefSilhouette: React.FC = () => (
  <svg viewBox="0 0 200 260" width="380" height="494">
    <circle cx="100" cy="62" r="44" fill="#2A2F3A" />
    <path
      d="M20 260 C20 160 50 120 100 120 C150 120 180 160 180 260 Z"
      fill="#14171E"
    />
    <path
      d="M78 122 L100 160 L122 122"
      fill="none"
      stroke="#3B4252"
      strokeWidth="8"
    />
    <rect
      x="128"
      y="168"
      width="26"
      height="36"
      rx="4"
      fill={C.card}
      transform="rotate(12 141 186)"
    />
    <text
      x="100"
      y="78"
      textAnchor="middle"
      fontSize="54"
      fontFamily="Lilita One"
      fill="#4B5263"
    >
      ?
    </text>
  </svg>
);

const Ref: React.FC<P<"ref">> = ({ v, dur, seg }) => {
  const f = useCurrentFrame();
  const card = usePop(2);
  const stamp = usePop(Math.round(dur * 0.55), 8);
  return (
    <AbsoluteFill>
      <Backdrop tint={seg.tint} seed={`ref${v.name}`} />
      <Panel
        style={{
          position: "absolute",
          left: 160,
          top: 150,
          width: 1600,
          height: 760,
          display: "flex",
          overflow: "hidden",
          scale: `${card}`,
        }}
      >
        <div
          style={{
            width: 520,
            background: "linear-gradient(180deg,#1B2130,#0C0F16)",
            display: "flex",
            alignItems: "flex-end",
            justifyContent: "center",
          }}
        >
          <RefSilhouette />
        </div>
        <div style={{ flex: 1, padding: "60px 70px", position: "relative" }}>
          <div
            style={{
              fontFamily: body,
              fontWeight: 1000,
              fontSize: 34,
              letterSpacing: 6,
              color: C.yellow,
            }}
          >
            FICHA DEL ÁRBITRO
          </div>
          <div
            style={{
              fontFamily: display,
              fontSize: 104,
              color: C.white,
              lineHeight: 1.05,
              marginTop: 16,
            }}
          >
            {v.name}
          </div>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 22,
              marginTop: 24,
            }}
          >
            <div
              style={{
                display: "flex",
                width: 120,
                height: 80,
                borderRadius: 8,
                overflow: "hidden",
                border: "3px solid #fff",
              }}
            >
              {v.flag.map((c, i) => (
                <div key={i} style={{ flex: 1, background: c }} />
              ))}
            </div>
            <div
              style={{
                fontFamily: body,
                fontWeight: 900,
                fontSize: 52,
                color: C.white,
              }}
            >
              {v.country}
            </div>
          </div>
          {v.extra ? (
            <div
              style={{
                fontFamily: body,
                fontWeight: 700,
                fontSize: 36,
                color: C.muted,
                marginTop: 40,
                maxWidth: 900,
                opacity: interpolate(f, [20, 35], [0, 1], clamp),
              }}
            >
              {v.extra}
            </div>
          ) : null}
          <div
            style={{
              position: "absolute",
              right: 60,
              bottom: 60,
              fontFamily: display,
              fontSize: 84,
              color: C.red,
              border: `10px solid ${C.red}`,
              borderRadius: 16,
              padding: "6px 34px",
              rotate: "-9deg",
              scale: `${interpolate(stamp, [0, 1], [3, 1])}`,
              opacity: stamp,
              background: "rgba(232,32,42,0.08)",
            }}
          >
            {v.verdict}
          </div>
        </div>
      </Panel>
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- scoreboard

const Scoreboard: React.FC<P<"scoreboard">> = ({ v, dur, seg }) => {
  const f = useCurrentFrame();
  const h = seg.home ?? NEUTRAL_H;
  const a = seg.away ?? NEUTRAL_H;
  const idx = Math.max(0, v.events.filter((e) => f >= e.at * dur).length - 1);
  const ev = v.events[idx];
  const evStart = Math.round(ev.at * dur);
  const s = spring({
    frame: f - evStart,
    fps: 30,
    config: { damping: 11, stiffness: 200 },
  });
  const prev = v.events[Math.max(0, idx - 1)];
  const changed =
    idx > 0 && (prev.score[0] !== ev.score[0] || prev.score[1] !== ev.score[1]);
  const flash = changed ? interpolate(f - evStart, [0, 18], [1, 0], clamp) : 0;
  const sideColor = ev.side === "h" ? h.c1 : ev.side === "a" ? a.c1 : C.red;
  return (
    <AbsoluteFill>
      <Backdrop tint={seg.tint} seed={`sb${seg.key}${v.events[0].minute}`} />
      <div
        style={{
          position: "absolute",
          width: "100%",
          top: 60,
          textAlign: "center",
          fontFamily: display,
          fontSize: 420,
          color: "rgba(255,255,255,0.06)",
        }}
      >
        {ev.minute}
      </div>
      <div
        style={{
          position: "absolute",
          top: 260,
          width: "100%",
          display: "flex",
          justifyContent: "center",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "stretch",
            height: 170,
            borderRadius: 22,
            overflow: "hidden",
            boxShadow: `0 0 ${flash * 120}px ${flash * 30}px ${C.yellow}, 0 30px 80px rgba(0,0,0,0.6)`,
          }}
        >
          <div style={{ width: 26, background: h.c1 }} />
          <div
            style={{
              background: "#0E1422",
              color: C.white,
              fontFamily: display,
              fontSize: 96,
              padding: "0 46px",
              display: "flex",
              alignItems: "center",
            }}
          >
            {h.abbr}
          </div>
          <div
            style={{
              background: C.white,
              color: C.ink,
              fontFamily: display,
              fontSize: 124,
              padding: "0 46px",
              display: "flex",
              alignItems: "center",
              scale: changed ? `${1 + flash * 0.25}` : "1",
            }}
          >
            {ev.score[0]} - {ev.score[1]}
          </div>
          <div
            style={{
              background: "#0E1422",
              color: C.white,
              fontFamily: display,
              fontSize: 96,
              padding: "0 46px",
              display: "flex",
              alignItems: "center",
            }}
          >
            {a.abbr}
          </div>
          <div style={{ width: 26, background: a.c1 }} />
          <div
            style={{
              background: C.yellow,
              color: C.ink,
              fontFamily: display,
              fontSize: 70,
              padding: "0 36px",
              display: "flex",
              alignItems: "center",
            }}
          >
            {ev.minute}
          </div>
        </div>
      </div>
      <div
        style={{
          position: "absolute",
          top: 520,
          width: "100%",
          display: "flex",
          justifyContent: "center",
        }}
      >
        <div
          style={{
            fontFamily: display,
            fontSize: 110,
            color: C.white,
            background: sideColor,
            padding: "14px 60px",
            borderRadius: 18,
            rotate: "-2deg",
            translate: `${(1 - s) * 900}px 0`,
            opacity: s,
            ...stroke(5),
            boxShadow: "0 20px 60px rgba(0,0,0,0.5)",
          }}
        >
          {ev.text}
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- pitch replays

const lerpPath = (pts: [number, number][], t: number): [number, number] => {
  if (pts.length === 1) return pts[0];
  const segs = pts.length - 1;
  const x = Math.min(segs - 1e-6, Math.max(0, t * segs));
  const i = Math.floor(x);
  const k = x - i;
  return [
    pts[i][0] + (pts[i + 1][0] - pts[i][0]) * k,
    pts[i][1] + (pts[i + 1][1] - pts[i][1]) * k,
  ];
};

const PW = 1500;
const PH = (PW * 68) / 105;
const sx = (x: number) => (x / 105) * PW;
const sy = (y: number) => (y / 68) * PH;

const PitchLines: React.FC = () => (
  <g fill="none" stroke="rgba(255,255,255,0.85)" strokeWidth="4">
    <rect x={0} y={0} width={PW} height={PH} />
    <line x1={PW / 2} y1={0} x2={PW / 2} y2={PH} />
    <circle cx={PW / 2} cy={PH / 2} r={sx(9.15)} />
    {[0, 1].map((side) => {
      const x0 = side ? PW - sx(16.5) : 0;
      const x1 = side ? PW - sx(5.5) : 0;
      return (
        <g key={side}>
          <rect x={x0} y={sy(13.84)} width={sx(16.5)} height={sy(40.32)} />
          <rect x={x1} y={sy(24.84)} width={sx(5.5)} height={sy(18.32)} />
          <rect
            x={side ? PW : -sx(2)}
            y={sy(30.34)}
            width={sx(2)}
            height={sy(7.32)}
            fill="rgba(255,255,255,0.3)"
          />
          <circle
            cx={side ? PW - sx(11) : sx(11)}
            cy={PH / 2}
            r={5}
            fill="#fff"
          />
        </g>
      );
    })}
  </g>
);

const Pitch: React.FC<P<"pitch">> = ({ v, dur, seg }) => {
  const f = useCurrentFrame();
  const h = seg.home ?? NEUTRAL_H;
  const a = seg.away ?? NEUTRAL_H;
  const from = (v.ballFrom ?? 0.05) * dur;
  const to = (v.ballTo ?? 0.6) * dur;
  const t = interpolate(f, [from, to], [0, 1], {
    ...clamp,
    easing: Easing.inOut(Easing.quad),
  });
  const markAt = v.mark ? v.mark.at * dur : Infinity;
  const frozen = f >= markAt && f < markAt + 50;
  const tEff = frozen ? interpolate(markAt, [from, to], [0, 1], clamp) : t;
  const [zs, zx, zy] = v.zoom ?? [1, 52.5, 34];
  const z = interpolate(f, [0, Math.min(markAt, dur * 0.7)], [1, zs], {
    ...clamp,
    easing: Easing.inOut(Easing.cubic),
  });
  const ball = v.ball ? lerpPath(v.ball, tEff) : null;
  const ring = usePop(markAt, 10);
  const freezeFlash = interpolate(f - markAt, [0, 6], [0.7, 0], clamp);
  // Pan so the zoom target ends up centred (translate runs inside the scale).
  const k = zs === 1 ? 0 : (z - 1) / (zs - 1);
  const ox = (PW / 2 - sx(zx)) * k;
  const oy = (PH / 2 - sy(zy)) * k;
  return (
    <AbsoluteFill style={{ background: "#03140A" }}>
      <AbsoluteFill
        style={{
          alignItems: "center",
          justifyContent: "center",
          perspective: 1600,
        }}
      >
        <div
          style={{
            transform: `rotateX(28deg) scale(${z}) translate(${ox}px, ${oy}px)`,
            filter: frozen ? "saturate(0.35) contrast(1.15)" : "none",
          }}
        >
          <svg width={PW} height={PH} style={{ overflow: "visible" }}>
            {Array.from({ length: 12 }).map((_, i) => (
              <rect
                key={i}
                x={(i * PW) / 12}
                y={0}
                width={PW / 12}
                height={PH}
                fill={i % 2 ? C.grass1 : C.grass2}
              />
            ))}
            <PitchLines />
            {v.ball && ball ? (
              <polyline
                points={v.ball.map(([x, y]) => `${sx(x)},${sy(y)}`).join(" ")}
                fill="none"
                stroke={C.yellow}
                strokeWidth="5"
                strokeDasharray="16 12"
                opacity={interpolate(f, [from, from + 10], [0, 0.8], clamp)}
              />
            ) : null}
            {v.dots.map((d, i) => {
              const p: [number, number] = d.to
                ? [d.x + (d.to[0] - d.x) * tEff, d.y + (d.to[1] - d.y) * tEff]
                : [d.x, d.y];
              const col =
                d.team === "h" ? h.c1 : d.team === "a" ? a.c1 : "#111";
              const rim =
                d.team === "h" ? h.c2 : d.team === "a" ? a.c2 : C.card;
              return (
                <g key={i}>
                  <ellipse
                    cx={sx(p[0])}
                    cy={sy(p[1]) + 16}
                    rx={22}
                    ry={8}
                    fill="rgba(0,0,0,0.35)"
                  />
                  <circle
                    cx={sx(p[0])}
                    cy={sy(p[1])}
                    r={24}
                    fill={col}
                    stroke={rim}
                    strokeWidth={6}
                  />
                  {d.label ? (
                    <text
                      x={sx(p[0])}
                      y={sy(p[1]) + (d.labelBelow ? 62 : -38)}
                      textAnchor="middle"
                      fontFamily="Lilita One"
                      fontSize={34}
                      fill="#fff"
                      stroke="#000"
                      strokeWidth={6}
                      paintOrder="stroke"
                    >
                      {d.label}
                    </text>
                  ) : null}
                </g>
              );
            })}
            {ball ? (
              <circle
                cx={sx(ball[0])}
                cy={sy(ball[1])}
                r={13}
                fill="#fff"
                stroke="#111"
                strokeWidth={4}
              />
            ) : null}
            {v.mark && f >= markAt ? (
              <g>
                <circle
                  cx={sx(v.mark.x)}
                  cy={sy(v.mark.y)}
                  r={70 * ring + Math.sin(f / 4) * 4}
                  fill="none"
                  stroke={v.mark.color ?? C.red}
                  strokeWidth={10}
                />
              </g>
            ) : null}
          </svg>
        </div>
      </AbsoluteFill>
      <AbsoluteFill
        style={{ background: "#fff", opacity: f >= markAt ? freezeFlash : 0 }}
      />
      <div
        style={{
          position: "absolute",
          top: 110,
          left: 60,
          fontFamily: display,
          fontSize: 64,
          color: C.white,
          background: "rgba(0,0,0,0.6)",
          padding: "8px 30px",
          borderRadius: 14,
          borderLeft: `14px solid ${seg.tint}`,
        }}
      >
        {v.title}
      </div>
      {frozen || f >= markAt ? (
        <>
          <div
            style={{
              position: "absolute",
              top: 120,
              right: 60,
              fontFamily: body,
              fontWeight: 1000,
              fontSize: 38,
              color: C.white,
              background: C.red,
              padding: "8px 24px",
              borderRadius: 10,
              opacity: Math.floor(f / 8) % 2 ? 1 : 0.6,
            }}
          >
            ● REPETICIÓN
          </div>
          {v.mark ? (
            <div
              style={{
                position: "absolute",
                top: 210,
                width: "100%",
                textAlign: "center",
              }}
            >
              <span
                style={{
                  fontFamily: display,
                  fontSize: 90,
                  color: C.white,
                  background: v.mark.color ?? C.red,
                  padding: "10px 46px",
                  borderRadius: 16,
                  scale: `${ring}`,
                  display: "inline-block",
                  ...stroke(4),
                }}
              >
                {v.mark.label}
              </span>
            </div>
          ) : null}
        </>
      ) : null}
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- ghost goal

const GoalLine: React.FC<P<"goalline">> = ({ v, dur, seg }) => {
  const f = useCurrentFrame();
  // Side view: the goal mouth is to the right of the line at x=1000.
  const LINE = 1000;
  const GROUND = 860;
  const BAR = 300;
  const k1 = dur * 0.12; // shot
  const k2 = dur * 0.25; // hits the bar
  const k3 = dur * 0.32; // bounces inside
  const k4 = dur * 0.5; // spins back out
  let x: number;
  let y: number;
  if (f < k2) {
    const t = interpolate(f, [k1, k2], [0, 1], clamp);
    x = interpolate(t, [0, 1], [150, LINE + 20]);
    y =
      interpolate(t, [0, 1], [GROUND - 30, BAR + 40]) -
      Math.sin(t * Math.PI) * 140;
  } else if (f < k3) {
    const t = interpolate(f, [k2, k3], [0, 1], clamp);
    x = LINE + 20 + t * 70;
    y = BAR + 40 + (GROUND - 40 - BAR - 40) * t * t;
  } else {
    const t = interpolate(f, [k3, k4], [0, 1], clamp);
    x = LINE + 90 - t * 420;
    y = GROUND - 40 - Math.sin(t * Math.PI) * 320;
  }
  const frozen = f >= k3 && f < k3 + 60;
  if (frozen) {
    x = LINE + 90;
    y = GROUND - 40;
  }
  const show = f >= k3;
  const ring = usePop(k3, 10);
  const stamp = usePop(dur * 0.78, 8);
  return (
    <AbsoluteFill
      style={{ background: "linear-gradient(180deg,#0A1628 0%,#10253F 70%)" }}
    >
      <svg width="1920" height="1080">
        <rect x={0} y={GROUND} width={1920} height={220} fill={C.grass2} />
        <rect x={LINE - 5} y={GROUND} width={10} height={220} fill="#fff" />
        {/* net */}
        {Array.from({ length: 14 }).map((_, i) => (
          <line
            key={i}
            x1={LINE + i * 28}
            y1={BAR}
            x2={LINE + 260 + i * 8}
            y2={GROUND}
            stroke="rgba(255,255,255,0.18)"
            strokeWidth={3}
          />
        ))}
        <polygon
          points={`${LINE},${BAR} ${LINE + 300},${BAR + 60} ${LINE + 360},${GROUND} ${LINE},${GROUND}`}
          fill="rgba(255,255,255,0.05)"
          stroke="rgba(255,255,255,0.3)"
          strokeWidth={3}
        />
        {/* post + bar */}
        <rect
          x={LINE - 12}
          y={BAR - 12}
          width={24}
          height={GROUND - BAR + 12}
          fill="#fff"
        />
        <rect
          x={LINE - 12}
          y={BAR - 12}
          width={320}
          height={22}
          fill="#fff"
          transform={`rotate(11 ${LINE} ${BAR})`}
        />
        {show ? (
          <g>
            <line
              x1={LINE}
              y1={GROUND - 40}
              x2={LINE + 90}
              y2={GROUND - 40}
              stroke={C.green}
              strokeWidth={10}
            />
            <polygon
              points={`${LINE + 90},${GROUND - 40} ${LINE + 66},${GROUND - 56} ${LINE + 66},${GROUND - 24}`}
              fill={C.green}
            />
            <circle
              cx={LINE + 90}
              cy={GROUND - 40}
              r={90 * ring}
              fill="none"
              stroke={C.green}
              strokeWidth={10}
            />
          </g>
        ) : null}
        <circle
          cx={x}
          cy={y}
          r={34}
          fill="#fff"
          stroke="#111"
          strokeWidth={5}
        />
        <path
          d={`M${x - 20} ${y - 8} l12 -14 l16 4 l2 16 l-14 10 z`}
          fill="#222"
          transform={`rotate(${f * 18} ${x} ${y})`}
        />
      </svg>
      <div
        style={{
          position: "absolute",
          top: 110,
          left: 60,
          fontFamily: display,
          fontSize: 64,
          color: C.white,
          background: "rgba(0,0,0,0.6)",
          padding: "8px 30px",
          borderRadius: 14,
          borderLeft: `14px solid ${seg.tint}`,
        }}
      >
        {v.title}
      </div>
      {show ? (
        <div
          style={{
            position: "absolute",
            left: LINE - 300,
            top: 120,
            fontFamily: display,
            fontSize: 96,
            color: C.green,
            scale: `${ring}`,
            ...stroke(5),
          }}
        >
          ¡DENTRO!
        </div>
      ) : null}
      <div
        style={{
          position: "absolute",
          left: 200,
          top: 420,
          fontFamily: display,
          fontSize: 150,
          color: C.red,
          border: `14px solid ${C.red}`,
          padding: "0 50px",
          borderRadius: 20,
          rotate: "-10deg",
          scale: `${interpolate(stamp, [0, 1], [3, 1])}`,
          opacity: stamp,
          background: "rgba(0,0,0,0.5)",
        }}
      >
        {v.verdict}
      </div>
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- cards

export const RedCard: React.FC<{
  yellow?: boolean;
  style?: React.CSSProperties;
  label?: string;
}> = ({ yellow, style, label }) => (
  <div
    style={{
      width: 190,
      height: 270,
      borderRadius: 18,
      background: yellow
        ? `linear-gradient(135deg, ${C.card}, #E6B800)`
        : "linear-gradient(135deg,#FF3B3B,#B50F17)",
      boxShadow:
        "0 20px 50px rgba(0,0,0,0.55), inset 0 0 0 4px rgba(255,255,255,0.35)",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      fontFamily: display,
      fontSize: 64,
      color: yellow ? C.ink : C.white,
      ...style,
    }}
  >
    {label}
  </div>
);

const Cards: React.FC<P<"cards">> = ({ v, dur, seg }) => {
  const f = useCurrentFrame();
  const n = v.cards.length;
  const times = v.cards.map((_, i) =>
    Math.round(dur * (0.12 + (0.72 * i) / Math.max(1, n - 1 || 1))),
  );
  return (
    <AbsoluteFill>
      <Backdrop tint={seg.tint} seed={`cards${v.title}`} />
      <div
        style={{
          position: "absolute",
          top: 110,
          width: "100%",
          textAlign: "center",
          fontFamily: display,
          fontSize: 96,
          color: C.white,
          ...stroke(6),
        }}
      >
        {v.title}
      </div>
      <div
        style={{
          position: "absolute",
          top: 330,
          width: "100%",
          display: "flex",
          justifyContent: "center",
          gap: 70,
        }}
      >
        {v.cards.map((c: CardEv, i) => {
          const s = spring({
            frame: f - times[i],
            fps: 30,
            config: { damping: 9, stiffness: 200 },
          });
          return (
            <div
              key={i}
              style={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                gap: 26,
                opacity: s,
                translate: `0 ${(1 - s) * -400}px`,
              }}
            >
              <RedCard
                yellow={c.color === "yellow"}
                label={c.label}
                style={{
                  rotate: `${(i % 2 ? 1 : -1) * 6 * s}deg`,
                  scale: `${0.9 + 0.1 * s}`,
                }}
              />
              {c.note ? (
                <div
                  style={{
                    fontFamily: body,
                    fontWeight: 1000,
                    fontSize: 34,
                    color: C.white,
                    maxWidth: 330,
                    textAlign: "center",
                    background: "rgba(0,0,0,0.55)",
                    padding: "8px 18px",
                    borderRadius: 12,
                  }}
                >
                  {c.note}
                </div>
              ) : null}
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

const Storm: React.FC<P<"storm">> = ({ v, dur, seg }) => {
  const f = useCurrentFrame();
  const t = interpolate(f, [dur * 0.05, dur * 0.7], [0, 1], clamp);
  const y = Math.round(t * v.yellow);
  const r = Math.round(t * v.red);
  return (
    <AbsoluteFill>
      <Backdrop tint={seg.tint} seed="storm" />
      {Array.from({ length: v.yellow + v.red }).map((_, i) => {
        const start = (i / (v.yellow + v.red)) * dur * 0.65;
        const fall = interpolate(
          f - start,
          [0, 40],
          [-300, 700 + random(`fy${i}`) * 300],
          { ...clamp, easing: Easing.in(Easing.quad) },
        );
        return f > start ? (
          <RedCard
            key={i}
            yellow={i % 5 !== 2}
            style={{
              position: "absolute",
              left: random(`fx${i}`) * 1800,
              top: fall,
              width: 95,
              height: 135,
              rotate: `${random(`fr${i}`) * 360 + f * 3}deg`,
              opacity: 0.85,
            }}
          />
        ) : null;
      })}
      <div
        style={{
          position: "absolute",
          top: 160,
          width: "100%",
          display: "flex",
          justifyContent: "center",
          gap: 120,
        }}
      >
        {[
          { n: y, yellow: true, label: "AMARILLAS" },
          { n: r, yellow: false, label: "ROJAS" },
        ].map((c) => (
          <Panel
            key={c.label}
            style={{
              padding: "30px 60px",
              display: "flex",
              alignItems: "center",
              gap: 40,
            }}
          >
            <RedCard yellow={c.yellow} style={{ width: 110, height: 156 }} />
            <div>
              <div
                style={{
                  fontFamily: display,
                  fontSize: 200,
                  lineHeight: 1,
                  color: c.yellow ? C.card : C.red,
                }}
              >
                {c.n}
              </div>
              <div
                style={{
                  fontFamily: body,
                  fontWeight: 1000,
                  fontSize: 40,
                  color: C.white,
                  letterSpacing: 4,
                }}
              >
                {c.label}
              </div>
            </div>
          </Panel>
        ))}
      </div>
      <div
        style={{
          position: "absolute",
          top: 640,
          width: "100%",
          display: "flex",
          justifyContent: "center",
          gap: 26,
        }}
      >
        {v.names.map((name, i) => {
          const s = spring({
            frame: f - dur * (0.3 + i * 0.1),
            fps: 30,
            config: { damping: 12 },
          });
          return (
            <div
              key={name}
              style={{
                fontFamily: display,
                fontSize: 52,
                color: C.white,
                background: C.red,
                padding: "10px 28px",
                borderRadius: 12,
                scale: `${s}`,
                rotate: `${i % 2 ? 3 : -3}deg`,
              }}
            >
              {name}
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- text cards

const Quote: React.FC<P<"quote">> = ({ v, dur, seg }) => {
  const f = useCurrentFrame();
  const words = v.text.split(" ");
  const shown = Math.floor(
    interpolate(f, [6, dur * 0.55], [0, words.length], clamp),
  );
  return (
    <AbsoluteFill style={{ justifyContent: "center", padding: "0 180px" }}>
      <Backdrop tint={seg.tint} seed={`q${v.author}`} />
      <div style={{ position: "relative" }}>
        <div
          style={{
            position: "absolute",
            left: -90,
            top: -170,
            fontFamily: display,
            fontSize: 400,
            color: seg.tint,
            opacity: 0.6,
            lineHeight: 1,
          }}
        >
          “
        </div>
        <div
          style={{
            fontFamily: display,
            fontSize: 104,
            lineHeight: 1.12,
            color: C.white,
            ...stroke(5),
          }}
        >
          {words.map((w, i) => (
            <span key={i} style={{ opacity: i < shown ? 1 : 0.12 }}>
              {w}{" "}
            </span>
          ))}
        </div>
        <div
          style={{
            marginTop: 50,
            display: "flex",
            alignItems: "center",
            gap: 24,
            opacity: interpolate(f, [dur * 0.5, dur * 0.6], [0, 1], clamp),
          }}
        >
          <div style={{ width: 90, height: 10, background: C.yellow }} />
          <div>
            <div
              style={{
                fontFamily: body,
                fontWeight: 1000,
                fontSize: 46,
                color: C.yellow,
                letterSpacing: 3,
              }}
            >
              {v.author}
            </div>
            {v.sub ? (
              <div
                style={{
                  fontFamily: body,
                  fontWeight: 700,
                  fontSize: 32,
                  color: C.muted,
                }}
              >
                {v.sub}
              </div>
            ) : null}
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

const Headline: React.FC<P<"headline">> = ({ v, dur, seg }) => {
  const f = useCurrentFrame();
  const page = usePop(0, 14);
  const stamp = usePop(dur * 0.6, 8);
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
      <Backdrop tint={seg.tint} seed={`h${v.title}`} />
      <div
        style={{
          width: 1400,
          padding: "50px 70px 70px",
          background: "#F2EDE1",
          color: "#151515",
          rotate: `${interpolate(page, [0, 1], [-25, -2])}deg`,
          scale: `${interpolate(page, [0, 1], [0.3, 1])}`,
          boxShadow: "0 40px 100px rgba(0,0,0,0.7)",
          position: "relative",
          backgroundImage:
            "repeating-linear-gradient(0deg, rgba(0,0,0,0.03) 0 2px, transparent 2px 6px)",
        }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            borderBottom: "6px double #151515",
            paddingBottom: 14,
            fontFamily: "Georgia, serif",
            fontWeight: 700,
            fontSize: 30,
            letterSpacing: 4,
          }}
        >
          <span>EDICIÓN ESPECIAL</span>
          <span>DEPORTES</span>
        </div>
        <div
          style={{
            fontFamily: body,
            fontWeight: 1000,
            fontSize: 38,
            color: C.red,
            marginTop: 30,
            letterSpacing: 4,
          }}
        >
          {v.kicker}
        </div>
        <div
          style={{
            fontFamily: "Georgia, 'Times New Roman', serif",
            fontWeight: 900,
            fontSize: 124,
            lineHeight: 1,
            marginTop: 10,
          }}
        >
          {v.title}
        </div>
        <div
          style={{
            fontFamily: "Georgia, serif",
            fontStyle: "italic",
            fontSize: 46,
            marginTop: 26,
            color: "#333",
            opacity: interpolate(f, [12, 26], [0, 1], clamp),
          }}
        >
          {v.sub}
        </div>
        <div style={{ display: "flex", gap: 30, marginTop: 34 }}>
          {[0, 1, 2].map((i) => (
            <div key={i} style={{ flex: 1 }}>
              {Array.from({ length: 4 }).map((_, j) => (
                <div
                  key={j}
                  style={{
                    height: 12,
                    background: "#bbb",
                    marginTop: 12,
                    width: `${70 + random(`l${i}${j}`) * 30}%`,
                  }}
                />
              ))}
            </div>
          ))}
        </div>
        {v.stamp ? (
          <div
            style={{
              position: "absolute",
              right: 60,
              bottom: 40,
              fontFamily: display,
              fontSize: 120,
              color: C.red,
              border: `12px solid ${C.red}`,
              borderRadius: 18,
              padding: "0 36px",
              rotate: "12deg",
              scale: `${interpolate(stamp, [0, 1], [3, 1])}`,
              opacity: stamp * 0.92,
            }}
          >
            {v.stamp}
          </div>
        ) : null}
      </div>
    </AbsoluteFill>
  );
};

const NumberCard: React.FC<P<"number">> = ({ v, seg }) => {
  const s = usePop(0, 8);
  const l = usePop(12, 14);
  return (
    <AbsoluteFill
      style={{
        alignItems: "center",
        justifyContent: "center",
        textAlign: "center",
      }}
    >
      <Backdrop tint={seg.tint} seed={`n${v.value}`} />
      <div
        style={{
          fontFamily: display,
          fontSize: 420,
          lineHeight: 0.95,
          color: v.color ?? C.yellow,
          scale: `${interpolate(s, [0, 1], [4, 1])}`,
          opacity: s,
          ...stroke(12),
        }}
      >
        {v.value}
      </div>
      <div
        style={{
          fontFamily: display,
          fontSize: 84,
          color: C.white,
          opacity: l,
          translate: `0 ${(1 - l) * 60}px`,
          ...stroke(5),
        }}
      >
        {v.label}
      </div>
      {v.sub ? (
        <div
          style={{
            fontFamily: body,
            fontWeight: 800,
            fontSize: 42,
            color: C.muted,
            marginTop: 18,
            opacity: l,
            maxWidth: 1400,
          }}
        >
          {v.sub}
        </div>
      ) : null}
    </AbsoluteFill>
  );
};

const ICON: Record<string, React.ReactNode> = {
  goal: "⚽",
  whistle: "📣",
  x: "✖",
  save: "🧤",
  yellow: <RedCard yellow style={{ width: 44, height: 62, borderRadius: 6 }} />,
  red: <RedCard style={{ width: 44, height: 62, borderRadius: 6 }} />,
};

const Timeline: React.FC<P<"timeline">> = ({ v, dur, seg }) => {
  const f = useCurrentFrame();
  const n = v.items.length;
  return (
    <AbsoluteFill style={{ justifyContent: "center", paddingLeft: 220 }}>
      <Backdrop tint={seg.tint} seed={`tl${v.items[0].text}`} />
      <div
        style={{
          position: "absolute",
          left: 300,
          top: 120,
          bottom: 120,
          width: 8,
          background: "rgba(255,255,255,0.2)",
        }}
      />
      <div style={{ display: "flex", flexDirection: "column", gap: 44 }}>
        {v.items.map((it, i) => {
          const start = dur * (0.04 + (0.7 * i) / n);
          const s = spring({
            frame: f - start,
            fps: 30,
            config: { damping: 13, stiffness: 180 },
          });
          const active =
            i ===
            v.items.filter((_, j) => f >= dur * (0.04 + (0.7 * j) / n)).length -
              1;
          return (
            <div
              key={i}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 36,
                opacity: s,
                translate: `${(1 - s) * 200}px 0`,
              }}
            >
              <div
                style={{
                  width: 170,
                  textAlign: "center",
                  fontFamily: display,
                  fontSize: 52,
                  color: C.ink,
                  background: active ? C.yellow : "#D9D9D9",
                  borderRadius: 14,
                  padding: "6px 0",
                }}
              >
                {it.min}
              </div>
              <div
                style={{
                  width: 80,
                  height: 80,
                  borderRadius: 40,
                  background: "rgba(255,255,255,0.1)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: 46,
                }}
              >
                {ICON[it.icon]}
              </div>
              <div
                style={{
                  fontFamily: display,
                  fontSize: active ? 76 : 62,
                  color: active ? C.white : "rgba(255,255,255,0.7)",
                  ...stroke(4),
                }}
              >
                {it.text}
              </div>
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

const Versus: React.FC<P<"versus">> = ({ v, dur, seg }) => {
  const l = usePop(2);
  const r = usePop(Math.round(dur * 0.3));
  const box = (side: typeof v.left, s: number, color: string, from: number) => (
    <Panel
      style={{
        width: 760,
        height: 560,
        padding: 50,
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        alignItems: "center",
        textAlign: "center",
        translate: `${(1 - s) * from}px 0`,
        opacity: s,
        borderTop: `16px solid ${color}`,
      }}
    >
      <div
        style={{
          fontFamily: body,
          fontWeight: 1000,
          fontSize: 40,
          color: C.yellow,
          letterSpacing: 4,
        }}
      >
        {side.top}
      </div>
      <div
        style={{
          fontFamily: display,
          fontSize: side.title.length > 10 ? 96 : 170,
          lineHeight: 1.02,
          color: C.white,
          marginTop: 20,
          ...stroke(5),
        }}
      >
        {side.title}
      </div>
      <div
        style={{
          fontFamily: body,
          fontWeight: 900,
          fontSize: 40,
          color: C.muted,
          marginTop: 20,
        }}
      >
        {side.sub}
      </div>
    </Panel>
  );
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
      <Backdrop tint={seg.tint} seed={`vs${v.left.title}`} />
      <div style={{ display: "flex", alignItems: "center", gap: 60 }}>
        {box(v.left, l, seg.home?.c1 ?? C.green, -500)}
        <div
          style={{
            fontFamily: display,
            fontSize: 120,
            color: C.yellow,
            scale: `${r}`,
            ...stroke(6),
          }}
        >
          VS
        </div>
        {box(v.right, r, seg.away?.c1 ?? C.red, 500)}
      </div>
    </AbsoluteFill>
  );
};

const Fact: React.FC<P<"fact">> = ({ v, dur, seg }) => {
  const f = useCurrentFrame();
  const head = usePop(0);
  return (
    <AbsoluteFill style={{ justifyContent: "center", paddingLeft: 200 }}>
      <Backdrop tint={seg.tint} seed={`f${v.title}`} />
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 40,
          scale: `${head}`,
          transformOrigin: "left center",
        }}
      >
        <div
          style={{
            width: 150,
            height: 150,
            borderRadius: 75,
            background: C.yellow,
            color: C.ink,
            fontFamily: display,
            fontSize: 110,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          {v.icon ?? "!"}
        </div>
        <div
          style={{
            fontFamily: display,
            fontSize: 110,
            color: C.white,
            ...stroke(6),
          }}
        >
          {v.title}
        </div>
      </div>
      <div
        style={{
          marginTop: 50,
          display: "flex",
          flexDirection: "column",
          gap: 26,
        }}
      >
        {v.lines.map((line, i) => {
          const s = spring({
            frame: f - dur * (0.15 + (0.6 * i) / v.lines.length),
            fps: 30,
            config: { damping: 14 },
          });
          return (
            <div
              key={i}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 26,
                opacity: s,
                translate: `${(1 - s) * 150}px 0`,
              }}
            >
              <div
                style={{
                  width: 26,
                  height: 26,
                  background: seg.tint,
                  rotate: "45deg",
                }}
              />
              <div
                style={{
                  fontFamily: body,
                  fontWeight: 900,
                  fontSize: 60,
                  color: C.white,
                }}
              >
                {line}
              </div>
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

export const VisualView: React.FC<{ v: Visual; dur: number; seg: Segment }> = ({
  v,
  dur,
  seg,
}) => {
  switch (v.kind) {
    case "split":
      return <Split v={v} dur={dur} seg={seg} />;
    case "wordwall":
      return <WordWall v={v} dur={dur} seg={seg} />;
    case "title":
      return <Title v={v} dur={dur} seg={seg} />;
    case "subscribe":
      return <Subscribe v={v} dur={dur} seg={seg} />;
    case "rank":
      return <Rank v={v} dur={dur} seg={seg} />;
    case "ref":
      return <Ref v={v} dur={dur} seg={seg} />;
    case "scoreboard":
      return <Scoreboard v={v} dur={dur} seg={seg} />;
    case "pitch":
      return <Pitch v={v} dur={dur} seg={seg} />;
    case "goalline":
      return <GoalLine v={v} dur={dur} seg={seg} />;
    case "cards":
      return <Cards v={v} dur={dur} seg={seg} />;
    case "storm":
      return <Storm v={v} dur={dur} seg={seg} />;
    case "quote":
      return <Quote v={v} dur={dur} seg={seg} />;
    case "headline":
      return <Headline v={v} dur={dur} seg={seg} />;
    case "number":
      return <NumberCard v={v} dur={dur} seg={seg} />;
    case "timeline":
      return <Timeline v={v} dur={dur} seg={seg} />;
    case "versus":
      return <Versus v={v} dur={dur} seg={seg} />;
    case "fact":
      return <Fact v={v} dur={dur} seg={seg} />;
  }
};
