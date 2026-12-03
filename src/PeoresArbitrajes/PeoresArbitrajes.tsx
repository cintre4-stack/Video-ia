import { Audio, Video } from "@remotion/media";
import React from "react";
import {
  AbsoluteFill,
  Img,
  interpolate,
  Sequence,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { Grain } from "./Backdrop";
import { SEGMENTS } from "./beats";
import { MEDIA } from "./media.generated";
import { body, C, clamp, display, stroke } from "./theme";
import { PLAN, STINGER, type PlannedBeat } from "./timeline";
import type { MediaEntry, Pop, Segment } from "./types";
import { Rich, VisualView } from "./Visuals";

const SFX_GAIN = 0.55;

const Sfx: React.FC<{ file: string; from: number; volume?: number }> = ({
  file,
  from,
  volume = 0.8,
}) => (
  <Sequence
    name={`sfx ${file}`}
    from={Math.round(from)}
    durationInFrames={150}
    layout="none"
  >
    <Audio src={staticFile(`sfx/${file}`)} volume={volume * SFX_GAIN} />
  </Sequence>
);

/** Your own clip or photo, with a slow push-in so stills feel alive. */
const MediaLayer: React.FC<{ m: MediaEntry; dur: number; index: number }> = ({
  m,
  dur,
  index,
}) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const z = interpolate(
    f,
    [0, dur],
    m.type === "image" ? [1.06, 1.2] : [1.02, 1.08],
    clamp,
  );
  const dir = index % 2 ? 1 : -1;
  const pan = interpolate(
    f,
    [0, dur],
    [0, dir * (m.type === "image" ? 40 : 12)],
    clamp,
  );
  const style: React.CSSProperties = {
    width: "100%",
    height: "100%",
    objectFit: m.fit ?? "cover",
  };
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      {m.type === "image" ? (
        // Photos are often portrait: blurred fill behind, whole photo in front.
        <AbsoluteFill
          style={{ scale: "1.15", filter: "blur(40px) brightness(0.45)" }}
        >
          <Img
            src={staticFile(m.file)}
            style={{ ...style, objectFit: "cover" }}
          />
        </AbsoluteFill>
      ) : null}
      <AbsoluteFill style={{ scale: `${z}`, translate: `${pan}px 0` }}>
        {m.type === "video" ? (
          <Video
            src={staticFile(m.file)}
            trimBefore={Math.round((m.start ?? 0) * fps)}
            volume={m.volume ?? 0}
            style={style}
          />
        ) : (
          <Img
            src={staticFile(m.file)}
            style={{
              ...style,
              objectFit: m.fit ?? "contain",
              filter: "drop-shadow(0 30px 60px rgba(0,0,0,0.7))",
            }}
          />
        )}
      </AbsoluteFill>
      <AbsoluteFill
        style={{
          background:
            "linear-gradient(180deg, rgba(0,0,0,0.35) 0%, transparent 25%, transparent 60%, rgba(0,0,0,0.7) 100%)",
        }}
      />
      {m.label ? (
        <div
          style={{
            position: "absolute",
            left: 60,
            bottom: 230,
            fontFamily: display,
            fontSize: 64,
            color: C.white,
            background: C.red,
            padding: "6px 30px",
            borderRadius: 12,
            rotate: "-2deg",
            translate: `${interpolate(f, [4, 16], [-700, 0], clamp)}px 0`,
            ...stroke(4),
          }}
        >
          {m.label}
        </div>
      ) : null}
      {m.credit ? (
        <div
          style={{
            position: "absolute",
            right: 30,
            bottom: 22,
            maxWidth: 820,
            textAlign: "right",
            fontFamily: body,
            fontWeight: 700,
            fontSize: 20,
            color: "rgba(255,255,255,0.85)",
            textShadow: "0 1px 3px #000",
          }}
        >
          {m.credit}
        </div>
      ) : null}
    </AbsoluteFill>
  );
};

/** Big punchy caption at the bottom; each pop replaces the previous one. */
const Pops: React.FC<{ pops: Pop[]; dur: number }> = ({ pops, dur }) => {
  const f = useCurrentFrame();
  const active = pops.filter(([t]) => f >= t * dur);
  if (!active.length) return null;
  const [t, text] = active[active.length - 1];
  const s = spring({
    frame: f - t * dur,
    fps: 30,
    config: { damping: 10, stiffness: 220 },
  });
  return (
    <div
      style={{
        position: "absolute",
        bottom: 90,
        width: "100%",
        textAlign: "center",
      }}
    >
      <span
        style={{
          display: "inline-block",
          fontFamily: display,
          fontSize: 92,
          color: C.white,
          scale: `${interpolate(s, [0, 1], [1.6, 1])}`,
          opacity: s,
          rotate: "-1.5deg",
          ...stroke(7),
        }}
      >
        <Rich text={text} />
      </span>
    </div>
  );
};

