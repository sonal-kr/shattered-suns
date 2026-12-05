import React, { useMemo } from "react";
import { random } from "remotion";
import { COV, SOL } from "./theme";
import { W, H } from "./fx";

/* ---------------- Cmdr. Ayla Ren, close-up (helmet + suit) ---------------- */

export const Pilot: React.FC<{ f: number; blinkAt?: number[]; look?: number; mood?: "focus" | "fierce" }> = ({
  f,
  blinkAt = [],
  look = 0,
  mood = "focus",
}) => {
  let blink = 1;
  for (const b of blinkAt) {
    const e = f - b;
    if (e >= 0 && e < 8) blink = Math.abs(e - 4) / 4;
  }
  const eyeRy = 17 * Math.max(0.08, blink);
  const brow = mood === "fierce" ? 14 : 8;
  const lx = look * 10;
  return (
    <g>
      {/* backpack + suit */}
      <rect x={-470} y={-120} width={300} height={420} rx={120} fill={COV.dark} />
      <rect x={-430} y={-60} width={70} height={240} rx={35} fill={COV.lime} opacity={0.9} />
      <rect x={-300} y={150} width={620} height={420} rx={200} fill="#8FD6C4" />
      <rect x={-260} y={190} width={240} height={160} rx={80} fill="#B5F07A" />
      <circle cx={180} cy={300} r={34} fill="#9EE0CF" stroke={COV.dark} strokeWidth={8} />
      <circle cx={180} cy={300} r={14} fill={COV.lime} />
      <circle cx={-120} cy={420} r={22} fill={COV.yellow} />
      {/* helmet shell */}
      <circle cx={0} cy={0} r={300} fill="#3E8C8A" />
      <circle cx={-6} cy={-6} r={282} fill="#8FD9C8" />
      <path d="M -230 -150 A 282 282 0 0 1 120 -268" fill="none" stroke="#C8F5E8" strokeWidth={26} strokeLinecap="round" opacity={0.8} />
      <circle cx={-240} cy={10} r={58} fill="#5FAFA6" />
      <circle cx={-240} cy={10} r={30} fill="#3E8C8A" />
      {/* visor ring */}
      <ellipse cx={40} cy={30} rx={200} ry={210} fill="#3E8C8A" />
      <ellipse cx={40} cy={30} rx={178} ry={188} fill="#F4FF8A" />
      <ellipse cx={40} cy={30} rx={162} ry={172} fill="#E9FBB0" />
      {/* face */}
      <g transform="translate(40 40)">
        <path d="M -150 -40 Q -150 -170 0 -175 Q 150 -170 150 -40 L 150 0 L -150 0 Z" fill="#6FCB72" />
        <ellipse cx={0} cy={30} rx={118} ry={130} fill="#E58466" />
        <ellipse cx={30} cy={60} rx={88} ry={95} fill="#D66E5A" opacity={0.55} />
        <path d="M -122 -10 Q -120 -120 0 -118 Q 110 -118 124 -30 Q 70 -82 -20 -60 Q -80 -50 -122 -10 Z" fill="#2A1530" />
        {/* eyes */}
        {[-48, 52].map((ex, i) => (
          <g key={ex}>
            <ellipse cx={ex} cy={20} rx={26} ry={eyeRy} fill="#ffffff" />
            <ellipse cx={ex + 6 + lx} cy={22} rx={13} ry={Math.min(13, eyeRy)} fill="#3B1F5E" />
            <circle cx={ex + 10 + lx} cy={17} r={4} fill="#ffffff" opacity={blink > 0.5 ? 1 : 0} />
            <path
              d={i === 0 ? `M ${ex - 30} ${-14 + brow * 0.2} L ${ex + 26} ${-6 + brow * 0.6}` : `M ${ex - 26} ${-6 + brow * 0.6} L ${ex + 30} ${-14 + brow * 0.2}`}
              stroke="#2A1530"
              strokeWidth={12}
              strokeLinecap="round"
            />
          </g>
        ))}
        <path d="M 2 48 Q 12 72 0 80" stroke="#B5523F" strokeWidth={7} fill="none" strokeLinecap="round" />
        <path d={mood === "fierce" ? "M -28 108 Q 6 100 36 110" : "M -24 106 Q 6 114 32 104"} stroke="#7A2E2A" strokeWidth={8} fill="none" strokeLinecap="round" />
      </g>
      {/* visor glare */}
      <path d="M -90 150 Q 40 230 180 120" stroke="#ffffff" strokeWidth={18} fill="none" opacity={0.25} strokeLinecap="round" />
      <ellipse cx={130} cy={-90} rx={40} ry={18} fill="#ffffff" opacity={0.35} transform="rotate(-30 130 -90)" />
    </g>
  );
};

/* ---------------- tiny suited figure (falling scene) ---------------- */

