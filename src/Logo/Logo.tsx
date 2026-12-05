import React from "react";
import { AbsoluteFill } from "remotion";
import { Muneco } from "../ShortViceCity/Muneco";
import { C, display } from "../ShortViceCity/theme";

export type LogoProps = { line1: string; line2: string };

/** Logo cuadrado 1080x1080 del canal; todo lo importante queda dentro del círculo del avatar. */
export const Logo: React.FC<LogoProps> = ({ line1, line2 }) => {
  const horizon = 790;
  const sunY = 470;
  const stroke = (size: number) => ({
    fontFamily: display,
    fontSize: size,
    fill: C.white,
    stroke: C.ink,
    strokeWidth: 20,
    paintOrder: "stroke" as const,
    strokeLinejoin: "round" as const,
    letterSpacing: 4,
  });
  return (
    <AbsoluteFill>
      <svg viewBox="0 0 1080 1080" width={1080} height={1080}>
        <defs>
          <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#1b0a45" />
            <stop offset="0.55" stopColor="#7b2cbf" />
            <stop offset="1" stopColor="#ff5ec4" />
          </linearGradient>
          <linearGradient id="sun" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#ffe66d" />
            <stop offset="1" stopColor="#ff3d9a" />
          </linearGradient>
          <linearGradient id="floor" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#3b0f73" />
            <stop offset="1" stopColor="#14052e" />
          </linearGradient>
          <mask id="slits">
            <rect width={1080} height={1080} fill="#fff" />
            {Array.from({ length: 6 }).map((_, i) => (
              <rect key={i} x={0} y={sunY + 60 + i * 38} width={1080} height={4 + i * 5} fill="#000" />
            ))}
          </mask>
          <filter id="glow">
            <feGaussianBlur stdDeviation="6" />
          </filter>
        </defs>
        <rect width={1080} height={1080} fill="url(#sky)" />
        {Array.from({ length: 26 }).map((_, i) => (
          <circle key={i} cx={(i * 211) % 1080} cy={(i * 97) % 420} r={2 + (i % 3)} fill="#fff" opacity={0.6} />
        ))}
        <circle cx={540} cy={sunY} r={330} fill="url(#sun)" mask="url(#slits)" />
        <rect x={0} y={horizon} width={1080} height={290} fill="url(#floor)" />
        {[0, 1].map((l) => (
          <g key={l} filter={l === 0 ? "url(#glow)" : undefined} strokeWidth={l === 0 ? 8 : 3}>
            <g stroke={C.cyan}>
              {[0, 1, 2, 3, 4, 5].map((i) => {
                const y = horizon + Math.pow((i + 0.4) / 6, 2.1) * 290;
                return <line key={i} x1={0} y1={y} x2={1080} y2={y} />;
              })}
            </g>
            <g stroke={C.pink}>
              {Array.from({ length: 15 }).map((_, j) => (
                <line key={j} x1={540 + (j - 7) * 6} y1={horizon} x2={540 + (j - 7) * 190} y2={1080} />
              ))}
            </g>
          </g>
        ))}
        <rect x={0} y={horizon - 3} width={1080} height={6} fill={C.cyan} />
        <Muneco x={540} y={940} scale={1.05} mood="happy" gesture="idle" shades jacket="#d6337f" shirt="#ffffff" hair="slick" />
        {/* título con aberración cromática */}
        {[
          { dx: 6, c: C.cyan },
          { dx: -6, c: C.pink },
        ].map(({ dx, c }) => (
          <g key={c} transform={`translate(${dx} 0)`} opacity={0.95}>
            <text x={540} y={905} textAnchor="middle" fontFamily={display} fontSize={132} fill={c} stroke={c} strokeWidth={20} letterSpacing={4}>
              {line1}
            </text>
          </g>
        ))}
        <text x={540} y={905} textAnchor="middle" {...stroke(132)}>
          {line1}
        </text>
        <text x={540} y={1030} textAnchor="middle" {...stroke(150)} fill={C.yellow}>
          {line2}
        </text>
      </svg>
    </AbsoluteFill>
  );
};
