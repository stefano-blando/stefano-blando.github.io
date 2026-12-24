/**
 * Covers as figures.
 *
 * Every project and post that has no real picture (a photo, a slide, a figure
 * from the paper) gets a figure computed from its own kind of work: a model run
 * many times with its band, a network, a robust fit, a forecast fan, a network
 * with an adapter… One style for all; colour is the research pillar, the figure
 * type is the method, and the page id seeds the randomness, so a cover is
 * unique and the same on every run. Decided 2026-11-30 (replaces the AI renders).
 *
 * Run by hand, not in CI: `npm run figures`. It writes `featured.png` into each
 * bundle listed in FIGURES and the captions into src/data/figures.json. The
 * PNG is rasterised by a local headless Chrome (CHROME=… or the Playwright cache).
 */
import { writeFileSync, mkdirSync, existsSync, readdirSync, rmSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { homedir, tmpdir } from 'node:os';

const here = dirname(fileURLToPath(import.meta.url));
const W = 1600, H = 1000;

const DARK_C = {
  ground: '#17181C',
  faint: 'rgba(147,163,181,0.10)',
  dim: 'rgba(147,163,181,0.32)',
  mid: '#93A3B5',
  bright: '#E8EEF5',
};
/** Pillar colours: caos.blando pigments, lifted where needed to read on the dark ground. */
const DARK_PILLAR = {
  agents: '#EE5D2B', // vermiglio
  world: '#5B8BE0', // lapislazzuli
  flows: '#D3A043', // ocra
  rules: '#C95C95', // porpora
  trust: '#7DBA8C', // salvia
  purpose: '#4FB3AC', // verderame
  side: '#A6BBD2', // side projects: the ice of the wallpaper's glow
};

/** The light theme (travertino): the same figures drawn in ink on paper, pillars in the
 *  caos.blando pigments at their paper strength (every one ≥ 3:1 on the ground). */
const LIGHT_C = {
  ground: '#ECE4D4',
  faint: 'rgba(42,33,28,0.09)',
  dim: 'rgba(42,33,28,0.30)',
  mid: '#76828D',
  bright: '#2A211C',
};
const LIGHT_PILLAR = {
  agents: '#E44A08', // vermiglio
  world: '#2D52B3', // lapislazzuli
  flows: '#A97416', // ocra
  rules: '#973069', // porpora
  trust: '#3F7A4E', // salvia, one step darker for paper
  purpose: '#287D79', // verderame
  side: '#5E7390', // ardesia
};
export const PILLAR = DARK_PILLAR;
let C = DARK_C;
const THEMES = [
  { file: 'featured.png', c: DARK_C, pillar: DARK_PILLAR },
  { file: 'featured-light.png', c: LIGHT_C, pillar: LIGHT_PILLAR },
];

// ---- seeded rng ----
const hash = (s) => { let h = 2166136261; for (const ch of s) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
const mulberry = (a) => () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const gauss = (r) => { let u = 0, v = 0; while (!u) u = r(); while (!v) v = r(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); };
const f = (x) => x.toFixed(1);
const quant = (arr, q) => { const s = [...arr].sort((a, b) => a - b); const i = (s.length - 1) * q; const lo = Math.floor(i); return s[lo] + (s[Math.ceil(i)] - s[lo]) * (i - lo); };
const poly = (pts) => pts.map(([x, y], i) => `${i ? 'L' : 'M'}${f(x)},${f(y)}`).join('');

const frame = (inner) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}"><rect width="${W}" height="${H}" fill="${C.ground}"/>${inner}</svg>`;
const axes = (x0 = 140, y0 = 860, x1 = 1480, y1 = 140) =>
  `<path d="M${x0},${y1}V${y0}H${x1}" fill="none" stroke="${C.dim}" stroke-width="2"/>` +
  Array.from({ length: 5 }, (_, i) => { const y = y0 - ((y0 - y1) * (i + 1)) / 5; return `<path d="M${x0},${f(y)}H${x1}" stroke="${C.faint}" stroke-width="1.5"/>`; }).join('');

// ---- 1. statistical model checking: many runs, the mean and its 95% band ----
function smcRuns(r, col) {
  const N = 70, T = 120, runs = [];
  for (let n = 0; n < N; n++) {
    let x = 0, g = 0.012 + 0.006 * gauss(r); const p = [];
    for (let t = 0; t < T; t++) { g += 0.002 * gauss(r); if (r() < 0.02) g -= 0.03 * r(); x += g + 0.03 * gauss(r); p.push(x); }
    runs.push(p);
  }
  const all = runs.flat(), lo = quant(all, 0.03), hi = quant(all, 0.97);
  const X = (t) => 140 + (1340 * t) / (T - 1), Y = (v) => 860 - (700 * (Math.min(hi, Math.max(lo, v)) - lo)) / (hi - lo);
  let s = axes();
  for (const p of runs) s += `<path d="${poly(p.map((v, t) => [X(t), Y(v)]))}" fill="none" stroke="${C.mid}" stroke-opacity="0.22" stroke-width="2"/>`;
  const mean = [], up = [], dn = [];
  for (let t = 0; t < T; t++) { const v = runs.map((p) => p[t]); const m = v.reduce((a, b) => a + b) / N; const sd = Math.sqrt(v.reduce((a, b) => a + (b - m) ** 2, 0) / (N - 1)); const h = (1.96 * sd) / Math.sqrt(N); mean.push([X(t), Y(m)]); up.push([X(t), Y(m + h)]); dn.push([X(t), Y(m - h)]); }
  s += `<path d="${poly([...up, ...dn.reverse()])}Z" fill="${col}" fill-opacity="0.28"/>`;
  s += `<path d="${poly(mean)}" fill="none" stroke="${col}" stroke-width="5"/>`;
  return { svg: frame(s), cap: `${N} simulation runs · mean and 95% interval` };
}

// ---- 2. heterogeneous crowd: three types, own rules, emergent clusters (with trails) ----
function crowd(r, col) {
  const n = 300, types = 3, A = [];
  for (let i = 0; i < n; i++) A.push({ x: r() * W, y: r() * H, vx: 0, vy: 0, k: i % types, tr: [] });
  const cohes = [0.012, 0.006, 0.002], noise = [0.5, 0.8, 1.2];
  for (let step = 0; step < 160; step++) {
    const cx = [0, 0, 0], cy = [0, 0, 0], cn = [0, 0, 0];
    for (const a of A) { cx[a.k] += a.x; cy[a.k] += a.y; cn[a.k]++; }
    for (const a of A) {
      let fx = 0, fy = 0;
      for (const b of A) { if (a === b) continue; const dx = a.x - b.x, dy = a.y - b.y, d2 = dx * dx + dy * dy; if (d2 < 900 && d2 > 0) { fx += dx / d2 * 20; fy += dy / d2 * 20; } else if (b.k === a.k && d2 < 22000) { fx -= dx * 0.0006; fy -= dy * 0.0006; } }
      fx += (cx[a.k] / cn[a.k] - a.x) * cohes[a.k] * 0.2; fy += (cy[a.k] / cn[a.k] - a.y) * cohes[a.k] * 0.2;
      a.vx = 0.86 * a.vx + fx + noise[a.k] * gauss(r) * 0.3; a.vy = 0.86 * a.vy + fy + noise[a.k] * gauss(r) * 0.3;
      const sp = Math.hypot(a.vx, a.vy); if (sp > 6) { a.vx *= 6 / sp; a.vy *= 6 / sp; } // no runaways
      a.x = Math.min(W - 40, Math.max(40, a.x + a.vx)); a.y = Math.min(H - 40, Math.max(40, a.y + a.vy));
      if (step > 110 && step % 2 === 0) a.tr.push([Math.round(a.x), Math.round(a.y)]);
    }
  }
  const cols = [col, C.bright, C.mid];
  let s = '';
  for (const a of A) if (a.tr.length > 1) s += `<path d="${poly(a.tr)}" fill="none" stroke="${cols[a.k]}" stroke-opacity="0.45" stroke-width="2.5"/>`;
  for (const a of A) s += `<circle cx="${f(a.x)}" cy="${f(a.y)}" r="${a.k === 0 ? 6 : 4.5}" fill="${cols[a.k]}" fill-opacity="${a.k === 2 ? 0.6 : 0.95}"/>`;
  return { svg: frame(s), cap: `${n} agents · 3 types · 160 steps` };
}

// ---- 3. network: stochastic block model, force layout; communities or a contagion ----
function network(r, col, mode = 'communities') {
  const k = 4, n = 120, z = Array.from({ length: n }, (_, i) => i % k), E = [];
  for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) if (r() < (z[i] === z[j] ? 0.14 : 0.006)) E.push([i, j]);
  const P = Array.from({ length: n }, () => [W / 2 + (r() - 0.5) * 900, H / 2 + (r() - 0.5) * 600]);
  for (let it = 0; it < 350; it++) {
    const D = P.map(() => [0, 0]), temp = 30 * (1 - it / 350) + 1;
    for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) { const dx = P[i][0] - P[j][0], dy = P[i][1] - P[j][1], d = Math.hypot(dx, dy) + 0.01, rep = 9000 / (d * d); D[i][0] += dx / d * rep; D[i][1] += dy / d * rep; D[j][0] -= dx / d * rep; D[j][1] -= dy / d * rep; }
    for (const [i, j] of E) { const dx = P[i][0] - P[j][0], dy = P[i][1] - P[j][1], d = Math.hypot(dx, dy) + 0.01, at = (d * d) / 260; D[i][0] -= dx / d * at; D[i][1] -= dy / d * at; D[j][0] += dx / d * at; D[j][1] += dy / d * at; }
    for (let i = 0; i < n; i++) { D[i][0] += (W / 2 - P[i][0]) * 0.02; D[i][1] += (H / 2 - P[i][1]) * 0.03; const m = Math.hypot(...D[i]) + 0.01; P[i][0] += D[i][0] / m * Math.min(m, temp); P[i][1] += D[i][1] / m * Math.min(m, temp); }
  }
  // fit into frame
  const xs = P.map((p) => p[0]), ys = P.map((p) => p[1]), [ax, bx, ay, by] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
  const S = Math.min(1300 / (bx - ax), 760 / (by - ay)); for (const p of P) { p[0] = W / 2 + (p[0] - (ax + bx) / 2) * S; p[1] = H / 2 + (p[1] - (ay + by) / 2) * S; }
  const deg = Array(n).fill(0); for (const [i, j] of E) { deg[i]++; deg[j]++; }
  let hit = Array(n).fill(Infinity), cap;
  if (mode === 'contagion') { // independent-cascade from the highest-degree node
    const adj = Array.from({ length: n }, () => []); for (const [i, j] of E) { adj[i].push(j); adj[j].push(i); }
    // Re-draw the cascade until it is a real one (>30% of nodes): the figure shows a contagion, not a fizzle.
    const s0 = deg.indexOf(Math.max(...deg));
    for (let tries = 0; tries < 50; tries++) {
      hit = Array(n).fill(Infinity); hit[s0] = 0; let front = [s0];
      while (front.length) { const nx = []; for (const u of front) for (const v of adj[u]) if (hit[v] === Infinity && r() < 0.3) { hit[v] = hit[u] + 1; nx.push(v); } front = nx; }
      if (hit.filter((h) => h < Infinity).length > 0.3 * n) break;
    }
    const reached = hit.filter((h) => h < Infinity).length; cap = `${n} nodes · ${E.length} links · cascade reaches ${reached}`;
  } else cap = `${n} nodes · ${E.length} links · ${k} communities`;
  let s = '';
  for (const [i, j] of E) { const hot = mode === 'contagion' ? hit[i] < Infinity && hit[j] < Infinity : z[i] === 0 && z[j] === 0; s += `<path d="M${f(P[i][0])},${f(P[i][1])}L${f(P[j][0])},${f(P[j][1])}" stroke="${hot ? col : C.mid}" stroke-opacity="${hot ? 0.55 : 0.18}" stroke-width="${hot ? 2.5 : 1.5}"/>`; }
  for (let i = 0; i < n; i++) { const hot = mode === 'contagion' ? hit[i] < Infinity : z[i] === 0; s += `<circle cx="${f(P[i][0])}" cy="${f(P[i][1])}" r="${f(5 + deg[i] * 0.9)}" fill="${hot ? col : C.mid}" fill-opacity="${hot ? 1 : 0.7}" stroke="${C.ground}" stroke-width="2"/>`; }
  return { svg: frame(s), cap };
}

