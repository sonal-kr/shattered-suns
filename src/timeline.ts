// Shared timeline for the film. Pure data and math only (no React, no Remotion),
// so the soundtrack generator (scripts/make-audio.mts) can import it too and every
// laser, explosion and warp lands on the exact frame where it is drawn.

export const FPS = 60;

export type SceneKey =
  | "cold"
  | "solari"
  | "azure"
  | "map"
  | "pilot"
  | "warp"
  | "battle"
  | "dogfight"
  | "duel"
  | "fall"
  | "climax"
  | "after"
  | "end";

const ORDER: [SceneKey, number][] = [
  ["cold", 600], //      0 - 10 s   cold open
  ["solari", 840], //   10 - 24 s   the Solari Dominion
  ["azure", 840], //    24 - 38 s   the Azure Covenant
  ["map", 720], //      38 - 50 s   both claim Kepler's Crown
  ["pilot", 840], //    50 - 64 s   Cmdr. Ayla Ren
  ["warp", 720], //     64 - 76 s   Solari fleet arrives
  ["battle", 1440], //  76 - 100 s  fleets clash
  ["dogfight", 1080], // 100 - 118 s cockpit dogfight
  ["duel", 960], //    118 - 134 s  Sunforge vs Halo Ark
  ["fall", 840], //    134 - 148 s  Ayla ejects
  ["climax", 960], //  148 - 164 s  Sunforge destroyed
  ["after", 600], //   164 - 174 s  aftermath
  ["end", 360], //     174 - 180 s  end title
];

export const SCENES = (() => {
  const out = {} as Record<SceneKey, { from: number; dur: number }>;
  let at = 0;
  for (const [k, d] of ORDER) {
    out[k] = { from: at, dur: d };
    at += d;
  }
  return out;
})();

export const TOTAL_FRAMES = ORDER.reduce((a, [, d]) => a + d, 0); // 10800 = 180 s

/* ---------------- deterministic PRNG ---------------- */

export const rng = (seed: number) => {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};

/* ---------------- BATTLE (scene-local frames) ---------------- */

export const BATTLE_WORLD_W = 2400;
export const battleCamX = (f: number) => -480 * Math.min(Math.max(f / 1440, 0), 1);

export type Side = "cov" | "sol";

export type Fighter = {
  side: Side;
  i: number;
  x0: number;
  v: number;
  y0: number;
  amp: number;
  w: number;
  ph: number;
  dies: number | null;
};

export const COV_CRUISERS = [
  { x: 380, y: 300, s: 0.8 },
  { x: 230, y: 640, s: 1 },
  { x: 560, y: 900, s: 0.7 },
];
export const SOL_CRUISERS = [
  { x: 2040, y: 270, s: 0.8 },
  { x: 2190, y: 600, s: 1 },
  { x: 1960, y: 880, s: 0.7 },
];
export const COV_CRUISER_DIES = { index: 1, at: 900 };
export const SOL_CRUISER_DIES = { index: 1, at: 1180 };

export const FIGHTERS: Fighter[] = (() => {
  const r = rng(42);
  const list: Fighter[] = [];
  (["cov", "sol"] as Side[]).forEach((side) => {
    for (let i = 0; i < 16; i++) {
      list.push({
        side,
        i,
        x0: r() * 2600,
        v: 4 + r() * 3,
        y0: 140 + r() * 800,
        amp: 30 + r() * 90,
        w: 0.012 + r() * 0.02,
        ph: r() * Math.PI * 2,
        dies: null,
      });
    }
  });
  // 12 fighters are shot down during the battle
  const victims = [3, 20, 7, 25, 11, 17, 29, 1, 22, 14, 27, 9];
  victims.forEach((idx, k) => {
    list[idx].dies = 180 + k * 95 + Math.floor(r() * 40);
  });
  return list;
})();

export const fighterPos = (fi: Fighter, f: number) => {
  const travel = (fi.x0 + fi.v * f) % 2800;
  const x = fi.side === "cov" ? travel - 200 : BATTLE_WORLD_W + 200 - travel;
  const y = fi.y0 + fi.amp * Math.sin(fi.w * f + fi.ph);
  const dx = fi.side === "cov" ? fi.v : -fi.v;
  const dy = fi.amp * fi.w * Math.cos(fi.w * f + fi.ph);
  return { x, y, angle: (Math.atan2(dy, dx) * 180) / Math.PI };
};

