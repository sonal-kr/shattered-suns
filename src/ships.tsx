import React from "react";
import { COV, SOL } from "./theme";

// All ships are drawn nose-right (+x) around (0,0). Place them with <Place>.

export const Place: React.FC<{
  x: number;
  y: number;
  angle?: number;
  scale?: number;
  sx?: number;
  opacity?: number;
  children: React.ReactNode;
}> = ({ x, y, angle = 0, scale = 1, sx = 1, opacity = 1, children }) => (
  <g transform={`translate(${x} ${y}) rotate(${angle}) scale(${scale * sx} ${scale})`} opacity={opacity}>
    {children}
  </g>
);

const Engine: React.FC<{ x: number; y?: number; r: number; f: number; color: string; core?: string }> = ({
  x,
  y = 0,
  r,
  f,
  color,
  core = "#ffffff",
}) => {
  const k = 0.85 + 0.15 * Math.sin(f * 1.7 + x);
  return (
    <g>
      <ellipse cx={x - r * 1.4 * k} cy={y} rx={r * 2.6 * k} ry={r * 0.9} fill={color} opacity={0.22} />
      <circle cx={x} cy={y} r={r * 1.6 * k} fill={color} opacity={0.35} />
      <circle cx={x} cy={y} r={r * k} fill={color} opacity={0.85} />
      <circle cx={x} cy={y} r={r * 0.5} fill={core} />
    </g>
  );
};

/* ---------------- Solari Dominion ---------------- */

export const SolariFighter: React.FC<{ f: number }> = ({ f }) => (
  <g>
    <Engine x={-26} r={11} f={f} color={SOL.amber} />
    <polygon points="24,0 -42,-62 -26,-10" fill={SOL.crimson} />
    <polygon points="24,0 -42,62 -26,10" fill={SOL.magenta} />
    <polygon points="74,0 -32,-30 -18,0 -32,30" fill={SOL.orange} />
    <polygon points="74,0 -32,-30 -18,0" fill={SOL.amber} />
    <polygon points="40,0 6,-9 -4,0 6,9" fill={SOL.pink} />
    <polygon points="40,0 6,-9 14,-2" fill="#ffffff" opacity={0.7} />
  </g>
);

export const SolariCruiser: React.FC<{ f: number }> = ({ f }) => (
  <g>
    <Engine x={-250} y={-34} r={20} f={f} color={SOL.amber} />
    <Engine x={-250} y={34} r={20} f={f + 9} color={SOL.amber} />
    <polygon points="-120,0 -230,-150 -170,-150 40,-30" fill={SOL.magenta} />
    <polygon points="-120,0 -230,150 -170,150 40,30" fill={SOL.wine} />
    <polygon points="300,0 -240,-70 -200,0 -240,70" fill={SOL.orange} />
    <polygon points="300,0 -240,-70 -200,0" fill={SOL.amber} />
    <polygon points="300,0 60,-20 60,20" fill={SOL.yellow} />
    <rect x={-140} y={-92} width={120} height={30} rx={6} fill={SOL.crimson} />
    <rect x={-140} y={62} width={120} height={30} rx={6} fill={SOL.deep} />
    {Array.from({ length: 7 }, (_, i) => (
      <rect key={i} x={-150 + i * 34} y={-8} width={18} height={6} rx={3} fill={SOL.cream} opacity={0.9} />
    ))}
    <circle cx={110} cy={0} r={16} fill={SOL.pink} />
    <circle cx={106} cy={-4} r={6} fill="#ffffff" opacity={0.8} />
  </g>
);

