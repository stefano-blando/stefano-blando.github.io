/**
 * Contagion — RiskSentinel's DebtRank cascade on the real stock network, live.
 *
 * Pick a month (calm 2017, the March 2020 crash, the 2022 bear market) and click a stock: it
 * takes a shock, and stress spreads wave by wave along the correlation network exactly as
 * RiskSentinel's `debtrank` does (each stressed stock passes w_ij · h_i to its neighbours once,
 * w = |rho| / max |rho|, stress capped at 1). Measured on these networks: a shock reaches every
 * stock on all three dates, but in March 2020 the first wave alone reaches 184 of 185, while in
 * November 2017 it reaches about 40 and needs three waves. An illustration, not a forecast.
 * Data: /data/networks-shock.json, from scripts/build-network-data.py (derived statistics only).
 *
 * Mount: <div data-widget="contagion" data-src="/data/networks-shock.json"></div>
 */
import { lang as getLang, reducedMotion, clamp, num, rgba, mix, onTheme, sharpCanvas, loop, segmented, slider as makeSlider, data } from './kit.js';

const L = {
  en: { dates: { '2017-11': 'Nov 2017, calm', '2020-03': 'Mar 2020, crash', '2022-09': 'Sep 2022, bear market' },
    shocked: 'shocked', reached: 'stocks reached', first: 'reached by the first wave', stress: 'mean stress', waves: 'stocks per wave', links: 'pairs linked',
    size: 'Initial shock', hint: 'click any stock to shock it', label: 'Month of the network',
    aria: 'Correlation network of 186 S&P 500 stocks; clicking a stock runs a DebtRank cascade from it',
    legend: ['untouched', 'stressed (stronger = more)', 'shocked stock'] },
  it: { dates: { '2017-11': 'nov 2017, calma', '2020-03': 'mar 2020, crollo', '2022-09': 'set 2022, mercato ribassista' },
    shocked: 'shock su', reached: 'titoli raggiunti', first: 'raggiunti dalla prima ondata', stress: 'stress medio', waves: 'titoli per ondata', links: 'coppie collegate',
    size: 'Shock iniziale', hint: 'clicca un titolo per colpirlo', label: 'Mese della rete',
    aria: 'Rete di correlazione di 186 titoli S&P 500; cliccando un titolo parte una cascata DebtRank',
    legend: ['non toccato', 'sotto stress (più intenso = di più)', 'titolo colpito'] },
};
const WAVE_MS = 650;

/** RiskSentinel's src/core/contagion.py::debtrank, on a dense |rho| matrix with 0 below the threshold. */
function debtrank(A, n, maxW, src, shock, maxWaves = 20) {
  const h = new Float32Array(n), done = new Uint8Array(n), waves = [];
  h[src] = shock;
  let fresh = [src];
  for (let wave = 0; wave < maxWaves; wave++) {
    const prop = fresh.filter((i) => !done[i]);
    if (!prop.length) break;
    const dh = new Float32Array(n);
    for (const i of prop) for (let j = 0; j < n; j++) {
      const w = A[i * n + j];
      if (!w || done[j] || j === src) continue;
      dh[j] += (w / maxW) * h[i];
    }
    for (const i of prop) done[i] = 1;
    const hit = [], from = prop;
    for (let j = 0; j < n; j++) if (dh[j] > 0 && !done[j]) { const old = h[j]; h[j] = Math.min(1, h[j] + dh[j]); if (h[j] > old) hit.push(j); }
    fresh = hit;
    if (hit.length) waves.push({ from, hit, h: h.slice() });
  }
  return { h, waves };
}