const BeatView: React.FC<{ b: PlannedBeat; seg: Segment; index: number }> = ({
  b,
  seg,
  index,
}) => {
  const f = useCurrentFrame();
  const media = MEDIA[b.beat.id];
  const punch = interpolate(f, [0, 10], [1.07, 1], clamp);
  const flash = interpolate(f, [0, 5], [0.55, 0], clamp);
  const isRank = b.beat.visual.kind === "rank";
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ scale: `${punch}`, isolation: "isolate" }}>
        {media ? (
          <MediaLayer m={media} dur={b.dur} index={index} />
        ) : (
          <VisualView v={b.beat.visual} dur={b.dur} seg={seg} />
        )}
      </AbsoluteFill>
      {media && isRank ? <MediaRankTag seg={seg} /> : null}
      {b.beat.pops ? <Pops pops={b.beat.pops} dur={b.dur} /> : null}
      <AbsoluteFill style={{ background: "#fff", opacity: flash }} />
      <Sequence from={b.voiceFrom} layout="none" name={`Voz ${b.beat.id}`}>
        <Audio
          src={staticFile(`voiceover/arbitrajes/${b.beat.id}.mp3`)}
          volume={0.95}
        />
      </Sequence>
      <Sfx file="whoosh.wav" from={0} volume={0.35} />
      {(b.beat.sfx ?? []).map(([t, file, vol], i) => (
        <Sfx key={i} file={file} from={t * b.dur} volume={vol ?? 0.8} />
      ))}
    </AbsoluteFill>
  );
};

/** When the opening beat of a match is covered by your own media, keep the rank visible. */
const MediaRankTag: React.FC<{ seg: Segment }> = ({ seg }) => (
  <div
    style={{
      position: "absolute",
      left: 70,
      top: 60,
      display: "flex",
      alignItems: "center",
      gap: 24,
    }}
  >
    <div
      style={{
        fontFamily: display,
        fontSize: 200,
        color: C.yellow,
        lineHeight: 1,
        ...stroke(8),
      }}
    >
      #{seg.rank}
    </div>
    <div
      style={{
        fontFamily: display,
        fontSize: 70,
        color: C.white,
        ...stroke(5),
      }}
    >
      {seg.home?.name} vs {seg.away?.name}
    </div>
  </div>
);