// The Sunforge: Solari flagship with a sun-core weapon at its heart.
export const Sunforge: React.FC<{ f: number; charge?: number; cracked?: number }> = ({ f, charge = 0.2, cracked = 0 }) => {
  const rays = 24;
  const coreR = 120 + charge * 40;
  return (
    <g>
      {[-120, 0, 120].map((y, i) => (
        <Engine key={y} x={-700} y={y} r={34} f={f + i * 5} color={SOL.amber} />
      ))}
      {/* outer prongs */}
      <polygon points="-640,-90 -420,-380 120,-300 560,-170 260,-120" fill={SOL.wine} />
      <polygon points="-640,90 -420,380 120,300 560,170 260,120" fill={SOL.deep} />
      <polygon points="-420,-380 120,-300 560,-170 120,-250" fill={SOL.magenta} />
      {/* main hull */}
      <polygon points="-700,-150 -300,-220 380,-90 720,0 380,90 -300,220 -700,150" fill={SOL.crimson} />
      <polygon points="-700,-150 -300,-220 380,-90 720,0 -200,-40" fill={SOL.orange} />
      <polygon points="380,-90 720,0 380,90 520,0" fill={SOL.amber} />
      {/* hull panel lights */}
      {Array.from({ length: 14 }, (_, i) => (
        <rect key={i} x={-620 + i * 70} y={130 - (i % 3) * 8} width={36} height={8} rx={4} fill={SOL.cream} opacity={0.85} />
      ))}
      {Array.from({ length: 10 }, (_, i) => (
        <rect key={`t${i}`} x={-560 + i * 90} y={-185 + (i % 2) * 6} width={22} height={22} rx={6} fill={SOL.deep} />
      ))}
      {/* core housing */}
      <circle cx={-60} cy={0} r={coreR + 46} fill={SOL.deep} />
      <circle cx={-60} cy={0} r={coreR + 26} fill={SOL.wine} />
      {/* sun core */}
      <g transform={`rotate(${f * (0.6 + charge * 3)} -60 0)`}>
        {Array.from({ length: rays }, (_, i) => {
          const a = (i / rays) * Math.PI * 2;
          const r1 = coreR * 0.75;
          const r2 = coreR * (1.05 + charge * 0.35 + 0.08 * Math.sin(f * 0.3 + i));
          const a1 = a - 0.09;
          const a2 = a + 0.09;
          return (
            <polygon
              key={i}
              points={`${-60 + Math.cos(a1) * r1},${Math.sin(a1) * r1} ${-60 + Math.cos(a) * r2},${Math.sin(a) * r2} ${
                -60 + Math.cos(a2) * r1
              },${Math.sin(a2) * r1}`}
              fill={SOL.amber}
            />
          );
        })}
      </g>
      <circle cx={-60} cy={0} r={coreR * (1.2 + charge * 0.6)} fill={SOL.yellow} opacity={0.15 + charge * 0.25} />
      <circle cx={-60} cy={0} r={coreR * 0.8} fill={SOL.yellow} />
      <circle cx={-60} cy={0} r={coreR * 0.55} fill="#FFF7D1" />
      <circle cx={-60} cy={0} r={coreR * 0.3 * (1 + charge * 0.5)} fill="#ffffff" />
      {/* cracks */}
      {cracked > 0 ? (
        <g stroke="#ffffff" strokeWidth={10} strokeLinecap="round" fill="none" opacity={Math.min(1, cracked * 1.5)}>
          {[
            "M-60,0 L-10,-60 L40,-70 L90,-140",
            "M-60,0 L-120,50 L-130,120 L-200,170",
            "M-60,0 L10,40 L80,30 L160,90",
            "M-60,0 L-110,-60 L-190,-80",
          ].map((d, i) => (
            <path key={i} d={d} strokeDasharray={420} strokeDashoffset={420 * (1 - Math.min(1, cracked * (1 + i * 0.2)))} />
          ))}
        </g>
      ) : null}
    </g>
  );
};

/* ---------------- Azure Covenant ---------------- */

export const CovFighter: React.FC<{ f: number }> = ({ f }) => (
  <g>
    <Engine x={-54} r={11} f={f} color={COV.cyan} />
    <rect x={-34} y={-60} width={48} height={26} rx={13} fill={COV.dark} />
    <rect x={-34} y={34} width={48} height={26} rx={13} fill={COV.steel} />
    <circle cx={10} cy={-47} r={6} fill={COV.lime} />
    <circle cx={10} cy={47} r={6} fill={COV.lime} />
    <ellipse cx={0} cy={0} rx={60} ry={24} fill={COV.teal} />
    <ellipse cx={4} cy={-8} rx={44} ry={10} fill={COV.mint} opacity={0.85} />
    <ellipse cx={24} cy={-2} rx={17} ry={11} fill={COV.yellow} />
    <ellipse cx={28} cy={-6} rx={8} ry={4} fill="#ffffff" opacity={0.8} />
  </g>
);

