import React, { useMemo } from "react";
import { AbsoluteFill, interpolate, random, useCurrentFrame } from "remotion";
import { COV, SOL, TITLE_FONT } from "../theme";
import { CL, FactionTitle, Flash, H, HudText, Nebula, Puff, SpeedLines, Stars, Subtitle, W, clamp01, easeOut, shakeAt } from "../fx";
import { CovCruiser, CovFighter, Place, RingedPlanet, SolariCruiser, SolariFighter } from "../ships";
import { MoltenSea, Pilot } from "../characters";

const BigWord: React.FC<{ text: string; at: number; out: number; color?: string; size?: number; y?: number }> = ({
  text,
  at,
  out,
  color = "#ffffff",
  size = 150,
  y = 0,
}) => {
  const f = useCurrentFrame();
  if (f < at || f > out + 20) return null;
  const p = easeOut(clamp01((f - at) / 22));
  const o = Math.min(p, clamp01((out + 20 - f) / 20));
  return (
    <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", transform: `translateY(${y}px)` }}>
      <div
        style={{
          fontFamily: TITLE_FONT,
          fontWeight: 900,
          fontSize: size,
          color,
          opacity: o,
          letterSpacing: 10 + (1 - p) * 40,
          transform: `scale(${1.25 - 0.25 * p})`,
          textShadow: `0 0 40px ${color}88`,
        }}
      >
        {text}
      </div>
    </AbsoluteFill>
  );
};

/* ===================== 1. COLD OPEN ===================== */

export const ColdOpen: React.FC = () => {
  const f = useCurrentFrame();
  const zoom = interpolate(f, [0, 600], [1, 1.16]);
  const pulse = 0.8 + 0.2 * Math.sin(f * 0.08);
  return (
    <AbsoluteFill style={{ background: COV.navy }}>
      <AbsoluteFill style={{ transform: `scale(${zoom})` }}>
        <Nebula
          base={COV.navy}
          opacity={0.55}
          blobs={[
            { color: "#3A1580", x: 380, y: 300, r: 720 },
            { color: "#7A0F55", x: 1550, y: 820, r: 640 },
            { color: "#152A8C", x: 1350, y: 180, r: 520 },
            { color: "#5A1270", x: 700, y: 900, r: 480 },
          ]}
        />
        <Stars count={340} speed={6} seed="cold" />
        <svg width={W} height={H} style={{ position: "absolute" }}>
          <g transform="translate(960 400)">
            <circle r={140 * pulse} fill={SOL.amber} opacity={0.08} />
            <circle r={70 * pulse} fill={SOL.yellow} opacity={0.18} />
            <circle r={26} fill="#FFF7D1" />
            <rect x={-260 * pulse} y={-2} width={520 * pulse} height={4} rx={2} fill="#FFF7D1" opacity={0.7} />
            <rect x={-2} y={-160 * pulse} width={4} height={320 * pulse} rx={2} fill="#FFF7D1" opacity={0.5} />
          </g>
        </svg>
      </AbsoluteFill>
      <HudText lines={["YEAR 4,812 · GALACTIC CALENDAR", "The Crown Nebula, Sector Theta-9"]} x={120} y={100} delay={40} out={520} accent={COV.cyan} />
      <BigWord text="TWO EMPIRES." at={200} out={290} color={SOL.amber} y={140} />
      <BigWord text="ONE SKY." at={300} out={560} color={COV.mint} y={140} />
    </AbsoluteFill>
  );
};

/* ===================== 2. THE SOLARI DOMINION (sun-world) ===================== */

const horizon = (x: number) => 600 - Math.pow(Math.max(0, x) / W, 2.2) * 520;

