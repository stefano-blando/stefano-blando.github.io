/**
 * The widget kit: what every interactive figure on the site shares.
 *
 * One grammar for all of them (decided 2026-12-24): colours come only from the
 * CSS variables (so a figure follows the light/dark toggle without knowing the
 * hex values), the same controls (`.wk-*` in styles/widgets.css), English or
 * Italian from <html lang>, nothing moves under prefers-reduced-motion, and
 * nothing draws while off screen.
 *
 * A widget is a module exporting `mount(root)`; widgets/mount.js loads it when
 * its `<div data-widget="…">` comes near the viewport.
 */

export const lang = () => ((document.documentElement.lang || 'en').startsWith('it') ? 'it' : 'en');
export const reducedMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
export const isLight = () => document.documentElement.dataset.theme === 'light';

export const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
export const lerp = (a, b, t) => a + (b - a) * t;
export const ease = (t) => 1 - (1 - t) ** 3;
export const easeInOut = (t) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);

/** A number in the reader's language: decimal comma in Italian, true minus sign. */
export function num(x, digits = 1, { sign = false } = {}) {
  const s = Math.abs(x).toFixed(digits);
  const out = (lang() === 'it' ? s.replace('.', ',') : s);
  return `${x < 0 ? '−' : sign ? '+' : ''}${out}`;
}

/** Any CSS colour → [r, g, b] (0–255), resolved by the browser itself. */
const probe = typeof document !== 'undefined' ? document.createElement('canvas').getContext('2d') : null;
export function rgb(colour) {
  if (!probe) return [0, 0, 0];
  probe.fillStyle = '#000';
  probe.fillStyle = colour;
  const v = probe.fillStyle; // "#rrggbb" or "rgba(r, g, b, a)"
  if (v[0] === '#') { const n = parseInt(v.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; }
  return v.match(/[\d.]+/g).slice(0, 3).map(Number);
}
export const rgba = (colour, a) => { const [r, g, b] = rgb(colour); return `rgba(${r},${g},${b},${a})`; };
export function mix(a, b, t) {
  const x = rgb(a), y = rgb(b);
  return `rgb(${x.map((v, i) => Math.round(v + (y[i] - v) * t)).join(',')})`;
}

/**
 * The palette as the page currently has it. `bg` is the page ground, `text`
 * the ink; `mark` is the protagonist (amber in dark, vermiglio in light);
 * `cat` the five series colours in fixed order (slot 0 = the protagonist).
 */
export function colours(el = document.documentElement) {
  const cs = getComputedStyle(el);
  const v = (n) => cs.getPropertyValue(n).trim();
  return {
    light: isLight(),
    bg: v('--ink'), text: v('--paper'), muted: v('--muted'), dim: v('--dim'),
    line: v('--line'), raised: v('--raised'), accent: v('--gold'), lapis: v('--teal'),
    mark: v('--mark'), crowd: v('--crowd'),
    cat: [1, 2, 3, 4, 5].map((i) => v(`--cat-${i}`)),
  };
}

/** Calls `fn(colours)` now and after every theme switch. */
export function onTheme(fn) {
  const run = () => fn(colours());
  const handler = () => requestAnimationFrame(run);
  window.addEventListener('themechange', handler);
  run();
  return () => window.removeEventListener('themechange', handler);
}

/** Small DOM helper: el('div', 'wk-stat', '<b>…</b>'). */
export function el(tag, cls, html) {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (html != null) n.innerHTML = html;
  return n;
}

/**
 * A canvas that stays sharp and sized: CSS width from its box, height from
 * `height(w)`, backing store at device pixel ratio (≤ 2). `onSize(W, H)` after
 * every change; `ctx` is pre-scaled to CSS pixels.
 */
export function sharpCanvas(canvas, height, onSize) {
  const ctx = canvas.getContext('2d');
  const s = { ctx, W: 0, H: 0, dpr: 1 };
  const fit = () => {
    const w = canvas.clientWidth;
    if (!w) return;
    s.dpr = Math.min(2, window.devicePixelRatio || 1);
    s.W = w;
    s.H = Math.round(height(w));
    canvas.width = Math.round(s.W * s.dpr);
    canvas.height = Math.round(s.H * s.dpr);
    canvas.style.height = `${s.H}px`;
    ctx.setTransform(s.dpr, 0, 0, s.dpr, 0, 0);
    onSize?.(s.W, s.H);
  };
  new ResizeObserver(fit).observe(canvas);
  fit();
  return s;
}

/**
 * A frame loop that runs only while `root` is on screen and the tab is
 * visible. `tick(dt, t)` gets milliseconds; return false to idle (the loop
 * stops asking for frames until `wake()`).
 */
export function loop(root, tick) {
  let on = false, raf = 0, last = 0, idle = false, t = 0;
  const frame = (ts) => {
    raf = 0;
    const dt = Math.min(64, ts - (last || ts));
    last = ts;
    t += dt;
    idle = tick(dt, t) === false;
    if (on && !idle) raf = requestAnimationFrame(frame);
  };
  const start = () => { if (!raf && on && !document.hidden) { last = 0; raf = requestAnimationFrame(frame); } };
  new IntersectionObserver((es) => { on = es[0].isIntersecting; if (on) start(); }, { threshold: 0.12 }).observe(root);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) start(); });
  return { wake() { idle = false; start(); }, get visible() { return on; } };
}

const ICON = {
  play: '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4.5 2.8v10.4L13 8z" fill="currentColor"/></svg>',
  pause: '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4 2.8h2.8v10.4H4zM9.2 2.8H12v10.4H9.2z" fill="currentColor"/></svg>',
  replay: '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M8 3a5 5 0 1 1-4.6 3" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/><path d="M2.6 2.6v3.8h3.8" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>',
};

/** Play/pause with an icon and a word. `set('play'|'pause'|'replay')`. */
export function playButton(words) {
  const b = el('button', 'wk-btn wk-play');
  b.type = 'button';
  const set = (state) => {
    b.dataset.state = state;
    b.innerHTML = `${ICON[state]}<span>${words[state]}</span>`;
  };
  set('pause');
  return { node: b, set };
}

/** A range input in the kit's style. */
export function slider({ min = 0, max = 1, step = 1, value = 0, label = '' }) {
  const s = el('input', 'wk-range');
  Object.assign(s, { type: 'range', min, max, step, value });
  s.setAttribute('aria-label', label);
  return s;
}

/**
 * A row of mutually exclusive buttons (layers, modes, parameters).
 * `options` = [{ key, label }]; `onPick(key)` on change.
 */
export function segmented(options, onPick, { label = '', value = options[0]?.key } = {}) {
  const g = el('div', 'wk-seg');
  g.setAttribute('role', 'group');
  if (label) g.setAttribute('aria-label', label);
  const buttons = options.map(({ key, label: text }) => {
    const b = el('button', '', text);
    b.type = 'button';
    b.dataset.key = key;
    b.setAttribute('aria-pressed', String(key === value));
    b.addEventListener('click', () => { pick(key); onPick(key); });
    g.appendChild(b);
    return b;
  });
  const pick = (key) => buttons.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.key === key)));
  return { node: g, pick };
}

/** Fetch JSON once per URL, shared between widgets on the page. */
const cache = new Map();
export function data(url) {
  if (!cache.has(url)) cache.set(url, fetch(url).then((r) => { if (!r.ok) throw new Error(`${url}: ${r.status}`); return r.json(); }));
  return cache.get(url);
}
