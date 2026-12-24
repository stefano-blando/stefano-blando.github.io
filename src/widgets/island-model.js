/**
 * Island model — the project page's interactive figure, in two parts.
 *
 * 1. A simplified island model runs live: a lattice where islands (technologies) hide with
 *    probability π, productivity grows with distance from the origin, and 20 agents mine,
 *    imitate (travel to a better island they hear about, with signals fading with distance by ρ)
 *    or explore (a random walk that may discover a new island). The reader sets ε, the chance
 *    a miner turns explorer. Beside it, the paper's MultiVeStA estimate of the average growth
 *    rate at t = 201 for each ε, with the current ε marked. The live run is an illustration and
 *    its numbers are its own; every curve is the paper's.
 * 2. The paper's E[log GDP] over time with its 95% interval, for the converged values of α, φ, ρ.
 *
 * Data: /data/island-model/*.json (from the paper's MultiVeStA outputs).
 * Mount: <div data-widget="island-model"></div>
 */
import { lang as getLang, reducedMotion, clamp, ease, num, rgba, onTheme, el, sharpCanvas, loop, playButton, slider as makeSlider, segmented, data } from './kit.js';

const L = {
  en: {
    t: 'period', gdp: 'log GDP (this run)', islands: 'islands known', explorers: 'exploring',
    eps: 'ε, chance to explore', play: 'Play', pause: 'Pause', replay: 'Replay',
    agrTitle: 'average growth rate at t = 201, MultiVeStA, 95% CI',
    legend: ['miner', 'explorer', 'imitator on the way', 'island (darker = more productive)'],
    sweepTitle: 'E[log GDP] over time, 95% interval, values that converged',
    params: { alpha: 'α returns to scale', phi: 'φ skill transfer', rho: 'ρ knowledge locality' },
    runs: (n) => `${n} runs`, converged: 'converged',
    found: 'new island', aria: 'A lattice of islands with agents mining, imitating and exploring',
  },
  it: {
    t: 'periodo', gdp: 'log PIL (questa simulazione)', islands: 'isole note', explorers: 'in esplorazione',
    eps: 'ε, probabilità di esplorare', play: 'Avvia', pause: 'Pausa', replay: 'Ripeti',
    agrTitle: 'tasso di crescita medio a t = 201, MultiVeStA, IC 95%',
    legend: ['minatore', 'esploratore', 'imitatore in viaggio', 'isola (più scura = più produttiva)'],
    sweepTitle: 'E[log PIL] nel tempo, intervallo al 95%, valori a convergenza',
    params: { alpha: 'α rendimenti di scala', phi: 'φ trasferimento di abilità', rho: 'ρ località della conoscenza' },
    runs: (n) => `${n} simulazioni`, converged: 'a convergenza',
    found: 'nuova isola', aria: 'Un reticolo di isole con agenti che estraggono, imitano ed esplorano',
  },
};

const CSS = `
.island-model .im-top{display:grid;grid-template-columns:minmax(0,1.6fr) minmax(0,1fr);gap:1rem;align-items:start}
.island-model .im-side{display:flex;flex-direction:column;gap:.5rem}
.island-model .im-cap{font-size:.64rem;color:var(--muted);letter-spacing:.03em;line-height:1.4}
.island-model .im-eps{display:flex;flex-wrap:wrap;align-items:center;gap:.2rem .6rem;flex:1;min-width:12rem}
.island-model .im-eps .wk-label{white-space:nowrap}
@media (max-width:560px){.island-model .im-eps .wk-label{flex-basis:100%}}
@media (max-width:760px){.island-model .im-top{grid-template-columns:1fr}}
`;

