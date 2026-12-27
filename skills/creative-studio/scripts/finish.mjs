#!/usr/bin/env node
// Turns real or generated clips into a finished ad. Needs ffmpeg and ffprobe.
//   finish.mjs review clip.mp4 --out tile.png          4 frames a second in a grid, to find the clean part
//   finish.mjs build edit.json --out ad.mp4            cut, match, add grain, overlay exact words and logo, add sound
// edit.json (paths are relative to it):
// { "size": "1080x1350", "fps": 30, "saturation": 0.9, "warmth": 0, "contrast": 1, "grain": 5,
//   "shots":    [{ "file": "s1.mp4", "in": 0.4, "out": 2.6, "saturation": 0.85, "x": 0.5, "y": 0.5 }, { "file": "photo.jpg", "out": 2 }],
//   "overlays": [{ "file": "hook.png", "start": 0, "end": 2 }],
//   "audio": "mix.wav" }
// x and y choose which part survives the crop: 0 is left or top, 1 is right or bottom.
// saturation, warmth and contrast on a shot replace the edit's, so shots can be matched to each other.
// Clip audio is always dropped: generated clips carry hum. Put sound in "audio".
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";

const [mode, input, ...rest] = process.argv.slice(2);
const at = rest.indexOf("--out"), out = at >= 0 ? rest[at + 1] : null;
const die = (m) => { console.error(m); process.exit(2); };
if (!["review", "build"].includes(mode) || !input || !out) die("usage: finish.mjs review clip.mp4 --out tile.png | build edit.json --out ad.mp4");
if (!existsSync(input)) die(`No such file: ${input}`);
mkdirSync(dirname(resolve(out)), { recursive: true });
const ffmpeg = (args) => { try { execFileSync("ffmpeg", ["-y", "-loglevel", "error", ...args], { stdio: ["ignore", "inherit", "pipe"] }); } catch (e) { die(String(e.stderr || e.message).trim()); } };
const probe = (f) => {
  const j = JSON.parse(execFileSync("ffprobe", ["-v", "error", "-select_streams", "v:0", "-show_entries", "stream=width,height:format=duration", "-of", "json", f]));
  return { ...j.streams[0], seconds: Number(j.format?.duration) || 0 };
};

if (mode === "review") {
  const { seconds, width, height } = probe(input), n = Math.max(1, Math.round(seconds * 4)), cols = Math.min(n, width > height ? 4 : 6);
  ffmpeg(["-i", input, "-vf", `fps=4,scale=${width > height ? 480 : 320}:-2,tile=${cols}x${Math.ceil(n / cols)}:padding=6`, "-frames:v", "1", out]);
  console.log(`${out}  ${n} frames, one every 0.25s, left to right`);
  process.exit(0);
}

let edit;
try { edit = JSON.parse(readFileSync(input, "utf8")); } catch (e) { die(`${input} is not valid JSON: ${e.message}`); }
const base = dirname(resolve(input)), [W, H] = (edit.size ?? "1080x1350").split("x").map(Number), fps = edit.fps ?? 30;
if (!(W > 0 && H > 0) || W % 2 || H % 2) die("size must be two even numbers, like 1080x1350");
if (!edit.shots?.length) die('edit.json needs at least one entry in "shots"');
const num = (v, name, lo, hi) => { if (typeof v !== "number" || !(v >= lo && v <= hi)) die(`${name} must be a number from ${lo} to ${hi}`); return v; };
const file = (f) => { const p = resolve(base, String(f)); if (!existsSync(p)) die(`No such file: ${p}`); return p; };
const args = [], graph = [];
let total = 0;
edit.shots.forEach((s, i) => {
  const f = file(s.file), photo = /\.(png|jpe?g|webp)$/i.test(f), from = num(s.in ?? 0, `shot ${i + 1} in`, 0, 3600), to = num(s.out, `shot ${i + 1} out`, 0, 3600);
  if (to <= from) die(`shot ${i + 1}: out must be later than in`);
  if (!photo && to > probe(f).seconds + 0.05) die(`shot ${i + 1}: out is ${to}s but the clip is ${probe(f).seconds}s long`);
  args.push(...(photo ? ["-loop", "1", "-framerate", String(fps), "-t", String(to - from)] : ["-ss", String(from), "-t", String(to - from)]), "-i", f);
  const g = (k, d, lo, hi) => num(s[k] ?? edit[k] ?? d, k, lo, hi), warm = g("warmth", 0, -0.3, 0.3);
  graph.push(`[${i}:v]fps=${fps},scale=${W}:${H}:force_original_aspect_ratio=increase:flags=lanczos,crop=${W}:${H}:(iw-ow)*${num(s.x ?? 0.5, "x", 0, 1)}:(ih-oh)*${num(s.y ?? 0.5, "y", 0, 1)},setsar=1,` +
    `eq=saturation=${g("saturation", 1, 0, 2)}:contrast=${g("contrast", 1, 0.5, 1.5)},colorbalance=rm=${warm}:bm=${-warm},format=yuv420p,setpts=PTS-STARTPTS[s${i}]`);
  total += Math.round((to - from) * fps) / fps;
});
const n = edit.shots.length;
// Grain goes on after the cut so every shot shares one texture, and before the words so they stay clean.
graph.push(`${edit.shots.map((_, i) => `[s${i}]`).join("")}concat=n=${n}:v=1:a=0,noise=c0s=${num(edit.grain ?? 0, "grain", 0, 40)}:c0f=t+u[v0]`);
(edit.overlays ?? []).forEach((o, i) => {
  const a = num(o.start ?? 0, "overlay start", 0, total), b = num(o.end ?? total, "overlay end", 0, total + 0.05);
  if (b <= a) die(`overlay ${i + 1}: end must be later than start`);
  const f = file(o.file), p = probe(f);
  if (p.width !== W || p.height !== H) die(`${o.file} is ${p.width}x${p.height}; render it at ${W}x${H}`);
  args.push("-loop", "1", "-framerate", String(fps), "-t", String(total), "-i", f);
  graph.push(`[${n + i}:v]format=rgba[o${i}]`, `[v${i}][o${i}]overlay=enable='gte(t,${a})*lt(t,${b})'[v${i + 1}]`);
});
const last = (edit.overlays ?? []).length;
if (edit.audio) args.push("-i", file(edit.audio));
ffmpeg([...args, "-filter_complex", graph.join(";"), "-map", `[v${last}]`, ...(edit.audio ? ["-map", `${n + last}:a`, "-c:a", "aac", "-b:a", "192k", "-af", "apad"] : []),
  "-t", String(total), "-c:v", "libx264", "-crf", "17", "-preset", "medium", "-pix_fmt", "yuv420p", "-movflags", "+faststart", out]);
console.log(`${out}  ${W}x${H}  ${total.toFixed(2)}s  ${n} shots, ${last} overlays${edit.audio ? "" : ", no sound"}`);
