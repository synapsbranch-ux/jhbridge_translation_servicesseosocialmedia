/**
 * JHBRIDGE — procedural music + SFX generator
 * Video: "You Can't Just Google-Translate Haitian Creole"
 *
 * Companion to scripts/generate-audio.mjs (video 1). Same Node DSP synthesis
 * approach — STRUDEL mini-notation drives the onsets when @strudel/core +
 * @strudel/mini import cleanly, otherwise a small built-in parser produces the
 * same events so the build never breaks — but a distinct musical identity:
 *
 *   Mood : modern, hopeful, a touch of "tech meets warmth".
 *   Tempo: 100 BPM. Progression Am–F–C–G (vi–IV–I–V) resolving to C.
 *   Voices: warm marimba (C-major / A-minor pentatonic), warm bass, soft pad,
 *           a sparse high sine "bell" shimmer (the digital nod), light
 *           kick + shaker + rim. Resolved C-major bloom at 42.3s.
 *
 * It writes two NEW assets into public/audio (served via staticFile):
 *   gt-background-music.wav  — the 45s bed for this video
 *   sfx-glitch.wav           — short digital "error" blip for the
 *                              machine-mistranslation beats
 *
 * The four shared SFX (pop / whoosh / soft-impact / sparkle) are reused from
 * video 1, so they are not regenerated here.
 */