// ---- 4. robust regression: contaminated sample, OLS vs Huber (IRLS) ----
function robust(r, col) {
  const n = 260, pts = [];
  for (let i = 0; i < n; i++) { const x = r() * 10; let y = 1 + 0.8 * x + 0.9 * gauss(r), out = false; if (r() < 0.09) { y = 9 + 2.5 * r() - 0.35 * x + 1.2 * gauss(r); out = true; } pts.push([x, y, out]); }
  const fit = (w) => { let sw = 0, sx = 0, sy = 0, sxx = 0, sxy = 0; pts.forEach(([x, y], i) => { sw += w[i]; sx += w[i] * x; sy += w[i] * y; sxx += w[i] * x * x; sxy += w[i] * x * y; }); const b = (sw * sxy - sx * sy) / (sw * sxx - sx * sx); return [(sy - b * sx) / sw, b]; };
  const ols = fit(pts.map(() => 1)); let hub = ols;
  for (let it = 0; it < 30; it++) { const res = pts.map(([x, y]) => y - hub[0] - hub[1] * x); const mad = quant(res.map(Math.abs), 0.5) / 0.6745, c = 1.345 * mad; hub = fit(res.map((e) => (Math.abs(e) <= c ? 1 : c / Math.abs(e)))); }
  const X = (x) => 140 + x * 134, ys = pts.map((p) => p[1]), lo = Math.min(...ys), hi = Math.max(...ys), Y = (y) => 860 - ((y - lo) / (hi - lo)) * 700;
  let s = axes();
  for (const [x, y, out] of pts) s += out ? `<circle cx="${f(X(x))}" cy="${f(Y(y))}" r="8" fill="none" stroke="${C.bright}" stroke-width="2.5"/>` : `<circle cx="${f(X(x))}" cy="${f(Y(y))}" r="6" fill="${C.mid}" fill-opacity="0.75"/>`;
  s += `<path d="M${X(0)},${f(Y(ols[0]))}L${X(10)},${f(Y(ols[0] + 10 * ols[1]))}" stroke="${C.bright}" stroke-width="3" stroke-dasharray="14 12"/>`;
  s += `<path d="M${X(0)},${f(Y(hub[0]))}L${X(10)},${f(Y(hub[0] + 10 * hub[1]))}" stroke="${col}" stroke-width="6"/>`;
  return { svg: frame(s), cap: `9% contamination · OLS slope ${ols[1].toFixed(2)} vs Huber ${hub[1].toFixed(2)} (true 0.80)` };
}