export type Bolt = {
  side: Side;
  start: number;
  dur: number;
  x1: number;
  y1: number;
  x2: number;
  y2: number;
};

export type Boom = { at: number; x: number; y: number; size: number; side: Side };

export const BATTLE_BOLTS: Bolt[] = (() => {
  const r = rng(7);
  const bolts: Bolt[] = [];
  for (let k = 0; k < 110; k++) {
    const side: Side = r() < 0.5 ? "cov" : "sol";
    const src = (side === "cov" ? COV_CRUISERS : SOL_CRUISERS)[Math.floor(r() * 3)];
    const dst = (side === "cov" ? SOL_CRUISERS : COV_CRUISERS)[Math.floor(r() * 3)];
    bolts.push({
      side,
      start: 20 + k * 12 + Math.floor(r() * 8),
      dur: 42,
      x1: src.x + (side === "cov" ? 120 : -120),
      y1: src.y + (r() - 0.5) * 60,
      x2: dst.x + (r() - 0.5) * 500,
      y2: dst.y + (r() - 0.5) * 300,
    });
  }
  // a killing shot for every fighter that dies
  for (const fi of FIGHTERS) {
    if (fi.dies === null) continue;
    const shooterSide: Side = fi.side === "cov" ? "sol" : "cov";
    const src = (shooterSide === "cov" ? COV_CRUISERS : SOL_CRUISERS)[fi.i % 3];
    const p = fighterPos(fi, fi.dies);
    bolts.push({ side: shooterSide, start: fi.dies - 28, dur: 28, x1: src.x, y1: src.y, x2: p.x, y2: p.y });
  }
  return bolts.sort((a, b) => a.start - b.start);
})();

export const BATTLE_BOOMS: Boom[] = (() => {
  const booms: Boom[] = [];
  for (const fi of FIGHTERS) {
    if (fi.dies === null) continue;
    const p = fighterPos(fi, fi.dies);
    booms.push({ at: fi.dies, x: p.x, y: p.y, size: 70, side: fi.side });
  }
  // hull hits on cruisers
  const hits: [Side, number, number][] = [
    ["cov", 0, 330],
    ["sol", 0, 470],
    ["cov", 1, 760],
    ["cov", 1, 840],
    ["sol", 1, 1010],
    ["sol", 1, 1100],
    ["sol", 2, 1300],
    ["cov", 2, 1360],
  ];
  const r = rng(99);
  for (const [side, idx, at] of hits) {
    const c = (side === "cov" ? COV_CRUISERS : SOL_CRUISERS)[idx];
    booms.push({ at, x: c.x + (r() - 0.5) * 160, y: c.y + (r() - 0.5) * 50, size: 60, side });
  }
  const cd = COV_CRUISERS[COV_CRUISER_DIES.index];
  booms.push({ at: COV_CRUISER_DIES.at, x: cd.x, y: cd.y, size: 260, side: "cov" });
  const sd = SOL_CRUISERS[SOL_CRUISER_DIES.index];
  booms.push({ at: SOL_CRUISER_DIES.at, x: sd.x, y: sd.y, size: 260, side: "sol" });
  return booms.sort((a, b) => a.at - b.at);
})();

/* ---------------- WARP ARRIVAL ---------------- */

export const WARP_IN = [
  { at: 120, x: 1500, y: 300, s: 0.7, kind: "cruiser" },
  { at: 145, x: 1700, y: 560, s: 1, kind: "cruiser" },
  { at: 165, x: 1350, y: 760, s: 0.6, kind: "cruiser" },
  { at: 185, x: 1200, y: 200, s: 0.8, kind: "fighter" },
  { at: 200, x: 1250, y: 470, s: 0.9, kind: "fighter" },
  { at: 215, x: 1150, y: 640, s: 0.8, kind: "fighter" },
  { at: 230, x: 1450, y: 920, s: 0.9, kind: "fighter" },
  { at: 250, x: 1800, y: 860, s: 0.8, kind: "fighter" },
] as const;