export const SolariWorld: React.FC = () => {
  const f = useCurrentFrame();
  const t = f / 60;
  const zoom = interpolate(f, [0, 840], [1, 1.1]);
  const bokeh = useMemo(
    () => Array.from({ length: 11 }, (_, i) => ({ x: random(`bk${i}`) * W, y: random(`bky${i}`) * 520, r: 24 + random(`bkr${i}`) * 30 })),
    []
  );
  const dots = useMemo(
    () => Array.from({ length: 110 }, (_, i) => ({ x: random(`dt${i}`) * W, y: random(`dty${i}`) * H, r: 2 + random(`dtr${i}`) * 4, s: 10 + random(`dts${i}`) * 40 })),
    []
  );
  const seaPts = Array.from({ length: 34 }, (_, i) => {
    const x = -60 + i * 62;
    return `${x},${horizon(x)}`;
  }).join(" ");
  const columns = [180, 560, 1080, 1420];
  const ships = useMemo(
    () =>
      [
        ...[0, 1, 2].map((i) => ({ kind: "cruiser", x0: 200 + i * 520, delay: 200 + i * 60, s: 0.45 + i * 0.08 })),
        ...Array.from({ length: 10 }, (_, i) => ({ kind: "fighter", x0: 60 + i * 180, delay: 240 + i * 22, s: 0.45 + random(`sf${i}`) * 0.3 })),
      ] as { kind: string; x0: number; delay: number; s: number }[],
    []
  );
  return (
    <AbsoluteFill style={{ background: "linear-gradient(180deg, #A8004E 0%, #C40A50 35%, #E8274A 62%, #FF6A2A 100%)" }}>
      <AbsoluteFill style={{ transform: `scale(${zoom})`, transformOrigin: "60% 60%" }}>
        <svg width={W} height={H} style={{ position: "absolute" }}>
          <defs>
            <linearGradient id="seaG" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#FFB21F" />
              <stop offset="0.4" stopColor="#FF8A1A" />
              <stop offset="1" stopColor="#E8551B" />
            </linearGradient>
          </defs>
          {dots.map((d, i) => (
            <circle key={i} cx={d.x} cy={((d.y - t * d.s) % H + H) % H} r={d.r} fill={i % 3 ? SOL.orange : SOL.pink} opacity={0.6} />
          ))}
          {bokeh.map((b, i) => (
            <g key={i} transform={`translate(${b.x + Math.sin(t * 0.4 + i) * 30} ${b.y + Math.cos(t * 0.3 + i) * 20})`}>
              <circle r={b.r * 1.2} fill={SOL.amber} opacity={0.35} />
              <circle r={b.r} fill={SOL.amber} />
            </g>
          ))}
          <polygon points={`-60,${H + 40} ${seaPts} ${W + 60},${H + 40}`} fill="url(#seaG)" />
          <polyline points={seaPts} fill="none" stroke={SOL.yellow} strokeWidth={22} opacity={0.75} />
          <polyline points={seaPts} fill="none" stroke="#FFF7D1" strokeWidth={5} />
          <MoltenSea f={f} horizon={horizon} />
          {/* rising heat columns */}
          {columns.map((cx, ci) =>
            Array.from({ length: 6 }, (_, k) => {
              const rise = (t * 40 + k * 70) % 420;
              const y = horizon(cx) + 160 - rise;
              const r = 95 - rise * 0.12;
              const o = interpolate(rise, [0, 60, 330, 420], [0, 0.85, 0.6, 0], CL);
              return <Puff key={`${ci}-${k}`} x={cx + Math.sin(t + k + ci) * 18} y={y} r={r} opacity={o * 0.8} />;
            })
          )}
          {/* the fleet launches from the molten sea */}
          {ships.map((s, i) => {
            const p = clamp01((f - s.delay) / 420);
            if (p <= 0) return null;
            const e = easeOut(p);
            const x = s.x0 + e * 760;
            const y = 1180 - e * 1500;
            return (
              <g key={i}>
                <line x1={x - 260 * s.s} y1={y + 330 * s.s} x2={x} y2={y} stroke={SOL.yellow} strokeWidth={10 * s.s} opacity={0.35} strokeLinecap="round" />
                <Place x={x} y={y} angle={-52} scale={s.s}>
                  {s.kind === "cruiser" ? <SolariCruiser f={f} /> : <SolariFighter f={f} />}
                </Place>
              </g>
            );
          })}
        </svg>
      </AbsoluteFill>
      <FactionTitle name="THE SOLARI DOMINION" tagline="Children of the burning star" delay={50} out={400} color={SOL.yellow} glow={SOL.crimson} />
      <HudText
        lines={["EMPRESS VAELRA IX", "Fleet strength: 9,000 warships", "Doctrine: overwhelming fire"]}
        x={1800}
        y={110}
        align="right"
        delay={450}
        out={800}
        accent={SOL.yellow}
      />
    </AbsoluteFill>
  );
};

/* ===================== 3. THE AZURE COVENANT (ringed world) ===================== */