// ---- 5. forecast fan: GARCH(1,1) history, Monte Carlo paths, 50% and 90% bands ----
function fan(r, col) {
  const T0 = 160, H1 = 60, M = 300, w = 0.02, a = 0.09, b = 0.89;
  let s2 = w / (1 - a - b), p = 0; const hist = [];
  for (let t = 0; t < T0; t++) { const e = Math.sqrt(s2) * gauss(r); p += e * 0.1; hist.push(p); s2 = w + a * e * e + b * s2; }
  const paths = [];
  for (let m = 0; m < M; m++) { let q = p, v = s2; const path = []; for (let h = 0; h < H1; h++) { const e = Math.sqrt(v) * gauss(r); q += e * 0.1; path.push(q); v = w + a * e * e + b * v; } paths.push(path); }
  const all = [...hist, ...paths.flat()], lo = quant(all, 0.002), hi = quant(all, 0.998);
  const X = (t) => 140 + (1340 * t) / (T0 + H1 - 1), Y = (v) => 860 - (700 * (Math.min(hi, Math.max(lo, v)) - lo)) / (hi - lo);
  let s = axes();
  for (const path of paths.slice(0, 80)) s += `<path d="${poly(path.map((v, h) => [X(T0 + h), Y(v)]))}" fill="none" stroke="${col}" stroke-opacity="0.10" stroke-width="2"/>`;
  for (const [ql, qh, op] of [[0.05, 0.95, 0.18], [0.25, 0.75, 0.32]]) { const up = [], dn = []; for (let h = 0; h < H1; h++) { const v = paths.map((pp) => pp[h]); up.push([X(T0 + h), Y(quant(v, qh))]); dn.push([X(T0 + h), Y(quant(v, ql))]); } s += `<path d="${poly([[X(T0 - 1), Y(p)], ...up, ...dn.reverse()])}Z" fill="${col}" fill-opacity="${op}"/>`; }
  s += `<path d="${poly(hist.map((v, t) => [X(t), Y(v)]))}" fill="none" stroke="${C.bright}" stroke-width="3"/>`;
  s += `<path d="M${f(X(T0 - 1))},140V860" stroke="${C.dim}" stroke-width="2" stroke-dasharray="6 10"/>`;
  return { svg: frame(s), cap: `GARCH(1,1) · ${M} Monte Carlo paths · 50% and 90% bands` };
}

