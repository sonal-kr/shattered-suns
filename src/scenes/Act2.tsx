import React, { useMemo } from "react";
import { AbsoluteFill, interpolate, random, useCurrentFrame } from "remotion";
import { COV, HUD_FONT, SOL, TITLE_FONT } from "../theme";
import { BoltG, BoomG, CL, Flash, H, HudText, Nebula, Stars, Subtitle, W, clamp01, easeOut, lerp, shakeAt } from "../fx";
import { CovCruiser, CovFighter, HaloArk, Place, SolariCruiser, SolariFighter, Sunforge } from "../ships";
import { Cockpit } from "../characters";
import {
  BATTLE_BOLTS,
  BATTLE_BOOMS,
  COV_CRUISERS,
  COV_CRUISER_DIES,
  DOG_KILL,
  DOG_RETURN,
  DOG_SHOTS,
  DUEL,
  FIGHTERS,
  SOL_CRUISERS,
  SOL_CRUISER_DIES,
  WARP_IN,
  battleCamX,
  dogEnemyPos,
  fighterPos,
} from "../timeline";

const COV_BOLT = "#59FFD0";
const SOL_BOLT = "#FF4D3D";

const spaceBlobs = [
  { color: COV.indigo, x: 300, y: 300, r: 700 },
  { color: COV.blue, x: 200, y: 900, r: 520 },
  { color: SOL.wine, x: 1650, y: 250, r: 650 },
  { color: SOL.magenta, x: 1700, y: 900, r: 500 },
  { color: "#3A1580", x: 960, y: 540, r: 520 },
];

/* ===================== 6. WARP ARRIVAL ===================== */

export const WarpArrival: React.FC = () => {
  const f = useCurrentFrame();
  if (f >= 360) return <WarpCockpit f={f - 360} />;
  return (
    <AbsoluteFill>
      <Nebula base="#070A30" blobs={spaceBlobs} opacity={0.5} />
      <Stars count={280} speed={8} seed="warp" />
      <svg width={W} height={H} style={{ position: "absolute" }}>
        <Place x={150} y={360} scale={0.55}>
          <CovCruiser f={f} />
        </Place>
        <Place x={330} y={820} scale={1.1}>
          <CovCruiser f={f + 11} />
        </Place>
        {WARP_IN.map((w, i) => {
          const e = f - w.at;
          if (e < -45) return null;
          if (e < 0) {
            const p = 1 + e / 45;
            const len = 1400 * (1 - p) + 60;
            return (
              <g key={i}>
                <line x1={w.x} y1={w.y} x2={w.x + len} y2={w.y} stroke={SOL.yellow} strokeWidth={4 + p * 10} opacity={0.3 + p * 0.6} strokeLinecap="round" />
                <circle cx={w.x} cy={w.y} r={p * 20} fill="#ffffff" opacity={p} />
              </g>
            );
          }
          const stretch = 1 + 6 * (1 - easeOut(clamp01(e / 16)));
          const x = w.x - e * 0.35;
          return (
            <g key={i}>
              <circle cx={w.x} cy={w.y} r={40 + e * 14} fill="none" stroke={SOL.amber} strokeWidth={Math.max(0, 14 - e * 0.5)} opacity={clamp01(1 - e / 30)} />
              <circle cx={w.x} cy={w.y} r={90 * w.s} fill="#ffffff" opacity={clamp01(1 - e / 10)} />
              <Place x={x} y={w.y} angle={180} scale={w.s} sx={stretch}>
                {w.kind === "cruiser" ? <SolariCruiser f={f} /> : <SolariFighter f={f} />}
              </Place>
            </g>
          );
        })}
      </svg>
      <HudText lines={["WARP SIGNATURES DETECTED", "Bearing 0-9-0 · Solari battle fleet"]} x={110} y={90} delay={60} out={330} accent="#FF4F6E" />
    </AbsoluteFill>
  );
};

