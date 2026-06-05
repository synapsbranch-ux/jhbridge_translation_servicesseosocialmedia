/**
 * JHBRIDGE — procedural music + SFX generator
 * Video: "One Language Workflow" (JHBridgeDashboardShowcaseAd, 28s @ 30fps)
 *
 * Method
 * ------
 * Rhythm/melody patterns are authored as STRUDEL mini-notation and the onset
 * events are produced by Strudel's pattern engine (@strudel/core + @strudel/mini)
 * when importable. Strudel's own Web-Audio engine can't run headless, so events
 * are rendered to WAV by the small Node DSP synth below. If the Strudel import
 * fails, an equivalent built-in mini-notation parser yields the same onsets so
 * the build never breaks.
 *
 * Mood: premium tech, warm, minimal, modern. 104 BPM. Soft digital pluck
 * (D-major), warm pad, light sub bass, minimal kick, clean rim/click, soft
 * shaker, airy risers, resolved warm D(add9) ending.
 *
 * Output (mirrored to public/ for staticFile + assets/ as source-of-truth):
 *   public/audio/showcase/  and
 *   src/remotion/videos/jhbridge-dashboard-showcase/assets/
 *     music.wav, sfx-pulse.wav, sfx-shimmer.wav, sfx-whoosh.wav, sfx-snap.wav,
 *     sfx-impact.wav, sfx-click.wav, sfx-uploadtick.wav, sfx-pop.wav,
 *     sfx-success.wav, sfx-tick.wav, sfx-lock.wav, sfx-finalhit.wav
 */

