import React, { useMemo } from "react";
import { AbsoluteFill, Easing, interpolate, random, useCurrentFrame } from "remotion";
import { COV, HUD_FONT, SOL, TITLE_FONT } from "./theme";

export const W = 1920;
export const H = 1080;
export const CL = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
export const easeOut = Easing.out(Easing.cubic);
export const easeInOut = Easing.inOut(Easing.cubic);

export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const clamp01 = (v: number) => Math.max(0, Math.min(1, v));

/* ---------------- scene envelope ---------------- */

export const SceneFade: React.FC<{
  dur: number;
  fadeIn?: number;
  fadeOut?: number;
  children: React.ReactNode;
}> = ({ dur, fadeIn = 14, fadeOut = 14, children }) => {
  const f = useCurrentFrame();
  const a = fadeIn > 0 ? clamp01(f / fadeIn) : 1;
  const b = fadeOut > 0 ? clamp01((dur - f) / fadeOut) : 1;
  return <AbsoluteFill style={{ opacity: Math.min(a, b) }}>{children}</AbsoluteFill>;
};

/* ---------------- starfield ---------------- */

export const Stars: React.FC<{
  count?: number;
  seed?: string;
  speed?: number;
  vy?: number;
  color?: string;
  size?: number;
}> = ({ count = 260, seed = "s", speed = 10, vy = 0, color = "#ffffff", size = 1 }) => {
  const f = useCurrentFrame();
  const t = f / 60;
  const stars = useMemo(
    () =>
      Array.from({ length: count }, (_, i) => ({
        x: random(`${seed}x${i}`) * W,
        y: random(`${seed}y${i}`) * H,
        d: 0.15 + random(`${seed}d${i}`) * 0.85,
        ph: random(`${seed}p${i}`) * 6.28,
      })),
    [count, seed]
  );
  return (
    <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
      {stars.map((s, i) => {
        const x = (((s.x - t * speed * s.d) % W) + W) % W;
        const y = (((s.y - t * vy * s.d) % H) + H) % H;
        const o = 0.25 + 0.75 * s.d * (0.65 + 0.35 * Math.sin(t * 2.2 + s.ph));
        const r = (0.5 + s.d * 1.7) * size;
        return (
          <g key={i}>
            {s.d > 0.85 ? <circle cx={x} cy={y} r={r * 3.5} fill={color} opacity={o * 0.18} /> : null}
            <circle cx={x} cy={y} r={r} fill={color} opacity={o} />
          </g>
        );
      })}
    </svg>
  );
};

/* ---------------- soft color fields (painted gradient blobs) ---------------- */

export type Blob = { color: string; x: number; y: number; r: number; ax?: number; ay?: number; sp?: number };

export const Nebula: React.FC<{ base: string; blobs: Blob[]; scrollY?: number; opacity?: number }> = ({
  base,
  blobs,
  scrollY = 0,
  opacity = 1,
}) => {
  const f = useCurrentFrame();
  const t = f / 60;
  return (
    <AbsoluteFill style={{ background: base, overflow: "hidden" }}>
      {blobs.map((b, i) => {
        const cx = b.x + Math.sin(t * (b.sp ?? 0.25) + i * 1.7) * (b.ax ?? 60);
        let cy = b.y + Math.cos(t * (b.sp ?? 0.25) * 0.8 + i) * (b.ay ?? 40) - t * scrollY;
        if (scrollY !== 0) cy = ((((cy + b.r) % (H + 2 * b.r)) + H + 2 * b.r) % (H + 2 * b.r)) - b.r;
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: cx - b.r,
              top: cy - b.r,
              width: b.r * 2,
              height: b.r * 2,
              borderRadius: "50%",
              opacity,
              background: `radial-gradient(circle, ${b.color} 0%, ${b.color}cc 25%, ${b.color}00 70%)`,
            }}
          />
        );
      })}
    </AbsoluteFill>
  );
};

/* ---------------- film grain + vignette (applied once over the whole film) ---------------- */

export const Grain: React.FC<{ opacity?: number }> = ({ opacity = 0.2 }) => {
  const f = useCurrentFrame();
  const seed = Math.floor(f / 2) % 6;
  return (
    <AbsoluteFill style={{ pointerEvents: "none", mixBlendMode: "overlay", opacity }}>
      <svg width={960} height={540} style={{ transform: "scale(2)", transformOrigin: "0 0" }}>
        <filter id={`grain${seed}`} x="0" y="0" width="100%" height="100%">
          <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves={2} seed={seed} stitchTiles="stitch" />
          <feColorMatrix type="saturate" values="0" />
        </filter>
        <rect width={960} height={540} filter={`url(#grain${seed})`} />
      </svg>
    </AbsoluteFill>
  );
};