const WarpCockpit: React.FC<{ f: number }> = ({ f }) => {
  const hostiles = Math.min(214, Math.floor(f * 3.2));
  return (
    <AbsoluteFill style={{ background: "#BFF3F0" }}>
      <Cockpit
        f={f}
        speed={0.35}
        alert={1}
        companionTalking={(f > 40 && f < 220)}
        bank={2}
      >
        {Array.from({ length: 9 }, (_, i) => {
          const x = 960 + (random(`wc${i}`) - 0.5) * 900;
          const y = 430 + (random(`wcy${i}`) - 0.5) * 260;
          return (
            <Place key={i} x={x + Math.sin(f * 0.01 + i) * 10} y={y} angle={180} scale={0.12 + random(`wcs${i}`) * 0.15}>
              {i % 3 === 0 ? <SolariCruiser f={f} /> : <SolariFighter f={f} />}
            </Place>
          );
        })}
      </Cockpit>
      <div style={{ position: "absolute", top: 140, width: W, textAlign: "center", fontFamily: TITLE_FONT, fontWeight: 900, fontSize: 64, color: "#FF4F6E", letterSpacing: 6, textShadow: "0 0 24px #FF2050" }}>
        HOSTILES DETECTED: {hostiles}
      </div>
      <Flash at={0} dur={12} peak={0.6} />
      <Subtitle speaker="PIP" text="Commander... that's the whole Solari fleet." from={40} to={220} color={COV.yellow} />
      <Subtitle speaker="AYLA" text="Then they get the whole Covenant." from={240} to={350} />
    </AbsoluteFill>
  );
};

/* ===================== 7. THE BATTLE ===================== */

export const Battle: React.FC = () => {
  const f = useCurrentFrame();
  const camX = battleCamX(f);
  const zoom = interpolate(f, [0, 1440], [1, 1.07]);
  const shake = shakeAt(
    f,
    BATTLE_BOOMS.map((b) => (b.size > 200 ? { at: b.at, amp: 26, len: 55 } : { at: b.at, amp: 3, len: 16 }))
  );
  const bigBooms = BATTLE_BOOMS.filter((b) => b.size > 200);
  return (
    <AbsoluteFill>
      <Nebula base="#0A0830" blobs={spaceBlobs} opacity={0.6} />
      <Stars count={300} speed={14} seed="battle" />
      <svg width={W} height={H} style={{ position: "absolute" }}>
        <g transform={`translate(${960 + shake.x} ${540 + shake.y}) scale(${zoom}) translate(-960 -540) translate(${camX} 0)`}>
          {COV_CRUISERS.map((c, i) =>
            i === COV_CRUISER_DIES.index && f > COV_CRUISER_DIES.at + 10 ? null : (
              <Place key={`cc${i}`} x={c.x + Math.sin(f * 0.01 + i) * 12} y={c.y} angle={Math.sin(f * 0.008 + i) * 2} scale={c.s * 0.8}>
                <CovCruiser f={f + i * 5} />
              </Place>
            )
          )}
          {SOL_CRUISERS.map((c, i) =>
            i === SOL_CRUISER_DIES.index && f > SOL_CRUISER_DIES.at + 10 ? null : (
              <Place key={`sc${i}`} x={c.x + Math.sin(f * 0.01 + i) * 12} y={c.y} angle={180 + Math.sin(f * 0.008 + i) * 2} scale={c.s * 0.8}>
                <SolariCruiser f={f + i * 5} />
              </Place>
            )
          )}
          {FIGHTERS.map((fi, i) => {
            if (fi.dies !== null && f >= fi.dies) return null;
            const p = fighterPos(fi, f);
            return (
              <Place key={`f${i}`} x={p.x} y={p.y} angle={p.angle} scale={0.42}>
                {fi.side === "cov" ? <CovFighter f={f + i} /> : <SolariFighter f={f + i} />}
              </Place>
            );
          })}
          {BATTLE_BOLTS.map((b, i) =>
            f >= b.start && f <= b.start + b.dur ? (
              <BoltG key={`b${i}`} {...b} f={f} color={b.side === "cov" ? COV_BOLT : SOL_BOLT} width={6} len={130} />
            ) : null
          )}
          {BATTLE_BOOMS.map((b, i) =>
            f >= b.at && f <= b.at + 150 ? (
              <BoomG key={`x${i}`} x={b.x} y={b.y} size={b.size} at={b.at} f={f} palette={b.side === "cov" ? "cool" : "warm"} seed={`bb${i}`} />
            ) : null
          )}
        </g>
      </svg>
      {bigBooms.map((b) => (
        <Flash key={b.at} at={b.at} dur={22} peak={0.45} color={b.side === "cov" ? "#CFFFF4" : "#FFE9C2"} />
      ))}
      <HudText lines={["THE BATTLE OF KEPLER'S CROWN", "Day 1 · 06:14 sector time"]} x={110} y={90} delay={30} out={300} accent="#FFF7D1" />
      <HudText lines={["COVENANT CRUISER 'TIDEWARD' LOST"]} x={110} y={90} delay={COV_CRUISER_DIES.at + 20} out={COV_CRUISER_DIES.at + 200} accent={COV.lime} size={36} />
      <HudText lines={["SOLARI DREADNOUGHT 'EMBERCROWN' DOWN"]} x={110} y={90} delay={SOL_CRUISER_DIES.at + 20} out={1420} accent={SOL.amber} size={36} />
    </AbsoluteFill>
  );
};