import { writeFileSync, mkdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ASSET_DIR = path.resolve(
  __dirname,
  "../src/remotion/videos/jhbridge-dashboard-showcase/assets",
);
const PUB_DIR = path.resolve(__dirname, "../public/audio/showcase");
mkdirSync(ASSET_DIR, { recursive: true });
mkdirSync(PUB_DIR, { recursive: true });

// ----------------------------------------------------------------------------
// Global timing
// ----------------------------------------------------------------------------
const SR = 44100;
const BPM = 104;
const BEATS_PER_BAR = 4;
const SEC_PER_BEAT = 60 / BPM;
const SEC_PER_BAR = SEC_PER_BEAT * BEATS_PER_BAR; // 1 strudel cycle = 1 bar
const DURATION = 28.0;
const TOTAL_SAMPLES = Math.round(DURATION * SR);
const TOTAL_CYCLES = DURATION / SEC_PER_BAR;

function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const rand = mulberry32(0x4a48_5357); // "JHSW"

// ----------------------------------------------------------------------------
// Note helpers
// ----------------------------------------------------------------------------
const NOTE_SEMITONE = { c: 0, d: 2, e: 4, f: 5, g: 7, a: 9, b: 11 };
function noteToFreq(name) {
  const m = /^([a-gA-G])([#sb]?)(-?\d)$/.exec(String(name).trim());
  if (!m) return null;
  let semi = NOTE_SEMITONE[m[1].toLowerCase()];
  if (m[2] === "#" || m[2] === "s") semi += 1;
  if (m[2] === "b") semi -= 1;
  const octave = parseInt(m[3], 10);
  const midi = semi + (octave + 1) * 12;
  return 440 * Math.pow(2, (midi - 69) / 12);
}

// ----------------------------------------------------------------------------
// Pattern engine: Strudel if available, else a small built-in parser.
// ----------------------------------------------------------------------------
async function getStrudel() {
  try {
    await import("@strudel/core");
    const miniMod = await import("@strudel/mini");
    const mini = miniMod.mini || miniMod.m || miniMod.default;
    if (typeof mini !== "function") throw new Error("no mini()");
    const probe = mini("a b");
    if (!probe || typeof probe.queryArc !== "function") throw new Error("no queryArc");
    return { mini };
  } catch {
    return null;
  }
}

function fallbackQuery(pattern, cycles) {
  function parseSeq(str) {
    const tokens = [];
    let i = 0;
    while (i < str.length) {
      const ch = str[i];
      if (ch === " ") {
        i++;
        continue;
      }
      if (ch === "[" || ch === "<") {
        const close = ch === "[" ? "]" : ">";
        let depth = 1;
        let j = i + 1;
        while (j < str.length && depth > 0) {
          if (str[j] === "[" || str[j] === "<") depth++;
          if (str[j] === "]" || str[j] === ">") depth--;
          j++;
        }
        const inner = parseSeq(str.slice(i + 1, j - 1));
        tokens.push(ch === "[" ? { sub: inner } : { alt: inner });
        i = j;
      } else {
        let j = i;
        while (j < str.length && str[j] !== " " && str[j] !== "[" && str[j] !== "<") j++;
        tokens.push(str.slice(i, j));
        i = j;
      }
    }
    return tokens;
  }

  const top = parseSeq(pattern);
  const events = [];
  function emit(tokens, cycleStart, cycleLen, cycleIndex) {
    const n = tokens.length;
    if (n === 0) return;
    const step = cycleLen / n;
    tokens.forEach((tok, k) => {
      const s = cycleStart + k * step;
      const e = s + step;
      if (typeof tok === "string") {
        if (tok === "~" || tok === "") return;
        events.push({ begin: s, end: e, value: tok });
      } else if (tok.sub) {
        emit(tok.sub, s, step, cycleIndex);
      } else if (tok.alt) {
        emit([tok.alt[cycleIndex % tok.alt.length]], s, step, cycleIndex);
      }
    });
  }
  const whole = Math.ceil(cycles);
  for (let c = 0; c < whole; c++) emit(top, c, 1, c);
  return events.filter((ev) => ev.begin < cycles);
}

async function queryPattern(strudel, pattern, cycles) {
  if (strudel) {
    try {
      const haps = strudel.mini(pattern).queryArc(0, cycles);
      const out = [];
      for (const h of haps) {
        const w = h.whole || h.part;
        if (!w) continue;
        const begin = typeof w.begin?.valueOf === "function" ? w.begin.valueOf() : w.begin;
        const end = typeof w.end?.valueOf === "function" ? w.end.valueOf() : w.end;
        let value = h.value;
        if (value && typeof value === "object") value = value.note ?? value.s ?? value.value ?? String(value);
        out.push({ begin, end, value: String(value) });
      }
      if (out.length) return out;
    } catch {
      /* fall through */
    }
  }
  return fallbackQuery(pattern, cycles);
}

// ----------------------------------------------------------------------------
// DSP helpers
// ----------------------------------------------------------------------------
const TAU = Math.PI * 2;
function adsrEnv(i, len, atk, rel) {
  const a = Math.max(1, Math.floor(atk * SR));
  const r = Math.max(1, Math.floor(rel * SR));
  if (i < a) return 0.5 - 0.5 * Math.cos((Math.PI * i) / a);
  if (i > len - r) {
    const x = (len - i) / r;
    return Math.max(0, 0.5 - 0.5 * Math.cos(Math.PI * x));
  }
  return 1;
}
const expEnv = (i, decaySamples) => Math.exp(-i / decaySamples);
const softclip = (x) => Math.tanh(x);
const clamp01 = (x) => Math.max(0, Math.min(1, x));
const smoothstep = (a, b, x) => {
  const t = clamp01((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};
/** section window: ramp up a→b, hold, ramp down c→d (seconds). */
const win = (t, a, b, c, d) => smoothstep(a, b, t) * (1 - smoothstep(c, d, t));

function lowpass(buf, cutoffHz) {
  const dt = 1 / SR;
  const rc = 1 / (TAU * cutoffHz);
  const alpha = dt / (rc + dt);
  let y = 0;
  const out = new Float32Array(buf.length);
  for (let i = 0; i < buf.length; i++) {
    y = y + alpha * (buf[i] - y);
    out[i] = y;
  }
  return out;
}

function applyDelay(bus, delaySec, feedback, wet) {
  const d = Math.floor(delaySec * SR);
  const out = new Float32Array(bus.length);
  for (let i = 0; i < bus.length; i++) {
    const echo = i >= d ? out[i - d] * feedback : 0;
    out[i] = bus[i] + echo;
  }
  for (let i = 0; i < bus.length; i++) bus[i] = bus[i] + out[i] * wet;
  return bus;
}

// ----------------------------------------------------------------------------
// Instrument voices
// ----------------------------------------------------------------------------
function addKick(L, R, startSec, gain) {
  const start = Math.floor(startSec * SR);
  const dur = Math.floor(0.24 * SR);
  for (let i = 0; i < dur; i++) {
    const idx = start + i;
    if (idx >= L.length || idx < 0) continue;
    const t = i / SR;
    const f = 46 + (115 - 46) * Math.exp(-t / 0.032);
    const env = expEnv(i, 0.14 * SR) * adsrEnv(i, dur, 0.001, 0.05);
    const click = i < 50 ? (rand() * 2 - 1) * 0.12 * (1 - i / 50) : 0;
    const s = (Math.sin(TAU * f * t) + click) * env * gain;
    L[idx] += s;
    R[idx] += s;
  }
}

function addShaker(L, R, startSec, gain, accent) {
  const start = Math.floor(startSec * SR);
  const dur = Math.floor(0.055 * SR);
  let prev = 0;
  for (let i = 0; i < dur; i++) {
    const idx = start + i;
    if (idx >= L.length || idx < 0) continue;
    const n = rand() * 2 - 1;
    const hp = n - prev;
    prev = n;
    const env = expEnv(i, 0.016 * SR) * adsrEnv(i, dur, 0.001, 0.02);
    const s = hp * env * gain * (accent ? 1 : 0.6);
    L[idx] += s * 0.85;
    R[idx] += s;
  }
}

function addRim(L, R, startSec, gain) {
  const start = Math.floor(startSec * SR);
  const dur = Math.floor(0.05 * SR);
  for (let i = 0; i < dur; i++) {
    const idx = start + i;
    if (idx >= L.length || idx < 0) continue;
    const t = i / SR;
    const tone = Math.sin(TAU * 1900 * t) * 0.6 + (rand() * 2 - 1) * 0.45;
    const env = expEnv(i, 0.011 * SR) * adsrEnv(i, dur, 0.0005, 0.012);
    const s = tone * env * gain;
    L[idx] += s;
    R[idx] += s * 0.85;
  }
}

/** soft digital pluck — bright attack, warm body, quick decay (own bus). */
function addPluck(bus, startSec, freq, gain, decay = 0.32) {
  if (!freq) return;
  const start = Math.floor(startSec * SR);
  const dur = Math.floor((decay + 0.06) * SR);
  for (let i = 0; i < dur; i++) {
    const idx = start + i;
    if (idx >= bus.length || idx < 0) continue;
    const t = i / SR;
    const env = expEnv(i, decay * SR) * adsrEnv(i, dur, 0.004, 0.06);
    const oct = Math.sin(TAU * freq * 2 * t) * 0.16 * Math.exp(-i / (0.05 * SR));
    const fifth = Math.sin(TAU * freq * 1.5 * 1.001 * t) * 0.1 * Math.exp(-i / (0.04 * SR));
    const shimmer = Math.sin(TAU * freq * 4.01 * t) * 0.05 * Math.exp(-i / (0.025 * SR));
    const s = (Math.sin(TAU * freq * t) * 0.78 + oct + fifth + shimmer) * env * gain;
    bus[idx] += s;
  }
}

/** light sub bass — fundamental + faint 2nd harmonic. */
function addSub(L, R, startSec, freq, durSec, gain) {
  if (!freq) return;
  const start = Math.floor(startSec * SR);
  const dur = Math.floor(durSec * SR);
  for (let i = 0; i < dur; i++) {
    const idx = start + i;
    if (idx >= L.length || idx < 0) continue;
    const t = i / SR;
    const env = (0.65 + 0.35 * Math.exp(-i / (0.4 * SR))) * adsrEnv(i, dur, 0.01, 0.1);
    const s = (Math.sin(TAU * freq * t) * 0.92 + Math.sin(TAU * freq * 2 * t) * 0.12) * env * gain;
    L[idx] += s;
    R[idx] += s;
  }
}

/** warm synth pad — gentle detuned triad with slow swell. */
function addPad(L, R, startSec, freqs, durSec, gain) {
  const start = Math.floor(startSec * SR);
  const dur = Math.floor(durSec * SR);
  for (let i = 0; i < dur; i++) {
    const idx = start + i;
    if (idx >= L.length || idx < 0) continue;
    const t = i / SR;
    const env = adsrEnv(i, dur, 0.35, 0.7);
    let s = 0;
    for (const f of freqs) {
      const vib = 1 + 0.0016 * Math.sin(TAU * 4.6 * t);
      s += Math.sin(TAU * f * vib * t) + Math.sin(TAU * f * 1.003 * t) * 0.5;
    }
    s = (s / (freqs.length * 1.5)) * env * gain;
    L[idx] += s * 0.96;
    R[idx] += s;
  }
}

/** airy riser — noise through a rising low-pass, swelling in. */
function addRiser(L, R, startSec, durSec, gain) {
  const start = Math.floor(startSec * SR);
  const dur = Math.floor(durSec * SR);
  let lp = 0;
  for (let i = 0; i < dur; i++) {
    const idx = start + i;
    if (idx >= L.length || idx < 0) continue;
    const prog = i / dur;
    const noise = rand() * 2 - 1;
    const cutoff = 500 + 5200 * prog * prog;
    const dt = 1 / SR;
    const rc = 1 / (TAU * cutoff);
    const alpha = dt / (rc + dt);
    lp = lp + alpha * (noise - lp);
    const band = noise - lp;
    const env = Math.pow(prog, 1.6) * (1 - smoothstep(0.92, 1, prog));
    const s = band * env * gain;
    L[idx] += s * (1 - prog * 0.4);
    R[idx] += s * (0.6 + prog * 0.4);
  }
}

// ----------------------------------------------------------------------------
// WAV writer
// ----------------------------------------------------------------------------
function writeWavStereo(name, L, R) {
  const n = L.length;
  const blockAlign = 4;
  const dataSize = n * blockAlign;
  const buffer = Buffer.alloc(44 + dataSize);
  buffer.write("RIFF", 0);
  buffer.writeUInt32LE(36 + dataSize, 4);
  buffer.write("WAVE", 8);
  buffer.write("fmt ", 12);
  buffer.writeUInt32LE(16, 16);
  buffer.writeUInt16LE(1, 20);
  buffer.writeUInt16LE(2, 22);
  buffer.writeUInt32LE(SR, 24);
  buffer.writeUInt32LE(SR * blockAlign, 28);
  buffer.writeUInt16LE(blockAlign, 32);
  buffer.writeUInt16LE(16, 34);
  buffer.write("data", 36);
  buffer.writeUInt32LE(dataSize, 40);
  let off = 44;
  for (let i = 0; i < n; i++) {
    const l = Math.max(-1, Math.min(1, L[i]));
    const r = Math.max(-1, Math.min(1, R[i]));
    buffer.writeInt16LE((l * 32767) | 0, off);
    buffer.writeInt16LE((r * 32767) | 0, off + 2);
    off += 4;
  }
  for (const dir of [ASSET_DIR, PUB_DIR]) writeFileSync(path.join(dir, name), buffer);
  return dataSize + 44;
}
const writeWavMono = (name, mono) => writeWavStereo(name, mono, mono);

function normalize(buf, peak = 0.9) {
  let max = 0;
  for (let i = 0; i < buf.length; i++) max = Math.max(max, Math.abs(buf[i]));
  if (max < 1e-6) return;
  const g = peak / max;
  for (let i = 0; i < buf.length; i++) buf[i] *= g;
}

// ----------------------------------------------------------------------------
// Build the background music
// ----------------------------------------------------------------------------
async function buildMusic() {
  const strudel = await getStrudel();
  const engine = strudel ? "Strudel (@strudel/core + @strudel/mini)" : "built-in mini-notation fallback";

  const L = new Float32Array(TOTAL_SAMPLES);
  const R = new Float32Array(TOTAL_SAMPLES);
  const pluckBus = new Float32Array(TOTAL_SAMPLES);

  // D major: I–V–vi–IV  → D  A  Bm  G
  const kickPat = "k ~ ~ ~ k ~ ~ ~";
  const rimPat = "~ ~ r ~ ~ ~ r ~";
  const shakerPat = "s s s s s s s s";
  const pluckPat =
    "<[d5 ~ fs5 ~ a5 ~ fs5 ~] [e5 ~ a5 ~ cs6 ~ a5 ~] [d5 ~ fs5 ~ b5 ~ fs5 ~] [b4 ~ d5 ~ g5 ~ a5 ~]>";
  const bassPat = "<[d2 ~ ~ d2 ~ ~] [a1 ~ ~ a1 ~ ~] [b1 ~ ~ b1 ~ ~] [g1 ~ ~ g1 ~ ~]>";

  const kicks = await queryPattern(strudel, kickPat, TOTAL_CYCLES);
  const rims = await queryPattern(strudel, rimPat, TOTAL_CYCLES);
  const shakers = await queryPattern(strudel, shakerPat, TOTAL_CYCLES);
  const plucks = await queryPattern(strudel, pluckPat, TOTAL_CYCLES);
  const basses = await queryPattern(strudel, bassPat, TOTAL_CYCLES);

  // Drums (section-gated)
  for (const ev of kicks) {
    const t = ev.begin * SEC_PER_BAR;
    const g = win(t, 3.6, 5.6, 23.6, 25.2);
    if (g > 0.01) addKick(L, R, t, 0.92 * g);
  }
  for (const ev of rims) {
    const t = ev.begin * SEC_PER_BAR;
    const g = win(t, 4.8, 6.6, 23.6, 25.2);
    if (g > 0.01) addRim(L, R, t, 0.4 * g);
  }
  shakers.forEach((ev) => {
    const t = ev.begin * SEC_PER_BAR;
    const g = win(t, 17.4, 19, 23.6, 25);
    if (g <= 0.01) return;
    const step = Math.round((ev.begin % 1) * 8);
    addShaker(L, R, t, (0.3 + rand() * 0.05) * g, step % 2 === 1);
  });

  // Soft sub pulse on the beat for the intro bed (0–8s)
  for (let beat = 0; beat < Math.ceil(8 / SEC_PER_BEAT); beat++) {
    const t = beat * SEC_PER_BEAT;
    const g = win(t, 0, 0.6, 6.4, 8.2);
    if (g > 0.01) addSub(L, R, t, noteToFreq("d2"), SEC_PER_BEAT * 0.9, 0.32 * g);
  }

  // Pluck melody → own bus with delay + warmth
  for (const ev of plucks) {
    const t = ev.begin * SEC_PER_BAR;
    const g = win(t, 9.4, 11, 25.6, 27.2);
    if (g > 0.01) addPluck(pluckBus, t, noteToFreq(ev.value), (0.46 + rand() * 0.05) * g);
  }
  applyDelay(pluckBus, SEC_PER_BEAT / 2, 0.3, 0.18);
  const pluckWarm = lowpass(pluckBus, 7200);
  for (let i = 0; i < TOTAL_SAMPLES; i++) {
    L[i] += pluckWarm[i];
    R[i] += pluckWarm[i] * 0.95;
  }

  // Bass
  for (const ev of basses) {
    const t = ev.begin * SEC_PER_BAR;
    const g = win(t, 9.4, 11, 25, 26.6);
    if (g > 0.01) addSub(L, R, t, noteToFreq(ev.value), SEC_PER_BEAT * 1.3, 0.5 * g);
  }

  // Warm pad bed following D–A–Bm–G, present throughout
  const padChords = [
    ["d3", "fs3", "a3"],
    ["a2", "cs3", "e3"],
    ["b2", "d3", "fs3"],
    ["g2", "b2", "d3"],
  ];
  for (let c = 0; c < Math.ceil(TOTAL_CYCLES); c++) {
    const t = c * SEC_PER_BAR;
    const g = win(t, 0, 1.2, 27.2, 28) * 0.9 + 0.1;
    addPad(L, R, t, padChords[c % 4].map(noteToFreq), SEC_PER_BAR * 1.04, 0.12 * g);
  }

  // Airy risers into the dashboard reveal (~6s) and the network open (~21s)
  addRiser(L, R, 4.2, 1.8, 0.3);
  addRiser(L, R, 19.4, 1.7, 0.26);

  // Resolved warm D(add9) ending blooming while the groove fades
  const resolve = 24.0;
  addPad(L, R, resolve, ["d3", "fs3", "a3", "e4"].map(noteToFreq), 4.0, 0.2);
  ["d5", "fs5", "a5", "e6"].forEach((nn, k) => {
    const b = new Float32Array(TOTAL_SAMPLES);
    addPluck(b, resolve + 0.16 + k * 0.16, noteToFreq(nn), 0.4, 0.7);
    const w = lowpass(b, 6800);
    for (let i = 0; i < TOTAL_SAMPLES; i++) {
      L[i] += w[i];
      R[i] += w[i] * 0.96;
    }
  });
  addSub(L, R, resolve + 0.1, noteToFreq("d2"), 3.2, 0.46);

  // Master: soft-clip, fades, normalize
  for (let i = 0; i < TOTAL_SAMPLES; i++) {
    L[i] = softclip(L[i] * 0.94);
    R[i] = softclip(R[i] * 0.94);
  }
  const fadeIn = Math.floor(0.3 * SR);
  const fadeOutStart = Math.floor(26.4 * SR);
  for (let i = 0; i < TOTAL_SAMPLES; i++) {
    let g = 1;
    if (i < fadeIn) g *= 0.5 - 0.5 * Math.cos((Math.PI * i) / fadeIn);
    if (i > fadeOutStart) {
      const x = (TOTAL_SAMPLES - i) / (TOTAL_SAMPLES - fadeOutStart);
      g *= Math.max(0, 0.5 - 0.5 * Math.cos(Math.PI * x));
    }
    L[i] *= g;
    R[i] *= g;
  }
  normalize(L, 0.82);
  normalize(R, 0.82);

  const bytes = writeWavStereo("music.wav", L, R);
  return { engine, bytes, kicks: kicks.length, plucks: plucks.length };
}

// ----------------------------------------------------------------------------
// SFX (all subtle, premium)
// ----------------------------------------------------------------------------
function env2(i, n, atk, decaySec) {
  return adsrEnv(i, n, atk, 0.03) * expEnv(i, decaySec * SR);
}

// digital pulse — soft electronic blip + sub
function sfxPulse() {
  const n = Math.floor(0.3 * SR);
  const buf = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const t = i / SR;
    const trem = 0.8 + 0.2 * Math.sin(TAU * 30 * t);
    const tone = Math.sin(TAU * 523 * t) * 0.5 + Math.sin(TAU * 784 * t) * 0.3;
    const sub = Math.sin(TAU * 110 * t) * 0.4 * Math.exp(-i / (0.12 * SR));
    buf[i] = (tone * trem * env2(i, n, 0.004, 0.09) + sub) * 0.9;
  }
  normalize(buf, 0.55);
  return buf;
}

// shimmer — ascending airy bells with delay tail
function sfxShimmer() {
  const n = Math.floor(0.7 * SR);
  const buf = new Float32Array(n);
  const partials = [1568, 2093, 2637, 3136, 4186];
  partials.forEach((f, k) => {
    const onset = Math.floor((0.02 + k * 0.05) * SR);
    for (let i = 0; i + onset < n; i++) {
      const t = i / SR;
      const e = Math.exp(-i / (0.16 * SR)) * adsrEnv(i, n - onset, 0.002, 0.06);
      buf[i + onset] += Math.sin(TAU * f * t) * e * (0.4 - k * 0.05);
    }
  });
  applyDelay(buf, 0.09, 0.28, 0.2);
  normalize(buf, 0.4);
  return buf;
}

// soft whoosh — filtered noise sweep, L→R
function sfxWhoosh() {
  const n = Math.floor(0.5 * SR);
  const L = new Float32Array(n);
  const R = new Float32Array(n);
  let lp = 0;
  for (let i = 0; i < n; i++) {
    const prog = i / n;
    const noise = rand() * 2 - 1;
    const cutoff = 600 + 3200 * Math.sin(Math.PI * prog);
    const dt = 1 / SR;
    const rc = 1 / (TAU * cutoff);
    const alpha = dt / (rc + dt);
    lp = lp + alpha * (noise - lp);
    const band = noise - lp;
    const env = Math.pow(Math.sin(Math.PI * prog), 1.4);
    const s = band * env * 0.7;
    L[i] = s * (1 - prog);
    R[i] = s * prog;
  }
  normalize(L, 0.42);
  normalize(R, 0.42);
  return { L, R };
}

// magnetic snap — quick noise burst + pitched tick + sub thump
function sfxSnap() {
  const n = Math.floor(0.26 * SR);
  const buf = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const t = i / SR;
    const tick = Math.sin(TAU * (2400 - 1400 * Math.exp(-t / 0.01)) * t) * Math.exp(-i / (0.012 * SR));
    const burst = i < 0.02 * SR ? (rand() * 2 - 1) * Math.exp(-i / (0.006 * SR)) * 0.5 : 0;
    const thump = Math.sin(TAU * (90 + 60 * Math.exp(-t / 0.03)) * t) * Math.exp(-i / (0.09 * SR)) * 0.7;
    buf[i] = (tick * 0.6 + burst + thump) * adsrEnv(i, n, 0.0005, 0.05);
  }
  normalize(buf, 0.6);
  return buf;
}

// soft impact — low sine thump
function sfxImpact() {
  const n = Math.floor(0.4 * SR);
  const buf = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const t = i / SR;
    const f = 58 + 42 * Math.exp(-t / 0.05);
    const env = Math.exp(-i / (0.15 * SR)) * adsrEnv(i, n, 0.003, 0.06);
    const air = i < 0.04 * SR ? (rand() * 2 - 1) * 0.18 * Math.exp(-i / (0.018 * SR)) : 0;
    buf[i] = (Math.sin(TAU * f * t) * 0.95 + air) * env;
  }
  normalize(lowpass(buf, 1100), 0.6);
  return lowpass(buf, 1100);
}

// glass click — short glassy ring
function sfxClick() {
  const n = Math.floor(0.12 * SR);
  const buf = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const t = i / SR;
    const s = (Math.sin(TAU * 2600 * t) * 0.6 + Math.sin(TAU * 3900 * t) * 0.3) * Math.exp(-i / (0.02 * SR));
    const tick = i < 30 ? (rand() * 2 - 1) * 0.2 * (1 - i / 30) : 0;
    buf[i] = (s + tick) * adsrEnv(i, n, 0.001, 0.02);
  }
  normalize(buf, 0.45);
  return buf;
}

// upload tick — short rising confirm blip
function sfxUploadTick() {
  const n = Math.floor(0.16 * SR);
  const buf = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const t = i / SR;
    const f = 1100 + 700 * (i / n);
    buf[i] = Math.sin(TAU * f * t) * Math.exp(-i / (0.05 * SR)) * adsrEnv(i, n, 0.002, 0.03);
  }
  normalize(buf, 0.45);
  return buf;
}