import { writeFileSync, mkdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const OUT_DIR = path.resolve(__dirname, "../public/audio");
mkdirSync(OUT_DIR, { recursive: true });

// ----------------------------------------------------------------------------
// Global timing
// ----------------------------------------------------------------------------
const SR = 44100;
const BPM = 100;
const BEATS_PER_BAR = 4;
const SEC_PER_BEAT = 60 / BPM;
const SEC_PER_BAR = SEC_PER_BEAT * BEATS_PER_BAR; // 1 strudel cycle = 1 bar (2.4s)
const DURATION = 45.0;
const TOTAL_SAMPLES = Math.round(DURATION * SR);
const TOTAL_CYCLES = DURATION / SEC_PER_BAR;

// Deterministic RNG (mulberry32) so renders are reproducible.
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
const rand = mulberry32(0x4754_4843); // "GTHC"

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
    const core = await import("@strudel/core");
    const miniMod = await import("@strudel/mini");
    const mini = miniMod.mini || miniMod.m || miniMod.default;
    if (typeof mini !== "function") throw new Error("no mini()");
    const probe = mini("a b");
    if (!probe || typeof probe.queryArc !== "function") throw new Error("no queryArc");
    return { core, mini };
  } catch (e) {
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
        let depth = 1,
          j = i + 1;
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
        const choice = tok.alt[cycleIndex % tok.alt.length];
        emit([choice], s, step, cycleIndex);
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
      const pat = strudel.mini(pattern);
      const haps = pat.queryArc(0, cycles);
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
    } catch (e) {
      // fall through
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
function expEnv(i, decaySamples) {
  return Math.exp(-i / decaySamples);
}
function softclip(x) {
  return Math.tanh(x);
}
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

// ----------------------------------------------------------------------------
// Instrument voices
// ----------------------------------------------------------------------------
function addKick(L, R, startSec, gain) {
  const start = Math.floor(startSec * SR);
  const dur = Math.floor(0.22 * SR);
  for (let i = 0; i < dur; i++) {
    const idx = start + i;
    if (idx >= L.length) break;
    const t = i / SR;
    const f = 48 + (120 - 48) * Math.exp(-t / 0.03);
    const env = expEnv(i, 0.13 * SR) * adsrEnv(i, dur, 0.001, 0.04);
    const click = i < 60 ? (rand() * 2 - 1) * 0.15 * (1 - i / 60) : 0;
    const s = (Math.sin(TAU * f * t) + click) * env * gain;
    L[idx] += s;
    R[idx] += s;
  }
}

function addShaker(L, R, startSec, gain, accent) {
  const start = Math.floor(startSec * SR);
  const dur = Math.floor(0.06 * SR);
  let prev = 0;
  for (let i = 0; i < dur; i++) {
    const idx = start + i;
    if (idx >= L.length) break;
    const n = rand() * 2 - 1;
    const hp = n - prev;
    prev = n;
    const env = expEnv(i, 0.018 * SR) * adsrEnv(i, dur, 0.001, 0.02);
    const s = hp * env * gain * (accent ? 1 : 0.62);
    L[idx] += s * 0.85;
    R[idx] += s * 1.0;
  }
}

function addRim(L, R, startSec, gain) {
  const start = Math.floor(startSec * SR);
  const dur = Math.floor(0.05 * SR);
  for (let i = 0; i < dur; i++) {
    const idx = start + i;
    if (idx >= L.length) break;
    const t = i / SR;
    const tone = Math.sin(TAU * 1750 * t) * 0.6 + (rand() * 2 - 1) * 0.5;
    const env = expEnv(i, 0.012 * SR) * adsrEnv(i, dur, 0.0005, 0.015);
    const s = tone * env * gain;
    L[idx] += s * 1.0;
    R[idx] += s * 0.85;
  }
}

function addMarimba(bus, startSec, freq, gain, decay = 0.34) {
  if (!freq) return;
  const start = Math.floor(startSec * SR);
  const dur = Math.floor((decay + 0.05) * SR);
  for (let i = 0; i < dur; i++) {
    const idx = start + i;
    if (idx >= bus.length) break;
    const t = i / SR;
    const env = expEnv(i, decay * SR) * adsrEnv(i, dur, 0.003, 0.05);
    const partial4 = Math.sin(TAU * freq * 3.9 * t) * 0.22 * Math.exp(-i / (0.06 * SR));
    const partial10 = Math.sin(TAU * freq * 9.2 * t) * 0.06 * Math.exp(-i / (0.03 * SR));
    const s = (Math.sin(TAU * freq * t) * 0.8 + partial4 + partial10) * env * gain;
    bus[idx] += s;
  }
}

// Soft sine "bell" — the gentle digital shimmer (machine-translation nod).
function addBell(bus, startSec, freq, gain, decay = 0.5) {
  if (!freq) return;
  const start = Math.floor(startSec * SR);
  const dur = Math.floor((decay + 0.05) * SR);
  for (let i = 0; i < dur; i++) {
    const idx = start + i;
    if (idx >= bus.length) break;
    const t = i / SR;
    const env = expEnv(i, decay * SR) * adsrEnv(i, dur, 0.004, 0.08);
    const s =
      (Math.sin(TAU * freq * t) * 0.85 + Math.sin(TAU * freq * 2.01 * t) * 0.12) * env * gain;
    bus[idx] += s;
  }
}

function addBass(L, R, startSec, freq, durSec, gain) {
  if (!freq) return;
  const start = Math.floor(startSec * SR);
  const dur = Math.floor(durSec * SR);
  for (let i = 0; i < dur; i++) {
    const idx = start + i;
    if (idx >= L.length) break;
    const t = i / SR;
    const env = (0.6 + 0.4 * Math.exp(-i / (0.5 * SR))) * adsrEnv(i, dur, 0.008, 0.08);
    const s =
      (Math.sin(TAU * freq * t) * 0.9 +
        Math.sin(TAU * freq * 2 * t) * 0.18 +
        Math.sin(TAU * freq * 3 * t) * 0.06) *
      env *
      gain;
    L[idx] += s;
    R[idx] += s;
  }
}

function addPad(L, R, startSec, freqs, durSec, gain) {
  const start = Math.floor(startSec * SR);
  const dur = Math.floor(durSec * SR);
  for (let i = 0; i < dur; i++) {
    const idx = start + i;
    if (idx >= L.length) break;
    const t = i / SR;
    const env = adsrEnv(i, dur, 0.25, 0.6);
    let s = 0;
    for (const f of freqs) {
      const vib = 1 + 0.0015 * Math.sin(TAU * 4.5 * t);
      s += Math.sin(TAU * f * vib * t);
    }
    s = (s / freqs.length) * env * gain;
    L[idx] += s * 0.95;
    R[idx] += s * 1.0;
  }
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
// WAV writers (16-bit PCM)
// ----------------------------------------------------------------------------
function writeWavStereo(filePath, L, R) {
  const n = L.length;
  const blockAlign = 2 * 2;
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
  writeFileSync(filePath, buffer);
  return dataSize + 44;
}
function writeWavMono(filePath, mono) {
  return writeWavStereo(filePath, mono, mono);
}
function normalize(buf, peak = 0.9) {
  let max = 0;
  for (let i = 0; i < buf.length; i++) max = Math.max(max, Math.abs(buf[i]));
  if (max < 1e-6) return;
  const g = peak / max;
  for (let i = 0; i < buf.length; i++) buf[i] *= g;
}

// ----------------------------------------------------------------------------
// Background music — Am–F–C–G, resolving to C
// ----------------------------------------------------------------------------
async function buildMusic() {
  const strudel = await getStrudel();
  const engine = strudel
    ? "Strudel (@strudel/core + @strudel/mini)"
    : "built-in mini-notation fallback";

  const L = new Float32Array(TOTAL_SAMPLES);
  const R = new Float32Array(TOTAL_SAMPLES);
  const marimbaBus = new Float32Array(TOTAL_SAMPLES);
  const bellBus = new Float32Array(TOTAL_SAMPLES);

  // --- mini-notation patterns --------------------------------------------
  const kickPat = "k ~ ~ ~ k ~ k ~"; // 1, 3, and the "and" of 3 for lift
  const shakerPat = "s s s s s s s s";
  const rimPat = "~ ~ r ~ ~ ~ r ~";
  // marimba over Am–F–C–G
  const marimbaPat =
    "<[a4 ~ c5 ~ e5 ~ c5 ~] [f4 ~ a4 ~ c5 ~ a4 ~] [c5 ~ e5 ~ g5 ~ e5 ~] [g4 ~ b4 ~ d5 ~ b4 ~]>";
  // sparse high bell shimmer on the offbeats
  const bellPat =
    "<[~ ~ ~ e6 ~ ~ ~ a5] [~ ~ ~ c6 ~ ~ ~ a5] [~ ~ ~ g6 ~ ~ ~ e6] [~ ~ ~ d6 ~ ~ ~ b5]>";
  // bass roots A–F–C–G
  const bassPat = "<[a2 ~ a2 ~] [f2 ~ f2 ~] [c2 ~ c2 ~] [g2 ~ g2 ~]>";

  const kicks = await queryPattern(strudel, kickPat, TOTAL_CYCLES);
  const shakers = await queryPattern(strudel, shakerPat, TOTAL_CYCLES);
  const rims = await queryPattern(strudel, rimPat, TOTAL_CYCLES);
  const marimbas = await queryPattern(strudel, marimbaPat, TOTAL_CYCLES);
  const bells = await queryPattern(strudel, bellPat, TOTAL_CYCLES);
  const basses = await queryPattern(strudel, bassPat, TOTAL_CYCLES);

  // Drums
  for (const ev of kicks) addKick(L, R, ev.begin * SEC_PER_BAR, 0.9);
  shakers.forEach((ev) => {
    const stepInBar = Math.round((ev.begin % 1) * 8);
    const accent = stepInBar % 2 === 1;
    addShaker(L, R, ev.begin * SEC_PER_BAR, 0.32 + rand() * 0.05, accent);
  });
  for (const ev of rims) addRim(L, R, ev.begin * SEC_PER_BAR, 0.42);
  for (let c = 3; c < Math.floor(TOTAL_CYCLES); c += 4) {
    addRim(L, R, (c + 7 / 8) * SEC_PER_BAR, 0.34);
    addRim(L, R, (c + 7.5 / 8) * SEC_PER_BAR, 0.28);
  }

  // Marimba (own bus → delay + space)
  for (const ev of marimbas) {
    const f = noteToFreq(ev.value);
    addMarimba(marimbaBus, ev.begin * SEC_PER_BAR, f, 0.5 + rand() * 0.06);
  }
  applyDelay(marimbaBus, SEC_PER_BEAT / 2, 0.28, 0.16);
  const marimbaWet = lowpass(marimbaBus, 6500);
  for (let i = 0; i < TOTAL_SAMPLES; i++) {
    L[i] += marimbaWet[i] * 1.0;
    R[i] += marimbaWet[i] * 0.96;
  }

  // Bells (own bus → long airy delay)
  for (const ev of bells) addBell(bellBus, ev.begin * SEC_PER_BAR, noteToFreq(ev.value), 0.16);
  applyDelay(bellBus, SEC_PER_BEAT * 0.75, 0.32, 0.22);
  for (let i = 0; i < TOTAL_SAMPLES; i++) {
    L[i] += bellBus[i] * 0.92;
    R[i] += bellBus[i] * 1.0;
  }

  // Bass
  for (const ev of basses) addBass(L, R, ev.begin * SEC_PER_BAR, noteToFreq(ev.value), SEC_PER_BEAT * 1.4, 0.5);

  // Pad — Am–F–C–G
  const padChords = [
    ["a3", "c4", "e4"],
    ["f3", "a3", "c4"],
    ["c3", "e3", "g3"],
    ["g3", "b3", "d4"],
  ];
  for (let c = 0; c < Math.ceil(TOTAL_CYCLES); c++) {
    const chord = padChords[c % 4].map(noteToFreq);
    addPad(L, R, c * SEC_PER_BAR, chord, SEC_PER_BAR * 1.02, 0.12);
  }

  // Resolved C-major bloom as the groove fades.
  const resolveStart = 42.3;
  addPad(L, R, resolveStart, ["c3", "e3", "g3", "c4"].map(noteToFreq), 3.0, 0.18);
  ["c5", "e5", "g5", "c6"].forEach((nn, k) => {
    const b = new Float32Array(TOTAL_SAMPLES);
    addMarimba(b, resolveStart + 0.18 + k * 0.16, noteToFreq(nn), 0.5, 0.6);
    const w = lowpass(b, 6000);
    for (let i = 0; i < TOTAL_SAMPLES; i++) {
      L[i] += w[i];
      R[i] += w[i] * 0.97;
    }
  });
  addBell(L, R, resolveStart + 0.4, noteToFreq("c6"), 0.12, 1.4);
  addBass(L, R, resolveStart + 0.1, noteToFreq("c2"), 2.6, 0.5);

  // Master: soft-clip, fades, normalize.
  for (let i = 0; i < TOTAL_SAMPLES; i++) {
    L[i] = softclip(L[i] * 0.92);
    R[i] = softclip(R[i] * 0.92);
  }
  const fadeIn = Math.floor(0.4 * SR);
  const fadeOutStart = Math.floor(42.0 * SR);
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

  const bytes = writeWavStereo(path.join(OUT_DIR, "gt-background-music.wav"), L, R);
  return { engine, bytes, kicks: kicks.length, notes: marimbas.length, bells: bells.length };
}

// ----------------------------------------------------------------------------
// SFX — glitch (digital "error" blip)
// ----------------------------------------------------------------------------
function buildGlitch() {
  const n = Math.floor(0.34 * SR);
  const L = new Float32Array(n);
  const R = new Float32Array(n);
  // a few stepped, detuned square blips descending in pitch + bit-crush noise
  const steps = 7;
  for (let k = 0; k < steps; k++) {
    const segStart = Math.floor((k / steps) * n);
    const segEnd = Math.floor(((k + 1) / steps) * n);
    const base = 900 * Math.pow(0.82, k) * (0.9 + rand() * 0.2); // descend
    const detune = 1 + (rand() * 0.06 - 0.03);
    for (let i = segStart; i < segEnd; i++) {
      const t = i / SR;
      // square via sign of sine, two detuned voices → ring-ish
      const sq1 = Math.sign(Math.sin(TAU * base * t));
      const sq2 = Math.sign(Math.sin(TAU * base * detune * t));
      const crush = rand() > 0.85 ? rand() * 2 - 1 : 0; // sparse noise spikes
      const local = i - segStart;
      const segLen = segEnd - segStart;
      const env = adsrEnv(local, segLen, 0.0008, 0.01);
      const s = (sq1 * 0.5 + sq2 * 0.4 + crush * 0.5) * env * 0.5;
      // hard alternate pan per step for a "digital" stereo stutter
      const panL = k % 2 === 0 ? 1.0 : 0.5;
      const panR = k % 2 === 0 ? 0.5 : 1.0;
      L[i] += s * panL;
      R[i] += s * panR;
    }
  }
  // brief downward zap tail
  const zapStart = Math.floor(0.2 * SR);
  for (let i = zapStart; i < n; i++) {
    const t = (i - zapStart) / SR;
    const f = 600 * Math.exp(-t / 0.05);
    const env = Math.exp(-(i - zapStart) / (0.06 * SR));
    const s = Math.sin(TAU * f * t) * env * 0.3;
    L[i] += s;
    R[i] += s;
  }
  normalize(L, 0.5);
  normalize(R, 0.5);
  return { L, R };
}

// ----------------------------------------------------------------------------
// Main
// ----------------------------------------------------------------------------
(async () => {
  const music = await buildMusic();

  const glitch = buildGlitch();
  writeWavStereo(path.join(OUT_DIR, "sfx-glitch.wav"), glitch.L, glitch.R);

  console.log("JHBRIDGE audio generated — Google-Translate video");
  console.log("  engine        :", music.engine);
  console.log("  tempo         :", BPM, "BPM   progression Am–F–C–G → C");
  console.log("  duration      :", DURATION, "s  (", TOTAL_SAMPLES, "samples )");
  console.log("  music bytes   :", music.bytes);
  console.log("  kick onsets   :", music.kicks);
  console.log("  marimba notes :", music.notes);
  console.log("  bell notes    :", music.bells);
  console.log("  output dir    :", OUT_DIR);
})();