/* ===================== 8. DOGFIGHT (cockpit) ===================== */

export const Dogfight: React.FC = () => {
  const f = useCurrentFrame();
  const alive = f < DOG_KILL;
  const enemy = dogEnemyPos(f);
  const lagged = dogEnemyPos(Math.max(0, f - 10));
  const locked = f >= 380 && alive;
  const shake = shakeAt(f, [{ at: DOG_KILL, amp: 20, len: 40 }, ...DOG_RETURN.map((r) => ({ at: r + 26, amp: 10, len: 20 }))]);
  const reticleO = alive ? 1 : clamp01(1 - (f - DOG_KILL) / 20);
  const rc = locked ? "#FF4F6E" : COV.lime;
  const kill = dogEnemyPos(DOG_KILL);
  return (
    <AbsoluteFill style={{ background: "#BFF3F0", transform: `translate(${shake.x}px, ${shake.y}px) scale(1.04)` }}>
      <Cockpit f={f} speed={1.6} bank={-Math.sin((f / 60) * 1.3) * 8} alert={f >= 900 ? 1 : 0} companionTalking={(f > 380 && f < 450) || (f > 780 && f < 880) || (f > 920 && f < 1060)}>
        {alive ? (
          <Place x={enemy.x} y={enemy.y} angle={-90 + enemy.angle} scale={0.95}>
            <SolariFighter f={f} />
          </Place>
        ) : null}
        {DOG_SHOTS.map((s, k) => {
          const tgt = dogEnemyPos(s + 18);
          return <BoltG key={`s${k}`} x1={k % 2 ? 1500 : 420} y1={980} x2={tgt.x} y2={tgt.y} start={s} dur={18} color={COV.lime} width={11} len={220} f={f} />;
        })}
        {DOG_RETURN.map((r, k) => {
          const src = dogEnemyPos(r);
          return (
            <g key={`r${k}`}>
              <BoltG x1={src.x} y1={src.y} x2={300} y2={1100} start={r} dur={26} color={SOL_BOLT} width={16} len={260} f={f} />
              <BoltG x1={src.x} y1={src.y} x2={1620} y2={1100} start={r + 4} dur={26} color={SOL_BOLT} width={16} len={260} f={f} />
            </g>
          );
        })}
        <BoomG x={kill.x} y={kill.y} size={230} at={DOG_KILL} f={f} palette="warm" seed="dogkill" />
        {/* targeting reticle */}
        <g transform={`translate(${lagged.x} ${lagged.y})`} opacity={reticleO}>
          <circle r={locked ? 80 : 110} fill="none" stroke={rc} strokeWidth={5} strokeDasharray={locked ? "0" : "18 12"} />
          <g transform={`rotate(${locked ? f * 3 : 45})`}>
            {[0, 90, 180, 270].map((a) => (
              <path key={a} d="M 100 -24 L 124 0 L 100 24" fill="none" stroke={rc} strokeWidth={7} transform={`rotate(${a})`} strokeLinejoin="round" />
            ))}
          </g>
          <circle r={6} fill={rc} />
        </g>
      </Cockpit>
      <div style={{ position: "absolute", left: 200, top: 130, fontFamily: HUD_FONT, fontWeight: 800, fontSize: 30, color: "#ffffff", opacity: alive ? 0.9 : 0, letterSpacing: 2 }}>
        TARGET · SOLARI INTERCEPTOR
        <div style={{ fontSize: 24, fontWeight: 600, color: locked ? "#FF8FA3" : COV.lime }}>
          {locked ? "◆ LOCKED ◆" : `RANGE ${(1.8 - f / 400).toFixed(2)} km`}
        </div>
      </div>
      {f >= 900 ? (
        <div style={{ position: "absolute", top: 150, width: W, textAlign: "center", fontFamily: TITLE_FONT, fontWeight: 900, fontSize: 56, color: "#FF4F6E", letterSpacing: 5, textShadow: "0 0 24px #FF2050", opacity: 0.6 + 0.4 * Math.sin(f * 0.3) }}>
          ⚠ SUNFORGE CHARGING ⚠
        </div>
      ) : null}
      <Flash at={DOG_KILL} dur={18} peak={0.45} color="#FFE9C2" />
      <Subtitle speaker="PIP" text="Lock acquired!" from={380} to={460} color={COV.yellow} />
      <Subtitle speaker="AYLA" text="Goodnight, sunshine." from={630} to={710} />
      <Subtitle speaker="PIP" text="Splash one! Beautiful shooting." from={780} to={880} color={COV.yellow} />
      <Subtitle speaker="PIP" text="Warning! Their flagship is charging the Sunforge!" from={920} to={1060} color={COV.yellow} />
    </AbsoluteFill>
  );
};