// pop — quick upward pop
function sfxPop() {
  const n = Math.floor(0.12 * SR);
  const buf = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const t = i / SR;
    const f = 680 + 760 * Math.exp(-t / 0.02);
    const tick = i < 36 ? (rand() * 2 - 1) * 0.22 * (1 - i / 36) : 0;
    buf[i] = (Math.sin(TAU * f * t) * 0.9 + tick) * Math.exp(-i / (0.05 * SR)) * adsrEnv(i, n, 0.002, 0.03);
  }
  normalize(buf, 0.5);
  return buf;
}

// success chime — ascending D F# A bell arpeggio
function sfxSuccess() {
  const n = Math.floor(0.6 * SR);
  const buf = new Float32Array(n);
  ["d5", "fs5", "a5"].forEach((nn, k) => {
    const f = noteToFreq(nn);
    const onset = Math.floor(k * 0.07 * SR);
    for (let i = 0; i + onset < n; i++) {
      const t = i / SR;
      const e = Math.exp(-i / (0.18 * SR)) * adsrEnv(i, n - onset, 0.003, 0.06);
      buf[i + onset] += (Math.sin(TAU * f * t) * 0.7 + Math.sin(TAU * f * 2 * t) * 0.18) * e * 0.5;
    }
  });
  applyDelay(buf, 0.11, 0.25, 0.16);
  normalize(buf, 0.5);
  return buf;
}