// ---- 6. neural network with a low-rank adapter (LoRA) beside one weight matrix ----
function neural(r, col) {
  const L = [6, 11, 11, 9, 4], X = (l) => 260 + l * 270, Y = (l, i) => H / 2 + (i - (L[l] - 1) / 2) * 66;
  let s = '';
  for (let l = 0; l < L.length - 1; l++) for (let i = 0; i < L[l]; i++) for (let j = 0; j < L[l + 1]; j++) { const wgt = gauss(r); s += `<path d="M${X(l)},${f(Y(l, i))}L${X(l + 1)},${f(Y(l + 1, j))}" stroke="${C.mid}" stroke-opacity="${f(Math.min(0.5, Math.abs(wgt) * 0.18))}" stroke-width="${f(1 + Math.abs(wgt))}"/>`; }
  // adapter: rank 2 bottleneck between layers 1 and 2, drawn below
  const ax = (X(1) + X(2)) / 2, ay = [H / 2 - 55, H / 2 + 55];
  for (let i = 0; i < L[1]; i++) for (const yy of ay) s += `<path d="M${X(1)},${f(Y(1, i))}L${f(ax)},${f(yy)}" stroke="${col}" stroke-opacity="0.8" stroke-width="3"/>`;
  for (let j = 0; j < L[2]; j++) for (const yy of ay) s += `<path d="M${f(ax)},${f(yy)}L${X(2)},${f(Y(2, j))}" stroke="${col}" stroke-opacity="0.8" stroke-width="3"/>`;
  for (let l = 0; l < L.length; l++) for (let i = 0; i < L[l]; i++) s += `<circle cx="${X(l)}" cy="${f(Y(l, i))}" r="13" fill="${C.ground}" stroke="${C.bright}" stroke-width="3"/>`;
  for (const yy of ay) s += `<circle cx="${f(ax)}" cy="${f(yy)}" r="20" fill="${col}" stroke="${C.ground}" stroke-width="4"/>`;
  return { svg: frame(s), cap: `frozen weights · rank-2 adapter on one layer` };
}

// ---- 7. embeddings: Gaussian mixture in 2D; retrieval (k-NN) or method agreement ----
function embedding(r, col, mode = 'retrieval') {
  const K = 6, n = 420, cen = Array.from({ length: K }, () => [250 + r() * 1100, 180 + r() * 640]), pts = [];
  for (let i = 0; i < n; i++) { const c = cen[i % K]; pts.push([c[0] + gauss(r) * 70, c[1] + gauss(r) * 60, i % K]); }
  let s = '', cap;
  if (mode === 'agreement') { // the same documents under a second method: rotated, rescaled, noisy
    const th = 0.25 * gauss(r), sc = 1 + 0.08 * gauss(r), cx = W / 2, cy = H / 2;
    const Q = pts.map(([x, y]) => [cx + sc * ((x - cx) * Math.cos(th) - (y - cy) * Math.sin(th)) + gauss(r) * 30, cy + sc * ((x - cx) * Math.sin(th) + (y - cy) * Math.cos(th)) + gauss(r) * 30]);
    // Procrustes back (rotation only, centred) so the segments show disagreement, not the rotation
    let sxy = 0, sxx = 0; pts.forEach(([x, y], i) => { const [u, v] = [Q[i][0] - cx, Q[i][1] - cy], [a, b] = [x - cx, y - cy]; sxy += a * v - b * u; sxx += a * u + b * v; });
    const phi = -Math.atan2(sxy, sxx);
    const R = Q.map(([u, v]) => [cx + (u - cx) * Math.cos(phi) - (v - cy) * Math.sin(phi), cy + (u - cx) * Math.sin(phi) + (v - cy) * Math.cos(phi)]);
    const dev = pts.map(([x, y], i) => Math.hypot(R[i][0] - x, R[i][1] - y)), cut = quant(dev, 0.9);
    pts.forEach(([x, y], i) => { const big = dev[i] > cut; s += `<path d="M${f(x)},${f(y)}L${f(R[i][0])},${f(R[i][1])}" stroke="${big ? col : C.mid}" stroke-opacity="${big ? 1 : 0.3}" stroke-width="${big ? 6 : 2}"/>`; });
    pts.forEach(([x, y]) => (s += `<circle cx="${f(x)}" cy="${f(y)}" r="3.5" fill="${C.bright}" fill-opacity="0.8"/>`));
    cap = `${n} documents · two methods aligned · top 10% disagreement`;
  } else {
    for (const [x, y] of pts) s += `<circle cx="${f(x)}" cy="${f(y)}" r="5" fill="${C.mid}" fill-opacity="0.7"/>`;
    const q = [(cen[0][0] + cen[1][0]) / 2, (cen[0][1] + cen[1][1]) / 2], nn = pts.map((p, i) => [Math.hypot(p[0] - q[0], p[1] - q[1]), i]).sort((a, b) => a[0] - b[0]).slice(0, 8);
    for (const [, i] of nn) s += `<path d="M${f(q[0])},${f(q[1])}L${f(pts[i][0])},${f(pts[i][1])}" stroke="${col}" stroke-width="5"/><circle cx="${f(pts[i][0])}" cy="${f(pts[i][1])}" r="11" fill="${col}"/>`;
    s += `<circle cx="${f(q[0])}" cy="${f(q[1])}" r="16" fill="none" stroke="${C.bright}" stroke-width="4"/>`;
    cap = `${n} passages · query and its 8 nearest neighbours`;
  }
  return { svg: frame(s), cap };
}