/* ===================== 9. FLAGSHIP DUEL ===================== */

export const Duel: React.FC = () => {
  const f = useCurrentFrame();
  const { chargeEnd, beamEnd } = DUEL;
  const zoom = interpolate(f, [0, 960], [1, 1.1]);
  const beamOn = f >= chargeEnd && f < beamEnd;
  const charge =
    f < chargeEnd ? Math.pow(f / chargeEnd, 1.6) : f < beamEnd ? 1 : interpolate(f, [beamEnd, beamEnd + 80], [1, 0.1], CL);
  const ark = { x: 430, y: 540, s: 0.85 };
  const shieldEdge = ark.x + 430 * ark.s;
  const core = { x: 1500 + 60 * 0.55, y: 540 };
  const shake = shakeAt(f, [{ at: chargeEnd, amp: 30, len: 50 }, { at: beamEnd, amp: 14, len: 30 }]);
  const rumble = beamOn ? { x: Math.sin(f * 2.1) * 6, y: Math.cos(f * 2.9) * 6 } : { x: 0, y: 0 };
  const ramp = beamOn ? Math.min(clamp01((f - chargeEnd) / 8), clamp01((beamEnd - f) / 10)) : 0;
  const bw = (90 + Math.sin(f * 0.8) * 14) * ramp;
  const integrity = Math.round(interpolate(f, [chargeEnd, beamEnd], [100, 12], CL));
  const shieldHit = beamOn ? 0.6 + 0.4 * Math.sin(f * 0.9) : 0;
  const shieldO = f < beamEnd ? 1 : 0.45 + 0.3 * Math.sin(f * 0.9);
  const particles = useMemo(() => Array.from({ length: 46 }, (_, i) => ({ a: random(`dp${i}`) * Math.PI * 2, off: random(`do${i}`) })), []);
  return (
    <AbsoluteFill>
      <Nebula base="#0A0830" blobs={spaceBlobs} opacity={0.6} />
      <Stars count={260} speed={5} seed="duel" />
      <svg width={W} height={H} style={{ position: "absolute" }}>
        <g transform={`translate(${960 + shake.x + rumble.x} ${540 + shake.y + rumble.y}) scale(${zoom}) translate(-960 -540)`}>
          <Place x={ark.x} y={ark.y} scale={ark.s}>
            <HaloArk f={f} shield={shieldO} shieldHit={shieldHit} />
          </Place>
          <Place x={1500} y={540} scale={0.55} sx={-1}>
            <Sunforge f={f} charge={charge} />
          </Place>
          {f < chargeEnd
            ? particles.map((p, i) => {
                const k = (p.off + f * 0.012) % 1;
                const r = 520 * (1 - k);
                return <circle key={i} cx={core.x + Math.cos(p.a) * r} cy={core.y + Math.sin(p.a) * r * 0.8} r={3 + k * 6} fill={i % 2 ? SOL.yellow : SOL.pink} opacity={k} />;
              })
            : null}
          {beamOn ? (
            <g strokeLinecap="round">
              <line x1={core.x} y1={core.y} x2={shieldEdge} y2={core.y} stroke={SOL.pink} strokeWidth={bw * 1.7} opacity={0.3} />
              <line x1={core.x} y1={core.y} x2={shieldEdge} y2={core.y} stroke={SOL.orange} strokeWidth={bw} />
              <line x1={core.x} y1={core.y} x2={shieldEdge} y2={core.y} stroke={SOL.yellow} strokeWidth={bw * 0.6} />
              <line x1={core.x} y1={core.y} x2={shieldEdge} y2={core.y} stroke="#ffffff" strokeWidth={bw * 0.28} />
              {[0, 1, 2].map((k) => {
                const ph = f * 0.4 + k * 2;
                const pts = Array.from({ length: 30 }, (_, j) => {
                  const x = lerp(core.x, shieldEdge, j / 29);
                  return `${x},${core.y + Math.sin(ph + j * 0.7) * bw * 0.9}`;
                }).join(" ");
                return <polyline key={k} points={pts} fill="none" stroke={k === 1 ? "#ffffff" : SOL.amber} strokeWidth={4} opacity={0.6} />;
              })}
              {/* impact splash */}
              <circle cx={shieldEdge} cy={core.y} r={bw * 1.6} fill={SOL.yellow} opacity={0.45} />
              <circle cx={shieldEdge} cy={core.y} r={bw * 0.9} fill="#ffffff" />
              {Array.from({ length: 14 }, (_, k) => {
                const a = Math.PI * 0.5 + (random(`sp${k}${Math.floor(f / 3)}`) - 0.5) * Math.PI * 1.3 + Math.PI * 0.5;
                const len = 80 + random(`sl${k}${Math.floor(f / 3)}`) * 220;
                return (
                  <line key={k} x1={shieldEdge} y1={core.y} x2={shieldEdge + Math.cos(a) * len} y2={core.y + Math.sin(a) * len} stroke={k % 2 ? SOL.yellow : COV.mint} strokeWidth={5} />
                );
              })}
            </g>
          ) : null}
        </g>
      </svg>
      <Flash at={chargeEnd} dur={20} peak={0.6} color="#FFF3D6" />
      <HudText lines={["THE SUNFORGE", "Solari flagship · a weapon that burns stars"]} x={1810} y={90} align="right" delay={40} out={330} accent={SOL.yellow} />
      <HudText lines={["THE HALO ARK", "Covenant flagship · shield generator"]} x={110} y={90} delay={80} out={330} accent={COV.lime} />
      {f >= chargeEnd - 20 ? (
        <div style={{ position: "absolute", left: 110, bottom: 190, fontFamily: HUD_FONT, fontWeight: 800, color: "#fff", fontSize: 30, letterSpacing: 2, opacity: clamp01((f - chargeEnd + 20) / 20) }}>
          SHIELD INTEGRITY <span style={{ color: integrity < 30 ? "#FF4F6E" : COV.lime }}>{integrity}%</span>
          <div style={{ width: 520, height: 18, borderRadius: 9, background: "rgba(255,255,255,0.15)", marginTop: 10 }}>
            <div style={{ width: `${integrity}%`, height: "100%", borderRadius: 9, background: integrity < 30 ? "#FF4F6E" : COV.lime }} />
          </div>
        </div>
      ) : null}
      <Subtitle speaker="ARCHON VOSS" text="Shields won't survive another shot. Ayla, it's on you." from={760} to={940} color={COV.mint} />
    </AbsoluteFill>
  );
};
