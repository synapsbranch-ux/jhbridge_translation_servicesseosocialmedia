/**
 * JHBRIDGE — procedural music + SFX generator
 * Video: "Why Haitian Creole Is Not Broken French"
 *
 * Composition method
 * ------------------
 * Patterns are written as STRUDEL mini-notation strings and the note/onset
 * events ("haps") are produced by Strudel's pattern engine (@strudel/core +
 * @strudel/mini) when it can be imported. Strudel's own audio engine
 * (superdough) is Web-Audio based and cannot run in this headless container,
 * so the events are rendered to a WAV file by a small custom Node DSP
 * synthesizer below. If the Strudel import fails for any reason, an equivalent
 * built-in mini-notation parser produces the same onsets, so the build never
 * breaks.
 *
 * Mood: soft Afro-Caribbean-inspired, modern & corporate, curious/positive.
 * Tempo: 98 BPM. Light kick + shaker + soft rim, warm marimba pluck
 * (C-major pentatonic), warm bass pulse, gentle pad, resolved C-major ending.
 *
 * Output: src/remotion/videos/haitian-creole-not-broken-french/assets/
 *   background-music.wav, sfx-pop.wav, sfx-whoosh.wav,
 *   sfx-soft-impact.wav, sfx-sparkle.wav
 */

