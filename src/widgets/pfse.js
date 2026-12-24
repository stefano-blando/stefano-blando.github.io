/**
 * PFSE — why a robust covariance matters, live.
 *
 * Two assets, 240 days of returns drawn with correlation 0.65. A share of the days (rows) is hit
 * by a disruption and moves to a cluster the reader can drag. Two 97.5% ellipses are re-estimated
 * on every change: the sample covariance, which every outlying row pulls, and a minimum covariance
 * determinant fit (FAST-MCD with h = 75% of the rows, so 25% breakdown — the property PFSE keeps
 * while doing the robust step in factor space). Rows the robust fit flags are drawn as rings.
 * The page computes everything here; no result of the paper is plotted.
 *
 * Mount: <div data-widget="pfse"></div>
 */
import { lang as getLang, reducedMotion, clamp, ease, num, rgba, onTheme, el, sharpCanvas, loop, playButton, slider as makeSlider } from './kit.js';

const L = {
  en: {
    share: 'rows disrupted', corr: 'true correlation', sample: 'sample covariance', robust: 'robust (MCD, 25% breakdown)', cs: 'correlation, sample', cr: 'correlation, robust',
    flagged: 'rows flagged', play: 'Sweep', pause: 'Pause', replay: 'Sweep again', slider: 'Share of disrupted rows',
    hint: 'drag the disrupted cluster', legend: ['ordinary day', 'disrupted day', 'flagged by the robust fit'],
    aria: 'Scatter of two assets’ daily returns with a classical and a robust covariance ellipse',
  },
  it: {
    share: 'righe perturbate', corr: 'correlazione vera', sample: 'covarianza campionaria', robust: 'robusta (MCD, breakdown 25%)', cs: 'correlazione, campionaria', cr: 'correlazione, robusta',
    flagged: 'righe segnalate', play: 'Scorri', pause: 'Pausa', replay: 'Scorri di nuovo', slider: 'Quota di righe perturbate',
    hint: 'trascina il gruppo perturbato', legend: ['giorno ordinario', 'giorno perturbato', 'segnalato dalla stima robusta'],
    aria: 'Dispersione dei rendimenti giornalieri di due titoli con ellisse di covarianza classica e robusta',
  },
};

const N = 240, RHO = 0.65, CHI2_975 = 7.378, CHI2_50 = 1.386;

/* ---- statistics on 2-D points ---- */
function moments(P, idx) {
  let mx = 0, my = 0; for (const i of idx) { mx += P[i][0]; my += P[i][1]; } mx /= idx.length; my /= idx.length;
  let a = 0, b = 0, c = 0; for (const i of idx) { const dx = P[i][0] - mx, dy = P[i][1] - my; a += dx * dx; b += dx * dy; c += dy * dy; }
  const k = Math.max(1, idx.length - 1); return { m: [mx, my], S: [a / k, b / k, c / k] };
}
const det = (S) => S[0] * S[2] - S[1] * S[1];
function maha(P, { m, S }) {
  const d = det(S) || 1e-12, i0 = S[2] / d, i1 = -S[1] / d, i2 = S[0] / d;
  return P.map(([x, y]) => { const dx = x - m[0], dy = y - m[1]; return dx * dx * i0 + 2 * dx * dy * i1 + dy * dy * i2; });
}
function mcd(P, rnd) {
  const n = P.length, h = Math.ceil(0.75 * n), all = P.map((_, i) => i);
  let best = null;
  for (let s = 0; s < 14; s++) {
    let idx = Array.from({ length: 3 }, () => Math.floor(rnd() * n)), fit = moments(P, idx);
    if (det(fit.S) < 1e-9) continue;
    for (let it = 0; it < 30; it++) { // C-steps: keep the h rows closest to the current fit
      const d = maha(P, fit), next = all.slice().sort((a, b) => d[a] - d[b]).slice(0, h), f2 = moments(P, next);
      if (Math.abs(det(f2.S) - det(fit.S)) < 1e-12) { fit = f2; break; }
      fit = f2;
    }
    if (!best || det(fit.S) < det(best.S)) best = fit;
  }
  // consistency, then one reweighting step at the 97.5% cut-off
  const d = maha(P, best), med = d.slice().sort((a, b) => a - b)[Math.floor(n / 2)], k = med / CHI2_50;
  const raw = { m: best.m, S: best.S.map((v) => v * k) }, d2 = maha(P, raw), keep = all.filter((i) => d2[i] <= CHI2_975);
  const rw = moments(P, keep);
  return { ...rw, flagged: new Set(all.filter((i) => d2[i] > CHI2_975)) };
}
const corr = (S) => S[1] / Math.sqrt(S[0] * S[2]);