export const Vignette: React.FC<{ strength?: number }> = ({ strength = 0.55 }) => (
  <AbsoluteFill
    style={{
      pointerEvents: "none",
      background: `radial-gradient(ellipse at center, rgba(0,0,0,0) 55%, rgba(0,0,0,${strength}) 100%)`,
    }}
  />
);

/* ---------------- text ---------------- */

const typed = (text: string, f: number, delay: number, cps = 1.3) =>
  text.slice(0, Math.max(0, Math.floor((f - delay) * cps)));

export const HudText: React.FC<{
  lines: string[];
  x: number;
  y: number;
  align?: "left" | "right";
  delay?: number;
  out?: number;
  color?: string;
  accent?: string;
  size?: number;
}> = ({ lines, x, y, align = "left", delay = 0, out = 99999, color = "#FFF6E8", accent = SOL.amber, size = 44 }) => {
  const f = useCurrentFrame();
  if (f < delay) return null;
  const o = interpolate(f, [out, out + 14], [1, 0], CL);
  const bar = interpolate(f, [delay, delay + 16], [0, 1], { ...CL, easing: easeOut });
  return (
    <div
      style={{
        position: "absolute",
        left: align === "left" ? x : undefined,
        right: align === "right" ? W - x : undefined,
        top: y,
        opacity: o,
        fontFamily: HUD_FONT,
        fontWeight: 700,
        color,
        fontSize: size,
        lineHeight: 1.25,
        textAlign: align,
        letterSpacing: 1,
        textShadow: "0 3px 18px rgba(0,0,0,0.45)",
        paddingLeft: align === "left" ? 28 : 0,
        paddingRight: align === "right" ? 28 : 0,
      }}
    >
      <div
        style={{
          position: "absolute",
          [align === "left" ? "left" : "right"]: 0,
          top: 6,
          width: 6,
          height: `${bar * 100}%`,
          background: accent,
          borderRadius: 3,
          boxShadow: `0 0 18px ${accent}`,
        }}
      />
      {lines.map((l, i) => (
        <div key={i} style={{ fontSize: i === 0 ? size : size * 0.72, opacity: i === 0 ? 1 : 0.9, fontWeight: i === 0 ? 800 : 600 }}>
          {typed(l, f, delay + i * 12) || " "}
        </div>
      ))}
    </div>
  );
};

export const FactionTitle: React.FC<{
  name: string;
  tagline: string;
  delay?: number;
  out?: number;
  color: string;
  glow: string;
  x?: number;
  y?: number;
}> = ({ name, tagline, delay = 0, out = 99999, color, glow, x = 120, y = 110 }) => {
  const f = useCurrentFrame();
  if (f < delay) return null;
  const p = interpolate(f, [delay, delay + 30], [0, 1], { ...CL, easing: easeOut });
  const o = interpolate(f, [out, out + 16], [1, 0], CL);
  return (
    <div style={{ position: "absolute", left: x, top: y, opacity: o }}>
      <div
        style={{
          fontFamily: TITLE_FONT,
          fontWeight: 900,
          fontSize: 96,
          color,
          letterSpacing: 6 + (1 - p) * 30,
          opacity: p,
          textShadow: `0 0 30px ${glow}, 0 6px 0 rgba(0,0,0,0.25)`,
        }}
      >
        {name}
      </div>
      <div
        style={{
          fontFamily: HUD_FONT,
          fontWeight: 700,
          fontSize: 40,
          color: "#FFFFFF",
          opacity: interpolate(f, [delay + 18, delay + 40], [0, 0.92], CL),
          letterSpacing: 3,
          marginTop: 6,
          transform: `translateY(${(1 - p) * 20}px)`,
        }}
      >
        {tagline}
      </div>
    </div>
  );
};