/* ---------------- DOGFIGHT ---------------- */

export const DOG_KILL = 720;
export const dogEnemyPos = (f: number) => {
  const t = f / FPS;
  return {
    x: 960 + Math.sin(t * 1.3) * 270,
    y: 470 + Math.sin(t * 0.9 + 1) * 120,
    angle: Math.sin(t * 1.3 + 0.6) * 28,
  };
};
export const DOG_SHOTS: number[] = [120, 260, 400, 560, 660, 696].flatMap((b) => [b, b + 8, b + 16]);
export const DOG_RETURN: number[] = [200, 340, 480, 610];

/* ---------------- DUEL ---------------- */

export const DUEL = { chargeEnd: 360, beamEnd: 720 };

/* ---------------- FALL ---------------- */

export const FALL = { swoop: 560, catch: 640 };

/* ---------------- CLIMAX ---------------- */

export const CLIMAX = {
  shots: [420, 434],
  crack: 470,
  chain: [
    { at: 520, x: 1260, y: 470 },
    { at: 545, x: 700, y: 610 },
    { at: 565, x: 1480, y: 690 },
    { at: 585, x: 420, y: 430 },
    { at: 600, x: 1650, y: 420 },
    { at: 615, x: 980, y: 760 },
    { at: 630, x: 560, y: 800 },
    { at: 645, x: 1320, y: 300 },
  ],
  mega: 660,
  turretShots: Array.from({ length: 26 }, (_, k) => 50 + k * 14),
};

/* ---------------- AFTERMATH ---------------- */

export const WARP_OUT = [150, 220, 300, 360];

/* ---------------- SOUND EFFECT CUE LIST ---------------- */

export type SfxType =
  | "laserCov"
  | "laserSol"
  | "boom"
  | "bigBoom"
  | "megaBoom"
  | "warp"
  | "warpOut"
  | "alarm"
  | "charge"
  | "beam"
  | "shieldHit"
  | "whoosh"
  | "wind"
  | "blip"
  | "radio"
  | "clank"
  | "hit"
  | "riser"
  | "titleHit";

export type Sfx = { t: number; type: SfxType; pan: number; vol: number; dur?: number };

const panOf = (screenX: number) => Math.max(-1, Math.min(1, (screenX - 960) / 960));