export const AzureWorld: React.FC = () => {
  const f = useCurrentFrame();
  const zoom = interpolate(f, [0, 840], [0.95, 1.1]);
  const cx = 1080;
  const cy = 560;
  return (
    <AbsoluteFill style={{ background: "#02030F" }}>
      <Stars count={360} speed={4} seed="azure" size={0.9} />
      <svg width={W} height={H} style={{ position: "absolute" }}>
        <Place x={interpolate(f, [0, 840], [1900, 300])} y={250} angle={180} scale={0.32}>
          <CovCruiser f={f} />
        </Place>
        <g transform={`translate(${cx} ${cy}) scale(${zoom})`}>
          <RingedPlanet f={f} r={300} />
        </g>
        {Array.from({ length: 7 }, (_, i) => {
          const a = f * 0.008 + (i / 7) * Math.PI * 2;
          const ex = Math.cos(a) * 640 * zoom;
          const ey = Math.sin(a) * 180 * zoom;
          const rot = (-28 * Math.PI) / 180;
          const x = cx + ex * Math.cos(rot) - ey * Math.sin(rot);
          const y = cy + ex * Math.sin(rot) + ey * Math.cos(rot);
          if (Math.sin(a) < -0.2) return null;
          const heading = (Math.atan2(Math.cos(a) * 180, -Math.sin(a) * 640) * 180) / Math.PI - 28;
          return (
            <Place key={i} x={x} y={y} angle={heading} scale={0.32}>
              <CovFighter f={f + i * 7} />
            </Place>
          );
        })}
        <Place x={interpolate(f, [0, 840], [-500, 2300])} y={900} angle={-3} scale={0.85}>
          <CovCruiser f={f} />
        </Place>
      </svg>
      <FactionTitle name="THE AZURE COVENANT" tagline="Keepers of the Ring" delay={50} out={400} color={COV.mint} glow={COV.blue} />
      <HudText
        lines={["HIGH ARCHON SEREN VOSS", "Fleet strength: 7,500 warships", "Doctrine: shields first, strike once"]}
        x={1800}
        y={110}
        align="right"
        delay={450}
        out={800}
        accent={COV.lime}
      />
    </AbsoluteFill>
  );
};

/* ===================== 4. THE WAR MAP ===================== */

const quad = (p: number, a: number[], c: number[], b: number[]) => [
  (1 - p) * (1 - p) * a[0] + 2 * (1 - p) * p * c[0] + p * p * b[0],
  (1 - p) * (1 - p) * a[1] + 2 * (1 - p) * p * c[1] + p * p * b[1],
];