// ---- 8. hex map: a smooth risk field on a region, with the "ranking" top cells outlined ----
function hexmap(r, col) {
  const R = 26, w = Math.sqrt(3) * R, cells = [];
  const bumps = Array.from({ length: 7 }, () => [200 + r() * 1200, 150 + r() * 700, 120 + r() * 220, 0.4 + r()]);
  const field = (x, y) => bumps.reduce((a, [bx, by, s, h]) => a + h * Math.exp(-((x - bx) ** 2 + (y - by) ** 2) / (2 * s * s)), 0);
  const shape = (x, y) => { const u = (x - W / 2) / 620, v = (y - H / 2) / 400; return u * u + v * v + 0.25 * Math.sin(u * 5 + v * 3) < 1; };
  for (let row = 0; row * R * 1.5 < H; row++) for (let c = 0; c * w < W; c++) { const x = c * w + (row % 2) * w / 2, y = row * R * 1.5; if (shape(x, y)) cells.push([x, y, field(x, y)]); }
  const vmax = Math.max(...cells.map((c) => c[2])), cut = quant(cells.map((c) => c[2]), 0.93);
  const hex = (x, y) => Array.from({ length: 6 }, (_, k) => { const a = Math.PI / 6 + (k * Math.PI) / 3; return `${f(x + (R - 2) * Math.cos(a))},${f(y + (R - 2) * Math.sin(a))}`; }).join(' ');
  let s = '';
  for (const [x, y, v] of cells) { const t = v / vmax; s += `<polygon points="${hex(x, y)}" fill="${t > 0.15 ? col : C.mid}" fill-opacity="${f(t > 0.15 ? 0.12 + 0.8 * t : 0.12)}"/>`; }
  for (const [x, y, v] of cells) if (v >= cut) s += `<polygon points="${hex(x, y)}" fill="none" stroke="${C.bright}" stroke-width="3"/>`;
  return { svg: frame(s), cap: `${cells.length} cells · risk surface · top 7% outlined` };
}


// ---- 9. recommender: a sparse ratings matrix and its low-rank completion ----
function matrix(r, col) {
  const U = 22, I = 36, k = 3, A = Array.from({ length: U }, () => Array.from({ length: k }, () => gauss(r))), B = Array.from({ length: I }, () => Array.from({ length: k }, () => gauss(r)));
  const score = (u, i) => A[u].reduce((s, a, j) => s + a * B[i][j], 0), all = [];
  for (let u = 0; u < U; u++) for (let i = 0; i < I; i++) all.push(score(u, i));
  const lo = quant(all, 0.02), hi = quant(all, 0.98), cw = 1320 / I, ch = 760 / U;
  let s = '', seen = 0;
  for (let u = 0; u < U; u++) for (let i = 0; i < I; i++) {
    const t = Math.min(1, Math.max(0, (score(u, i) - lo) / (hi - lo))), obs = r() < 0.18, x = 140 + i * cw, y = 120 + u * ch;
    if (obs) seen++;
    s += obs ? `<rect x="${f(x + 3)}" y="${f(y + 3)}" width="${f(cw - 6)}" height="${f(ch - 6)}" rx="4" fill="${C.bright}" fill-opacity="${f(0.25 + 0.75 * t)}"/>`
             : `<rect x="${f(x + 3)}" y="${f(y + 3)}" width="${f(cw - 6)}" height="${f(ch - 6)}" rx="4" fill="${col}" fill-opacity="${f(0.06 + 0.5 * t)}"/>`;
  }
  return { svg: frame(s), cap: `${U}×${I} ratings · ${Math.round((100 * seen) / (U * I))}% observed · rank-${k} completion` };
}

// ---- 10. segmentation: an image-like field and the mask a model would return ----
function segmentation(r, col) {
  const g = 10, nx = W / g, ny = H / g, blobs = Array.from({ length: 9 }, () => [r() * W, r() * H, 80 + r() * 260, gauss(r)]);
  const obj = [W * (0.35 + 0.3 * r()), H * (0.4 + 0.2 * r()), 210 + 60 * r()];
  const val = (x, y) => blobs.reduce((a, [bx, by, s, h]) => a + h * Math.exp(-((x - bx) ** 2 + (y - by) ** 2) / (2 * s * s)), 0);
  const inside = (x, y) => { const dx = (x - obj[0]) / obj[2], dy = (y - obj[1]) / (obj[2] * 0.8), a = Math.atan2(dy, dx); return dx * dx + dy * dy < (1 + 0.18 * Math.sin(3 * a) + 0.08 * Math.sin(7 * a)) ** 2; };
  let s = '';
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
    const x = i * g + g / 2, y = j * g + g / 2, v = 0.5 + 0.25 * val(x, y) + (inside(x, y) ? 0.35 : 0);
    s += `<rect x="${i * g}" y="${j * g}" width="${g}" height="${g}" fill="${C.mid}" fill-opacity="${f(Math.min(0.9, Math.max(0.04, (v - 0.2) * 0.75)))}"/>`;
    if (inside(x, y)) s += `<rect x="${i * g}" y="${j * g}" width="${g}" height="${g}" fill="${col}" fill-opacity="0.35"/>`;
  }
  const edge = [];
  for (let k2 = 0; k2 <= 360; k2++) { const a = (k2 / 360) * 2 * Math.PI, rr = obj[2] * (1 + 0.18 * Math.sin(3 * a) + 0.08 * Math.sin(7 * a)); edge.push([obj[0] + rr * Math.cos(a), obj[1] + rr * 0.8 * Math.sin(a)]); }
  s += `<path d="${poly(edge)}Z" fill="none" stroke="${col}" stroke-width="5"/>`;
  s += `<circle cx="${f(obj[0] + 30)}" cy="${f(obj[1] - 20)}" r="12" fill="${C.bright}" stroke="${C.ground}" stroke-width="4"/>`;
  return { svg: frame(s), cap: `one click · predicted mask · ${nx}×${ny} grid` };
}