// checklist tick — tiny soft high tick
function sfxTick() {
  const n = Math.floor(0.08 * SR);
  const buf = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const t = i / SR;
    buf[i] = Math.sin(TAU * 2200 * t) * Math.exp(-i / (0.012 * SR)) * adsrEnv(i, n, 0.001, 0.012);
  }
  normalize(buf, 0.4);
  return buf;
}

// lock chime — metallic click + low thunk + soft high bell
function sfxLock() {
  const n = Math.floor(0.5 * SR);
  const buf = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const t = i / SR;
    const click = i < 0.02 * SR ? (rand() * 2 - 1) * Math.exp(-i / (0.006 * SR)) * 0.5 : 0;
    const thunk = Math.sin(TAU * 150 * t) * Math.exp(-i / (0.06 * SR)) * 0.6;
    const bellOnset = Math.floor(0.05 * SR);
    let bell = 0;
    if (i >= bellOnset) {
      const ti = (i - bellOnset) / SR;
      bell = Math.sin(TAU * 1320 * ti) * Math.exp(-(i - bellOnset) / (0.2 * SR)) * 0.4;
    }
    buf[i] = (click + thunk + bell) * adsrEnv(i, n, 0.001, 0.05);
  }
  normalize(buf, 0.52);
  return buf;
}

