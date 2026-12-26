#!/usr/bin/env node
// Original music, sound effects and optional narration, made locally. No downloads, accounts or samples.
//   audio.mjs voice script.json --out dir [--voice Samantha] [--rate 172]   macOS voices: PERSONAL, NON-COMMERCIAL USE ONLY
//       script.json: ["line", ...] or [{"text":"...","gap":0.6}]. Writes dir/NN.wav, dir/timing.json and dir/timing.js (window.TIMING).
//   audio.mjs mix --duration 12 --out mix.wav [--mood playful|warm|sneaky|bright] [--bpm 112] [--sfx sfx.json] [--voice-dir dir]
//       sfx.json: [{"t":1.2,"type":"pop","gain":1}]  types: pop ding whoosh thud tick squeak scratch spray buzz
import { execFileSync } from "node:child_process";
import { mkdirSync, readFileSync, writeFileSync, existsSync } from "node:fs";
import { join } from "node:path";
const SR = 44100, argv = process.argv.slice(2);
const opt = (n, d) => { const i = argv.indexOf(`--${n}`); return i < 0 ? d : argv[i + 1]; };

function readWav(file) {
  const b = readFileSync(file); let p = 12, ch = 1;
  while (p < b.length) { const id = b.toString("ascii", p, p + 4), n = b.readUInt32LE(p + 4);
    if (id === "fmt ") ch = b.readUInt16LE(p + 10);
    if (id === "data") { const len = Math.min(n, b.length - p - 8), a = new Float32Array(Math.floor(len / 2 / ch)); for (let i = 0; i < a.length; i++) a[i] = b.readInt16LE(p + 8 + i * 2 * ch) / 32768; return a; }
    p += 8 + n + (n & 1); }
  throw new Error("No audio in " + file);
}
function writeWav(file, L, R) {
  const b = Buffer.alloc(44 + L.length * 4);
  b.write("RIFF", 0); b.writeUInt32LE(36 + L.length * 4, 4); b.write("WAVEfmt ", 8); b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(2, 22);
  b.writeUInt32LE(SR, 24); b.writeUInt32LE(SR * 4, 28); b.writeUInt16LE(4, 32); b.writeUInt16LE(16, 34); b.write("data", 36); b.writeUInt32LE(L.length * 4, 40);
  for (let i = 0; i < L.length; i++) { b.writeInt16LE(Math.round(Math.max(-1, Math.min(1, L[i])) * 32767), 44 + i * 4); b.writeInt16LE(Math.round(Math.max(-1, Math.min(1, R[i])) * 32767), 46 + i * 4); }
  writeFileSync(file, b);
}

if (argv[0] === "voice") {
  const dir = opt("out"); mkdirSync(dir, { recursive: true });
  const lines = JSON.parse(readFileSync(argv[1], "utf8")).map((l) => (typeof l === "string" ? { text: l } : l));
  let t = Number(opt("lead", 0.6)); const timing = [];
  lines.forEach((l, i) => {
    const f = join(dir, String(i).padStart(2, "0")); writeFileSync(f + ".txt", l.text);
    execFileSync("say", ["-v", opt("voice", "Samantha"), "-r", opt("rate", "172"), "-f", f + ".txt", "-o", f + ".aiff"]);
    execFileSync("ffmpeg", ["-y", "-loglevel", "error", "-i", f + ".aiff", "-af", "highpass=f=80,equalizer=f=3500:t=q:w=1:g=2,acompressor=threshold=-20dB:ratio=3:makeup=2", "-ar", String(SR), "-ac", "1", "-c:a", "pcm_s16le", f + ".wav"]);
    const d = readWav(f + ".wav").length / SR; timing.push({ text: l.text, start: +t.toFixed(3), end: +(t + d).toFixed(3) }); t += d + (l.gap ?? 0.7);
  });
  writeFileSync(join(dir, "timing.json"), JSON.stringify(timing, null, 1)); writeFileSync(join(dir, "timing.js"), "window.TIMING=" + JSON.stringify(timing) + ";\n");
  console.log(timing.map((x) => `${x.start}-${x.end}  ${x.text}`).join("\n")); process.exit();
}
if (argv[0] !== "mix" || !opt("out") || !(Number(opt("duration")) > 0)) { console.error("usage: audio.mjs voice script.json --out dir | mix --duration s --out mix.wav [...]"); process.exit(2); }