export const CovCruiser: React.FC<{ f: number }> = ({ f }) => (
  <g>
    <Engine x={-260} y={-30} r={20} f={f} color={COV.cyan} />
    <Engine x={-260} y={30} r={20} f={f + 7} color={COV.cyan} />
    <rect x={-150} y={-150} width={180} height={70} rx={35} fill={COV.dark} />
    <rect x={-150} y={80} width={180} height={70} rx={35} fill={COV.steel} />
    <rect x={-260} y={-78} width={540} height={156} rx={78} fill={COV.teal} />
    <rect x={-230} y={-62} width={470} height={40} rx={20} fill={COV.mint} opacity={0.85} />
    <ellipse cx={-30} cy={0} rx={44} ry={96} fill="none" stroke={COV.blue} strokeWidth={16} />
    {Array.from({ length: 8 }, (_, i) => (
      <circle key={i} cx={-200 + i * 50} cy={30} r={7} fill={COV.yellow} opacity={0.9} />
    ))}
    <ellipse cx={200} cy={-8} rx={44} ry={28} fill={COV.yellow} />
    <ellipse cx={210} cy={-16} rx={18} ry={9} fill="#ffffff" opacity={0.8} />
    <circle cx={-90} cy={-115} r={10} fill={COV.lime} />
    <circle cx={-90} cy={115} r={10} fill={COV.lime} />
  </g>
);

// The Halo Ark: Covenant flagship, a great ring around a shield-generator hub.
export const HaloArk: React.FC<{ f: number; shield?: number; shieldHit?: number }> = ({ f, shield = 1, shieldHit = 0 }) => {
  const lights = 28;
  return (
    <g>
      <defs>
        <pattern id="hex" width="60" height="104" patternUnits="userSpaceOnUse">
          <path d="M30,0 L60,17 L60,52 L30,69 L0,52 L0,17 Z M30,69 L30,104" fill="none" stroke={COV.mint} strokeWidth="3" />
        </pattern>
      </defs>
      {/* spokes */}
      {[0, 60, 120].map((a) => (
        <rect key={a} x={-300} y={-14} width={600} height={28} rx={14} fill={COV.steel} transform={`rotate(${a + f * 0.1})`} />
      ))}
      {/* ring */}
      <circle r={300} fill="none" stroke={COV.dark} strokeWidth={86} />
      <circle r={300} fill="none" stroke={COV.teal} strokeWidth={60} />
      <circle r={286} fill="none" stroke={COV.mint} strokeWidth={14} opacity={0.8} />
      {Array.from({ length: lights }, (_, i) => {
        const a = (i / lights) * Math.PI * 2 + f * 0.004;
        return <circle key={i} cx={Math.cos(a) * 312} cy={Math.sin(a) * 312} r={7} fill={COV.yellow} opacity={0.5 + 0.5 * Math.sin(f * 0.15 + i)} />;
      })}
      {/* hub */}
      <circle r={110} fill={COV.dark} />
      <circle r={88} fill={COV.teal} />
      <circle r={52} fill={COV.lime} opacity={0.4 + 0.2 * Math.sin(f * 0.2)} />
      <circle r={30} fill={COV.yellow} />
      <circle cx={-10} cy={-10} r={10} fill="#ffffff" />
      {/* shield bubble */}
      {shield > 0 ? (
        <g opacity={shield}>
          <circle r={430} fill={COV.cyan} opacity={0.08 + shieldHit * 0.18} />
          <circle r={430} fill="url(#hex)" opacity={0.18 + shieldHit * 0.5} />
          <circle r={430} fill="none" stroke={COV.mint} strokeWidth={6 + shieldHit * 10} opacity={0.7} />
        </g>
      ) : null}
    </g>
  );
};

/* ---------------- planets ---------------- */