export const TinyAstronaut: React.FC<{ spin: number }> = ({ spin }) => (
  <g transform={`rotate(${spin})`}>
    <rect x={-14} y={-6} width={28} height={36} rx={12} fill={COV.dark} />
    <rect x={-26} y={4} width={12} height={28} rx={6} fill={COV.dark} transform="rotate(30 -20 4)" />
    <rect x={14} y={4} width={12} height={28} rx={6} fill={COV.dark} transform="rotate(-30 20 4)" />
    <rect x={-12} y={26} width={10} height={26} rx={5} fill={COV.dark} />
    <rect x={2} y={26} width={10} height={26} rx={5} fill={COV.dark} />
    <circle cx={0} cy={-18} r={17} fill="#3E8C8A" />
    <circle cx={4} cy={-16} r={11} fill="#EFFFF8" />
  </g>
);

/* ---------------- AI companion "Pip" ---------------- */

export const Companion: React.FC<{ f: number; talking?: boolean; alert?: boolean }> = ({ f, talking = false, alert = false }) => {
  const mouth = talking ? 6 + Math.abs(Math.sin(f * 0.5)) * 10 : 6;
  const body = alert ? "#FF8FA3" : "#F4FF8A";
  const bob = Math.sin(f * 0.08) * 6;
  return (
    <g transform={`translate(0 ${bob})`}>
      <rect x={-62} y={-48} width={124} height={96} rx={48} fill={COV.lime} />
      <rect x={-54} y={-40} width={108} height={80} rx={40} fill={body} />
      <rect x={-34} y={-14} width={26} height={14} rx={7} fill={COV.cyan} />
      <rect x={10} y={-14} width={26} height={14} rx={7} fill={COV.cyan} />
      <ellipse cx={2} cy={16} rx={12} ry={mouth} fill="#9B2C8F" />
    </g>
  );
};

/* ---------------- cockpit view (tunnel, HUD frame, helmet, gloves) ---------------- */