// final warm hit — low boom + D major bloom with long tail
function sfxFinalHit() {
  const n = Math.floor(1.6 * SR);
  const L = new Float32Array(n);
  const R = new Float32Array(n);
  // boom
  for (let i = 0; i < n; i++) {
    const t = i / SR;
    const f = 50 + 40 * Math.exp(-t / 0.06);
    const env = Math.exp(-i / (0.5 * SR)) * adsrEnv(i, n, 0.003, 0.4);
    const s = Math.sin(TAU * f * t) * env * 0.8;
    L[i] += s;
    R[i] += s;
  }
  // chord bloom D F# A D
  ["d4", "fs4", "a4", "d5"].forEach((nn) => {
    const f = noteToFreq(nn);
    for (let i = 0; i < n; i++) {
      const t = i / SR;
      const env = adsrEnv(i, n, 0.02, 0.7) * Math.exp(-i / (0.9 * SR));
      const s = (Math.sin(TAU * f * t) + Math.sin(TAU * f * 1.003 * t) * 0.5) * env * 0.12;
      L[i] += s * 0.97;
      R[i] += s;
    }
  });
  normalize(L, 0.6);
  normalize(R, 0.6);
  return { L, R };
}

// ----------------------------------------------------------------------------
// Main
// ----------------------------------------------------------------------------
(async () => {
  const music = await buildMusic();

  writeWavMono("sfx-pulse.wav", sfxPulse());
  writeWavMono("sfx-shimmer.wav", sfxShimmer());
  const wh = sfxWhoosh();
  writeWavStereo("sfx-whoosh.wav", wh.L, wh.R);
  writeWavMono("sfx-snap.wav", sfxSnap());
  writeWavMono("sfx-impact.wav", sfxImpact());
  writeWavMono("sfx-click.wav", sfxClick());
  writeWavMono("sfx-uploadtick.wav", sfxUploadTick());
  writeWavMono("sfx-pop.wav", sfxPop());
  writeWavMono("sfx-success.wav", sfxSuccess());
  writeWavMono("sfx-tick.wav", sfxTick());
  writeWavMono("sfx-lock.wav", sfxLock());
  const fh = sfxFinalHit();
  writeWavStereo("sfx-finalhit.wav", fh.L, fh.R);

  console.log("JHBRIDGE showcase audio generated");
  console.log("  engine      :", music.engine);
  console.log("  tempo       :", BPM, "BPM");
  console.log("  duration    :", DURATION, "s  (", TOTAL_SAMPLES, "samples )");
  console.log("  music bytes :", music.bytes);
  console.log("  kick onsets :", music.kicks, " pluck notes:", music.plucks);
  console.log("  outputs     :", PUB_DIR);
  console.log("              :", ASSET_DIR);
})();