export const buildSfx = (): Sfx[] => {
  const S = SCENES;
  const out: Sfx[] = [];
  const at = (scene: SceneKey, f: number) => (S[scene].from + f) / FPS;
  const add = (scene: SceneKey, f: number, type: SfxType, pan = 0, vol = 1, dur?: number) =>
    out.push({ t: at(scene, f), type, pan, vol, dur });

  // cold open
  add("cold", 40, "blip", 0, 0.5);
  add("cold", 200, "titleHit", 0, 0.7);
  add("cold", 300, "titleHit", 0, 0.8);
  add("cold", 520, "riser", 0, 0.6, 1.4);
  // solari
  add("solari", 0, "whoosh", -0.3, 0.7, 1.5);
  add("solari", 60, "blip", -0.5, 0.6);
  add("solari", 260, "whoosh", 0.2, 0.6, 2.5);
  add("solari", 450, "blip", -0.5, 0.5);
  add("solari", 470, "whoosh", 0.5, 0.5, 2);
  // azure
  add("azure", 0, "whoosh", 0.3, 0.6, 1.5);
  add("azure", 60, "blip", -0.5, 0.6);
  add("azure", 380, "whoosh", -0.6, 0.5, 2.5);
  add("azure", 450, "blip", -0.5, 0.5);
  // map
  add("map", 30, "blip", 0, 0.6);
  add("map", 120, "whoosh", -0.7, 0.5, 2);
  add("map", 140, "whoosh", 0.7, 0.5, 2);
  add("map", 420, "alarm", 0, 0.5);
  add("map", 540, "riser", 0, 0.7, 1.4);
  add("map", 600, "titleHit", 0, 1);
  // pilot
  add("pilot", 0, "whoosh", 0.4, 0.7, 2);
  add("pilot", 120, "blip", 0.5, 0.5);
  add("pilot", 500, "radio", 0, 0.7);
  // warp arrival
  add("warp", 40, "riser", 0.3, 0.6, 1.4);
  for (const w of WARP_IN) add("warp", w.at, "warp", panOf(w.x), w.kind === "cruiser" ? 1 : 0.6);
  add("warp", 360, "alarm", 0, 0.7);
  add("warp", 420, "alarm", 0, 0.6);
  add("warp", 400, "radio", 0, 0.6);
  add("warp", 600, "radio", 0, 0.6);
  // battle
  for (const b of BATTLE_BOLTS) {
    const sx = b.x1 + battleCamX(b.start);
    add("battle", b.start, b.side === "cov" ? "laserCov" : "laserSol", panOf(sx) * 0.8, 0.45);
  }
  for (const b of BATTLE_BOOMS) {
    const sx = b.x + battleCamX(b.at);
    add("battle", b.at, b.size > 200 ? "bigBoom" : "boom", panOf(sx) * 0.8, b.size > 200 ? 1 : 0.55);
  }
  add("battle", 60, "blip", -0.5, 0.5);
  // dogfight
  add("dogfight", 0, "whoosh", 0, 0.8, 2);
  DOG_SHOTS.forEach((f, k) => add("dogfight", f, "laserCov", k % 2 ? 0.5 : -0.5, 0.6));
  DOG_RETURN.forEach((f) => {
    add("dogfight", f, "laserSol", 0, 0.5);
    add("dogfight", f + 26, "whoosh", 0.3, 0.4, 0.6);
  });
  add("dogfight", 380, "blip", 0, 0.6);
  add("dogfight", 400, "blip", 0, 0.6);
  add("dogfight", DOG_KILL, "bigBoom", 0, 0.8);
  add("dogfight", 780, "radio", 0, 0.6);
  add("dogfight", 900, "alarm", 0, 0.7);
  add("dogfight", 960, "alarm", 0, 0.7);
  // duel
  add("duel", 20, "charge", 0.4, 0.8, DUEL.chargeEnd / FPS);
  add("duel", DUEL.chargeEnd, "beam", 0, 1, (DUEL.beamEnd - DUEL.chargeEnd) / FPS);
  add("duel", DUEL.chargeEnd + 4, "shieldHit", -0.4, 1);
  add("duel", DUEL.chargeEnd + 180, "shieldHit", -0.4, 0.7);
  add("duel", DUEL.beamEnd, "hit", 0, 0.8);
  add("duel", 780, "alarm", -0.4, 0.5);
  // fall
  add("fall", 0, "bigBoom", 0, 0.5);
  add("fall", 10, "wind", 0, 0.9, 13.5);
  add("fall", 120, "blip", 0.6, 0.5);
  add("fall", FALL.swoop, "whoosh", -0.6, 1, 1.5);
  add("fall", FALL.catch, "clank", 0, 0.9);
  add("fall", 680, "radio", 0, 0.6);
  add("fall", 700, "whoosh", 0.4, 0.8, 1.5);
  // climax
  add("climax", 0, "whoosh", -0.5, 0.8, 1.5);
  CLIMAX.turretShots.forEach((f, k) => add("climax", f, "laserSol", k % 2 ? 0.6 : -0.2, 0.4));
  add("climax", 300, "radio", 0, 0.6);
  CLIMAX.shots.forEach((f) => add("climax", f, "laserCov", -0.2, 0.9));
  add("climax", CLIMAX.crack, "hit", 0, 0.9);
  CLIMAX.chain.forEach((c) => add("climax", c.at, "boom", panOf(c.x), 0.8));
  add("climax", 540, "riser", 0, 0.8, 2);
  add("climax", CLIMAX.mega, "megaBoom", 0, 1);
  // aftermath
  WARP_OUT.forEach((f, k) => add("after", f, "warpOut", k % 2 ? 0.5 : -0.3, 0.6));
  add("after", 120, "blip", 0, 0.4);
  // end
  add("end", 0, "titleHit", 0, 1);
  add("end", 180, "blip", 0, 0.5);

  return out.sort((a, b) => a.t - b.t);
};
