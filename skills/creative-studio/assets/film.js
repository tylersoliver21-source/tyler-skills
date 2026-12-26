// Small drawing helpers for pages rendered by scripts/render.mjs. Everything is a pure function of time.
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const mix = (a, b, p) => a + (b - a) * p;
const ease = {
  out: (p) => 1 - (1 - p) ** 3, in: (p) => p ** 3, io: (p) => (p < 0.5 ? 4 * p ** 3 : 1 - (-2 * p + 2) ** 3 / 2),
  back: (p) => 1 + 2.4 * (p - 1) ** 3 + 1.4 * (p - 1) ** 2,
  spring: (p) => (p <= 0 ? 0 : p >= 1 ? 1 : 1 - Math.exp(-6 * p) * Math.cos(11 * p)),
};
// Progress of t from a to b, 0..1, eased.
const seg = (t, a, b, e = "out") => ease[e](clamp((t - a) / (b - a)));
const $ = (id) => document.getElementById(id);
const at = (id, { x = 0, y = 0, s = 1, sx = s, sy = s, r = 0, o = 1 } = {}) => { const n = $(id); n.setAttribute("transform", `translate(${x} ${y}) rotate(${r}) scale(${sx} ${sy})`); n.style.opacity = o; };
const css = (id, style) => Object.assign($(id).style, style);
const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const blend = (a, b, p) => { const A = hex(a), B = hex(b); return `rgb(${A.map((v, i) => Math.round(mix(v, B[i], p))).join(",")})`; };
