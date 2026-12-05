import React, { useMemo } from "react";
import { AbsoluteFill, interpolate, random, useCurrentFrame } from "remotion";
import { COV, HUD_FONT, SOL, TITLE_FONT } from "../theme";
import { BoltG, BoomG, CL, Flash, H, HudText, Nebula, Puff, Stars, Subtitle, W, clamp01, easeInOut, easeOut, lerp, shakeAt } from "../fx";
import { CovCruiser, CovFighter, Debris, HaloArk, Place, RingedPlanet, SolariCruiser, Sunforge } from "../ships";
import { TinyAstronaut } from "../characters";
import { CLIMAX, FALL, WARP_OUT } from "../timeline";

/* ===================== 10. THE FALL (gas giant atmosphere) ===================== */

export const Fall: React.FC = () => {
  const f = useCurrentFrame();
  const t = f / 60;
  const caught = f >= FALL.catch;
  const ax = 880 + Math.sin(t * 0.6) * 70;
  const ay = 470 + Math.sin(t * 0.9) * 30;
  const pressure = (0.8 + Math.min(f, FALL.catch) / 60 * 0.62).toFixed(1);
  // rescue fighter: swoops in from the lower left, matches the fall, then climbs away
  const fighter = (() => {
    if (f < FALL.swoop) return null;
    if (f < FALL.catch) {
      const p = easeOut((f - FALL.swoop) / (FALL.catch - FALL.swoop));
      return { x: lerp(-300, ax - 30, p), y: lerp(900, ay + 20, p), a: lerp(-30, -5, p) };
    }
    const p = easeInOut(clamp01((f - FALL.catch - 20) / 140));
    const cx = 880 + Math.sin((FALL.catch / 60) * 0.6) * 70 - 30;
    return { x: lerp(cx, 2300, p), y: lerp(ay + 20, -400, p), a: lerp(-5, -40, clamp01(p * 3)) };
  })();
  const wind = useMemo(() => Array.from({ length: 40 }, (_, i) => ({ x: random(`wx${i}`) * W, y: random(`wy${i}`) * H, l: 60 + random(`wl${i}`) * 220, s: 600 + random(`ws${i}`) * 900 })), []);
  return (
    <AbsoluteFill>
      <Nebula
        base="#D8461E"
        scrollY={240}
        blobs={[
          { color: "#FFB21F", x: 400, y: 300, r: 620, sp: 0.15 },
          { color: "#E8174A", x: 1500, y: 200, r: 560, sp: 0.15 },
          { color: "#8C0B45", x: 200, y: 900, r: 480, sp: 0.2 },
          { color: "#FFC93C", x: 1300, y: 800, r: 520, sp: 0.15 },
          { color: "#A3127A", x: 1700, y: 1000, r: 420, sp: 0.2 },
          { color: "#FF7A1A", x: 900, y: 600, r: 500, sp: 0.1 },
        ]}
      />
      <svg width={W} height={H} style={{ position: "absolute" }}>
        <defs>
          <linearGradient id="trail" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#7A1A8C" stopOpacity="0" />
            <stop offset="1" stopColor="#7A1A8C" stopOpacity="0.9" />
          </linearGradient>
        </defs>
        {wind.map((w, i) => {
          const y = (((w.y - t * w.s) % (H + 300)) + H + 300) % (H + 300) - 150;
          return <line key={i} x1={w.x} y1={y} x2={w.x} y2={y + w.l} stroke="#FFF3D6" strokeWidth={3} opacity={0.25} strokeLinecap="round" />;
        })}
        {/* wreck of Ayla's fighter tumbling below */}
        <g opacity={clamp01(1 - f / 500)}>
          <line x1={1280} y1={130 + f * 0.25} x2={1330} y2={250 + f * 0.25} stroke="url(#trail)" strokeWidth={26} strokeLinecap="round" />
          <Place x={1340} y={270 + f * 0.25} angle={f * 2} scale={0.3}>
            <CovFighter f={f} />
          </Place>
        </g>
        {!caught ? (
          <g>
            <line x1={ax - 70} y1={ay - 170} x2={ax} y2={ay} stroke="url(#trail)" strokeWidth={30} strokeLinecap="round" />
            <g transform={`translate(${ax} ${ay}) scale(1.6)`}>
              <TinyAstronaut spin={f * 1.3} />
            </g>
          </g>
        ) : null}
        {fighter ? (
          <Place x={fighter.x} y={fighter.y} angle={fighter.a} scale={0.9}>
            <CovFighter f={f} />
          </Place>
        ) : null}
      </svg>
      <Flash at={0} dur={30} color="#FFE9C2" peak={0.8} />
      <Flash at={FALL.catch} dur={10} peak={0.3} />
      <HudText lines={["Ayla's fighter is hit.", "She ejects into the storm."]} x={110} y={90} delay={20} out={300} accent={SOL.yellow} />
      <HudText lines={["Gas giant Kethis-IV", `Pressure: ~${pressure} bar`]} x={1810} y={60} align="right" delay={120} out={FALL.catch + 40} accent={SOL.orange} />
      <Subtitle speaker="AYLA" text="Pip... find me." from={220} to={360} />
      <Subtitle speaker="PIP" text="Got you, Commander. Hold on!" from={680} to={800} color={COV.yellow} />
    </AbsoluteFill>
  );
};