// ---- 11. learned surface: k-NN regression on scattered sales, shown as a field ----
function surface(r, col) {
  const n = 160, pts = [], peaks = Array.from({ length: 3 }, () => [200 + r() * 1200, 150 + r() * 700]);
  const truth = (x, y) => peaks.reduce((a, [px, py]) => a + Math.exp(-((x - px) ** 2 + (y - py) ** 2) / (2 * 230 ** 2)), 0);
  for (let i = 0; i < n; i++) { const x = 140 + r() * 1320, y = 120 + r() * 760; pts.push([x, y, truth(x, y) + 0.08 * gauss(r)]); }
  const vals = pts.map((p) => p[2]), lo = Math.min(...vals), hi = Math.max(...vals), g = 40;
  let s = '';
  for (let y = 120; y < 880; y += g) for (let x = 140; x < 1460; x += g) {
    const nn = pts.map((p) => [Math.hypot(p[0] - x - g / 2, p[1] - y - g / 2), p[2]]).sort((a, b) => a[0] - b[0]).slice(0, 7), v = nn.reduce((a, b) => a + b[1], 0) / 7;
    s += `<rect x="${x + 2}" y="${y + 2}" width="${g - 4}" height="${g - 4}" rx="5" fill="${col}" fill-opacity="${f(0.05 + 0.7 * ((v - lo) / (hi - lo)))}"/>`;
  }
  for (const [x, y] of pts) s += `<circle cx="${f(x)}" cy="${f(y)}" r="6" fill="${C.bright}" stroke="${C.ground}" stroke-width="2.5"/>`;
  return { svg: frame(s), cap: `${n} observed sales · 7-nearest-neighbour price surface` };
}

// ---- which page gets which figure ----
// Only pages whose current cover is AI-generated art. Real pictures stay.
// `seed` lets a post share its paper's figure.
// ---- 12. textual statistics: correspondence analysis of a words × rating-class lexical table ----
const POS = ['clean', 'friendly', 'excellent', 'comfortable', 'helpful', 'quiet', 'spacious', 'perfect', 'lovely', 'recommend', 'welcoming', 'great'];
const NEG = ['dirty', 'noisy', 'rude', 'broken', 'smell', 'cold', 'worst', 'refund', 'tiny', 'waited', 'stained', 'never'];
const NEU = ['room', 'staff', 'breakfast', 'location', 'bed', 'price', 'bathroom', 'view', 'pool', 'parking', 'station', 'wifi', 'shower', 'night', 'street', 'reception'];
function textCA(r, col) {
  const words = [...POS.map((w) => [w, 0.75]), ...NEG.map((w) => [w, -0.75]), ...NEU.map((w) => [w, 0])];
  const K = 5, cats = Array.from({ length: K }, (_, k) => -1 + (2 * k) / (K - 1));
  const pois = (l) => { if (l > 30) return Math.max(0, Math.round(l + Math.sqrt(l) * gauss(r))); let n = 0, p = 1; const L = Math.exp(-l); do { n++; p *= r(); } while (p > L); return n - 1; };
  const N = words.map(([, t], i) => { const tw = t + 0.25 * gauss(r), base = 900 / (1 + i * 0.35 + 6 * r()); return cats.map((s) => pois(base * Math.exp(2.4 * tw * s - 1.2 * s * s * Math.abs(tw)) / K)); });
  const n = N.flat().reduce((a, b) => a + b, 0), rs = N.map((row) => row.reduce((a, b) => a + b, 0) / n), cs = cats.map((_, k) => N.reduce((a, row) => a + row[k], 0) / n);
  const S = N.map((row, i) => row.map((x, k) => (x / n - rs[i] * cs[k]) / Math.sqrt(rs[i] * cs[k])));
  // eigen-decomposition of S'S (K × K) by Jacobi rotations
  const A = cats.map((_, a) => cats.map((_, b) => S.reduce((acc, row) => acc + row[a] * row[b], 0))), V = cats.map((_, a) => cats.map((_, b) => +(a === b)));
  for (let sweep = 0; sweep < 60; sweep++) for (let p = 0; p < K; p++) for (let q = p + 1; q < K; q++) {
    if (Math.abs(A[p][q]) < 1e-15) continue;
    const th = 0.5 * Math.atan2(2 * A[p][q], A[q][q] - A[p][p]), c = Math.cos(th), s = Math.sin(th);
    for (let k = 0; k < K; k++) { const akp = A[k][p], akq = A[k][q]; A[k][p] = c * akp - s * akq; A[k][q] = s * akp + c * akq; }
    for (let k = 0; k < K; k++) { const apk = A[p][k], aqk = A[q][k]; A[p][k] = c * apk - s * aqk; A[q][k] = s * apk + c * aqk; }
    for (let k = 0; k < K; k++) { const vkp = V[k][p], vkq = V[k][q]; V[k][p] = c * vkp - s * vkq; V[k][q] = s * vkp + c * vkq; }
  }
  const ord = cats.map((_, k) => k).sort((a, b) => A[b][b] - A[a][a]), ev = ord.map((k) => A[k][k]), tot = ev.reduce((a, b) => a + Math.max(0, b), 0);
  const ax = ord.slice(0, 2), Fw = S.map((row, i) => ax.map((k) => row.reduce((acc, x, j) => acc + x * V[j][k], 0) / Math.sqrt(rs[i])));
  const Gc = cats.map((_, j) => ax.map((k, d) => (V[j][k] * Math.sqrt(ev[d])) / Math.sqrt(cs[j])));
  if (Gc[K - 1][0] < Gc[0][0]) { Fw.forEach((p) => (p[0] *= -1)); Gc.forEach((p) => (p[0] *= -1)); } // rating 5 to the right
  if (Gc[2][1] > Gc[0][1]) { Fw.forEach((p) => (p[1] *= -1)); Gc.forEach((p) => (p[1] *= -1)); } // arch opens downward on screen
  const all = [...Fw, ...Gc], mx = Math.max(...all.map((p) => Math.abs(p[0]))), my = Math.max(...all.map((p) => Math.abs(p[1]))), sc = Math.min(620 / mx, 330 / my);
  const X = (x) => W / 2 + x * sc, Y = (y) => H / 2 - y * sc;
  let s = `<path d="M${X(0)},110V890M150,${Y(0)}H1450" stroke="${C.dim}" stroke-width="2" stroke-dasharray="6 10"/>`;
  s += `<path d="${poly(Gc.map(([x, y]) => [X(x), Y(y)]))}" fill="none" stroke="${col}" stroke-width="4" stroke-opacity="0.7"/>`;
  Fw.forEach(([x, y], i) => { const fr = N[i].reduce((a, b) => a + b, 0) / n; s += `<circle cx="${f(X(x))}" cy="${f(Y(y))}" r="${f(4 + 60 * Math.sqrt(fr))}" fill="${C.mid}" fill-opacity="0.55"/>`; });
  // labels: most frequent words first, right of the point or else left, skipped when they would collide
  const boxes = Gc.map(([x, y]) => [X(x) - 26, Y(y) - 26, X(x) + 26, Y(y) + 26]), hit = (b) => boxes.some((o) => b[0] < o[2] && b[2] > o[0] && b[1] < o[3] && b[3] > o[1]);
  const dots = Fw.map(([x, y], j) => { const rr = 4 + 60 * Math.sqrt(N[j].reduce((u, v) => u + v, 0) / n); return [j, [X(x) - rr, Y(y) - rr, X(x) + rr, Y(y) + rr]]; });
  const byFreq = Fw.map((_, i) => i).sort((a, b) => N[b].reduce((u, v) => u + v, 0) - N[a].reduce((u, v) => u + v, 0));
  for (const i of byFreq) {
    const [x, y] = Fw[i], w = 14.5 * words[i][0].length, px = X(x), py = Y(y);
    for (const [tx, anchor, b] of [[px + 14, 'start', [px + 12, py - 16, px + 16 + w, py + 12]], [px - 14, 'end', [px - 16 - w, py - 16, px - 12, py + 12]]]) {
      if (hit(b) || dots.some(([j, o]) => j !== i && b[0] < o[2] && b[2] > o[0] && b[1] < o[3] && b[3] > o[1])) continue;
      boxes.push(b); s += `<text x="${f(tx)}" y="${f(py + 8)}" text-anchor="${anchor}" font-family="JetBrains Mono, DejaVu Sans Mono, monospace" font-size="24" fill="${C.mid}">${words[i][0]}</text>`; break;
    }
  }
  Gc.forEach(([x, y], k) => { s += `<circle cx="${f(X(x))}" cy="${f(Y(y))}" r="22" fill="${col}" stroke="${C.ground}" stroke-width="4"/><text x="${f(X(x))}" y="${f(Y(y) + 9)}" text-anchor="middle" font-family="JetBrains Mono, DejaVu Sans Mono, monospace" font-size="26" font-weight="700" fill="${C.ground}">${k + 1}</text>`; });
  const pct = (d) => Math.round((100 * ev[d]) / tot);
  return { svg: frame(s), cap: `correspondence analysis · simulated lexical table, ${words.length} words × ${K} rating classes · axes 1–2: ${pct(0)}% and ${pct(1)}% of inertia` };
}