export async function mount(root) {
  const lang = getLang(), T = L[lang], reduce = reducedMotion();
  const D = await data(root.dataset.src || '/data/networks-shock.json');
  const n = D.tickers.length, keys = Object.keys(D.shocks);
  const nets = {};
  for (const k of keys) { // unpack the hex upper triangle; keep edges above the threshold
    const s = D.shocks[k].tri, A = new Float32Array(n * n);
    let p = 0, maxW = 0;
    for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++, p += 2) {
      const w = parseInt(s.substr(p, 2), 16) / 100;
      if (w > 0.3) { A[i * n + j] = A[j * n + i] = w; if (w > maxW) maxW = w; }
    }
    nets[k] = { A, maxW, density: D.shocks[k].density };
  }

  root.classList.add('wk', 'contagion');
  root.innerHTML = `<div class="wk-frame">
    <div class="wk-head">
      <div><div class="wk-stat">${T.shocked}</div><div class="wk-big ct-src"></div></div>
      <div class="wk-stat"><b class="wk-hot ct-first"></b>${T.first}</div>
      <div class="wk-stat"><b class="ct-waves"></b>${T.waves}</div>
      <div class="wk-stat"><b class="ct-reach"></b>${T.reached}</div>
      <div class="wk-stat"><b class="ct-stress"></b>${T.stress}</div>
      <div class="wk-stat"><b class="ct-dens"></b>${T.links}</div>
    </div>
    <span class="ct-seg"></span>
    <canvas role="img" aria-label="${T.aria}" style="margin-top:.6rem"></canvas>
    <div class="wk-tip ct-tip"></div>
    <div class="wk-controls"><span class="wk-label">${T.size}</span><span class="ct-sl"></span><span class="wk-value ct-sv"></span></div>
    <div class="wk-legend"><span style="--sw:var(--crowd)">${T.legend[0]}</span><span style="--sw:var(--mark)">${T.legend[1]}</span><span class="ct-ring">${T.legend[2]}</span></div>
    <p class="wk-note" style="margin:.35rem 0 0">${T.hint}</p>
  </div>`;
  root.prepend(Object.assign(document.createElement('style'), { textContent: '.contagion .ct-ring::before{background:none!important;border:1.5px solid var(--paper);box-sizing:border-box}' }));
  const $ = (q) => root.querySelector(q);
  let date = '2020-03', src = D.tickers.indexOf('JPM'), shock = 0.5, run = null, t0 = 0, C = null, cv = null, hover = -1;
  const seg = segmented(keys.map((k) => ({ key: k, label: T.dates[k] })), (k) => { date = k; fire(); }, { label: T.label, value: date });
  $('.ct-seg').replaceWith(seg.node);
  const sl = makeSlider({ min: 0.1, max: 1, step: 0.05, value: shock, label: T.size });
  $('.ct-sl').replaceWith(sl);
  const tip = $('.ct-tip');

  const pos = new Float32Array(2 * n), shown = new Float32Array(n);
  let anim = null;
  function layout() {
    if (!cv) return;
    const { W, H } = cv, pad = 20, s = Math.min(W - 2 * pad, (H - 2 * pad) * 1.5), ox = (W - s) / 2, oy = (H - s / 1.5) / 2;
    for (let i = 0; i < n; i++) { pos[2 * i] = ox + D.xy[2 * i] * s; pos[2 * i + 1] = oy + D.xy[2 * i + 1] * (s / 1.5); }
  }

  function fire() {
    run = debtrank(nets[date].A, n, nets[date].maxW, src, shock);
    t0 = performance.now();
    if (reduce) shown.set(run.waves.length ? run.waves.at(-1).h : run.h);
    else shown.fill(0);
    shown[src] = shock;
    const h = run.h, reach = h.reduce((c, v, i) => c + (v > 0 && i !== src ? 1 : 0), 0);
    $('.ct-src').textContent = D.tickers[src];
    $('.ct-reach').textContent = `${reach} / ${n - 1}`;
    $('.ct-stress').textContent = num(h.reduce((a, b) => a + b, 0) / n, 2);
    $('.ct-first').textContent = run.waves.length ? run.waves[0].hit.length : 0;
    $('.ct-waves').textContent = run.waves.map((w) => w.hit.length).join(' → ') || '0';
    $('.ct-dens').textContent = `${num(nets[date].density * 100, 0)}%`;
    $('.ct-sv').textContent = num(shock, 2);
    anim?.wake();
  }

  function draw(now = performance.now()) {
    if (!cv || !C || !cv.W || !run) return;
    const { ctx, W, H } = cv;
    ctx.clearRect(0, 0, W, H);
    const elapsed = reduce ? 1e9 : now - t0, wf = elapsed / WAVE_MS, wi = Math.floor(wf);
    // target stress after the waves seen so far; nodes ease toward it
    const target = wi <= 0 ? null : run.waves[Math.min(wi, run.waves.length) - 1].h;
    for (let i = 0; i < n; i++) { const g = i === src ? shock : target ? target[i] : 0; shown[i] += (g - shown[i]) * (reduce ? 1 : 0.14); }
    // the wave in flight: links from this wave's spreaders to the stocks it reaches
    const w = run.waves[wi];
    if (w && !reduce) {
      const f = wf - wi, A = nets[date].A;
      ctx.lineWidth = 1;
      ctx.globalCompositeOperation = C.light ? 'source-over' : 'lighter';
      const from = w.from.length > 12 ? w.from.filter((_, k) => k % Math.ceil(w.from.length / 12) === 0) : w.from;
      for (const i of from) for (const j of w.hit) {
        if (!A[i * n + j]) continue;
        const x0 = pos[2 * i], y0 = pos[2 * i + 1], x1 = pos[2 * j], y1 = pos[2 * j + 1];
        ctx.strokeStyle = rgba(C.mark, (C.light ? 0.16 : 0.12) * (1 - f) * A[i * n + j]);
        ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x0 + (x1 - x0) * Math.min(1, f * 1.6), y0 + (y1 - y0) * Math.min(1, f * 1.6)); ctx.stroke();
      }
      ctx.globalCompositeOperation = 'source-over';
    }
    for (let i = 0; i < n; i++) {
      const s = clamp(shown[i], 0, 1), r = 2.2 + s * 3;
      ctx.fillStyle = s > 0.01 ? mix(mix(C.crowd, C.mark, 0.55), C.mark, s) : rgba(C.crowd, 0.7);
      if (s > 0.01 && C.light) ctx.fillStyle = mix(C.mark, C.text, s * 0.45);
      ctx.beginPath(); ctx.arc(pos[2 * i], pos[2 * i + 1], r, 0, 6.2832); ctx.fill();
    }
    const sx = pos[2 * src], sy = pos[2 * src + 1];
    ctx.strokeStyle = C.text; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.arc(sx, sy, 8, 0, 6.2832); ctx.stroke();
    if (!reduce && wi < run.waves.length + 1) { const p = (elapsed % 1400) / 1400; ctx.strokeStyle = rgba(C.mark, 1 - p); ctx.beginPath(); ctx.arc(sx, sy, 8 + p * 22, 0, 6.2832); ctx.stroke(); }
    if (hover >= 0 && hover !== src) { ctx.strokeStyle = rgba(C.text, 0.7); ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(pos[2 * hover], pos[2 * hover + 1], 6.5, 0, 6.2832); ctx.stroke(); }
    return !reduce && (wi <= run.waves.length + 2 || hover >= 0);
  }

  cv = sharpCanvas($('canvas'), (w) => clamp(w * 0.62, 230, 460), () => { layout(); draw(); });
  layout();
  onTheme((c) => { C = c; draw(); });
  anim = loop(root, () => draw() !== false);
  fire();

  sl.addEventListener('input', () => { shock = +sl.value; fire(); });
  const c = $('canvas');
  const nearest = (e) => {
    const r = c.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
    let best = -1, bd = 196;
    for (let i = 0; i < n; i++) { const d = (pos[2 * i] - x) ** 2 + (pos[2 * i + 1] - y) ** 2; if (d < bd) { bd = d; best = i; } }
    return best;
  };
  c.addEventListener('pointermove', (e) => {
    hover = nearest(e); c.style.cursor = hover >= 0 ? 'pointer' : 'default';
    if (hover < 0) { tip.style.opacity = 0; anim.wake(); return; }
    const st = run ? run.h[hover] : 0;
    tip.innerHTML = `<b>${D.tickers[hover]}</b> · ${D.sectors[D.sector[hover]]}${st > 0 && hover !== src ? ` · ${num(st, 2)}` : ''}`;
    tip.style.left = `${pos[2 * hover] + c.offsetLeft}px`; tip.style.top = `${pos[2 * hover + 1] + c.offsetTop - 14}px`; tip.style.opacity = 1;
    anim.wake();
  });
  c.addEventListener('pointerleave', () => { hover = -1; tip.style.opacity = 0; anim.wake(); });
  c.addEventListener('click', (e) => { const i = nearest(e); if (i >= 0) { src = i; fire(); } });
}