/* ===================== 11. CLIMAX: the Sunforge falls ===================== */

const runPath = (f: number) => {
  if (f <= 430) {
    const p = easeInOut(clamp01(f / 430));
    return { x: lerp(-200, 720, p), y: lerp(980, 700, p) + Math.sin(f * 0.05) * 70 };
  }
  const p = easeInOut(clamp01((f - 430) / 220));
  return { x: lerp(720, 2300, p), y: lerp(700 + Math.sin(430 * 0.05) * 70, -300, p) };
};

export const Climax: React.FC = () => {
  const f = useCurrentFrame();
  const t = f / 60;
  const core = { x: 1000 + 60 * 1.2, y: 560 };
  const cracked = f >= CLIMAX.crack ? clamp01((f - CLIMAX.crack) / 120) : 0;
  const charge = 0.35 + 0.15 * Math.sin(f * 0.1) + cracked * 0.6;
  const shake = shakeAt(f, [
    ...CLIMAX.chain.map((c) => ({ at: c.at, amp: 14, len: 30 })),
    { at: CLIMAX.crack, amp: 10, len: 30 },
    { at: CLIMAX.mega, amp: 55, len: 100 },
  ]);
  const p0 = runPath(f);
  const p1 = runPath(f + 1);
  const heading = (Math.atan2(p1.y - p0.y, p1.x - p0.x) * 180) / Math.PI;
  const after = f >= CLIMAX.mega + 8;
  const afterO = clamp01((f - CLIMAX.mega - 8) / 30);
  const turrets = useMemo(() => CLIMAX.turretShots.map((_, k) => ({ x: 400 + random(`tu${k}`) * 1200, y: 380 + random(`tuy${k}`) * 380, mx: (random(`tm${k}`) - 0.5) * 260, my: (random(`tmy${k}`) - 0.5) * 200 })), []);
  return (
    <AbsoluteFill>
      <Nebula
        base="#120A3A"
        opacity={0.6}
        blobs={[
          { color: SOL.wine, x: 1500, y: 300, r: 700 },
          { color: COV.indigo, x: 300, y: 800, r: 600 },
          { color: "#3A1580", x: 900, y: 200, r: 500 },
        ]}
      />
      <Stars count={260} speed={60} seed="climax" />
      <svg width={W} height={H} style={{ position: "absolute" }}>
        <g transform={`translate(${shake.x} ${shake.y})`}>
          {f < CLIMAX.mega + 6 ? (
            <Place x={1000} y={560} scale={1.2} sx={-1}>
              <Sunforge f={f} charge={charge} cracked={cracked} />
            </Place>
          ) : null}
          {CLIMAX.turretShots.map((s, k) => {
            const tgt = runPath(s + 22);
            const tu = turrets[k];
            return <BoltG key={k} x1={tu.x} y1={tu.y} x2={tgt.x + tu.mx} y2={tgt.y + tu.my} start={s} dur={22} color="#FF4D3D" width={8} len={150} f={f} />;
          })}
          {f < 700 ? (
            <Place x={p0.x} y={p0.y} angle={heading} scale={0.7}>
              <CovFighter f={f} />
            </Place>
          ) : null}
          {CLIMAX.shots.map((s, k) => {
            const src = runPath(s);
            return <BoltG key={`ps${k}`} x1={src.x + 40} y1={src.y} x2={core.x} y2={core.y} start={s} dur={16} color={COV.lime} width={14} len={240} f={f} />;
          })}
          {CLIMAX.shots.map((s, k) => (
            <BoomG key={`hit${k}`} x={core.x} y={core.y} size={110} at={s + 16} f={f} palette="cool" seed={`ch${k}`} />
          ))}
          {CLIMAX.chain.map((c, k) => (
            <BoomG key={`c${k}`} x={c.x} y={c.y} size={170} at={c.at} f={f} palette="warm" seed={`cc${k}`} />
          ))}
          <BoomG x={core.x} y={core.y} size={760} at={CLIMAX.mega} f={f} palette="warm" seed="mega" />
        </g>
      </svg>
      {after ? (
        <AbsoluteFill style={{ opacity: afterO }}>
          <AbsoluteFill style={{ background: "linear-gradient(180deg, #B0004F 0%, #D0104F 45%, #FF6A2A 100%)" }} />
          <svg width={W} height={H} style={{ position: "absolute" }}>
            {Array.from({ length: 9 }, (_, i) => {
              const e = f - CLIMAX.mega;
              const x = 230 * i - 60 + Math.sin(i * 2.3) * 70;
              const y = 1180 - e * (0.5 + (i % 4) * 0.22) - (i % 3) * 150;
              const r = 120 + (i % 4) * 45 + e * 0.25;
              return (
                <g key={i}>
                  <Puff x={x} y={y} r={r} opacity={0.9} />
                  <Puff x={x - r * 0.7} y={y + r * 0.35} r={r * 0.62} opacity={0.9} color="#FFD9A0" />
                  <Puff x={x + r * 0.65} y={y - r * 0.45} r={r * 0.55} opacity={0.9} />
                  <Puff x={x + r * 0.1} y={y - r * 0.85} r={r * 0.4} opacity={0.85} color="#FFF0CC" />
                </g>
              );
            })}
            {Array.from({ length: 9 }, (_, i) => (
              <g key={`bk${i}`} transform={`translate(${random(`ab${i}`) * W} ${random(`aby${i}`) * 600 - (f - CLIMAX.mega) * 0.4})`}>
                <circle r={34} fill={SOL.amber} opacity={0.4} />
                <circle r={26} fill={SOL.amber} />
              </g>
            ))}
            {f > 720 ? (
              <Place x={lerp(700, 1500, clamp01((f - 720) / 220))} y={lerp(620, 180, clamp01((f - 720) / 220))} angle={-30} scale={lerp(0.5, 0.2, clamp01((f - 720) / 220))}>
                <CovFighter f={f} />
              </Place>
            ) : null}
          </svg>
        </AbsoluteFill>
      ) : null}
      <Flash at={CLIMAX.mega} dur={50} peak={1} />
      <Flash at={CLIMAX.crack} dur={12} peak={0.3} />
      <HudText lines={["The Sunforge must vent its core.", "For forty seconds, it is exposed."]} x={110} y={90} delay={20} out={280} accent={SOL.yellow} />
      <Subtitle speaker="AYLA" text="This one's for the Crown." from={300} to={415} />
      {after && f > 760 ? (
        <div style={{ position: "absolute", top: 120, width: W, textAlign: "center", fontFamily: TITLE_FONT, fontWeight: 900, fontSize: 64, color: "#FFF7D1", letterSpacing: 8, opacity: clamp01((f - 760) / 30), textShadow: "0 0 30px #FF6A2A" }}>
          THE SUNFORGE IS GONE
        </div>
      ) : null}
    </AbsoluteFill>
  );
};