export async function mount(root) {
  const lang = getLang(), T = L[lang], reduce = reducedMotion();
  root.classList.add('wk', 'pfse-widget');
  root.innerHTML = `<div class="wk-frame">
    <div class="wk-head">
      <div><div class="wk-stat">${T.share}</div><div class="wk-big pf-share">10%</div></div>
      <div class="wk-stat"><b class="pf-cs">0.65</b>${T.cs}</div>
      <div class="wk-stat"><b class="wk-hot pf-cr" style="color:var(--teal)">0.65</b>${T.cr}</div>
      <div class="wk-stat"><b>${num(RHO, 2)}</b>${T.corr}</div>
      <div class="wk-stat"><b class="pf-fl">0</b>${T.flagged}</div>
    </div>
    <canvas role="img" aria-label="${T.aria}"></canvas><div class="wk-tip" style="transform:none;opacity:0"></div>
    <div class="wk-controls"><span class="pf-play"></span></div>
    <div class="wk-legend"><span style="--sw:var(--crowd)">${T.legend[0]}</span><span style="--sw:var(--mark)">${T.legend[1]}</span><span class="pf-ring">${T.legend[2]}</span>
      <span class="wk-line" style="--sw:var(--muted)">${T.sample}</span><span class="wk-line" style="--sw:var(--teal)">${T.robust}</span></div>
  </div>`;
  const style = el('style', '', `.pfse-widget .pf-ring::before{background:none!important;border:1.5px solid var(--paper);box-sizing:border-box}`);
  root.prepend(style);
  const $ = (q) => root.querySelector(q);
  const play = playButton(T); $('.pf-play').replaceWith(play.node);
  const slider = makeSlider({ min: 0, max: 0.3, step: 0.025, value: 0.1, label: T.slider });
  play.node.after(slider);
  const hint = $('.wk-tip'); hint.textContent = T.hint;

  // the sample: correlated normal days, fixed seed so every reader sees the same days
  let s = 20261224 >>> 0;
  const rnd = () => { s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const g = () => { let u = 0, v = 0; while (!u) u = rnd(); while (!v) v = rnd(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); };
  const clean = Array.from({ length: N }, () => { const a = g(), b = g(); return [a, RHO * a + Math.sqrt(1 - RHO * RHO) * b]; });
  const jitter = Array.from({ length: N }, () => [g() * 0.3, g() * 0.3]);
  const order = Array.from({ length: N }, (_, i) => i).sort(() => rnd() - 0.5); // which rows get hit first
  let centre = [2.4, -2.6], share = 0.1, sweep = false, sweepDir = 1, hold = 0;
  const pos = clean.map((p) => p.slice()), hitT = new Float32Array(N);
  let fitS = null, fitR = null, showS = null, showR = null, C = null, cv = null, dragging = false, dragged = false;

  const isHit = new Uint8Array(N);
  function refit() {
    for (let i = 0; i < N; i++) isHit[i] = order.indexOf(i) < Math.round(share * N) ? 1 : 0;
    const P = clean.map((p, i) => (isHit[i] ? [centre[0] + jitter[i][0], centre[1] + jitter[i][1]] : p));
    fitS = moments(P, P.map((_, i) => i)); fitR = mcd(P, rnd);
    if (!showS || reduce) { showS = structuredClone(fitS); showR = structuredClone({ m: fitR.m, S: fitR.S }); }
    $('.pf-share').textContent = `${num(share * 100, share * 100 % 1 ? 1 : 0)}%`;
    $('.pf-cs').textContent = num(corr(fitS.S), 2); $('.pf-cr').textContent = num(corr(fitR.S), 2); $('.pf-fl').textContent = fitR.flagged.size;
  }

  const ext = 4.6;
  const X = (x) => cv.W / 2 + (x / ext) * Math.min(cv.W, cv.H) * 0.5 * (cv.W > cv.H ? 1.25 : 1);
  const Y = (y) => cv.H / 2 - (y / ext) * cv.H * 0.5;
  const inv = (sx, sy) => [((sx - cv.W / 2) / (Math.min(cv.W, cv.H) * 0.5 * (cv.W > cv.H ? 1.25 : 1))) * ext, ((cv.H / 2 - sy) / (cv.H * 0.5)) * ext];

  function ellipse(ctx, { m, S }) {
    const tr = S[0] + S[2], d = Math.sqrt(Math.max(0, ((S[0] - S[2]) / 2) ** 2 + S[1] ** 2));
    const l1 = tr / 2 + d, l2 = Math.max(1e-6, tr / 2 - d), ang = Math.atan2(l1 - S[0], S[1] || 1e-9);
    const r = Math.sqrt(CHI2_975);
    ctx.beginPath();
    for (let k = 0; k <= 96; k++) {
      const t = (k / 96) * 6.2832, u = Math.cos(t) * Math.sqrt(l1) * r, v = Math.sin(t) * Math.sqrt(l2) * r;
      const x = m[0] + u * Math.cos(ang) - v * Math.sin(ang), y = m[1] + u * Math.sin(ang) + v * Math.cos(ang);
      k ? ctx.lineTo(X(x), Y(y)) : ctx.moveTo(X(x), Y(y));
    }
    ctx.stroke();
  }
  const ease2 = (a, b, k) => { a.m = a.m.map((v, i) => v + (b.m[i] - v) * k); a.S = a.S.map((v, i) => v + (b.S[i] - v) * k); };

  function draw() {
    if (!cv || !C || !cv.W) return;
    const { ctx, W, H } = cv;
    ctx.clearRect(0, 0, W, H);
    ctx.strokeStyle = rgba(C.muted, 0.18); ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(0, Y(0)); ctx.lineTo(W, Y(0)); ctx.moveTo(X(0), 0); ctx.lineTo(X(0), H); ctx.stroke();
    ctx.font = '10px "JetBrains Mono", monospace'; ctx.fillStyle = C.muted; ctx.textAlign = 'left'; ctx.textBaseline = 'bottom';
    ctx.fillText(lang === 'it' ? 'titolo A' : 'asset A', W - 52, Y(0) - 4); ctx.save(); ctx.translate(X(0) + 12, 8); ctx.textBaseline = 'top'; ctx.fillText(lang === 'it' ? 'titolo B' : 'asset B', 0, 0); ctx.restore();
    for (let i = 0; i < N; i++) {
      const tx = isHit[i] ? centre[0] + jitter[i][0] : clean[i][0], ty = isHit[i] ? centre[1] + jitter[i][1] : clean[i][1];
      const k = reduce || dragging ? 1 : 0.12; pos[i][0] += (tx - pos[i][0]) * k; pos[i][1] += (ty - pos[i][1]) * k;
      hitT[i] += ((isHit[i] ? 1 : 0) - hitT[i]) * (reduce ? 1 : 0.1);
      const x = X(pos[i][0]), y = Y(pos[i][1]), col = hitT[i] > 0.5 ? C.mark : C.crowd;
      ctx.globalAlpha = hitT[i] > 0.5 ? 0.95 : 0.7; ctx.fillStyle = col; ctx.beginPath(); ctx.arc(x, y, 2.6, 0, 6.2832); ctx.fill();
      if (fitR?.flagged.has(i)) { ctx.globalAlpha = 0.8; ctx.strokeStyle = C.text; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(x, y, 5, 0, 6.2832); ctx.stroke(); }
    }
    ctx.globalAlpha = 1;
    if (showS) {
      ctx.setLineDash([5, 5]); ctx.strokeStyle = C.muted; ctx.lineWidth = 1.6; ellipse(ctx, showS); ctx.setLineDash([]);
      ctx.strokeStyle = C.lapis; ctx.lineWidth = 2.2; ellipse(ctx, showR);
    }
    // the drag handle on the cluster
    if (share > 0) {
      const x = X(centre[0]), y = Y(centre[1]);
      ctx.strokeStyle = rgba(C.mark, 0.7); ctx.lineWidth = 1; ctx.setLineDash([2, 3]); ctx.beginPath(); ctx.arc(x, y, 22, 0, 6.2832); ctx.stroke(); ctx.setLineDash([]);
      hint.style.left = `${clamp(x + 28, 0, W - 150) + cv.canvas.offsetLeft}px`; hint.style.top = `${y - 8 + cv.canvas.offsetTop}px`;
    }
    if (!dragging) hint.style.opacity = share > 0.02 && !sweep && !dragged ? '0.9' : '0';
  }

  cv = sharpCanvas($('canvas'), (w) => clamp(w * 0.55, 280, 460), draw); cv.canvas = $('canvas');
  onTheme((c) => { C = c; draw(); });
  refit(); draw();
  if (reduce) play.set('play');

  const anim = loop(root, (dt) => {
    if (sweep) {
      if (hold > 0) hold -= dt;
      else {
        share = clamp(share + sweepDir * dt / 16000, 0, 0.3); slider.value = share;
        if (share >= 0.3 && sweepDir > 0) { sweepDir = -1; hold = 1400; }
        else if (share <= 0 && sweepDir < 0) { sweep = false; play.set('replay'); }
        refit();
      }
    }
    if (showS && fitS) { const k = reduce ? 1 : Math.min(1, dt / 140); ease2(showS, fitS, k); ease2(showR, fitR, k); }
    draw();
    return true;
  });
  // the first time it is seen, sweep once on its own
  sweep = !reduce; if (sweep) { share = 0; sweepDir = 1; play.set('pause'); refit(); }

  slider.addEventListener('input', () => { sweep = false; play.set('play'); share = +slider.value; refit(); anim.wake(); });
  play.node.addEventListener('click', () => {
    if (sweep) { sweep = false; play.set('play'); return; }
    if (share >= 0.3) sweepDir = -1; else sweepDir = 1;
    if (play.node.dataset.state === 'replay') { share = 0; sweepDir = 1; }
    sweep = true; play.set('pause'); anim.wake();
  });
  const c = $('canvas');
  const near = (e) => { const r = c.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top; return Math.hypot(x - X(centre[0]), y - Y(centre[1])) < 34; };
  c.addEventListener('pointerdown', (e) => { if (share > 0 && near(e)) { dragging = true; dragged = true; sweep = false; play.set('play'); c.setPointerCapture(e.pointerId); hint.style.opacity = 0; e.preventDefault(); } });
  c.addEventListener('pointermove', (e) => {
    c.style.cursor = dragging ? 'grabbing' : share > 0 && near(e) ? 'grab' : 'default';
    if (!dragging) return;
    const r = c.getBoundingClientRect(); centre = inv(e.clientX - r.left, e.clientY - r.top).map((v) => clamp(v, -4, 4)); refit(); anim.wake();
  });
  const end = () => { dragging = false; };
  c.addEventListener('pointerup', end); c.addEventListener('pointercancel', end);
}