// ---- warming-matched resampling (climate emulation): a pool of simulated years at their global
// warming, a target path, and the pool years drawn for one target year by a Gaussian kernel ----
function analogs(r, col) {
  const Y0 = 1950, Y1 = 2100, ends = [1.1, 3.6, 4.6], target = 2.6, sig = 0.12, bw = 0.3, tY = 2072, M = 40;
  const ramp = (y, end) => (y <= 2014 ? 1.1 * ((y - Y0) / 64) ** 2 : 1.1 + (end - 1.1) * (1 - Math.exp(-(y - 2014) / (end < 2 ? 18 : 70))) / (1 - Math.exp(-86 / (end < 2 ? 18 : 70))));
  const noisy = (end) => { let e = 0; return Array.from({ length: Y1 - Y0 + 1 }, (_, i) => { e = 0.55 * e + sig * gauss(r); return [Y0 + i, ramp(Y0 + i, end) + e]; }); };
  const hist = noisy(1.1).filter(([y]) => y <= 2014), pool = [...hist];
  for (const end of ends) pool.push(...noisy(end).filter(([y]) => y > 2014));
  const tgt = Array.from({ length: Y1 - 2014 }, (_, i) => [2015 + i, ramp(2015 + i, target)]), g = ramp(tY, target);
  const w = pool.map(([, v]) => Math.exp(-0.5 * ((v - g) / bw) ** 2)), drawn = new Set();
  while (drawn.size < M) { let u = r() * w.reduce((a, b, i) => a + (drawn.has(i) ? 0 : b), 0); for (let i = 0; i < w.length; i++) { if (drawn.has(i)) continue; u -= w[i]; if (u <= 0) { drawn.add(i); break; } } }
  const X = (y) => 140 + (1340 * (y - Y0)) / (Y1 - Y0), Yv = (v) => 860 - (700 * (v + 0.4)) / 5.4;
  let s = axes();
  s += `<rect x="140" y="${f(Yv(g + bw))}" width="1340" height="${f(Yv(g - bw) - Yv(g + bw))}" fill="${col}" fill-opacity="0.12"/>`;
  s += `<path d="M${f(X(tY))},140V860" stroke="${C.dim}" stroke-width="2" stroke-dasharray="6 10"/>`;
  pool.forEach(([y, v], i) => { if (!drawn.has(i)) s += `<circle cx="${f(X(y))}" cy="${f(Yv(v))}" r="4.5" fill="${C.mid}" fill-opacity="0.38"/>`; });
  for (const i of drawn) { const [y, v] = pool[i]; s += `<path d="M${f(X(y))},${f(Yv(v))}L${f(X(tY))},${f(Yv(g))}" stroke="${col}" stroke-opacity="0.16" stroke-width="1.5"/><circle cx="${f(X(y))}" cy="${f(Yv(v))}" r="7" fill="${col}"/>`; }
  s += `<path d="${poly(tgt.map(([y, v]) => [X(y), Yv(v)]))}" fill="none" stroke="${C.bright}" stroke-width="4"/>`;
  s += `<circle cx="${f(X(tY))}" cy="${f(Yv(g))}" r="11" fill="${C.bright}" stroke="${C.ground}" stroke-width="4"/>`;
  return { svg: frame(s), cap: `simulated global warming of ${pool.length} pool years (historical + 3 scenarios) · target path · ${M} warming-matched draws for ${tY}` };
}