/* ===================== 12. AFTERMATH ===================== */

export const Aftermath: React.FC = () => {
  const f = useCurrentFrame();
  const t = f / 60;
  const chunks = useMemo(
    () =>
      Array.from({ length: 16 }, (_, i) => ({
        x: random(`ch${i}`) * W,
        y: random(`chy${i}`) * H,
        s: 8 + random(`chs${i}`) * 30,
        vx: (random(`cvx${i}`) - 0.5) * 30,
        vy: (random(`cvy${i}`) - 0.5) * 20,
        rot: random(`cr${i}`) * 60 - 30,
        c: [SOL.deep, SOL.wine, "#5A2A3A", SOL.crimson][i % 4],
      })),
    []
  );
  const solari = [
    { x: 1250, y: 470, s: 0.35 },
    { x: 1420, y: 640, s: 0.5 },
    { x: 1150, y: 700, s: 0.3 },
    { x: 1620, y: 560, s: 0.4 },
  ];
  return (
    <AbsoluteFill>
      <Nebula base="#050828" opacity={0.45} blobs={[{ color: COV.indigo, x: 400, y: 600, r: 700 }, { color: SOL.wine, x: 1500, y: 500, r: 500 }]} />
      <Stars count={300} speed={3} seed="after" />
      <svg width={W} height={H} style={{ position: "absolute" }}>
        <Place x={1580} y={330} scale={0.42}>
          <RingedPlanet f={f + 2000} r={300} />
        </Place>
        <Place x={420} y={600} scale={0.38}>
          <HaloArk f={f} shield={0.35 + 0.15 * Math.sin(f * 0.2)} />
        </Place>
        <Place x={180} y={330} scale={0.35}>
          <CovCruiser f={f} />
        </Place>
        <Place x={300} y={880} scale={0.28}>
          <CovCruiser f={f + 4} />
        </Place>
        {solari.map((s, i) => {
          const w = WARP_OUT[i];
          const e = f - w;
          if (e > 18) return null;
          const stretch = e > 0 ? 1 + e * 0.6 : 1;
          const dx = e > 0 ? e * e * 3 : 0;
          return (
            <g key={i}>
              {e > 0 ? <line x1={s.x} y1={s.y} x2={s.x + 2000} y2={s.y} stroke={SOL.yellow} strokeWidth={6 * (1 - e / 18)} opacity={1 - e / 18} /> : null}
              <Place x={s.x + dx} y={s.y} angle={0} scale={s.s} sx={stretch} opacity={e > 0 ? 1 - e / 18 : 1}>
                <SolariCruiser f={f} />
              </Place>
            </g>
          );
        })}
        {chunks.map((c, i) => (
          <g key={i} transform={`translate(${c.x + c.vx * t} ${c.y + c.vy * t}) rotate(${c.rot * t})`}>
            <Debris color={c.c} size={c.s} />
          </g>
        ))}
      </svg>
      {[
        { text: "The Battle of Kepler's Crown was won.", at: 120, y: 820 },
        { text: "The war had only begun.", at: 330, y: 890 },
      ].map((l) => (
        <div
          key={l.text}
          style={{
            position: "absolute",
            top: l.y,
            width: W,
            textAlign: "center",
            fontFamily: HUD_FONT,
            fontWeight: 700,
            fontSize: 50,
            color: "#FFF6E8",
            letterSpacing: 2,
            opacity: interpolate(f, [l.at, l.at + 30], [0, 1], CL),
            transform: `translateY(${(1 - easeOut(clamp01((f - l.at) / 30))) * 20}px)`,
            textShadow: "0 4px 20px rgba(0,0,0,0.6)",
          }}
        >
          {l.text}
        </div>
      ))}
    </AbsoluteFill>
  );
};