export const Cockpit: React.FC<{
  f: number;
  speed?: number;
  alert?: number;
  bank?: number;
  children?: React.ReactNode;
  overlay?: React.ReactNode;
  companionTalking?: boolean;
}> = ({ f, speed = 1, alert = 0, bank = 0, children, overlay, companionTalking = false }) => {
  const t = f / 60;
  const streaks = useMemo(
    () =>
      Array.from({ length: 40 }, (_, i) => ({
        a: random(`ck-a${i}`) * Math.PI * 2,
        off: random(`ck-o${i}`),
        c: [COV.blue, "#4D7BFF", COV.purple, "#FF4FD8", COV.cyan][i % 5],
        w: 3 + random(`ck-w${i}`) * 9,
      })),
    []
  );
  const ringCount = 9;
  const pulse = 0.5 + 0.5 * Math.sin(f * 0.25);
  const win = "M 150 60 L 1770 60 Q 1880 60 1860 180 L 1760 900 Q 1740 1040 1600 1040 L 320 1040 Q 180 1040 160 900 L 60 180 Q 40 60 150 60 Z";
  return (
    <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
      <defs>
        <linearGradient id="ckSky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#1B0F66" />
          <stop offset="0.45" stopColor="#2A1680" />
          <stop offset="0.75" stopColor="#6B5A3A" />
          <stop offset="1" stopColor="#D6D028" />
        </linearGradient>
        <clipPath id="ckWin">
          <path d={win} />
        </clipPath>
      </defs>
      <g clipPath="url(#ckWin)">
        <rect width={W} height={H} fill="url(#ckSky)" />
        {/* grid */}
        <g stroke="#7B5CFF" strokeWidth={2} opacity={0.22}>
          {Array.from({ length: 26 }, (_, i) => (
            <line key={`v${i}`} x1={i * 80} y1={0} x2={i * 80} y2={H} />
          ))}
          {Array.from({ length: 15 }, (_, i) => (
            <line key={`h${i}`} x1={0} y1={i * 80} x2={W} y2={i * 80} />
          ))}
        </g>
        <g transform={`rotate(${bank + Math.sin(t * 0.7) * 4} 960 470)`}>
          {/* light streaks flying past */}
          {streaks.map((s, i) => {
            const p = (s.off + t * 0.6 * speed) % 1;
            const r1 = 80 + p * p * 1400;
            const r2 = r1 + 60 + p * 500;
            return (
              <line
                key={i}
                x1={960 + Math.cos(s.a) * r1}
                y1={470 + Math.sin(s.a) * r1}
                x2={960 + Math.cos(s.a) * r2}
                y2={470 + Math.sin(s.a) * r2}
                stroke={s.c}
                strokeWidth={s.w * (0.4 + p)}
                strokeLinecap="round"
                opacity={0.8 * p + 0.1}
              />
            );
          })}
          {/* jagged tunnel rings */}
          {Array.from({ length: ringCount }, (_, i) => {
            const p = ((i + t * 0.9 * speed) % ringCount) / ringCount;
            const R = 40 * Math.pow(26, p);
            const pts = 22;
            const d = Array.from({ length: pts * 2 }, (_, k) => {
              const a = (k / (pts * 2)) * Math.PI * 2;
              const rr = k % 2 ? R * 0.9 : R;
              return `${960 + Math.cos(a) * rr},${470 + Math.sin(a) * rr * 0.92}`;
            }).join(" ");
            return (
              <polygon
                key={i}
                points={d}
                fill="none"
                stroke={i % 2 ? "#7CF5A0" : "#55E6B0"}
                strokeWidth={4 + p * 22}
                strokeLinejoin="miter"
                opacity={Math.min(1, p * 3) * (1 - p * 0.6)}
              />
            );
          })}
        </g>
        {children}
        {alert > 0 ? <rect width={W} height={H} fill="#FF2050" opacity={alert * (0.12 + 0.22 * pulse)} /> : null}
      </g>
      {/* cockpit frame */}
      <path d={`M 0 0 H ${W} V ${H} H 0 Z ${win}`} fill="#BFF3F0" fillRule="evenodd" />
      <path d={win} fill="none" stroke="#FFF03A" strokeWidth={12} />
      <path d={win} fill="none" stroke={COV.lime} strokeWidth={3} transform="translate(960 550) scale(0.97) translate(-960 -550)" opacity={0.8} />
      {/* top light bar */}
      {Array.from({ length: 5 }, (_, i) => (
        <rect key={i} x={760 + i * 84} y={78} width={64} height={22} rx={8} fill={alert > 0 && pulse > 0.5 ? "#FF4F6E" : COV.lime} />
      ))}
      {/* HUD status */}
      <g fontFamily="sans-serif">
        <rect x={190} y={120} width={250} height={8} rx={4} fill="#ffffff" opacity={0.15} />
      </g>
      {/* companion on a cable */}
      <path d="M 1720 300 Q 1760 420 1700 520 Q 1680 620 1740 720" stroke="#BFF3F0" strokeWidth={5} fill="none" />
      <g transform="translate(1640 250)">
        <Companion f={f} talking={companionTalking} alert={alert > 0.5} />
      </g>
      {/* helmet back */}
      <ellipse cx={960} cy={1210} rx={560} ry={420} fill="#FFF03A" />
      <ellipse cx={960} cy={1214} rx={548} ry={408} fill="#4E86A0" />
      <ellipse cx={980} cy={1240} rx={520} ry={390} fill="#0B4466" />
      <path d="M 520 1000 Q 700 820 980 830" stroke="#8FC3D6" strokeWidth={22} fill="none" strokeLinecap="round" opacity={0.6} />
      {/* gloves on the controls */}
      <g transform={`translate(260 ${960 + Math.sin(t * 2) * 6})`}>
        <ellipse cx={0} cy={0} rx={150} ry={110} fill="#FFF03A" />
        <ellipse cx={0} cy={4} rx={140} ry={100} fill="#6FC7B8" />
        <rect x={-110} y={-70} width={80} height={44} rx={22} fill="#9EE5D6" />
        <rect x={-20} y={-80} width={80} height={44} rx={22} fill="#9EE5D6" />
        <rect x={-150} y={20} width={110} height={60} rx={30} fill={COV.purple} opacity={0.9} />
      </g>
      <g transform={`translate(1660 ${960 + Math.cos(t * 2) * 6})`}>
        <ellipse cx={0} cy={0} rx={150} ry={110} fill="#FFF03A" />
        <ellipse cx={0} cy={4} rx={140} ry={100} fill="#6FC7B8" />
        <rect x={30} y={-70} width={80} height={44} rx={22} fill="#9EE5D6" />
        <rect x={-60} y={-80} width={80} height={44} rx={22} fill="#9EE5D6" />
        <rect x={40} y={20} width={110} height={60} rx={30} fill="#2E6BFF" />
        <circle cx={-60} cy={40} r={24} fill="#2E6BFF" />
      </g>
      {overlay}
    </svg>
  );
};

/* ---------------- molten sea strokes (sun-world style) ---------------- */

export const MoltenSea: React.FC<{ f: number; horizon: (x: number) => number }> = ({ f, horizon }) => {
  const strokes = useMemo(
    () =>
      Array.from({ length: 70 }, (_, i) => ({
        x0: random(`ms-x${i}`) * 2400,
        depth: random(`ms-d${i}`),
        len: 160 + random(`ms-l${i}`) * 420,
        w: 6 + random(`ms-w${i}`) * 16,
        c: ["#FFD23F", "#FFE97A", "#E2521B", "#FF9A2E", SOL.pink, "#B9C8FF", "#FFB31A"][i % 7],
        sp: 0.4 + random(`ms-s${i}`) * 0.8,
      })),
    []
  );
  return (
    <g>
      {strokes.map((s, i) => {
        const x = ((s.x0 - f * s.sp * (1 + s.depth * 2)) % 2400 + 2400) % 2400 - 240;
        const hy = horizon(x);
        const y = hy + 30 + s.depth * (H - hy + 40);
        const slope = (horizon(x + s.len) - hy) * (1 - s.depth * 0.7);
        const wob = Math.sin(f * 0.05 + i) * 10;
        return (
          <path
            key={i}
            d={`M ${x} ${y} q ${s.len * 0.5} ${slope * 0.5 - 18 + wob} ${s.len} ${slope}`}
            stroke={s.c}
            strokeWidth={s.w * (0.5 + s.depth)}
            strokeLinecap="round"
            fill="none"
            opacity={0.9}
          />
        );
      })}
    </g>
  );
};