import { writeFileSync, mkdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const OUT_DIR = path.resolve(
  __dirname,
  "../src/remotion/videos/haitian-creole-not-broken-french/assets",
);
mkdirSync(OUT_DIR, { recursive: true });

// ----------------------------------------------------------------------------
// Global timing
// ----------------------------------------------------------------------------
const SR = 44100; // sample rate
const BPM = 98;
const BEATS_PER_BAR = 4;
const SEC_PER_BEAT = 60 / BPM;
const SEC_PER_BAR = SEC_PER_BEAT * BEATS_PER_BAR; // 1 strudel cycle = 1 bar
const DURATION = 45.0; // seconds (exact)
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
const rand = mulberry32(0x4a48_4252); // "JHBR"

// ----------------------------------------------------------------------------
// Note helpers
// ----------------------------------------------------------------------------
const NOTE_SEMITONE = { c: 0, d: 2, e: 4, f: 5, g: 7, a: 9, b: 11 };
function noteToFreq(name) {
  const m = /^([a-gA-G])([#sb]?)(-?\d)$/.exec(name.trim());
  if (!m) return null;
  let semi = NOTE_SEMITONE[m[1].toLowerCase()];
  if (m[2] === "#" || m[2] === "s") semi += 1;
  if (m[2] === "b") semi -= 1;
  const octave = parseInt(m[3], 10);
  const midi = semi + (octave + 1) * 12; // MIDI note number
  return 440 * Math.pow(2, (midi - 69) / 12);
}

// ----------------------------------------------------------------------------
// Pattern engine: Strudel if available, else a small built-in parser.
// Returns events: [{ begin, end, value }] in CYCLE units over [0, cycles).
// ----------------------------------------------------------------------------
async function getStrudel() {
  try {
    const core = await import("@strudel/core");
    const miniMod = await import("@strudel/mini");
    const mini = miniMod.mini || miniMod.m || miniMod.default;
    if (typeof mini !== "function") throw new Error("no mini()");
    // Probe it once.
    const probe = mini("a b");
    if (!probe || typeof probe.queryArc !== "function")
      throw new Error("no queryArc");
    return { core, mini };
  } catch (e) {
    return null;
  }
}

// Minimal mini-notation fallback: supports space-separated steps, "~" rests,
// "[a b]" subdivision groups, and "<a b c>" per-cycle alternation. Sufficient
// for the patterns used here.
function fallbackQuery(pattern, cycles) {
  // Tokenize one cycle's worth into steps with relative [start,end] in 0..1,
  // honoring <...> alternation by cycle index.
  function parseSeq(str) {
    // returns array of tokens, each token is string | {alt:[...]} | {sub:[...]}
    const tokens = [];
    let i = 0;
    while (i < str.length) {
      const ch = str[i];
      if (ch === " ") {
        i++;
        continue;
      }
      if (ch === "[") {
        let depth = 1,
          j = i + 1;
        while (j < str.length && depth > 0) {
          if (str[j] === "[" || str[j] === "<") depth++;
          if (str[j] === "]" || str[j] === ">") depth--;
          j++;
        }
        tokens.push({ sub: parseSeq(str.slice(i + 1, j - 1)) });
        i = j;
      } else if (ch === "<") {
        let depth = 1,
          j = i + 1;
        while (j < str.length && depth > 0) {
          if (str[j] === "[" || str[j] === "<") depth++;
          if (str[j] === "]" || str[j] === ">") depth--;
          j++;
        }
        tokens.push({ alt: parseSeq(str.slice(i + 1, j - 1)) });
        i = j;
      } else {
        let j = i;
        while (j < str.length && str[j] !== " " && str[j] !== "[" && str[j] !== "<")
          j++;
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
        if (value && typeof value === "object")
          value = value.note ?? value.s ?? value.value ?? String(value);
        out.push({ begin, end, value: String(value) });
      }
      if (out.length) return out;
    } catch (e) {
      // fall through to fallback
    }
  }
  return fallbackQuery(pattern, cycles);
}

// ----------------------------------------------------------------------------
// DSP helpers
// ----------------------------------------------------------------------------
const TAU = Math.PI * 2;

// Short raised-cosine attack/release to avoid clicks.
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
// Exponential pluck/decay envelope.
function expEnv(i, decaySamples) {
  return Math.exp(-i / decaySamples);
}
function softclip(x) {
  return Math.tanh(x);
}

// One-pole low-pass over a buffer (in place-ish, returns new array).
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
// Instrument voices — each writes into stereo bus at sample offset.
// ----------------------------------------------------------------------------
function addKick(L, R, startSec, gain) {
  const start = Math.floor(startSec * SR);
  const dur = Math.floor(0.22 * SR);
  for (let i = 0; i < dur; i++) {
    const idx = start + i;
    if (idx >= L.length) break;
    const t = i / SR;
    const f = 48 + (120 - 48) * Math.exp(-t / 0.03); // pitch drop 120 -> 48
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
  // noise burst, high-passed (1st difference) for a "tss".
  let prev = 0;
  for (let i = 0; i < dur; i++) {
    const idx = start + i;
    if (idx >= L.length) break;
    const n = rand() * 2 - 1;
    const hp = n - prev;
    prev = n;
    const env = expEnv(i, 0.018 * SR) * adsrEnv(i, dur, 0.001, 0.02);
    const s = hp * env * gain * (accent ? 1 : 0.62);
    // pan slightly right for width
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
    R[idx] += s * 0.85; // pan slightly left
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

function addBass(L, R, startSec, freq, durSec, gain) {
  if (!freq) return;
  const start = Math.floor(startSec * SR);
  const dur = Math.floor(durSec * SR);
  for (let i = 0; i < dur; i++) {
    const idx = start + i;
    if (idx >= L.length) break;
    const t = i / SR;
    // warm: fundamental + a touch of 2nd + 3rd, gentle decay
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

// Simple eighth-note feedback delay applied to a mono bus (for marimba space).
function applyDelay(bus, delaySec, feedback, wet) {
  const d = Math.floor(delaySec * SR);
  const out = new Float32Array(bus.length);
  for (let i = 0; i < bus.length; i++) {
    const echo = i >= d ? out[i - d] * feedback : 0;
    out[i] = bus[i] + echo;
  }
  // mix wet
  for (let i = 0; i < bus.length; i++) bus[i] = bus[i] + out[i] * wet;
  return bus;
}

// ----------------------------------------------------------------------------
// WAV writer (16-bit PCM)
// ----------------------------------------------------------------------------
function writeWavStereo(filePath, L, R) {
  const n = L.length;
  const bytesPerSample = 2;
  const blockAlign = 2 * bytesPerSample;
  const dataSize = n * blockAlign;
  const buffer = Buffer.alloc(44 + dataSize);
  buffer.write("RIFF", 0);
  buffer.writeUInt32LE(36 + dataSize, 4);
  buffer.write("WAVE", 8);
  buffer.write("fmt ", 12);
  buffer.writeUInt32LE(16, 16);
  buffer.writeUInt16LE(1, 20); // PCM
  buffer.writeUInt16LE(2, 22); // channels
  buffer.writeUInt32LE(SR, 24);
  buffer.writeUInt32LE(SR * blockAlign, 28);
  buffer.writeUInt16LE(blockAlign, 32);
  buffer.writeUInt16LE(16, 34);
  buffer.write("data", 36);
  buffer.writeUInt32LE(dataSize, 40);
  let off = 44;
  for (let i = 0; i < n; i++) {
    let l = Math.max(-1, Math.min(1, L[i]));
    let r = Math.max(-1, Math.min(1, R[i]));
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
// Build the background music
// ----------------------------------------------------------------------------
async function buildMusic() {
  const strudel = await getStrudel();
  const engine = strudel ? "Strudel (@strudel/core + @strudel/mini)" : "built-in mini-notation fallback";

  const L = new Float32Array(TOTAL_SAMPLES);
  const R = new Float32Array(TOTAL_SAMPLES);
  const marimbaBus = new Float32Array(TOTAL_SAMPLES);

  // --- Strudel-style mini-notation patterns -------------------------------
  const kickPat = "k ~ ~ ~ k ~ ~ ~"; // beats 1 & 3
  const shakerPat = "s s s s s s s s"; // eighth notes
  const rimPat = "~ ~ r ~ ~ ~ r ~"; // soft backbeat (2 & 4)
  // 4-bar marimba over C-G-Am-F (C-major pentatonic notes)
  const marimbaPat =
    "<[c5 ~ e5 ~ g5 ~ e5 ~] [d5 ~ g5 ~ a5 ~ g5 ~] [a4 ~ c5 ~ e5 ~ c5 ~] [c5 ~ a4 ~ g4 ~ e4 ~]>";
  // bass root pulse on beats 1 & 3 across the 4-bar progression
  const bassPat =
    "<[c2 ~ c2 ~] [g2 ~ g2 ~] [a2 ~ a2 ~] [f2 ~ f2 ~]>";

  const kicks = await queryPattern(strudel, kickPat, TOTAL_CYCLES);
  const shakers = await queryPattern(strudel, shakerPat, TOTAL_CYCLES);
  const rims = await queryPattern(strudel, rimPat, TOTAL_CYCLES);
  const marimbas = await queryPattern(strudel, marimbaPat, TOTAL_CYCLES);
  const basses = await queryPattern(strudel, bassPat, TOTAL_CYCLES);

  // Drums
  for (const ev of kicks) addKick(L, R, ev.begin * SEC_PER_BAR, 0.9);
  shakers.forEach((ev) => {
    const stepInBar = Math.round((ev.begin % 1) * 8);
    const accent = stepInBar % 2 === 1; // accent offbeats for lilt
    addShaker(L, R, ev.begin * SEC_PER_BAR, 0.32 + rand() * 0.05, accent);
  });
  for (const ev of rims) addRim(L, R, ev.begin * SEC_PER_BAR, 0.42);
  // light fill: extra rim on the last eighth of every 4th bar
  for (let c = 3; c < Math.floor(TOTAL_CYCLES); c += 4) {
    addRim(L, R, (c + 7 / 8) * SEC_PER_BAR, 0.34);
    addRim(L, R, (c + 7.5 / 8) * SEC_PER_BAR, 0.28);
  }

  // Marimba (into its own bus so we can add delay/space)
  for (const ev of marimbas) {
    const f = noteToFreq(ev.value);
    addMarimba(marimbaBus, ev.begin * SEC_PER_BAR, f, 0.5 + rand() * 0.06);
  }
  applyDelay(marimbaBus, SEC_PER_BEAT / 2, 0.28, 0.16); // 8th-note echo
  const marimbaWet = lowpass(marimbaBus, 6500);
  for (let i = 0; i < TOTAL_SAMPLES; i++) {
    L[i] += marimbaWet[i] * 1.0;
    R[i] += marimbaWet[i] * 0.96;
  }

  // Bass
  for (const ev of basses) {
    const f = noteToFreq(ev.value);
    addBass(L, R, ev.begin * SEC_PER_BAR, f, SEC_PER_BEAT * 1.4, 0.5);
  }

  // Pad — soft triad per bar following C-G-Am-F
  const padChords = [
    ["c3", "e3", "g3"],
    ["g3", "b3", "d4"],
    ["a3", "c4", "e4"],
    ["f3", "a3", "c4"],
  ];
  for (let c = 0; c < Math.ceil(TOTAL_CYCLES); c++) {
    const chord = padChords[c % 4].map(noteToFreq);
    addPad(L, R, c * SEC_PER_BAR, chord, SEC_PER_BAR * 1.02, 0.12);
  }

  // Resolved C-major ending that blooms while the groove fades.
  const resolveStart = 42.3;
  addPad(L, R, resolveStart, ["c3", "e3", "g3", "c4"].map(noteToFreq), 3.0, 0.18);
  ["c5", "e5", "g5", "c6"].forEach((nn, k) =>
    addMarimba(marimbaBus, 0, noteToFreq(nn), 0), // no-op safety
  );
  ["c5", "e5", "g5", "c6"].forEach((nn, k) => {
    const b = new Float32Array(TOTAL_SAMPLES);
    addMarimba(b, resolveStart + 0.18 + k * 0.16, noteToFreq(nn), 0.5, 0.6);
    const w = lowpass(b, 6000);
    for (let i = 0; i < TOTAL_SAMPLES; i++) {
      L[i] += w[i];
      R[i] += w[i] * 0.97;
    }
  });
  addBass(L, R, resolveStart + 0.1, noteToFreq("c2"), 2.6, 0.5);

  // Master: gentle soft-clip, fades, normalize.
  for (let i = 0; i < TOTAL_SAMPLES; i++) {
    L[i] = softclip(L[i] * 0.92);
    R[i] = softclip(R[i] * 0.92);
  }
  // fade in (0.4s) and resolved fade out (42.0s -> 45.0s)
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

  const bytes = writeWavStereo(path.join(OUT_DIR, "background-music.wav"), L, R);
  return { engine, bytes, kicks: kicks.length, notes: marimbas.length };
}

// ----------------------------------------------------------------------------
// SFX
// ----------------------------------------------------------------------------
function buildPop() {
  const n = Math.floor(0.12 * SR);
  const buf = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const t = i / SR;
    const f = 700 + 700 * Math.exp(-t / 0.02); // quick upward "pop"
    const env = Math.exp(-i / (0.05 * SR)) * adsrEnv(i, n, 0.002, 0.03);
    const tick = i < 40 ? (rand() * 2 - 1) * 0.25 * (1 - i / 40) : 0;
    buf[i] = (Math.sin(TAU * f * t) * 0.9 + tick) * env;
  }
  normalize(buf, 0.6);
  return buf;
}

function buildWhoosh() {
  const n = Math.floor(0.55 * SR);
  const L = new Float32Array(n);
  const R = new Float32Array(n);
  let lp = 0;
  for (let i = 0; i < n; i++) {
    const t = i / SR;
    const prog = i / n;
    const noise = rand() * 2 - 1;
    // band emphasis sweep via moving low-pass cutoff
    const cutoff = 500 + 3500 * Math.sin(Math.PI * prog);
    const dt = 1 / SR;
    const rc = 1 / (TAU * cutoff);
    const alpha = dt / (rc + dt);
    lp = lp + alpha * (noise - lp);
    const band = noise - lp; // high-passed-ish noise
    const env = Math.sin(Math.PI * prog) ** 1.4; // swell in/out
    const s = band * env * 0.7;
    const pan = prog; // L -> R sweep
    L[i] = s * (1 - pan);
    R[i] = s * pan;
  }
  normalize(L, 0.5);
  normalize(R, 0.5);
  return { L, R };
}

function buildSoftImpact() {
  const n = Math.floor(0.45 * SR);
  const buf = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const t = i / SR;
    const f = 55 + 45 * Math.exp(-t / 0.05);
    const env = Math.exp(-i / (0.16 * SR)) * adsrEnv(i, n, 0.003, 0.06);
    const body = Math.sin(TAU * f * t);
    const air = i < 0.05 * SR ? (rand() * 2 - 1) * 0.2 * Math.exp(-i / (0.02 * SR)) : 0;
    buf[i] = (body * 0.95 + air) * env;
  }
  const lp = lowpass(buf, 1200);
  normalize(lp, 0.62);
  return lp;
}

function buildSparkle() {
  const n = Math.floor(0.55 * SR);
  const buf = new Float32Array(n);
  const partials = [1568, 2349, 3136, 4186]; // G6, D7, G7, C8-ish bells
  partials.forEach((f, k) => {
    const onset = Math.floor((0.04 + k * 0.045) * SR);
    for (let i = 0; i + onset < n; i++) {
      const t = i / SR;
      const env = Math.exp(-i / (0.12 * SR)) * adsrEnv(i, n - onset, 0.002, 0.05);
      buf[i + onset] += Math.sin(TAU * f * t) * env * (0.5 - k * 0.07);
    }
  });
  normalize(buf, 0.45);
  return buf;
}

// ----------------------------------------------------------------------------
// Main
// ----------------------------------------------------------------------------
(async () => {
  const music = await buildMusic();

  const pop = buildPop();
  writeWavMono(path.join(OUT_DIR, "sfx-pop.wav"), pop);

  const whoosh = buildWhoosh();
  writeWavStereo(path.join(OUT_DIR, "sfx-whoosh.wav"), whoosh.L, whoosh.R);

  const impact = buildSoftImpact();
  writeWavMono(path.join(OUT_DIR, "sfx-soft-impact.wav"), impact);

  const sparkle = buildSparkle();
  writeWavMono(path.join(OUT_DIR, "sfx-sparkle.wav"), sparkle);

  console.log("JHBRIDGE audio generated");
  console.log("  engine        :", music.engine);
  console.log("  tempo         :", BPM, "BPM");
  console.log("  duration      :", DURATION, "s  (", TOTAL_SAMPLES, "samples )");
  console.log("  music bytes   :", music.bytes);
  console.log("  kick onsets   :", music.kicks);
  console.log("  marimba notes :", music.notes);
  console.log("  output dir    :", OUT_DIR);
})();