export const RingedPlanet: React.FC<{ f: number; r?: number }> = ({ f, r = 300 }) => {
  const shift = (f * 0.6) % 400;
  const tilt = -28;
  const bands = [
    { y: -0.62, w: 0.06, c: "#B8F8E8" },
    { y: -0.38, w: 0.09, c: "#62D8F0" },
    { y: -0.12, w: 0.05, c: "#29A8E0" },
    { y: 0.08, w: 0.1, c: "#62D8F0" },
    { y: 0.3, w: 0.06, c: "#1E7BD0" },
    { y: 0.5, w: 0.08, c: "#29A8E0" },
    { y: 0.7, w: 0.05, c: "#B8F8E8" },
  ];
  const ring = (front: boolean) => (
    <g transform={`rotate(${tilt})`} clipPath={front ? "url(#ringFront)" : undefined}>
      <ellipse rx={r * 1.95} ry={r * 0.55} fill="none" stroke="#2B1F78" strokeWidth={r * 0.16} opacity={0.95} />
      <ellipse rx={r * 1.95} ry={r * 0.55} fill="none" stroke={COV.purple} strokeWidth={r * 0.02} />
      <ellipse rx={r * 1.72} ry={r * 0.48} fill="none" stroke="#4B2FC0" strokeWidth={r * 0.05} opacity={0.9} />
      <ellipse rx={r * 1.42} ry={r * 0.4} fill="none" stroke={COV.cyan} strokeWidth={r * 0.03} />
      {front
        ? Array.from({ length: 60 }, (_, i) => {
            const a = Math.PI * 0.15 + (i / 60) * Math.PI * 0.7 + Math.sin(i * 7.3) * 0.08;
            const rr = 1.75 + Math.sin(i * 3.1) * 0.14;
            return (
              <circle
                key={i}
                cx={Math.cos(a + f * 0.0015) * r * rr}
                cy={Math.sin(a + f * 0.0015) * r * rr * 0.28}
                r={2 + (i % 3)}
                fill={i % 4 === 0 ? "#ffffff" : COV.cyan}
                opacity={0.7}
              />
            );
          })
        : null}
    </g>
  );
  return (
    <g>
      <defs>
        <radialGradient id="pg" cx="0.66" cy="0.28" r="0.9">
          <stop offset="0" stopColor="#F0FFF8" />
          <stop offset="0.3" stopColor="#9FF2D6" />
          <stop offset="0.65" stopColor="#3CC6C9" />
          <stop offset="1" stopColor="#1A4F94" />
        </radialGradient>
        <radialGradient id="pshade" cx="0.75" cy="0.2" r="1">
          <stop offset="0.45" stopColor="#000020" stopOpacity="0" />
          <stop offset="1" stopColor="#000020" stopOpacity="0.85" />
        </radialGradient>
        <clipPath id="planetClip">
          <circle r={r} />
        </clipPath>
        <clipPath id="ringFront">
          <rect x={-r * 3} y={0} width={r * 6} height={r * 3} />
        </clipPath>
      </defs>
      {ring(false)}
      <circle r={r} fill="url(#pg)" />
      <g clipPath="url(#planetClip)">
        <g transform={`rotate(${tilt + 8})`}>
          {[0, 400].map((off) => (
            <g key={off} transform={`translate(${shift - off} 0)`}>
              {bands.map((b, i) => (
                <path
                  key={i}
                  d={`M ${-r * 1.4} ${b.y * r} Q ${-r * 0.4} ${(b.y + 0.08) * r} ${r * 0.6} ${(b.y - 0.02) * r} T ${r * 1.6} ${b.y * r}`}
                  fill="none"
                  stroke={b.c}
                  strokeWidth={b.w * r}
                  strokeLinecap="round"
                  strokeDasharray={`${r * 0.9} ${r * 0.25} ${r * 0.4} ${r * 0.3}`}
                  opacity={0.75}
                />
              ))}
            </g>
          ))}
          {/* storm vortex */}
          <g transform={`translate(${-r * 0.25} ${r * 0.42})`}>
            <ellipse rx={r * 0.32} ry={r * 0.13} fill="#3B2FA0" opacity={0.75} />
            <ellipse rx={r * 0.22} ry={r * 0.08} fill="none" stroke="#9F7BFF" strokeWidth={r * 0.025} opacity={0.9} />
            <ellipse rx={r * 0.11} ry={r * 0.04} fill="none" stroke="#C9B8FF" strokeWidth={r * 0.018} />
          </g>
        </g>
        <circle r={r} fill="url(#pshade)" />
      </g>
      <circle cx={r * 0.32} cy={-r * 0.45} r={r * 0.18} fill="#ffffff" opacity={0.35} />
      {ring(true)}
    </g>
  );
};

/* ---------------- small debris chunk ---------------- */

export const Debris: React.FC<{ color: string; size: number }> = ({ color, size }) => (
  <polygon
    points={`${-size},${-size * 0.4} ${-size * 0.2},${-size * 0.8} ${size},${-size * 0.3} ${size * 0.6},${size * 0.6} ${-size * 0.5},${size * 0.7}`}
    fill={color}
  />
);