export const Subtitle: React.FC<{ speaker: string; text: string; from: number; to: number; color?: string }> = ({
  speaker,
  text,
  from,
  to,
  color = COV.lime,
}) => {
  const f = useCurrentFrame();
  if (f < from || f > to + 12) return null;
  const o = Math.min(clamp01((f - from) / 8), clamp01((to + 12 - f) / 12));
  return (
    <div
      style={{
        position: "absolute",
        bottom: 70,
        width: "100%",
        textAlign: "center",
        opacity: o,
        fontFamily: HUD_FONT,
      }}
    >
      <span
        style={{
          background: "rgba(6,10,46,0.72)",
          padding: "14px 34px",
          borderRadius: 14,
          fontSize: 46,
          fontWeight: 700,
          color: "#fff",
          boxShadow: "0 8px 30px rgba(0,0,0,0.35)",
        }}
      >
        <span style={{ color, fontWeight: 800 }}>{speaker}: </span>
        {typed(text, f, from, 1.6)}
      </span>
    </div>
  );
};

/* ---------------- weapons ---------------- */

export const BoltG: React.FC<{
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  start: number;
  dur: number;
  color: string;
  width?: number;
  len?: number;
  f: number;
}> = ({ x1, y1, x2, y2, start, dur, color, width = 7, len = 140, f }) => {
  const p = (f - start) / dur;
  if (p < 0 || p > 1) return null;
  const dx = x2 - x1;
  const dy = y2 - y1;
  const dist = Math.hypot(dx, dy) || 1;
  const hx = x1 + dx * p;
  const hy = y1 + dy * p;
  const l = Math.min(len, dist * p);
  const tx = hx - (dx / dist) * l;
  const ty = hy - (dy / dist) * l;
  return (
    <g strokeLinecap="round">
      <line x1={tx} y1={ty} x2={hx} y2={hy} stroke={color} strokeWidth={width * 3.2} opacity={0.28} />
      <line x1={tx} y1={ty} x2={hx} y2={hy} stroke={color} strokeWidth={width} />
      <line x1={tx} y1={ty} x2={hx} y2={hy} stroke="#ffffff" strokeWidth={width * 0.4} />
      {p < 0.15 ? <circle cx={x1} cy={y1} r={width * 3 * (1 - p / 0.15)} fill={color} opacity={0.8} /> : null}
    </g>
  );
};

const WARM = [SOL.magenta, SOL.crimson, SOL.orange, SOL.amber, SOL.yellow];
const COOL = [COV.purple, COV.blue, COV.cyan, COV.teal, COV.mint];

export const BoomG: React.FC<{
  x: number;
  y: number;
  size: number;
  at: number;
  f: number;
  palette?: "warm" | "cool";
  seed?: string;
}> = ({ x, y, size, at, f, palette = "warm", seed = "b" }) => {
  const e = f - at;
  const life = 150;
  if (e < 0 || e > life) return null;
  const pal = palette === "warm" ? WARM : COOL;
  const debris = Array.from({ length: 16 }, (_, i) => {
    const a = random(`${seed}a${i}`) * Math.PI * 2;
    const sp = (0.6 + random(`${seed}s${i}`) * 1.4) * size * 0.045;
    const d = sp * e * (1 - e / (life * 2));
    return { x: x + Math.cos(a) * d, y: y + Math.sin(a) * d, r: 2 + random(`${seed}r${i}`) * size * 0.04, rot: e * 6 + i * 40 };
  });
  const puffs = Array.from({ length: 6 }, (_, i) => {
    const a = random(`${seed}pa${i}`) * Math.PI * 2;
    const dd = size * (0.25 + random(`${seed}pd${i}`) * 0.5) * easeOut(clamp01(e / 90));
    return { x: x + Math.cos(a) * dd, y: y + Math.sin(a) * dd - e * 0.25, r: size * (0.25 + 0.35 * clamp01(e / life)) };
  });
  const shock = clamp01(e / 45);
  return (
    <g>
      {/* cream smoke puffs */}
      {puffs.map((p, i) => {
        const o = interpolate(e, [12, 40, life], [0, 0.32, 0], CL);
        return (
          <g key={`p${i}`} opacity={o}>
            <circle cx={p.x} cy={p.y} r={p.r * 1.25} fill={SOL.cream} opacity={0.35} />
            <circle cx={p.x} cy={p.y} r={p.r} fill={SOL.cream} opacity={0.6} />
            <circle cx={p.x} cy={p.y} r={p.r * 0.7} fill="#FFF3D6" />
          </g>
        );
      })}
      {/* shockwave */}
      <circle
        cx={x}
        cy={y}
        r={size * 2.3 * easeOut(shock)}
        fill="none"
        stroke={pal[3]}
        strokeWidth={Math.max(0.5, size * 0.09 * (1 - shock))}
        opacity={1 - shock}
      />
      {/* fireball layers */}
      {pal.map((c, k) => {
        const grow = easeOut(clamp01(e / (14 + k * 4)));
        const r = size * (0.95 - k * 0.16) * grow;
        const o = interpolate(e, [0, 26 + (4 - k) * 6, 60 + (4 - k) * 12], [1, 0.95, 0], CL);
        return <circle key={c} cx={x} cy={y} r={Math.max(0, r)} fill={c} opacity={o} />;
      })}
      {/* white flash core */}
      <circle cx={x} cy={y} r={size * 0.55 * easeOut(clamp01(e / 5))} fill="#ffffff" opacity={interpolate(e, [0, 5, 16], [1, 1, 0], CL)} />
      {/* debris */}
      {debris.map((d, i) => (
        <rect
          key={`d${i}`}
          x={d.x - d.r}
          y={d.y - d.r * 0.5}
          width={d.r * 2}
          height={d.r}
          rx={d.r * 0.3}
          fill={i % 3 === 0 ? "#ffffff" : pal[i % 5]}
          opacity={interpolate(e, [0, 90], [1, 0], CL)}
          transform={`rotate(${d.rot} ${d.x} ${d.y})`}
        />
      ))}
    </g>
  );
};