const FIGURES = {
  'projects/climx-climate-emulator': { fn: analogs, pillar: 'side' },
  'projects/advanced-recommender-system': { fn: matrix, pillar: 'side' },
  'projects/ai-photo-editor': { fn: segmentation, pillar: 'side' },
  'projects/gas-network-risk-forecasting': { fn: fan, pillar: 'flows' },
  'projects/island-model-smc': { fn: smcRuns, pillar: 'trust' },
  'projects/multi-agent-orchestration': { fn: crowd, pillar: 'agents' },
  'projects/network-crash-prediction': { fn: (r, c) => network(r, c, 'communities'), pillar: 'world' },
  'projects/neurips-2026-agenthon': { fn: fan, pillar: 'agents' },
  'projects/nlp-semantic-network-analysis': { fn: (r, c) => network(r, c, 'communities'), pillar: 'flows' },
  'projects/peft-finetuning': { fn: neural, pillar: 'side' },
  'projects/pokenexus': { fn: (r, c) => network(r, c, 'communities'), pillar: 'side' },
  'projects/rag-chatbot': { fn: (r, c) => embedding(r, c, 'retrieval'), pillar: 'side' },
  'projects/real-estate-ai-agent': { fn: surface, pillar: 'agents' },
  'projects/risk-sentinel': { fn: (r, c) => network(r, c, 'contagion'), pillar: 'flows' },
  'projects/robust-portfolio-optimization': { fn: robust, pillar: 'trust' },
  'blog/aisola-2026-acceptance': { fn: crowd, pillar: 'trust', seed: 'publications/agentic-llm-formalization' },
  'blog/mars-etaps-2026-acceptance': { fn: smcRuns, pillar: 'trust', seed: 'publications/island-model-smc' },
  'blog/microsoft-ai-dev-days-risksentinel': { fn: (r, c) => network(r, c, 'contagion'), pillar: 'flows' },
  'blog/cultore-della-materia-tor-vergata': { fn: textCA, pillar: 'trust' },
  'blog/climx-results-2026': { fn: analogs, pillar: 'side', seed: 'projects/climx-climate-emulator' },
  'blog/enveda-casmi26-bronze': { fn: (r, c) => embedding(r, c, 'retrieval'), pillar: 'side' },
  'publications/island-model-smc': { fn: smcRuns, pillar: 'trust' },
  'publications/agentic-llm-formalization': { fn: crowd, pillar: 'trust' },
  'publications/tdl-challenge-2026': { fn: (r, c) => network(r, c, 'communities'), pillar: 'world' },
};

function findChrome() {
  if (process.env.CHROME) return process.env.CHROME;
  const base = join(homedir(), '.cache/ms-playwright');
  if (existsSync(base)) for (const d of readdirSync(base).filter((x) => x.startsWith('chromium_headless_shell')).sort().reverse()) {
    const p = join(base, d, 'chrome-headless-shell-linux64/chrome-headless-shell'); if (existsSync(p)) return p;
  }
  throw new Error('No headless Chrome: set CHROME=/path/to/chrome');
}

const chrome = findChrome(), tmp = join(tmpdir(), 'site-figures'); mkdirSync(tmp, { recursive: true });
const captions = {};
for (const [id, { fn, pillar, seed }] of Object.entries(FIGURES)) {
  const s = hash(seed ?? id);
  for (const ext of ['jpg', 'jpeg', 'webp']) rmSync(join(here, '../src/content', id, `featured.${ext}`), { force: true });
  // Same seed per theme, so the light cover is the dark one's exact twin.
  for (const theme of THEMES) {
    C = theme.c;
    const { svg, cap } = fn(mulberry(s), theme.pillar[pillar]);
    const svgPath = join(tmp, `${id.replace('/', '__')}__${theme.file}.svg`), out = join(here, '../src/content', id, theme.file);
    writeFileSync(svgPath, svg);
    execFileSync(chrome, ['--no-sandbox', '--hide-scrollbars', `--window-size=${W},${H}`, `--screenshot=${out}`, `file://${svgPath}`], { stdio: 'ignore' });
    if (theme.file === 'featured.png') { captions[id] = { pillar, caption: `fig. · ${cap} · seed ${s % 1000}` }; console.log(`${id}: ${cap}`); }
  }
}
writeFileSync(join(here, '../src/data/figures.json'), `${JSON.stringify(captions, null, 2)}\n`);