const D = Number(opt("duration")), N = Math.ceil(D * SR), ML = new Float32Array(N), MR = new Float32Array(N), XL = new Float32Array(N), XR = new Float32Array(N);
let seed = Number(opt("seed", 7)); const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
const hz = (m) => 440 * 2 ** ((m - 69) / 12);
const add = (L, R, t, dur, pan, fn) => { const s = Math.floor(t * SR), n = Math.floor(dur * SR); for (let i = 0; i < n; i++) { const k = s + i; if (k < 0) continue; if (k >= N) break; const v = fn(i / SR); L[k] += v * Math.min(1, 1 - pan); R[k] += v * Math.min(1, 1 + pan); } };
const TAU = Math.PI * 2;
const pluck = (t, m, g, pan = 0) => { const f = hz(m); add(ML, MR, t, 0.9, pan, (x) => g * Math.min(1, x * 400) * (Math.sin(TAU * f * x) * Math.exp(-5 * x) + 0.5 * Math.sin(TAU * f * 3.99 * x) * Math.exp(-14 * x))); };
const bass = (t, m, d, g) => { const f = hz(m); add(ML, MR, t, d, 0, (x) => g * Math.min(1, x * 120) * Math.min(1, (d - x) * 25) * Math.exp(-2.2 * x) * (Math.sin(TAU * f * x) + 0.35 * Math.sin(TAU * 2 * f * x) + 0.12 * Math.sin(TAU * 3 * f * x))); };
const pad = (t, m, d, g, pan) => { const f = hz(m); add(ML, MR, t, d, pan, (x) => g * Math.min(1, x * 2.5) * Math.min(1, (d - x) * 3) * (Math.sin(TAU * f * x) + Math.sin(TAU * f * 1.004 * x) + 0.3 * Math.sin(TAU * 2 * f * x))); };
const kick = (t, g) => add(ML, MR, t, 0.28, 0, (x) => g * Math.exp(-13 * x) * Math.sin(TAU * (48 * x + 9 * (1 - Math.exp(-28 * x)))));
const shaker = (t, g) => { let p = 0; add(ML, MR, t, 0.07, 0.25, (x) => { const n = rnd() * 2 - 1, v = n - p; p = n; return g * v * Math.exp(-55 * x); }); };
const snap = (t, g) => { let p = 0; add(ML, MR, t, 0.14, -0.1, (x) => { p = p * 0.55 + (rnd() * 2 - 1) * 0.45; return g * p * Math.exp(-28 * x); }); };

const MOODS = {
  playful: { bpm: 112, root: 60, chords: [[0, 4, 7], [9, 12, 16], [5, 9, 12], [7, 11, 14]], drums: 1, pad: 0.6, arp: [0, 2, 1, 2, 0, 2, 1, 2] },
  warm: { bpm: 92, root: 58, chords: [[0, 4, 7, 11], [5, 9, 12, 16], [9, 12, 16, 19], [7, 11, 14, 17]], drums: 0.6, pad: 1, arp: [0, 1, 2, 3, 2, 1, 2, 1] },
  sneaky: { bpm: 104, root: 57, chords: [[0, 3, 7], [0, 3, 7], [5, 8, 12], [7, 11, 14]], drums: 0.8, pad: 0.35, arp: [0, -1, 1, -1, 2, 1, -1, 1] },
  bright: { bpm: 122, root: 62, chords: [[0, 4, 7], [7, 11, 14], [9, 12, 16], [5, 9, 12]], drums: 1.2, pad: 0.7, arp: [0, 1, 2, 1, 0, 1, 2, 1] },
};
const mood = MOODS[opt("mood", "playful")]; if (!mood) { console.error("Moods: " + Object.keys(MOODS).join(", ")); process.exit(2); }
const beat = 60 / Number(opt("bpm", mood.bpm)), bar = beat * 4, bars = Math.max(1, Math.floor((D - 1.2) / bar));
for (let b = 0; b < bars; b++) {
  const c = mood.chords[b % mood.chords.length], t0 = b * bar, full = b > 0;
  c.forEach((n, i) => pad(t0, mood.root - 12 + n, bar + 0.25, 0.022 * mood.pad, i * 0.35 - 0.35));
  bass(t0, mood.root - 24 + c[0], beat * 1.4, 0.2); bass(t0 + beat * 2, mood.root - 24 + c[0] + (b % 2 ? 7 : 0), beat * 1.2, 0.17);
  mood.arp.forEach((a, i) => { if (a < 0) return; pluck(t0 + i * beat / 2 + (i % 2 ? beat * 0.06 : 0), mood.root + 12 + c[a % c.length], (i % 2 ? 0.06 : 0.09), i % 2 ? 0.35 : -0.3); });
  if (b % 4 === 3) pluck(t0 + beat * 3.5, mood.root + 24 + c[0], 0.05, 0.1);
  if (full) for (let q = 0; q < 4; q++) { if (q % 2 === 0) kick(t0 + q * beat, 0.32 * mood.drums); else snap(t0 + q * beat, 0.2 * mood.drums); shaker(t0 + q * beat, 0.05 * mood.drums); shaker(t0 + (q + 0.5) * beat, 0.035 * mood.drums); }
}
// Last note resolves home instead of stopping mid-phrase.
const home = bars * bar; [0, ...mood.chords[0].slice(1), 12].forEach((n, i) => pluck(home + i * 0.05, mood.root + n, 0.11, i * 0.2 - 0.3)); bass(home, mood.root - 24, 1.2, 0.22);