/** Countdown sting between matches: flash, giant number, whoosh + boom. */
const Stinger: React.FC<{ seg: Segment }> = ({ seg }) => {
  const f = useCurrentFrame();
  const s = spring({
    frame: f - 2,
    fps: 30,
    config: { damping: 9, stiffness: 240 },
  });
  const glitch = f % 4 < 2 ? 14 : -14;
  return (
    <AbsoluteFill
      style={{
        background: C.ink,
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <AbsoluteFill
        style={{
          background: `repeating-linear-gradient(90deg, ${seg.tint}22 0 40px, transparent 40px 80px)`,
          translate: `${f * 30}px 0`,
        }}
      />
      {[seg.tint, "#00E5FF", C.white].map((col, i) => (
        <div
          key={col}
          style={{
            position: "absolute",
            fontFamily: display,
            fontSize: 640,
            lineHeight: 1,
            color: col,
            opacity: i === 2 ? 1 : 0.7,
            translate:
              i === 2 ? "0 0" : `${(i ? -1 : 1) * glitch * (1 - s)}px 0`,
            scale: `${interpolate(s, [0, 1], [2.5, 1])}`,
            mixBlendMode: i === 2 ? "normal" : "screen",
          }}
        >
          #{seg.rank}
        </div>
      ))}
      <AbsoluteFill
        style={{
          background: "#fff",
          opacity: interpolate(f, [0, 4], [1, 0], clamp),
        }}
      />
      <Sfx file="whoosh.wav" from={0} volume={0.7} />
      <Sfx file="boom.wav" from={2} volume={0.9} />
    </AbsoluteFill>
  );
};

/** Persistent on-screen info during a match: rank chip, referee and countdown rail. */
const Hud: React.FC<{ seg: Segment }> = ({ seg }) => {
  const f = useCurrentFrame();
  const o = interpolate(f, [0, 12], [0, 1], clamp);
  return (
    <AbsoluteFill style={{ opacity: o, pointerEvents: "none" }}>
      <div
        style={{
          position: "absolute",
          left: 40,
          top: 34,
          display: "flex",
          alignItems: "stretch",
          borderRadius: 12,
          overflow: "hidden",
          boxShadow: "0 8px 30px rgba(0,0,0,0.5)",
        }}
      >
        <div
          style={{
            background: C.yellow,
            color: C.ink,
            fontFamily: display,
            fontSize: 44,
            padding: "2px 20px",
          }}
        >
          #{seg.rank}
        </div>
        <div
          style={{
            background: "rgba(5,7,12,0.85)",
            color: C.white,
            fontFamily: body,
            fontWeight: 1000,
            fontSize: 30,
            padding: "8px 20px",
            display: "flex",
            alignItems: "center",
            gap: 12,
          }}
        >
          <span
            style={{
              width: 16,
              height: 16,
              borderRadius: 8,
              background: seg.home?.c1,
            }}
          />
          {seg.home?.abbr} vs {seg.away?.abbr}
          <span
            style={{
              width: 16,
              height: 16,
              borderRadius: 8,
              background: seg.away?.c1,
            }}
          />
          <span style={{ color: C.muted, fontWeight: 800 }}>· {seg.label}</span>
        </div>
      </div>
      <div
        style={{
          position: "absolute",
          right: 40,
          top: 40,
          display: "flex",
          gap: 10,
        }}
      >
        {[8, 7, 6, 5, 4, 3, 2, 1].map((n) => (
          <div
            key={n}
            style={{
              width: 46,
              height: 46,
              borderRadius: 10,
              fontFamily: display,
              fontSize: 28,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              background:
                n === seg.rank
                  ? C.yellow
                  : n > (seg.rank ?? 0)
                    ? "rgba(255,255,255,0.25)"
                    : "rgba(5,7,12,0.7)",
              color: n === seg.rank ? C.ink : C.white,
              border: "2px solid rgba(255,255,255,0.3)",
            }}
          >
            {n}
          </div>
        ))}
      </div>
      <div
        style={{
          position: "absolute",
          left: 40,
          bottom: 30,
          fontFamily: body,
          fontWeight: 900,
          fontSize: 26,
          color: C.white,
          background: "rgba(5,7,12,0.7)",
          padding: "6px 16px",
          borderRadius: 10,
          display: "flex",
          alignItems: "center",
          gap: 10,
        }}
      >
        <span
          style={{ width: 14, height: 20, background: C.card, borderRadius: 3 }}
        />
        ÁRBITRO: {seg.referee}
      </div>
    </AbsoluteFill>
  );
};

/**
 * Long-form YouTube video (16:9): "Los 8 partidos peor arbitrados de la historia".
 * Durations follow the narration; see timeline.ts. Drop your own clips/photos in
 * public/media (see LEEME.md there) and run `node scripts/scan-media.mjs`.
 */
export const PeoresArbitrajes: React.FC = () => {
  const { durationInFrames } = useVideoConfig();
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      {PLAN.map((p) => {
        const seg = SEGMENTS[p.segIndex];
        return (
          <Sequence
            key={seg.key}
            name={
              seg.rank
                ? `#${seg.rank} ${seg.home?.abbr}-${seg.away?.abbr}`
                : seg.key
            }
            from={p.from}
            durationInFrames={p.dur}
          >
            {seg.rank ? (
              <Sequence name="Stinger" durationInFrames={STINGER}>
                <Stinger seg={seg} />
              </Sequence>
            ) : null}
            {p.beats.map((b, i) => (
              <Sequence
                key={b.beat.id}
                name={b.beat.id}
                from={b.from}
                durationInFrames={b.dur}
              >
                <BeatView b={b} seg={seg} index={i} />
                {seg.rank && i > 0 ? <Hud seg={seg} /> : null}
              </Sequence>
            ))}
          </Sequence>
        );
      })}
      <Grain />
      <Audio
        name="Música"
        src={staticFile("music/tension-loop.wav")}
        loop
        volume={(f) =>
          interpolate(
            f,
            [0, 30, durationInFrames - 60, durationInFrames],
            [0, 0.13, 0.13, 0],
            clamp,
          )
        }
      />
      <Audio
        name="Ambiente estadio"
        src={staticFile("sfx/crowd.wav")}
        loop
        volume={(f) =>
          interpolate(
            f,
            [0, 30, durationInFrames - 60, durationInFrames],
            [0, 0.07, 0.07, 0],
            clamp,
          )
        }
      />
    </AbsoluteFill>
  );
};