export const WarMap: React.FC = () => {
  const f = useCurrentFrame();
  const p = easeOut(clamp01((f - 120) / 260));
  const shake = shakeAt(f, [{ at: 600, amp: 22, len: 50 }]);
  const crown = [960, 500];
  const arrows = [
    { a: [470, 640], c: [680, 300], col: SOL.amber },
    { a: [1450, 640], c: [1240, 300], col: COV.lime },
  ];
  const systems = useMemo(
    () =>
      Array.from({ length: 36 }, (_, i) => {
        const left = i < 18;
        return {
          x: (left ? 380 : 1540) + (random(`sx${i}`) - 0.5) * 640,
          y: 540 + (random(`sy${i}`) - 0.5) * 620,
          c: left ? SOL.orange : COV.teal,
        };
      }),
    []
  );
  const contested = f >= 420;
  const pulse = 0.5 + 0.5 * Math.sin(f * 0.3);
  return (
    <AbsoluteFill style={{ background: COV.navy, transform: `translate(${shake.x}px, ${shake.y}px) scale(1.05)` }}>
      <Nebula
        base={COV.navy}
        opacity={0.55}
        blobs={[
          { color: SOL.magenta, x: 380, y: 540, r: 560, ax: 20 },
          { color: SOL.orange, x: 330, y: 600, r: 320, ax: 20 },
          { color: COV.blue, x: 1540, y: 540, r: 560, ax: 20 },
          { color: COV.teal, x: 1600, y: 500, r: 300, ax: 20 },
        ]}
      />
      <svg width={W} height={H} style={{ position: "absolute" }}>
        <g stroke="#6C7BFF" strokeWidth={1.5} opacity={0.16}>
          {Array.from({ length: 25 }, (_, i) => (
            <line key={`v${i}`} x1={i * 80} y1={0} x2={i * 80} y2={H} />
          ))}
          {Array.from({ length: 14 }, (_, i) => (
            <line key={`h${i}`} x1={0} y1={i * 80} x2={W} y2={i * 80} />
          ))}
        </g>
        {systems.map((s, i) => (
          <g key={i} opacity={clamp01((f - 10 - i * 3) / 20)}>
            <circle cx={s.x} cy={s.y} r={14} fill={s.c} opacity={0.25} />
            <circle cx={s.x} cy={s.y} r={6} fill={s.c} />
          </g>
        ))}
        {arrows.map((ar, i) => {
          const pts = Array.from({ length: 41 }, (_, k) => quad((k / 40) * p, ar.a, ar.c, crown)).map((q) => q.join(",")).join(" ");
          const head = quad(p, ar.a, ar.c, crown);
          return (
            <g key={i}>
              <polyline points={pts} fill="none" stroke={ar.col} strokeWidth={22} opacity={0.25} strokeLinecap="round" />
              <polyline points={pts} fill="none" stroke={ar.col} strokeWidth={8} strokeDasharray="26 14" strokeLinecap="round" />
              {p > 0.01 ? <circle cx={head[0]} cy={head[1]} r={16} fill="#ffffff" /> : null}
            </g>
          );
        })}
        <g transform={`translate(${crown[0]} ${crown[1]})`}>
          {[0, 1, 2].map((k) => {
            const e = ((f * 0.8 + k * 40) % 120) / 120;
            return <circle key={k} r={30 + e * 160} fill="none" stroke={contested ? "#FF4F6E" : SOL.yellow} strokeWidth={4} opacity={1 - e} />;
          })}
          <circle r={34} fill={SOL.yellow} opacity={0.35} />
          <circle r={20} fill="#FFF7D1" />
        </g>
      </svg>
      <div style={{ position: "absolute", left: 0, width: W, top: crown[1] + 50, textAlign: "center", fontFamily: TITLE_FONT, fontWeight: 700, fontSize: 34, color: "#FFF7D1", letterSpacing: 6, opacity: clamp01((f - 60) / 20) }}>
        KEPLER'S CROWN
      </div>
      {contested ? (
        <div style={{ position: "absolute", left: 0, width: W, top: crown[1] + 100, textAlign: "center", fontFamily: TITLE_FONT, fontWeight: 900, fontSize: 30, color: "#FF4F6E", letterSpacing: 10, opacity: 0.6 + 0.4 * pulse }}>
          ◆ CONTESTED ◆
        </div>
      ) : null}
      {[
        { t: "SOLARI DOMINION", x: 380, c: SOL.amber },
        { t: "AZURE COVENANT", x: 1540, c: COV.mint },
      ].map((l) => (
        <div key={l.t} style={{ position: "absolute", left: l.x - 400, width: 800, top: 900, textAlign: "center", fontFamily: TITLE_FONT, fontWeight: 900, fontSize: 40, color: l.c, letterSpacing: 6, opacity: clamp01((f - 30) / 20) }}>
          {l.t}
        </div>
      ))}
      <HudText lines={["Both empires claimed the same star.", "Neither would yield."]} x={120} y={90} delay={30} out={560} accent="#FFF7D1" />
      <BigWord text="WAR." at={600} out={700} color="#FF4F6E" size={220} />
      <Flash at={600} dur={20} color="#FF4F6E" peak={0.5} />
    </AbsoluteFill>
  );
};

/* ===================== 5. CMDR. AYLA REN ===================== */

export const PilotIntro: React.FC = () => {
  const f = useCurrentFrame();
  const t = f / 60;
  const zoom = interpolate(f, [0, 840], [1, 1.14]);
  const look = interpolate(f, [0, 280, 330, 840], [0.4, 0.4, -0.5, -0.5], CL);
  return (
    <AbsoluteFill style={{ background: "linear-gradient(160deg, #050B38 0%, #0A1E6E 60%, #12107A 100%)" }}>
      <SpeedLines />
      <svg width={W} height={H} style={{ position: "absolute" }}>
        <polygon points="-200,-200 600,-200 1500,1300 900,1300" fill="#DFFFE0" opacity={0.08} />
        <polygon points="-200,100 200,-100 1100,1300 600,1300" fill="#DFFFE0" opacity={0.06} />
        <g transform={`translate(1060 ${600 + Math.sin(t * 1.3) * 10}) rotate(${-14 + Math.sin(t * 0.7) * 2}) scale(${1.05 * zoom})`}>
          <Pilot f={f} blinkAt={[150, 420, 700]} look={look} mood={f > 480 ? "fierce" : "focus"} />
        </g>
      </svg>
      <SpeedLines count={14} speed={4200} colors={["#7FA2FF", COV.cyan]} />
      <HudText lines={["CMDR. AYLA REN", "Azure Covenant Vanguard", "112 confirmed victories"]} x={110} y={120} delay={120} out={470} accent={COV.lime} />
      <Subtitle speaker="AYLA" text="All wings, form up. We hold the Crown." from={500} to={790} />
    </AbsoluteFill>
  );
};