/* ---- the simplified model ---------------------------------------------------------------- */
const R = 22, N = 20, PI = 0.1, T_END = 201;
const hash = (x, y) => { let h = (x * 374761393 + y * 668265263) ^ 0x5bd1e995; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
const isIsland = (x, y) => (x === 0 && y === 0) || (Math.abs(x) <= R && Math.abs(y) <= R && hash(x, y) < PI);
const prod = (x, y) => 1 + Math.abs(x) + Math.abs(y);
const key = (x, y) => `${x},${y}`;

function makeWorld(seed, eps) {
  let s = seed >>> 0;
  const rnd = () => { s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const islands = new Map([[key(0, 0), { x: 0, y: 0, s: 1, m: N, born: 0 }]]);
  const agents = Array.from({ length: N }, (_, i) => ({ id: i, x: 0, y: 0, px: (rnd() - 0.5) * 0.5, py: (rnd() - 0.5) * 0.5, state: 'mine', dest: null, trail: [] }));
  const W = { islands, agents, t: 0, eps, alpha: 1.5, phi: 0.5, rho: 0.1, gdp: [], events: [] };
  W.step = () => {
    W.t++;
    const known = [...islands.values()];
    for (const a of agents) {
      if (a.state === 'mine') {
        const here = islands.get(key(a.x, a.y));
        if (rnd() < W.eps) { a.state = 'explore'; here.m--; continue; }
        // a signal from a busy, more productive island, fading with distance
        const j = known[Math.floor(rnd() * known.length)];
        if (j !== here && j.m > 0 && j.s > here.s) {
          const d = Math.abs(j.x - a.x) + Math.abs(j.y - a.y);
          if (rnd() < W.phi * (j.m / N) * Math.exp(-W.rho * d)) { a.state = 'travel'; a.dest = j; here.m--; }
        }
      } else if (a.state === 'explore') {
        // two steps of a random walk per period; the first island reached is where it settles
        for (let step = 0; step < 2 && a.state === 'explore'; step++) {
          const dir = Math.floor(rnd() * 4);
          a.x = clamp(a.x + (dir === 0) - (dir === 1), -R, R); a.y = clamp(a.y + (dir === 2) - (dir === 3), -R, R);
          if (!isIsland(a.x, a.y)) continue;
          const k = key(a.x, a.y);
          let isl = islands.get(k);
          if (!isl) { isl = { x: a.x, y: a.y, s: prod(a.x, a.y), m: 0, born: W.t }; islands.set(k, isl); W.events.push({ x: a.x, y: a.y, t: 0 }); }
          a.state = 'mine'; isl.m++;
        }
      } else if (a.state === 'travel') {
        const dx = Math.sign(a.dest.x - a.x), dy = Math.sign(a.dest.y - a.y);
        if (dx && (!dy || rnd() < 0.5)) a.x += dx; else if (dy) a.y += dy;
        if (a.x === a.dest.x && a.y === a.dest.y) { a.state = 'mine'; a.dest.m++; a.dest = null; }
      }
    }
    let Q = 0;
    for (const isl of islands.values()) if (isl.m > 0) Q += isl.s * isl.m ** W.alpha;
    W.gdp.push(Math.log(Math.max(Q, 1)));
  };
  return W;
}

export async function mount(root) {
  const lang = getLang(), T = L[lang], reduce = reducedMotion();
  if (!document.getElementById('island-model-css')) { const s = el('style'); s.id = 'island-model-css'; s.textContent = CSS; document.head.appendChild(s); }
  root.classList.add('wk', 'island-model');
  root.innerHTML = `<div class="wk-frame">
    <div class="wk-head">
      <div><div class="wk-stat">${T.t}</div><div class="wk-big im-t" aria-live="off">0</div></div>
      <div class="wk-stat"><b class="wk-hot im-gdp">0.0</b>${T.gdp}</div>
      <div class="wk-stat"><b class="im-isl">1</b>${T.islands}</div>
      <div class="wk-stat"><b class="im-exp">0</b>${T.explorers}</div>
    </div>
    <div class="im-top">
      <div><canvas class="im-world" role="img" aria-label="${T.aria}"></canvas></div>
      <div class="im-side"><div class="im-cap">${T.agrTitle}</div><canvas class="im-agr" aria-hidden="true"></canvas></div>
    </div>
    <div class="wk-controls"><span class="im-play"></span><div class="im-eps"><span class="wk-label">${T.eps}</span><span class="wk-value im-epsv"></span></div></div>
    <div class="wk-legend"><span style="--sw:var(--paper)">${T.legend[0]}</span><span style="--sw:var(--mark)">${T.legend[1]}</span><span style="--sw:var(--cat-2)">${T.legend[2]}</span><span class="wk-band" style="--sw:var(--crowd)">${T.legend[3]}</span></div>
  </div>
  <div class="wk-frame" style="margin-top:.9rem">
    <div class="wk-controls" style="margin:0 0 .6rem"><span class="wk-label">${T.sweepTitle}</span></div>
    <div class="im-seg"></div>
    <canvas class="im-sweep" aria-hidden="true" style="margin-top:.6rem"></canvas><div class="wk-tip"></div>
    <div class="wk-legend im-sweep-legend"></div>
    <p class="wk-note im-note"></p>
  </div>`;
  const $ = (q) => root.querySelector(q);
  const play = playButton(T); $('.im-play').replaceWith(play.node);
  const epsSlider = makeSlider({ min: 0, max: 0.6, step: 0.05, value: 0.1, label: T.eps });
  $('.im-eps').insertBefore(epsSlider, $('.im-epsv'));

  const [AGR, ...SW] = await Promise.all(['agr_eps', 'alpha', 'phi', 'rho'].map((f) => data(`/data/island-model/${f}.json`)));
  const SWEEP = { alpha: SW[0], phi: SW[1], rho: SW[2] };

  let C = null, world = null, cw = null, ca = null, cs = null, playing = !reduce, acc = 0, view = { cx: 0, cy: 0, half: 6 }, seed = 7;
  let param = 'alpha', reveal = reduce ? 1 : 0, hoverX = -1;
  const tEl = $('.im-t'), gEl = $('.im-gdp'), iEl = $('.im-isl'), xEl = $('.im-exp'), epsV = $('.im-epsv');

  const restart = () => { world = makeWorld(seed++, +epsSlider.value); acc = 0; view = { cx: 0, cy: 0, half: 6 }; if (reduce) { for (let i = 0; i < T_END; i++) world.step(); } hud(); };
  const hud = () => {
    tEl.textContent = world.t; gEl.textContent = num(world.gdp.at(-1) ?? 0, 1);
    iEl.textContent = world.islands.size; xEl.textContent = world.agents.filter((a) => a.state === 'explore').length;
    epsV.textContent = num(+epsSlider.value, 2);
  };

  /* ---- drawing: the lattice ---- */
  function drawWorld() {
    if (!cw || !C || !world) return;
    const { ctx, W, H } = cw;
    ctx.clearRect(0, 0, W, H);
    // keep everything known in view, eased
    let ext = 5;
    for (const i of world.islands.values()) ext = Math.max(ext, Math.abs(i.x) + 1.5, Math.abs(i.y) + 1.5);
    for (const a of world.agents) ext = Math.max(ext, Math.abs(a.px) + 1.5, Math.abs(a.py) + 1.5);
    view.half += (Math.min(ext, R + 1) - view.half) * 0.06;
    const k = Math.min(W, H) / (2 * view.half), ox = W / 2, oy = H / 2;
    const P = (x, y) => [ox + x * k, oy - y * k];
    // the faint lattice, across the whole canvas
    ctx.fillStyle = rgba(C.muted, C.light ? 0.28 : 0.22);
    const limX = Math.ceil(W / 2 / k), limY = Math.ceil(H / 2 / k);
    for (let x = -limX; x <= limX; x++) for (let y = -limY; y <= limY; y++) { const [sx, sy] = P(x, y); if (sx > -2 && sx < W + 2 && sy > -2 && sy < H + 2) ctx.fillRect(sx - 0.5, sy - 0.5, 1, 1); }
    // islands: size and ink by productivity; occupied ones carry a ring
    const sMax = 1 + 2 * R;
    for (const i of world.islands.values()) {
      const [sx, sy] = P(i.x, i.y), q = Math.sqrt(i.s / sMax), sz = clamp(k * (0.34 + 0.4 * q), 4, 26);
      ctx.fillStyle = rgba(C.crowd, 0.25 + 0.6 * q);
      ctx.fillRect(sx - sz / 2, sy - sz / 2, sz, sz);
      if (i.m > 0) { ctx.strokeStyle = rgba(C.text, 0.55); ctx.lineWidth = 1; ctx.strokeRect(sx - sz / 2 - 2.5, sy - sz / 2 - 2.5, sz + 5, sz + 5); }
    }
    // discoveries ripple
    for (const e of world.events) {
      const [sx, sy] = P(e.x, e.y), r = 6 + e.t * 1.2, a = clamp(1 - e.t / 36, 0, 1);
      ctx.strokeStyle = rgba(C.mark, a); ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(sx, sy, r, 0, 6.2832); ctx.stroke();
    }
    // agents: miners sit in a ring on their island; travellers and explorers move with trails
    const ring = new Map();
    for (const a of world.agents) {
      let tx = a.x, ty = a.y;
      if (a.state === 'mine') {
        const kk = key(a.x, a.y), n = ring.get(kk) ?? 0; ring.set(kk, n + 1);
        const ang = n * 2.399, rr = 0.18 + 0.05 * Math.sqrt(n);
        tx += Math.cos(ang) * rr; ty += Math.sin(ang) * rr;
      }
      a.px += (tx - a.px) * 0.18; a.py += (ty - a.py) * 0.18;
      if (a.state !== 'mine') { a.trail.push([a.px, a.py]); if (a.trail.length > 14) a.trail.shift(); } else if (a.trail.length) a.trail.shift();
      const col = a.state === 'explore' ? C.mark : a.state === 'travel' ? C.cat[1] : C.text;
      if (a.trail.length > 1) {
        ctx.strokeStyle = rgba(col, 0.35); ctx.lineWidth = 1.2; ctx.beginPath();
        a.trail.forEach(([x, y], n) => { const [sx, sy] = P(x, y); n ? ctx.lineTo(sx, sy) : ctx.moveTo(sx, sy); }); ctx.stroke();
      }
      const [sx, sy] = P(a.px, a.py);
      ctx.fillStyle = col; ctx.beginPath(); ctx.arc(sx, sy, a.state === 'mine' ? 2.2 : 3, 0, 6.2832); ctx.fill();
    }
  }

  /* ---- drawing: the paper's growth rate against ε ---- */
  function drawAgr() {
    if (!ca || !C) return;
    const { ctx, W, H } = ca, pad = { l: 34, r: 8, t: 8, b: 22 }, pts = AGR.points;
    ctx.clearRect(0, 0, W, H);
    const yMax = 0.14, X = (e) => pad.l + (e / 1) * (W - pad.l - pad.r), Y = (v) => pad.t + (1 - v / yMax) * (H - pad.t - pad.b);
    ctx.font = '10px "JetBrains Mono", monospace'; ctx.fillStyle = C.muted; ctx.textBaseline = 'middle'; ctx.textAlign = 'right';
    for (const v of [0, 0.05, 0.1]) { ctx.strokeStyle = rgba(C.muted, 0.12); ctx.beginPath(); ctx.moveTo(pad.l, Y(v)); ctx.lineTo(W - pad.r, Y(v)); ctx.stroke(); ctx.fillText(num(v, 2), pad.l - 6, Y(v)); }
    ctx.textAlign = 'center'; ctx.textBaseline = 'top';
    for (const e of [0, 0.5, 1]) ctx.fillText(num(e, 1), X(e), H - pad.b + 7);
    // interval band and mean line
    ctx.fillStyle = rgba(C.mark, C.light ? 0.14 : 0.16); ctx.beginPath();
    pts.forEach((p, i) => (i ? ctx.lineTo(X(p.eps), Y(p.mean + p.ci)) : ctx.moveTo(X(p.eps), Y(p.mean + p.ci))));
    [...pts].reverse().forEach((p) => ctx.lineTo(X(p.eps), Y(Math.max(0, p.mean - p.ci)))); ctx.fill();
    ctx.strokeStyle = C.mark; ctx.lineWidth = 1.6; ctx.beginPath(); pts.forEach((p, i) => (i ? ctx.lineTo(X(p.eps), Y(p.mean)) : ctx.moveTo(X(p.eps), Y(p.mean)))); ctx.stroke();
    ctx.fillStyle = C.mark; pts.forEach((p) => { ctx.beginPath(); ctx.arc(X(p.eps), Y(p.mean), 2.2, 0, 6.2832); ctx.fill(); });
    // the reader's ε
    const e = +epsSlider.value, j = pts.findIndex((p) => p.eps >= e), p1 = pts[Math.max(0, j)], p0 = pts[Math.max(0, j - 1)];
    const f = p1.eps === p0.eps ? 0 : (e - p0.eps) / (p1.eps - p0.eps), v = p0.mean + (p1.mean - p0.mean) * f;
    ctx.strokeStyle = rgba(C.text, 0.5); ctx.setLineDash([3, 4]); ctx.beginPath(); ctx.moveTo(X(e), pad.t); ctx.lineTo(X(e), H - pad.b); ctx.stroke(); ctx.setLineDash([]);
    ctx.fillStyle = C.light ? C.raised : C.bg; ctx.strokeStyle = C.text; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(X(e), Y(v), 4.5, 0, 6.2832); ctx.fill(); ctx.stroke();
    ctx.fillStyle = C.text; ctx.textAlign = e > 0.6 ? 'right' : 'left'; ctx.textBaseline = 'bottom';
    ctx.fillText(num(v, 3), X(e) + (e > 0.6 ? -8 : 8), Y(v) - 4);
  }

  /* ---- drawing: the paper's sweep ---- */
  function drawSweep() {
    if (!cs || !C) return;
    const { ctx, W, H } = cs, pad = { l: 36, r: 12, t: 10, b: 24 }, D = SWEEP[param], ser = D.series;
    ctx.clearRect(0, 0, W, H);
    const yMax = Math.ceil(Math.max(...ser.flatMap((s) => s.series.map((p) => p.mean + p.ci))) / 5) * 5;
    const X = (t) => pad.l + (t / T_END) * (W - pad.l - pad.r), Y = (v) => pad.t + (1 - v / yMax) * (H - pad.t - pad.b);
    ctx.font = '10px "JetBrains Mono", monospace'; ctx.fillStyle = C.muted; ctx.textBaseline = 'middle'; ctx.textAlign = 'right';
    for (let v = 0; v <= yMax; v += 5) { ctx.strokeStyle = rgba(C.muted, 0.12); ctx.beginPath(); ctx.moveTo(pad.l, Y(v)); ctx.lineTo(W - pad.r, Y(v)); ctx.stroke(); ctx.fillText(String(v), pad.l - 6, Y(v)); }
    ctx.textAlign = 'center'; ctx.textBaseline = 'top';
    for (let t = 0; t <= 200; t += 50) ctx.fillText(String(t), X(t), H - pad.b + 7);
    const upto = T_END * ease(reveal);
    ser.forEach((s, n) => {
      const col = C.cat[[0, 1, 4][n] ?? n], pts = [{ x: 0, mean: 0, ci: 0 }, ...s.series].filter((p) => p.x <= upto + 10);
      if (pts.length < 2) return;
      ctx.fillStyle = rgba(col, C.light ? 0.16 : 0.18); ctx.beginPath();
      pts.forEach((p, i) => (i ? ctx.lineTo(X(p.x), Y(p.mean + p.ci)) : ctx.moveTo(X(p.x), Y(p.mean + p.ci))));
      [...pts].reverse().forEach((p) => ctx.lineTo(X(p.x), Y(p.mean - p.ci))); ctx.fill();
      ctx.strokeStyle = col; ctx.lineWidth = 1.8; ctx.beginPath(); pts.forEach((p, i) => (i ? ctx.lineTo(X(p.x), Y(p.mean)) : ctx.moveTo(X(p.x), Y(p.mean)))); ctx.stroke();
    });
    if (hoverX >= 0) { ctx.strokeStyle = rgba(C.text, 0.35); ctx.beginPath(); ctx.moveTo(X(hoverX), pad.t); ctx.lineTo(X(hoverX), H - pad.b); ctx.stroke(); }
    cs.X = X; cs.Y = Y;
  }
  function sweepLegend() {
    const D = SWEEP[param];
    $('.im-sweep-legend').innerHTML = D.series.map((s, n) => `<span style="--sw:var(--cat-${[1, 2, 5][n] ?? n + 1})">${s.label} · ${T.runs(s.n_samples)} · ${T.converged}</span>`).join('');
    $('.im-note').textContent = D.description;
  }

  cw = sharpCanvas($('.im-world'), (w) => clamp(w * 0.62, 240, 440), drawWorld);
  ca = sharpCanvas($('.im-agr'), (w) => clamp(w * 0.7, 150, 230), drawAgr);
  cs = sharpCanvas($('.im-sweep'), (w) => clamp(w * 0.42, 220, 360), drawSweep);
  const seg = segmented(Object.keys(SWEEP).map((k) => ({ key: k, label: T.params[k] })), (k) => { param = k; reveal = reduce ? 1 : 0; sweepLegend(); anim.wake(); }, { label: T.sweepTitle });
  $('.im-seg').appendChild(seg.node);
  onTheme((c) => { C = c; drawWorld(); drawAgr(); drawSweep(); });
  restart(); sweepLegend();
  if (!playing) play.set('play');

  const anim = loop(root, (dt) => {
    if (playing && world.t < T_END) {
      acc += dt;
      while (acc > 120 && world.t < T_END) { acc -= 120; world.step(); }
      if (world.t >= T_END) { playing = false; play.set('replay'); }
      hud();
    }
    world.events = world.events.filter((e) => (e.t += dt / 33) < 36);
    if (reveal < 1) reveal = Math.min(1, reveal + dt / 1600);
    drawWorld(); drawSweep();
    return true;
  });

  play.node.addEventListener('click', () => {
    if (playing) { playing = false; play.set('play'); return; }
    if (world.t >= T_END) restart();
    playing = true; play.set('pause'); anim.wake();
  });
  epsSlider.addEventListener('input', () => { world.eps = +epsSlider.value; hud(); drawAgr(); });
  epsSlider.addEventListener('change', () => { restart(); playing = !reduce; play.set(playing ? 'pause' : 'play'); anim.wake(); });
  const sweepCanvas = $('.im-sweep'), tip = root.querySelector('.wk-frame:last-child .wk-tip');
  sweepCanvas.addEventListener('pointermove', (e) => {
    if (!cs.X) return;
    const r = sweepCanvas.getBoundingClientRect(), mx = e.clientX - r.left, D = SWEEP[param];
    const pts = D.series[0].series, near = pts.reduce((b, p) => (Math.abs(cs.X(p.x) - mx) < Math.abs(cs.X(b.x) - mx) ? p : b), pts[0]);
    hoverX = near.x;
    tip.innerHTML = `t = ${near.x} · ${D.series.map((s) => { const q = s.series.find((p) => p.x === near.x); return q ? `${s.label}: ${num(q.mean, 2)} ± ${num(q.ci, 2)}` : ''; }).join(' · ')}`;
    tip.style.left = `${clamp(cs.X(near.x), 140, cs.W - 140) + sweepCanvas.offsetLeft}px`; tip.style.top = `${sweepCanvas.offsetTop + 16}px`; tip.style.opacity = 1;
    drawSweep();
  });
  sweepCanvas.addEventListener('pointerleave', () => { hoverX = -1; tip.style.opacity = 0; drawSweep(); });
}