const SFX = {
  spray: (t, g) => { let p = 0; add(XL, XR, t, 0.7, 0.1, (x) => { const n = rnd() * 2 - 1, v = n - p; p = n; return g * 0.09 * v * Math.min(1, x * 30) * Math.min(1, (0.7 - x) * 6); }); },
  buzz: (t, g) => add(XL, XR, t, 0.8, 0.2, (x) => { const f = TAU * (430 * x + 4 * Math.sin(x * 21) / TAU * 6); return g * 0.09 * Math.sin(Math.PI * x / 0.8) * (Math.sin(f) + 0.5 * Math.sin(2 * f) + 0.3 * Math.sin(3 * f)); }),
  pop: (t, g) => add(XL, XR, t, 0.12, 0, (x) => g * 0.4 * Math.exp(-32 * x) * Math.sin(TAU * (320 * x + 1900 * x * x))),
  ding: (t, g) => add(XL, XR, t, 1.2, 0.1, (x) => g * 0.16 * Math.exp(-4.5 * x) * (Math.sin(TAU * 1568 * x) + 0.5 * Math.sin(TAU * 3136 * x) * Math.exp(-6 * x))),
  thud: (t, g) => add(XL, XR, t, 0.3, 0, (x) => g * 0.55 * Math.exp(-15 * x) * Math.sin(TAU * (62 * x + 6 * (1 - Math.exp(-35 * x))))),
  tick: (t, g) => add(XL, XR, t, 0.04, 0, (x) => g * 0.2 * Math.exp(-120 * x) * Math.sin(TAU * 2100 * x)),
  squeak: (t, g) => [0, 0.13].forEach((o, k) => add(XL, XR, t + o, 0.1, 0.1, (x) => g * 0.13 * Math.sin(Math.PI * Math.min(1, x / 0.1)) * Math.sin(TAU * ((2300 + 350 * k) * x + 60 * Math.sin(x * 42) / TAU)))),
  whoosh: (t, g) => { let a = 0, b = 0; add(XL, XR, t, 0.5, 0, (x) => { const e = Math.sin(Math.PI * x / 0.5) ** 2, k = 0.04 + 0.22 * e; a += k * (rnd() * 2 - 1 - a); b += k * (a - b); return g * 0.9 * e * b; }); },
  scratch: (t, g) => { for (let j = 0; j < 5; j++) { let p = 0; add(XL, XR, t + j * 0.09, 0.05, -0.15, (x) => { const n = rnd() * 2 - 1, v = n - p; p = n; return g * 0.13 * v * Math.sin(Math.PI * x / 0.05); }); } },
};
const events = opt("sfx") ? JSON.parse(readFileSync(opt("sfx"), "utf8")) : [];
for (const e of events) { if (!SFX[e.type]) { console.error(`Unknown sound "${e.type}". Types: ${Object.keys(SFX).join(", ")}`); process.exit(2); } SFX[e.type](e.t, e.gain ?? 1); }

const V = new Float32Array(N), dir = opt("voice-dir");
if (dir) { if (!existsSync(join(dir, "timing.json"))) { console.error("No timing.json in " + dir); process.exit(2); }
  JSON.parse(readFileSync(join(dir, "timing.json"), "utf8")).forEach((l, i) => { const a = readWav(join(dir, String(i).padStart(2, "0") + ".wav")), s = Math.floor(l.start * SR); for (let k = 0; k < a.length && s + k < N; k++) V[s + k] += a[k]; }); }
let env = 0; const L = new Float32Array(N), R = new Float32Array(N);
for (let i = 0; i < N; i++) { const a = Math.abs(V[i]); env += (a > env ? 0.004 : 0.00004) * (a - env); const duck = 1 / (1 + 14 * env), fade = Math.min(1, (N - i) / (0.8 * SR)), m = (dir ? 0.62 : 1) * duck * fade; L[i] = ML[i] * m + XL[i] * 0.8 + V[i] * 1.1; R[i] = MR[i] * m + XR[i] * 0.8 + V[i] * 1.1; }
const raw = opt("out") + ".raw.wav"; let peak = 0; for (let i = 0; i < N; i++) peak = Math.max(peak, Math.abs(L[i]), Math.abs(R[i]));
for (let i = 0; i < N; i++) { L[i] *= 0.9 / (peak || 1); R[i] *= 0.9 / (peak || 1); }
writeWav(raw, L, R);
execFileSync("ffmpeg", ["-y", "-loglevel", "error", "-i", raw, "-af", "loudnorm=I=-15:TP=-1.5:LRA=11", "-ar", "48000", "-c:a", "pcm_s16le", opt("out")]);
execFileSync("rm", [raw]); console.log(`${opt("out")}  ${D}s`);
