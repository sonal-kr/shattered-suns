// Synthesizes the whole soundtrack (score + sound effects) from code.
// No samples are downloaded: every sound is generated here, and every effect is
// placed using the same cue list the video uses (src/timeline.ts), so they stay in sync.
//
// Usage: node scripts/make-audio.mts [out.wav]

import { mkdirSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";
import { TOTAL_FRAMES, FPS, buildSfx, rng } from "../src/timeline.ts";

const SR = 44100;
const DUR = TOTAL_FRAMES / FPS;
const N = Math.ceil(SR * DUR);
const outPath = process.argv[2] ?? "public/soundtrack.wav";

const L = new Float32Array(N);
const R = new Float32Array(N);
const sendL = new Float32Array(N); // reverb send
const sendR = new Float32Array(N);

const rand = rng(1234);
const noise = () => rand() * 2 - 1;
const TAU = Math.PI * 2;
const midi = (m: number) => 440 * Math.pow(2, (m - 69) / 12);

const put = (i: number, v: number, pan: number, send: number) => {
  if (i < 0 || i >= N) return;
  const gl = Math.cos(((pan + 1) * Math.PI) / 4);
  const gr = Math.sin(((pan + 1) * Math.PI) / 4);
  L[i] += v * gl;
  R[i] += v * gr;
  sendL[i] += v * gl * send;
  sendR[i] += v * gr * send;
};

/* ======================= SOUND EFFECTS ======================= */

const laser = (t: number, pan: number, vol: number, warm: boolean) => {
  const dur = warm ? 0.26 : 0.2;
  const f0 = warm ? 1300 : 2200;
  const f1 = warm ? 180 : 420;
  const s0 = Math.floor(t * SR);
  let ph = 0;
  for (let k = 0; k < dur * SR; k++) {
    const x = k / SR;
    const fr = f0 * Math.pow(f1 / f0, x / dur);
    ph += fr / SR;
    const sq = Math.sin(TAU * ph) > 0 ? 1 : -1;
    const v = (0.45 * sq + 0.55 * Math.sin(TAU * ph * 1.5)) * Math.exp(-x * (warm ? 11 : 15));
    put(s0 + k, v * 0.32 * vol, pan, 0.25);
  }
};

const explosion = (t: number, pan: number, vol: number, size: number) => {
  const dur = 1.2 + size * 2.8;
  const s0 = Math.floor(t * SR);
  let lp = 0;
  let lp2 = 0;
  let ph = 0;
  for (let k = 0; k < dur * SR; k++) {
    const x = k / SR;
    const cutoff = 4200 * Math.exp(-x * (2.2 / size)) + 120;
    const a = 1 - Math.exp((-TAU * cutoff) / SR);
    lp += a * (noise() - lp);
    lp2 += a * (lp - lp2);
    const env = Math.min(1, x / 0.004) * Math.exp(-x * (2.4 / size));
    const subF = 70 * Math.exp(-x * 2) + 28;
    ph += subF / SR;
    const sub = Math.sin(TAU * ph) * Math.exp(-x * (3.5 / size)) * 1.3;
    const crackle = rand() < 0.0015 * Math.exp(-x * 2) ? noise() * 0.8 : 0;
    put(s0 + k, (lp2 * 2.2 * env + sub * Math.min(1, x / 0.01) + crackle) * 0.5 * vol, pan, 0.45);
  }
};

const warp = (t: number, pan: number, vol: number) => {
  const pre = 0.75;
  const s0 = Math.floor((t - pre) * SR);
  let lp = 0;
  for (let k = 0; k < pre * SR; k++) {
    const x = k / SR;
    const cutoff = 200 + Math.pow(x / pre, 2) * 7000;
    const a = 1 - Math.exp((-TAU * cutoff) / SR);
    lp += a * (noise() - lp);
    put(s0 + k, lp * Math.pow(x / pre, 2) * 0.55 * vol, pan, 0.4);
  }
  explosion(t, pan, vol * 0.7, 0.35);
  // tonal "thoom"
  const s1 = Math.floor(t * SR);
  let ph = 0;
  for (let k = 0; k < 0.9 * SR; k++) {
    const x = k / SR;
    ph += (180 * Math.exp(-x * 5) + 45) / SR;
    put(s1 + k, Math.sin(TAU * ph) * Math.exp(-x * 4) * 0.55 * vol, pan, 0.3);
  }
};

const warpOut = (t: number, pan: number, vol: number) => {
  const s0 = Math.floor(t * SR);
  let ph = 0;
  for (let k = 0; k < 0.7 * SR; k++) {
    const x = k / SR;
    ph += (200 + x * x * 5000) / SR;
    put(s0 + k, (Math.sin(TAU * ph) * 0.5 + noise() * 0.2) * Math.exp(-x * 4) * 0.4 * vol, pan + x, 0.5);
  }
};

const alarm = (t: number, pan: number, vol: number) => {
  for (let b = 0; b < 4; b++) {
    const fr = b % 2 ? 660 : 880;
    const s0 = Math.floor((t + b * 0.22) * SR);
    for (let k = 0; k < 0.19 * SR; k++) {
      const x = k / SR;
      const env = Math.min(1, x / 0.01) * Math.min(1, (0.19 - x) / 0.02);
      const v = Math.sin(TAU * fr * x) * 0.6 + Math.sin(TAU * fr * 2 * x) * 0.2;
      put(s0 + k, v * env * 0.22 * vol, pan, 0.2);
    }
  }
};

const charge = (t: number, pan: number, vol: number, dur: number) => {
  const s0 = Math.floor(t * SR);
  let ph = 0;
  let ph2 = 0;
  for (let k = 0; k < dur * SR; k++) {
    const x = k / SR;
    const p = x / dur;
    const fr = 70 * Math.pow(18, p);
    ph += fr / SR;
    ph2 += (fr * 1.505) / SR;
    const trem = 0.7 + 0.3 * Math.sin(TAU * (3 + p * 22) * x);
    const v = (Math.sin(TAU * ph) + 0.5 * Math.sin(TAU * ph2) + noise() * 0.15 * p) * trem * Math.pow(p, 1.3);
    put(s0 + k, v * 0.32 * vol, pan, 0.35);
  }
};

const beam = (t: number, pan: number, vol: number, dur: number) => {
  const s0 = Math.floor(t * SR);
  let lp = 0;
  for (let k = 0; k < (dur + 0.8) * SR; k++) {
    const x = k / SR;
    const env = Math.min(1, x / 0.05) * (x > dur ? Math.exp(-(x - dur) * 6) : 1);
    const saw = ((55 * x) % 1) * 2 - 1;
    const saw2 = ((110.7 * x) % 1) * 2 - 1;
    lp += 0.08 * (noise() - lp);
    const flick = 0.85 + 0.15 * Math.sin(TAU * 13 * x);
    const v = Math.tanh((saw * 0.6 + saw2 * 0.4 + lp * 2.5) * 1.8) * flick;
    put(s0 + k, v * env * 0.3 * vol, pan, 0.3);
  }
};

const shieldHit = (t: number, pan: number, vol: number) => {
  const s0 = Math.floor(t * SR);
  const parts = [523, 784, 1046, 1567, 2093];
  for (let k = 0; k < 2.5 * SR; k++) {
    const x = k / SR;
    let v = 0;
    parts.forEach((p, i) => (v += Math.sin(TAU * p * x * (1 + 0.002 * Math.sin(TAU * 6 * x))) * Math.exp(-x * (1.2 + i * 0.6)) / (i + 1)));
    put(s0 + k, v * 0.35 * vol, pan, 0.6);
  }
  explosion(t, pan, vol * 0.5, 0.4);
};

const whoosh = (t: number, pan: number, vol: number, dur: number) => {
  const s0 = Math.floor(t * SR);
  let lp1 = 0;
  let lp2 = 0;
  for (let k = 0; k < dur * SR; k++) {
    const x = k / SR;
    const p = x / dur;
    const env = Math.sin(Math.PI * p) ** 2;
    const c = 300 + Math.sin(Math.PI * p) * 2500;
    const a = 1 - Math.exp((-TAU * c) / SR);
    lp1 += a * (noise() - lp1);
    lp2 += (a * 0.3) * (lp1 - lp2);
    put(s0 + k, (lp1 - lp2) * env * 0.9 * vol, pan * (1 - 2 * p), 0.3);
  }
};

const wind = (t: number, pan: number, vol: number, dur: number) => {
  const s0 = Math.floor(t * SR);
  let lp = 0;
  let lpR = 0;
  for (let k = 0; k < dur * SR; k++) {
    const x = k / SR;
    const env = Math.min(1, x / 1.2) * Math.min(1, (dur - x) / 1.5);
    const c = 380 + 260 * Math.sin(TAU * 0.23 * x) + 140 * Math.sin(TAU * 0.71 * x);
    const a = 1 - Math.exp((-TAU * c) / SR);
    lp += a * (noise() - lp);
    lpR += a * (noise() - lpR);
    const v = env * 0.9 * vol;
    if (s0 + k < N) {
      L[s0 + k] += lp * v;
      R[s0 + k] += lpR * v;
    }
  }
};

const blip = (t: number, pan: number, vol: number) => {
  const s0 = Math.floor(t * SR);
  for (const [off, fr] of [[0, 1760], [0.07, 2349]] as const) {
    for (let k = 0; k < 0.06 * SR; k++) {
      const x = k / SR;
      put(s0 + Math.floor(off * SR) + k, Math.sin(TAU * fr * x) * Math.exp(-x * 50) * 0.18 * vol, pan, 0.3);
    }
  }
};

const radio = (t: number, pan: number, vol: number) => {
  const s0 = Math.floor(t * SR);
  let hp = 0;
  let prev = 0;
  for (let k = 0; k < 0.28 * SR; k++) {
    const x = k / SR;
    const n = noise();
    hp = 0.9 * (hp + n - prev);
    prev = n;
    put(s0 + k, hp * Math.exp(-x * 14) * 0.25 * vol, pan, 0.1);
  }
  blip(t + 0.05, pan, vol * 0.7);
};

const clank = (t: number, pan: number, vol: number) => {
  const s0 = Math.floor(t * SR);
  const parts = [311, 723, 1187, 1789, 2633];
  for (let k = 0; k < 1.2 * SR; k++) {
    const x = k / SR;
    let v = 0;
    parts.forEach((p, i) => (v += Math.sin(TAU * p * x) * Math.exp(-x * (4 + i * 2))));
    v += x < 0.01 ? noise() : 0;
    put(s0 + k, v * 0.22 * vol, pan, 0.4);
  }
};

const hit = (t: number, pan: number, vol: number) => {
  // cinematic impact: deep boom + noise burst
  const s0 = Math.floor(t * SR);
  let ph = 0;
  let lp = 0;
  for (let k = 0; k < 2.6 * SR; k++) {
    const x = k / SR;
    ph += (90 * Math.exp(-x * 6) + 38) / SR;
    lp += 0.12 * (noise() - lp);
    const v = Math.sin(TAU * ph) * Math.exp(-x * 1.6) * 1.1 + lp * 2 * Math.exp(-x * 6);
    put(s0 + k, v * 0.5 * vol, pan, 0.6);
  }
};

const riser = (t: number, pan: number, vol: number, dur: number) => {
  const s0 = Math.floor(t * SR);
  let lp = 0;
  let ph = 0;
  for (let k = 0; k < dur * SR; k++) {
    const x = k / SR;
    const p = x / dur;
    const c = 300 + p * p * 9000;
    const a = 1 - Math.exp((-TAU * c) / SR);
    lp += a * (noise() - lp);
    ph += (200 * Math.pow(6, p)) / SR;
    put(s0 + k, (lp * 0.7 + Math.sin(TAU * ph) * 0.25) * p * p * 0.45 * vol, pan, 0.5);
  }
};

const runSfx = () => {
  for (const e of buildSfx()) {
    switch (e.type) {
      case "laserCov":
        laser(e.t, e.pan, e.vol, false);
        break;
      case "laserSol":
        laser(e.t, e.pan, e.vol, true);
        break;
      case "boom":
        explosion(e.t, e.pan, e.vol, 0.6);
        break;
      case "bigBoom":
        explosion(e.t, e.pan, e.vol, 1.3);
        hit(e.t, e.pan, e.vol * 0.6);
        break;
      case "megaBoom":
        explosion(e.t, -0.3, e.vol * 1.2, 2.4);
        explosion(e.t + 0.03, 0.3, e.vol * 1.2, 2.4);
        hit(e.t, 0, e.vol * 1.2);
        break;
      case "warp":
        warp(e.t, e.pan, e.vol);
        break;
      case "warpOut":
        warpOut(e.t, e.pan, e.vol);
        break;
      case "alarm":
        alarm(e.t, e.pan, e.vol);
        break;
      case "charge":
        charge(e.t, e.pan, e.vol, e.dur ?? 5);
        break;
      case "beam":
        beam(e.t, e.pan, e.vol, e.dur ?? 5);
        break;
      case "shieldHit":
        shieldHit(e.t, e.pan, e.vol);
        break;
      case "whoosh":
        whoosh(e.t, e.pan, e.vol, e.dur ?? 1.5);
        break;
      case "wind":
        wind(e.t, e.pan, e.vol, e.dur ?? 10);
        break;
      case "blip":
        blip(e.t, e.pan, e.vol);
        break;
      case "radio":
        radio(e.t, e.pan, e.vol);
        break;
      case "clank":
        clank(e.t, e.pan, e.vol);
        break;
      case "hit":
      case "titleHit":
        hit(e.t, e.pan, e.vol);
        break;
      case "riser":
        riser(e.t, e.pan, e.vol, e.dur ?? 1.5);
        break;
    }
  }
};

/* ======================= SCORE ======================= */

const BPM = 100;
const BEAT = 60 / BPM;

// a pad voice: detuned saws through a one-pole low-pass, slow attack/release
const pad = (t0: number, t1: number, notes: number[], vol: number, cutoff = 1100, pan = 0) => {
  const s0 = Math.floor(t0 * SR);
  const len = (t1 - t0 + 1.6) * SR;
  const a = 1 - Math.exp((-TAU * cutoff) / SR);
  notes.forEach((m, ni) => {
    const fr = midi(m);
    let lp = 0;
    const p = pan + (ni % 2 ? 0.35 : -0.35);
    for (let k = 0; k < len; k++) {
      const x = k / SR;
      const env = Math.min(1, x / 1.2) * (x > t1 - t0 ? Math.exp(-(x - (t1 - t0)) * 2.5) : 1);
      const s1 = ((fr * 1.003 * x) % 1) * 2 - 1;
      const s2 = ((fr * 0.997 * x + 0.3) % 1) * 2 - 1;
      lp += a * ((s1 + s2) * 0.5 - lp);
      put(s0 + k, lp * env * vol, p, 0.5);
    }
  });
};

const bass = (t0: number, t1: number, m: number, vol: number) => {
  const s0 = Math.floor(t0 * SR);
  const fr = midi(m);
  let lp = 0;
  for (let k = 0; k < (t1 - t0 + 0.3) * SR; k++) {
    const x = k / SR;
    const env = Math.min(1, x / 0.02) * (x > t1 - t0 ? Math.exp(-(x - (t1 - t0)) * 12) : 1);
    const saw = ((fr * x) % 1) * 2 - 1;
    lp += 0.03 * (saw - lp);
    put(s0 + k, (Math.sin(TAU * fr * x) * 0.7 + lp * 0.8) * env * vol, 0, 0.05);
  }
};

const pluck = (t: number, m: number, vol: number, pan: number) => {
  const s0 = Math.floor(t * SR);
  const fr = midi(m);
  for (let k = 0; k < 0.6 * SR; k++) {
    const x = k / SR;
    const v = (Math.sin(TAU * fr * x) + 0.3 * Math.sin(TAU * fr * 2 * x) * Math.exp(-x * 8)) * Math.exp(-x * 6);
    put(s0 + k, v * vol, pan, 0.6);
  }
};

const bell = (t: number, m: number, vol: number, pan: number) => {
  const s0 = Math.floor(t * SR);
  const fr = midi(m);
  for (let k = 0; k < 3 * SR; k++) {
    const x = k / SR;
    const v = Math.sin(TAU * fr * x) * Math.exp(-x * 1.4) + 0.4 * Math.sin(TAU * fr * 2.76 * x) * Math.exp(-x * 3);
    put(s0 + k, v * vol, pan, 0.8);
  }
};

// brass-like swell: saw stack with a rising filter envelope
const brass = (t0: number, dur: number, notes: number[], vol: number) => {
  const s0 = Math.floor(t0 * SR);
  notes.forEach((m, ni) => {
    const fr = midi(m);
    let lp = 0;
    for (let k = 0; k < (dur + 1) * SR; k++) {
      const x = k / SR;
      const env = Math.min(1, x / 0.35) * (x > dur ? Math.exp(-(x - dur) * 4) : 1);
      const c = 400 + 2600 * Math.min(1, x / 0.6) * (x > dur ? Math.exp(-(x - dur) * 3) : 1);
      const a = 1 - Math.exp((-TAU * c) / SR);
      const vib = 1 + 0.004 * Math.sin(TAU * 5 * x) * Math.min(1, x);
      const s = ((fr * vib * x) % 1) * 2 - 1;
      const s2 = ((fr * 1.004 * x + 0.5) % 1) * 2 - 1;
      lp += a * ((s + s2) * 0.5 - lp);
      put(s0 + k, lp * env * vol, ni % 2 ? 0.3 : -0.3, 0.5);
    }
  });
};

const kick = (t: number, vol: number) => {
  const s0 = Math.floor(t * SR);
  let ph = 0;
  for (let k = 0; k < 0.45 * SR; k++) {
    const x = k / SR;
    ph += (150 * Math.exp(-x * 30) + 45) / SR;
    put(s0 + k, Math.sin(TAU * ph) * Math.exp(-x * 7) * vol, 0, 0.05);
  }
};

const snare = (t: number, vol: number) => {
  const s0 = Math.floor(t * SR);
  let hp = 0;
  let prev = 0;
  for (let k = 0; k < 0.3 * SR; k++) {
    const x = k / SR;
    const n = noise();
    hp = 0.7 * (hp + n - prev);
    prev = n;
    const v = hp * Math.exp(-x * 16) * 0.8 + Math.sin(TAU * 190 * x) * Math.exp(-x * 25) * 0.5;
    put(s0 + k, v * vol, 0.05, 0.35);
  }
};

const hat = (t: number, vol: number, pan: number) => {
  const s0 = Math.floor(t * SR);
  let hp = 0;
  let prev = 0;
  for (let k = 0; k < 0.06 * SR; k++) {
    const x = k / SR;
    const n = noise();
    hp = 0.4 * (hp + n - prev);
    prev = n;
    put(s0 + k, hp * Math.exp(-x * 70) * vol, pan, 0.1);
  }
};

const tom = (t: number, vol: number, base = 90) => {
  const s0 = Math.floor(t * SR);
  let ph = 0;
  for (let k = 0; k < 0.9 * SR; k++) {
    const x = k / SR;
    ph += (base * 1.6 * Math.exp(-x * 9) + base) / SR;
    const v = Math.sin(TAU * ph) * Math.exp(-x * 4.5) + noise() * 0.15 * Math.exp(-x * 30);
    put(s0 + k, v * vol, 0, 0.45);
  }
};

// Chords in D minor (midi numbers)
const Dm = [50, 53, 57, 62];
const Bb = [46, 53, 58, 62];
const F = [48, 53, 57, 60];
const C = [48, 52, 55, 60];
const Gm = [43, 50, 55, 58];
const A = [45, 52, 57, 61];
const prog = [Dm, Bb, F, C];

const chordSection = (t0: number, t1: number, chords: number[][], barLen: number, vol: number, cutoff: number, withBass = true) => {
  let t = t0;
  let i = 0;
  while (t < t1 - 0.01) {
    const end = Math.min(t1, t + barLen);
    const ch = chords[i % chords.length];
    pad(t, end, ch, vol, cutoff);
    if (withBass) bass(t, end, ch[0] - 12, vol * 1.6);
    t = end;
    i++;
  }
};

const drums = (t0: number, t1: number, style: "full" | "toms" | "pulse", vol: number) => {
  const beats = Math.floor((t1 - t0) / BEAT);
  for (let b = 0; b < beats; b++) {
    const t = t0 + b * BEAT;
    const inBar = b % 4;
    if (style === "pulse") {
      if (inBar === 0 || inBar === 2) kick(t, vol * 0.7);
      continue;
    }
    if (style === "toms") {
      if (inBar === 0) tom(t, vol, 70);
      if (inBar === 2) tom(t, vol * 0.8, 85);
      if (b % 16 === 14) {
        tom(t + BEAT * 0.5, vol * 0.7, 110);
        tom(t + BEAT * 0.75, vol * 0.7, 100);
      }
      continue;
    }
    if (inBar === 0 || inBar === 2) kick(t, vol);
    if (inBar === 2 && b % 8 === 6) kick(t + BEAT * 0.5, vol * 0.8);
    if (inBar === 1 || inBar === 3) snare(t, vol * 0.75);
    hat(t, vol * 0.4, -0.3);
    hat(t + BEAT / 2, vol * 0.3, 0.3);
    if (b % 16 === 12) {
      for (let r = 0; r < 4; r++) tom(t + r * (BEAT / 2), vol * 0.75, 120 - r * 14);
    }
  }
};

const score = () => {
  // 0-10 cold open: drone + sparse bells
  pad(0.5, 10, [38, 45, 50], 0.05, 500);
  [1.5, 4, 6.5, 8.5].forEach((t, i) => bell(t, [74, 77, 81, 76][i], 0.06, i % 2 ? 0.5 : -0.5));
  // 10-24 Solari: brass call, warm minor pad, slow toms
  brass(10.2, 3, [50, 57, 62], 0.06);
  chordSection(10, 24, [Dm, Bb], 3.5, 0.05, 900);
  drums(16, 24, "toms", 0.4);
  brass(17.4, 2.5, [53, 58, 62], 0.05);
  // 24-38 Covenant: brighter chords, plucked arpeggio
  chordSection(24, 38, [F, C, Bb, C], 3.5, 0.05, 1500);
  {
    const notes = [65, 69, 72, 77, 72, 69];
    for (let k = 0, t = 24.5; t < 37.5; k++, t += BEAT / 2) pluck(t, notes[k % notes.length] + (Math.floor(k / 12) % 2 ? -1 : 0), 0.07, k % 2 ? 0.4 : -0.4);
  }
  // 38-50 map: tension
  chordSection(38, 50, [Gm, A], 3, 0.05, 1000);
  for (let t = 38; t < 49.5; t += BEAT / 2) hat(t, 0.12, 0.4);
  drums(44, 50, "toms", 0.45);
  // 50-64 pilot: heroic progression
  chordSection(50, 64, prog, 3.5, 0.06, 1400);
  drums(50, 64, "pulse", 0.6);
  brass(57, 3.5, [57, 62, 65], 0.045);
  {
    const notes = [62, 65, 69, 74];
    for (let k = 0, t = 50.5; t < 63.5; k++, t += BEAT / 2) pluck(t, notes[k % 4], 0.05, k % 2 ? 0.3 : -0.3);
  }
  // 64-76 warp: dark, tense
  chordSection(64, 76, [Dm, Gm], 3, 0.05, 800);
  drums(66, 76, "toms", 0.5);
  // 76-118 battle + dogfight: full drums
  chordSection(76, 118, prog, BEAT * 4, 0.055, 1600);
  drums(76, 118, "full", 0.55);
  brass(76, 4, [50, 57, 62], 0.05);
  brass(95.2, 4, [46, 53, 58], 0.05);
  brass(105, 4, [48, 55, 60], 0.05);
  // 118-134 duel: half-time toms, dark pad
  chordSection(118, 134, [Dm, Bb, Gm, A], 4, 0.06, 900);
  drums(118, 134, "toms", 0.6);
  // 134-148 fall: airy, quiet, then hope when caught
  chordSection(134, 144.6, [F, C], 3.5, 0.035, 700, false);
  [135, 137.5, 140, 142.5].forEach((t, i) => bell(t, [77, 76, 72, 74][i], 0.05, 0));
  brass(144.6, 3.2, [53, 57, 60, 65], 0.05);
  // 148-164 climax
  chordSection(148, 159, prog, BEAT * 4, 0.06, 1800);
  drums(148, 158.6, "full", 0.62);
  brass(152, 3, [50, 57, 62], 0.055);
  brass(155.5, 3.4, [46, 53, 58, 62], 0.06);
  // after the explosion: stillness, then a resolving pad
  pad(160.5, 174, [50, 57, 62, 64, 69], 0.035, 1200);
  [165, 167.5, 170].forEach((t, i) => bell(t, [81, 79, 74][i], 0.05, i % 2 ? 0.4 : -0.4));
  // 174-180 end title: final chord
  brass(174, 4.2, [38, 50, 57, 62, 65], 0.06);
  pad(174, 178.5, Dm, 0.05, 1200);
};

/* ======================= MIX ======================= */

const reverb = () => {
  const combs = [1557, 1617, 1491, 1422, 1277, 1356];
  const aps = [225, 556, 441];
  const process = (inp: Float32Array, off: number) => {
    const out = new Float32Array(N);
    for (const d0 of combs) {
      const d = d0 + off;
      const buf = new Float32Array(d);
      let idx = 0;
      let lpState = 0;
      for (let i = 0; i < N; i++) {
        const y = buf[idx];
        lpState = y * 0.7 + lpState * 0.3;
        buf[idx] = inp[i] + lpState * 0.82;
        out[i] += y / combs.length;
        idx = (idx + 1) % d;
      }
    }
    for (const d0 of aps) {
      const d = d0 + off;
      const buf = new Float32Array(d);
      let idx = 0;
      for (let i = 0; i < N; i++) {
        const b = buf[idx];
        const x = out[i];
        buf[idx] = x + b * 0.5;
        out[i] = b - x * 0.5;
        idx = (idx + 1) % d;
      }
    }
    return out;
  };
  const rl = process(sendL, 0);
  const rr = process(sendR, 23);
  for (let i = 0; i < N; i++) {
    L[i] += rl[i] * 0.55;
    R[i] += rr[i] * 0.55;
  }
};

const master = () => {
  let peak = 0;
  for (let i = 0; i < N; i++) peak = Math.max(peak, Math.abs(L[i]), Math.abs(R[i]));
  const g = 1.25 / (peak || 1);
  // fade out the last 2 s
  const fadeStart = N - 2 * SR;
  for (let i = 0; i < N; i++) {
    const fade = i > fadeStart ? 1 - (i - fadeStart) / (2 * SR) : 1;
    L[i] = (Math.tanh(L[i] * g) / Math.tanh(1.25)) * 0.94 * fade;
    R[i] = (Math.tanh(R[i] * g) / Math.tanh(1.25)) * 0.94 * fade;
  }
};

const writeWav = (path: string) => {
  const bytes = 44 + N * 4;
  const buf = Buffer.alloc(bytes);
  buf.write("RIFF", 0);
  buf.writeUInt32LE(bytes - 8, 4);
  buf.write("WAVE", 8);
  buf.write("fmt ", 12);
  buf.writeUInt32LE(16, 16);
  buf.writeUInt16LE(1, 20);
  buf.writeUInt16LE(2, 22);
  buf.writeUInt32LE(SR, 24);
  buf.writeUInt32LE(SR * 4, 28);
  buf.writeUInt16LE(4, 32);
  buf.writeUInt16LE(16, 34);
  buf.write("data", 36);
  buf.writeUInt32LE(N * 4, 40);
  for (let i = 0; i < N; i++) {
    buf.writeInt16LE(Math.round(Math.max(-1, Math.min(1, L[i])) * 32767), 44 + i * 4);
    buf.writeInt16LE(Math.round(Math.max(-1, Math.min(1, R[i])) * 32767), 46 + i * 4);
  }
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, buf);
};

const t0 = Date.now();
score();
runSfx();
reverb();
master();
writeWav(outPath);
console.log(`Wrote ${outPath}: ${DUR}s stereo ${SR} Hz in ${((Date.now() - t0) / 1000).toFixed(1)}s`);