export const Flash: React.FC<{ at: number; dur?: number; color?: string; peak?: number }> = ({
  at,
  dur = 24,
  color = "#ffffff",
  peak = 1,
}) => {
  const f = useCurrentFrame();
  const e = f - at;
  if (e < 0 || e > dur) return null;
  return <AbsoluteFill style={{ background: color, opacity: peak * (1 - e / dur) ** 1.6, pointerEvents: "none" }} />;
};

export const shakeAt = (f: number, hits: { at: number; amp: number; len?: number }[]) => {
  let x = 0;
  let y = 0;
  for (const h of hits) {
    const e = f - h.at;
    const len = h.len ?? 40;
    if (e < 0 || e > len) continue;
    const k = h.amp * (1 - e / len) ** 2;
    x += Math.sin(e * 1.9 + h.at) * k;
    y += Math.cos(e * 2.7 + h.at * 0.3) * k;
  }
  return { x, y };
};

/* ---------------- diagonal speed streaks (pilot close-up style) ---------------- */

export const SpeedLines: React.FC<{ angle?: number; speed?: number; count?: number; colors?: string[] }> = ({
  angle = -32,
  speed = 2600,
  count = 70,
  colors = [COV.blue, COV.cyan, COV.teal, COV.purple],
}) => {
  const f = useCurrentFrame();
  const t = f / 60;
  const lines = useMemo(
    () =>
      Array.from({ length: count }, (_, i) => ({
        y: random(`sl-y${i}`) * 2600 - 700,
        x0: random(`sl-x${i}`) * 3600,
        len: 120 + random(`sl-l${i}`) * 520,
        w: 3 + random(`sl-w${i}`) * 16,
        sp: 0.5 + random(`sl-s${i}`) * 0.9,
        c: colors[i % colors.length],
        o: 0.25 + random(`sl-o${i}`) * 0.6,
      })),
    [count, colors]
  );
  return (
    <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
      <g transform={`rotate(${angle} 960 540)`}>
        {lines.map((l, i) => {
          const x = ((l.x0 + t * speed * l.sp) % 3600) - 900;
          return <rect key={i} x={x} y={l.y} width={l.len} height={l.w} rx={l.w / 2} fill={l.c} opacity={l.o} />;
        })}
      </g>
    </svg>
  );
};

/* ---------------- fuzzy cream cloud (sun-world + aftermath) ---------------- */

export const Puff: React.FC<{ x: number; y: number; r: number; color?: string; opacity?: number }> = ({
  x,
  y,
  r,
  color = SOL.cream,
  opacity = 0.8,
}) => (
  <g opacity={opacity}>
    <circle cx={x} cy={y} r={r * 1.22} fill={color} opacity={0.25} />
    <circle cx={x} cy={y} r={r * 1.08} fill={color} opacity={0.45} />
    <circle cx={x} cy={y} r={r} fill={color} opacity={0.85} />
  </g>
);
