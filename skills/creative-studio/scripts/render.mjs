#!/usr/bin/env node
// Render an HTML page to video, stills or a contact sheet with installed Chrome + ffmpeg. No npm packages.
// Page contract: window.DURATION (seconds) and window.seek(t), which draws the frame for time t and nothing else.
//   render.mjs page.html --out ad.mp4 --size 1080x1350 [--fps 30] [--audio mix.wav] [--query "k=v"]
//   render.mjs page.html --out ad.png --size 1080x1080 --still 9.5
//   render.mjs page.html --out sheet.png --size 1920x1080 --sheet 12        evenly spaced frames
//   render.mjs page.html --out sheet.png --size 1920x1080 --at 9.6,9.8,10   chosen frames, for transitions
//   render.mjs page.html --out text.png --still 0 --transparent            words and logo only, to lay over footage
//   render.mjs page.html --check --size 1080x1920 [--still 0]               text off frame, overlapping or outside the 9:16 safe area
import { spawn, spawnSync } from "node:child_process";
import { existsSync, mkdtempSync, mkdirSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { cpus, homedir, tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { pathToFileURL } from "node:url";

const argv = process.argv.slice(2);
const opt = (name, fallback) => { const i = argv.indexOf(`--${name}`); return i < 0 ? fallback : argv[i + 1]; };
const page = argv[0];
const out = opt("out") && resolve(opt("out"));
const checking = argv.includes("--check");
if (!page || page.startsWith("--") || !(out || checking)) { console.error("usage: render.mjs page.html --out file.mp4|png --size WxH [--fps 30] [--audio f] [--still t [--transparent] | --sheet n | --at t,t | --check] [--query k=v]"); process.exit(2); }
if (!existsSync(page)) { console.error(`No such page: ${page}`); process.exit(2); }
const [W, H] = opt("size", "1920x1080").split("x").map(Number);
const fps = Number(opt("fps", 30));
if (!(W > 0 && H > 0 && fps > 0)) { console.error("Bad --size or --fps"); process.exit(2); }

function findChrome() {
  const cache = [join(homedir(), "Library/Caches/ms-playwright"), join(homedir(), ".cache/ms-playwright")];
  const found = [process.env.CHROME_PATH, "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", "/usr/bin/google-chrome", "/usr/bin/chromium", "/usr/bin/chromium-browser"];
  for (const root of cache) if (existsSync(root)) for (const d of readdirSync(root)) if (d.startsWith("chromium"))
    for (const sub of existsSync(join(root, d)) ? readdirSync(join(root, d)) : []) for (const bin of ["chrome-headless-shell", "chrome"]) found.push(join(root, d, sub, bin));
  return found.find((p) => p && existsSync(p));
}
const chrome = findChrome();
if (!chrome) { console.error("Chrome not found. Install Google Chrome or set CHROME_PATH."); process.exit(1); }

// Runs inside the page. Boxes come from the drawn text, so wrapping and scaling count.
const textIssues = (t) => {
  seek(t);
  const W = innerWidth, H = innerHeight, boxes = [];
  const opacity = (e) => { let o = 1; for (; e; e = e.parentElement) o *= Number(getComputedStyle(e).opacity); return o; };
  const solid = (e) => { const s = getComputedStyle(e), a = s.backgroundColor.match(/[\d.]+/g) ?? []; return (a.length === 3 || Number(a[3]) > 0.95) && opacity(e) > 0.95; };
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  while (walker.nextNode()) {
    const node = walker.currentNode, el = node.parentElement;
    if (!node.data.trim() || el.closest("script,style,defs") || getComputedStyle(el).visibility === "hidden" || opacity(el) < 0.08) continue;
    const range = document.createRange(); range.selectNodeContents(node);
    const rects = el.namespaceURI.endsWith("svg") ? [el.getBoundingClientRect()] : [...range.getClientRects()];
    for (const r of rects) {
      if (r.width < 2 || r.right < 0 || r.left > W || r.bottom < 0 || r.top > H) continue;
      const stack = document.elementsFromPoint(Math.min(W - 1, Math.max(0, (r.left + r.right) / 2)), Math.min(H - 1, Math.max(0, (r.top + r.bottom) / 2)));
      const i = stack.findIndex((e) => e === el || el.contains(e));
      if (i > 0 && stack.slice(0, i).some((e) => !e.contains(el) && solid(e))) continue;
      const pad = r.height * 0.16; // line boxes are taller than the letters
      boxes.push({ el, s: node.data.trim().replace(/\s+/g, " ").slice(0, 32), l: r.left, r: r.right, t: r.top + pad, b: r.bottom - pad });
    }
  }
  const out = new Set();
  for (const e of document.querySelectorAll("[data-lines]")) {
    if (opacity(e) < 0.08 || !e.textContent.trim()) continue;
    const range = document.createRange(); range.selectNodeContents(e);
    const tops = []; for (const r of range.getClientRects()) if (r.width > 1 && !tops.some((y) => Math.abs(y - r.top) < r.height / 2)) tops.push(r.top);
    if (tops.length > Number(e.dataset.lines)) out.add(`wraps to ${tops.length} lines, planned ${e.dataset.lines}: "${e.textContent.trim().slice(0, 32)}"`);
  }
  boxes.forEach((a, i) => {
    if (a.l < -1 || a.r > W + 1 || a.t < -1 || a.b > H + 1) out.add(`off frame: "${a.s}"`);
    else if (H / W > 1.7 && (a.t < 270 * H / 1920 || a.b > 1250 * H / 1920 || a.l < 60 * W / 1080 || a.r > 1020 * W / 1080)) out.add(`outside 9:16 safe area: "${a.s}"`);
    boxes.slice(i + 1).forEach((b) => { if (a.el !== b.el && !a.el.contains(b.el) && !b.el.contains(a.el) && Math.min(a.r, b.r) - Math.max(a.l, b.l) > 4 && Math.min(a.b, b.b) - Math.max(a.t, b.t) > 4) out.add(`overlap: "${a.s}" and "${b.s}"`); });
  });
  return [...out];
};

const work = mkdtempSync(join(tmpdir(), "studio-"));
if (out) mkdirSync(dirname(out), { recursive: true });
const proc = spawn(chrome, ["--headless", "--remote-debugging-port=0", `--user-data-dir=${join(work, "profile")}`, "--no-first-run", "--disable-renderer-backgrounding", "--disable-backgrounding-occluded-windows", "--disable-background-timer-throttling", "--hide-scrollbars", "--force-color-profile=srgb", "--allow-file-access-from-files", "about:blank"], { stdio: ["ignore", "ignore", "pipe"] });
const cleanup = () => { proc.kill(); try { rmSync(work, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 }); } catch {} };

try {
  const ws = await new Promise((ok, no) => {
    let log = ""; const timer = setTimeout(() => no(new Error("Chrome did not start:\n" + log)), 20000);
    proc.stderr.on("data", (d) => { log += d; const m = log.match(/ws:\/\/\S+/); if (m) { clearTimeout(timer); ok(m[0]); } });
    proc.on("exit", () => no(new Error("Chrome exited early:\n" + log)));
  });
  const sock = new WebSocket(ws);
  await new Promise((ok, no) => { sock.onopen = ok; sock.onerror = no; });
  let id = 0; const waiting = new Map(); const errors = new Set();
  sock.onmessage = (e) => {
    const m = JSON.parse(e.data);
    if (m.method === "Runtime.exceptionThrown") errors.add(m.params.exceptionDetails.exception?.description ?? m.params.exceptionDetails.text);
    if (!waiting.has(m.id)) return;
    const [ok, no] = waiting.get(m.id); waiting.delete(m.id);
    m.error ? no(new Error(m.error.message)) : ok(m.result);
  };
  const send = (method, params = {}, sessionId) => new Promise((ok, no) => {
    const n = ++id, timer = setTimeout(() => { waiting.delete(n); no(new Error(`Chrome did not answer ${method} within 30 s`)); }, 30000);
    waiting.set(n, [(v) => { clearTimeout(timer); ok(v); }, (e) => { clearTimeout(timer); no(e); }]);
    sock.send(JSON.stringify({ id: n, method, params, sessionId }));
  });
  const evaluate = async (s, expression) => {
    const r = await send("Runtime.evaluate", { expression, awaitPromise: true, returnByValue: true }, s);
    if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description ?? r.exceptionDetails.text);
    return r.result.value;
  };
  const url = pathToFileURL(resolve(page)).href + (opt("query") ? `?${opt("query")}` : "");
  async function openTab() {
    const { targetId } = await send("Target.createTarget", { url: "about:blank", newWindow: true });
    const { sessionId: s } = await send("Target.attachToTarget", { targetId, flatten: true });
    await send("Runtime.enable", {}, s);
    await send("Emulation.setDeviceMetricsOverride", { width: W, height: H, deviceScaleFactor: 1, mobile: false }, s);
    await send("Emulation.setFocusEmulationEnabled", { enabled: true }, s);
    await send("Page.navigate", { url }, s);
    for (let i = 0; ; i++) {
      if (await evaluate(s, "document.readyState==='complete' && typeof window.seek==='function'").catch(() => false)) break;
      if (i > 150) throw new Error("Page never defined window.seek(t). " + [...errors].join("\n"));
      await new Promise((r) => setTimeout(r, 100));
    }
    // Draw once so every font is requested, then wait for them.
    await evaluate(s, "(async()=>{seek(0);await document.fonts.ready;for(const f of document.fonts)await f.load().catch(()=>{});await document.fonts.ready})()");
    return s;
  }
  const shot = async (s, t, format) => {
    await evaluate(s, `(async()=>{seek(${t});await new Promise(r=>{requestAnimationFrame(()=>requestAnimationFrame(r));setTimeout(r,60)})})()`);
    const { data } = await send("Page.captureScreenshot", format === "png" ? { format } : { format, quality: 95 }, s);
    return Buffer.from(data, "base64");
  };
  const ffmpeg = (args) => { const r = spawnSync("ffmpeg", ["-y", "-hide_banner", "-loglevel", "error", ...args], { encoding: "utf8" }); if (r.status !== 0) throw new Error("ffmpeg failed: " + (r.stderr || r.error)); };

  const first = await openTab();
  if (argv.includes("--transparent")) await send("Emulation.setDefaultBackgroundColorOverride", { color: { r: 0, g: 0, b: 0, a: 0 } }, first);
  const duration = Number(await evaluate(first, "window.DURATION"));
  if (checking) {
    if (!argv.includes("--still") && !(duration > 0)) throw new Error("Page must set window.DURATION in seconds. Checking an image, not a video? Add --still 0.");
    const times = argv.includes("--still") ? [Number(opt("still"))] : Array.from({ length: Math.ceil(duration / 0.1) }, (_, i) => i * 0.1);
    const found = new Map();
    for (const t of times) for (const issue of await evaluate(first, `(${textIssues})(${t})`)) {
      const f = found.get(issue) ?? found.set(issue, []).get(issue); f.push(t);
    }
    for (const [issue, at] of found) console.log(`${at[0].toFixed(1)}s${at.length > 1 ? `-${at.at(-1).toFixed(1)}s (${at.length} samples)` : ""}  ${issue}`);
    console.log(found.size ? `${found.size} text issue(s). Text sliding in or out is fine; anything held on screen is not.` : "Text check passed. It cannot see text over art, or a wrapped line without data-lines: look at the frames too.");
  } else if (argv.includes("--still")) writeFileSync(out, await shot(first, Number(opt("still")), "png"));
  else {
    if (!(duration > 0)) throw new Error("Page must set window.DURATION in seconds.");
    const n = argv.includes("--at") ? opt("at").split(",").length : argv.includes("--sheet") ? Number(opt("sheet")) : 0;
    const times = argv.includes("--at") ? opt("at").split(",").map(Number) : n ? Array.from({ length: n }, (_, i) => ((i + 0.5) * duration) / n) : Array.from({ length: Math.round(duration * fps) }, (_, i) => i / fps);
    const tabs = [first]; const want = Math.min(6, Math.max(1, Math.floor(cpus().length / 2)), times.length);
    while (tabs.length < want) tabs.push(await openTab());
    let next = 0;
    await Promise.all(tabs.map(async (s) => { while (next < times.length) { const i = next++; writeFileSync(join(work, `f${String(i).padStart(6, "0")}.jpg`), await shot(s, times[i], "jpeg")); } }));
    if (n) { const cols = Math.ceil(Math.sqrt(n * (H / W) * 1.6)); ffmpeg(["-i", join(work, "f%06d.jpg"), "-vf", `scale=${Math.round(1800 / cols)}:-2,tile=${cols}x${Math.ceil(n / cols)}:padding=6`, "-frames:v", "1", out]); }
    else {
      const audio = opt("audio");
      ffmpeg(["-framerate", String(fps), "-i", join(work, "f%06d.jpg"), ...(audio ? ["-i", audio] : []), "-map", "0:v", ...(audio ? ["-map", "1:a", "-c:a", "aac", "-b:a", "192k"] : []),
        "-vf", "scale=out_color_matrix=bt709:out_range=tv,format=yuv420p", "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", "-c:v", "libx264", "-preset", "medium", "-crf", "17", "-t", String(duration), "-movflags", "+faststart", out]);
    }
  }
  if (errors.size) { console.error("Page errors:\n" + [...errors].join("\n")); process.exitCode = 1; }
  if (out && !checking) console.log(`${out}  ${W}x${H}` + (argv.includes("--still") ? "" : `  ${duration}s`));
} catch (e) { console.error(e.message); process.exitCode = 1; } finally { cleanup(); }
process.exit();