/* ===================== 13. END TITLE ===================== */

export const EndTitle: React.FC = () => {
  const f = useCurrentFrame();
  const p = easeOut(clamp01(f / 50));
  return (
    <AbsoluteFill style={{ background: "radial-gradient(ellipse at center, #10154A 0%, #02030F 75%)", justifyContent: "center", alignItems: "center" }}>
      <Stars count={220} speed={2} seed="end" />
      <div
        style={{
          fontFamily: TITLE_FONT,
          fontWeight: 900,
          fontSize: 118,
          letterSpacing: 12 + (1 - p) * 30,
          whiteSpace: "nowrap",
          display: "inline-block",
          textAlign: "center",
          background: `linear-gradient(90deg, ${SOL.amber} 0%, ${SOL.crimson} 42%, ${COV.purple} 58%, ${COV.mint} 100%)`,
          WebkitBackgroundClip: "text",
          backgroundClip: "text",
          color: "transparent",
          opacity: p,
          transform: `scale(${1.15 - 0.15 * p})`,
          filter: "drop-shadow(0 0 30px rgba(255,80,140,0.45))",
        }}
      >
        SHATTERED SUNS
      </div>
      <div style={{ fontFamily: HUD_FONT, fontWeight: 700, fontSize: 40, color: "#FFF6E8", letterSpacing: 8, marginTop: 10, opacity: clamp01((f - 40) / 30) }}>
        PART I · THE BATTLE OF KEPLER'S CROWN
      </div>
      <div style={{ fontFamily: TITLE_FONT, fontWeight: 700, fontSize: 32, color: COV.lime, letterSpacing: 14, marginTop: 70, opacity: clamp01((f - 180) / 30) }}>
        TO BE CONTINUED
      </div>
    </AbsoluteFill>
  );
};
