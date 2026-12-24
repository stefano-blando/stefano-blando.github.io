/**
 * ClimX warming dial — the project page's interactive figure.
 *
 * Every simulated year of the training runs is a dot at its true global-mean warming. The draw
 * matches on the warming the emulator predicts from each year's forcings. Choosing a year of
 * SSP2-4.5 moves the target along its predicted path; the years the emulator draws for it light
 * up, brighter the closer their predicted warming, and threads run from them to the target.
 * Data: /data/climx-dial.json (scripts/export_dial_data.py in the ClimX repo).
 *
 * Built on the widget kit: palette from CSS (follows the theme), EN/IT, reduced motion, idles
 * off-screen. Mount: <div data-widget="climx-dial" data-src="/data/climx-dial.json"></div>
 */
import { lang as getLang, reducedMotion, clamp, ease, num, rgba, mix, onTheme, el, sharpCanvas, loop, playButton, slider as makeSlider, data } from './kit.js';

const L = {
  en: {
    year: 'Target year', warming: 'predicted warming', drawn: 'years drawn',
    from: 'where they come from', play: 'Play', pause: 'Pause', replay: 'Replay',
    runs: { historical: 'Historical', ssp126: 'SSP1-2.6', ssp370: 'SSP3-7.0', ssp585: 'SSP5-8.5' },
    legend: ['pool year', 'drawn year', 'SSP2-4.5, predicted'], slider: 'Year of SSP2-4.5',
    tip: (r, y, g, d) => `${r} · ${y} · ${g} °C${d ? ' · drawn' : ''}`,
  },
  it: {
    year: 'Anno obiettivo', warming: 'riscaldamento previsto', drawn: 'anni estratti',
    from: 'da dove vengono', play: 'Avvia', pause: 'Pausa', replay: 'Ripeti',
    runs: { historical: 'Storico', ssp126: 'SSP1-2.6', ssp370: 'SSP3-7.0', ssp585: 'SSP5-8.5' },
    legend: ['anno del pool', 'anno estratto', 'SSP2-4.5, previsto'], slider: 'Anno di SSP2-4.5',
    tip: (r, y, g, d) => `${r} · ${y} · ${g} °C${d ? ' · estratto' : ''}`,
  },
};

const CSS = `
.climx-dial .cd-mix{display:grid;grid-template-columns:auto 1fr auto auto;gap:.28rem .8rem;align-items:center;
  margin-top:.9rem;font-size:.7rem;color:var(--muted)}
.climx-dial .cd-mix-title{grid-column:1/-1;letter-spacing:.06em;margin-bottom:.15rem}
.climx-dial .cd-bar{height:6px;background:var(--tint);position:relative;overflow:hidden}
.climx-dial .cd-bar i{position:absolute;inset:0 auto 0 0;background:var(--wk-mark);opacity:.85;transition:width .45s cubic-bezier(.2,.7,.2,1)}
.climx-dial .cd-n{color:var(--paper);font-variant-numeric:tabular-nums;text-align:right;min-width:2.2rem}
.climx-dial .cd-span{font-variant-numeric:tabular-nums;min-width:6.4rem}
@media (max-width:560px){.climx-dial .cd-span{display:none}.climx-dial .cd-mix{grid-template-columns:auto 1fr auto}}
`;

export async function mount(root) {
  const lang = getLang(), T = L[lang], reduce = reducedMotion();
  if (!document.getElementById('climx-dial-css')) {
    const s = el('style'); s.id = 'climx-dial-css'; s.textContent = CSS; document.head.appendChild(s);
  }
  root.classList.add('wk', 'climx-dial');
  root.innerHTML = `<div class="wk-frame">
    <div class="wk-head">
      <div><div class="wk-stat">${T.year}</div><div class="wk-big" aria-live="polite">2015</div></div>
      <div class="wk-stat"><b class="wk-hot cd-g">+0.9 °C</b>${T.warming}</div>
      <div class="wk-stat"><b class="cd-m">240</b>${T.drawn}</div>
    </div>
    <canvas role="img"></canvas><div class="wk-tip"></div>
    <div class="wk-controls"></div>
    <div class="cd-mix"><div class="cd-mix-title">${T.from}</div></div>
    <div class="wk-legend"><span style="--sw:var(--crowd)">${T.legend[0]}</span><span style="--sw:var(--mark)">${T.legend[1]}</span><span class="wk-line" style="--sw:var(--paper)">${T.legend[2]}</span></div>
  </div>`;
  const $ = (q) => root.querySelector(q);
  const canvas = $('canvas'), tip = $('.wk-tip');
  const yearEl = $('.wk-big'), gEl = $('.cd-g'), mEl = $('.cd-m'), mix_ = $('.cd-mix');
  const play = playButton(T), slider = makeSlider({ min: 0, max: 85, value: 0, label: T.slider });
  $('.wk-controls').append(play.node, slider);

  const D = await data(root.dataset.src || '/data/climx-dial.json');
  const runs = D.runs, P = D.pool, N = P.length, TY = D.target.years, TG = D.target.g, sig = D.sigma;
  canvas.setAttribute('aria-label', `${N} ${T.legend[0]}, ${D.members} ${T.drawn}`);
  const gMax = Math.ceil(Math.max(...P.map((p) => p[3]), ...TG) + 0.2), gMin = Math.min(-0.5, Math.floor(Math.min(...P.map((p) => p[3]))));
  const Y0 = 1850, Y1 = 2100;
  const rows = runs.map((r) => {
    const name = el('span', '', T.runs[r] ?? r), bar = el('span', 'cd-bar'), fill = el('i'), n = el('span', 'cd-n'), sp = el('span', 'cd-span');
    fill.style.width = '0'; bar.appendChild(fill); mix_.append(name, bar, n, sp); return { fill, n, sp };
  });

  let C = null, cv = null;

  const heat = new Float32Array(N), want = new Float32Array(N), drawnMask = new Uint8Array(N);
  let pad = { l: 44, r: 14, t: 12, b: 26 };
  let ti = 0, tFloat = 0, playing = !reduce, intro = reduce ? 1 : 0, threadT = 1, lastDrawIdx = -1, hover = -1, pauseHold = 0;
  cv = sharpCanvas(canvas, (w) => clamp(w * 0.56, 260, 460), (w) => { pad = { l: w < 480 ? 34 : 44, r: 14, t: 12, b: 26 }; draw(); });
  const X = (y) => pad.l + ((y - Y0) / (Y1 - Y0)) * (cv.W - pad.l - pad.r);
  const Yg = (g) => pad.t + (1 - (g - gMin) / (gMax - gMin)) * (cv.H - pad.t - pad.b);
  const gAt = (t) => { const i = Math.floor(t), f = t - i; return i >= TG.length - 1 ? TG[TG.length - 1] : TG[i] * (1 - f) + TG[i + 1] * f; };
  onTheme((c) => { C = c; draw(); });

  function setYear(i, fromUser) {
    i = clamp(Math.round(i), 0, TY.length - 1);
    if (fromUser) { playing = false; play.set('play'); }
    if (i === lastDrawIdx) return;
    lastDrawIdx = ti = i; slider.value = i; threadT = reduce ? 1 : 0;
    const g = TG[i], d = D.draws[i];
    drawnMask.fill(0); want.fill(0);
    const count = runs.map(() => 0), lo = runs.map(() => 1e9), hi = runs.map(() => -1e9);
    for (const j of d) {
      drawnMask[j] = 1; want[j] = Math.max(0.18, Math.exp(-0.5 * ((P[j][2] - g) / sig) ** 2));
      const r = P[j][0]; count[r]++; lo[r] = Math.min(lo[r], P[j][1]); hi[r] = Math.max(hi[r], P[j][1]);
    }
    yearEl.textContent = TY[i]; gEl.textContent = `${num(g, 1, { sign: true })} °C`; mEl.textContent = d.length;
    rows.forEach((row, r) => {
      row.fill.style.width = `${(100 * count[r]) / d.length}%`; row.n.textContent = count[r];
      row.sp.textContent = count[r] ? (lo[r] === hi[r] ? `${lo[r]}` : `${lo[r]}–${hi[r]}`) : '—';
    });
    if (reduce) heat.set(want);
    anim.wake();
  }

  function draw() {
    if (!cv || !C) return;
    const { ctx, W, H } = cv;
    if (!W) return;
    const mark = C.mark, crowd = C.crowd, glowOp = C.light ? 'source-over' : 'lighter';
    ctx.clearRect(0, 0, W, H);
    const ip = intro;
    ctx.font = '10px "JetBrains Mono", monospace'; ctx.textBaseline = 'middle';
    for (let g = Math.ceil(gMin); g <= gMax; g++) {
      const y = Yg(g); ctx.strokeStyle = rgba(C.muted, g === 0 ? 0.3 : 0.1); ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(pad.l, y); ctx.lineTo(W - pad.r, y); ctx.stroke();
      ctx.fillStyle = C.muted; ctx.textAlign = 'right'; ctx.fillText(`${g > 0 ? '+' : g < 0 ? '−' : ''}${Math.abs(g)}°`, pad.l - 8, y);
    }
    ctx.textAlign = 'center'; ctx.textBaseline = 'top';
    for (let y = 1850; y <= 2100; y += 50) { ctx.fillStyle = C.muted; ctx.fillText(String(y), X(y), H - pad.b + 8); }
    ctx.strokeStyle = rgba(C.muted, 0.22); ctx.setLineDash([3, 5]);
    ctx.beginPath(); ctx.moveTo(X(2014.5), pad.t); ctx.lineTo(X(2014.5), H - pad.b); ctx.stroke(); ctx.setLineDash([]);

    const gT = gAt(tFloat), xT = X(TY[0] + tFloat), yT = Yg(gT);
    if (ip > 0.6) {
      const a = ease(clamp((ip - 0.6) / 0.4, 0, 1));
      const top = Yg(gT + 2.2 * sig), bot = Yg(gT - 2.2 * sig), grad = ctx.createLinearGradient(0, top, 0, bot);
      grad.addColorStop(0, rgba(mark, 0)); grad.addColorStop(0.5, rgba(mark, (C.light ? 0.1 : 0.13) * a)); grad.addColorStop(1, rgba(mark, 0));
      ctx.fillStyle = grad; ctx.fillRect(pad.l, top, W - pad.l - pad.r, bot - top);
    }
    if (ip >= 1) {
      const tt = ease(threadT);
      ctx.lineWidth = 1;
      for (let j = 0; j < N; j++) {
        if (!drawnMask[j] || heat[j] < 0.25) continue;
        const x0 = X(P[j][1]), y0 = Yg(P[j][3]), x1 = x0 + (xT - x0) * tt, y1 = y0 + (yT - y0) * tt;
        const cx = (x0 + x1) / 2, cy = Math.min(y0, y1) - 18 * tt;
        ctx.strokeStyle = rgba(mark, (C.light ? 0.13 : 0.1) * heat[j]);
        ctx.beginPath(); ctx.moveTo(x0, y0); ctx.quadraticCurveTo(cx, cy, x1, y1); ctx.stroke();
      }
    }
    for (let j = 0; j < N; j++) {
      const yv = P[j][1], appear = clamp((ip * 1.25 - ((yv - Y0) / (Y1 - Y0)) * 0.6) * 3, 0, 1); if (appear <= 0) continue;
      const x = X(yv), y = Yg(P[j][3]), h = heat[j];
      if (h > 0.02) {
        ctx.globalCompositeOperation = glowOp;
        ctx.globalAlpha = appear * h * (C.light ? 0.22 : 0.35); ctx.fillStyle = mark;
        ctx.beginPath(); ctx.arc(x, y, 2 + 5 * h, 0, 6.2832); ctx.fill();
        ctx.globalCompositeOperation = 'source-over';
      }
      ctx.globalAlpha = appear * (0.32 + 0.68 * h);
      ctx.fillStyle = h > 0.02 ? mix(crowd, mark, h) : crowd;
      ctx.beginPath(); ctx.arc(x, y, (1.7 + 1.6 * h) * (j === hover ? 1.8 : 1), 0, 6.2832); ctx.fill();
    }
    ctx.globalAlpha = 1;
    const pathP = ease(clamp((ip - 0.35) / 0.5, 0, 1));
    if (pathP > 0) {
      const last = Math.floor((TY.length - 1) * pathP);
      ctx.strokeStyle = rgba(C.text, 0.9); ctx.lineWidth = 2; ctx.lineJoin = 'round';
      ctx.beginPath(); for (let i = 0; i <= last; i++) { const x = X(TY[i]), y = Yg(TG[i]); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } ctx.stroke();
    }
    if (ip >= 1) {
      const glow = ctx.createRadialGradient(xT, yT, 0, xT, yT, 26); glow.addColorStop(0, rgba(mark, C.light ? 0.35 : 0.55)); glow.addColorStop(1, rgba(mark, 0));
      ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(xT, yT, 26, 0, 6.2832); ctx.fill();
      ctx.fillStyle = C.light ? C.raised : C.text; ctx.beginPath(); ctx.arc(xT, yT, 5, 0, 6.2832); ctx.fill();
      ctx.strokeStyle = mark; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(xT, yT, 8.5, 0, 6.2832); ctx.stroke();
    }
  }

  const anim = loop(root, (dt) => {
    if (intro < 1) intro = clamp(intro + dt / 2200, 0, 1);
    else if (playing) {
      if (pauseHold > 0) pauseHold -= dt;
      else { tFloat += dt / 110; if (tFloat >= TY.length - 1) { tFloat = TY.length - 1; playing = false; play.set('replay'); } }
      setYear(Math.floor(tFloat + 1e-6));
    } else tFloat += (ti - tFloat) * Math.min(1, dt / 90);
    const k = reduce ? 1 : Math.min(1, dt / 160);
    let moving = Math.abs(ti - tFloat) > 1e-3 || intro < 1 || playing || threadT < 1;
    for (let j = 0; j < N; j++) { const d = want[j] - heat[j]; heat[j] += d * k; if (Math.abs(d) > 1e-3) moving = true; }
    if (threadT < 1) threadT = Math.min(1, threadT + dt / 420);
    draw();
    return moving;
  });

  slider.addEventListener('input', () => setYear(+slider.value, true));
  play.node.addEventListener('click', () => {
    if (playing) { playing = false; play.set('play'); return; }
    if (ti >= TY.length - 1) { tFloat = 0; lastDrawIdx = -1; setYear(0); pauseHold = 400; }
    playing = true; play.set('pause'); anim.wake();
  });
  canvas.addEventListener('pointermove', (e) => {
    const r = canvas.getBoundingClientRect(), mx = e.clientX - r.left, my = e.clientY - r.top;
    let best = -1, bd = 100;
    for (let j = 0; j < N; j++) { const dx = X(P[j][1]) - mx, dy = Yg(P[j][3]) - my, d2 = dx * dx + dy * dy; if (d2 < bd) { bd = d2; best = j; } }
    hover = best; draw();
    if (best < 0) { tip.style.opacity = 0; return; }
    const p = P[best]; tip.textContent = T.tip(T.runs[runs[p[0]]] ?? runs[p[0]], p[1], num(p[3], 1, { sign: true }), drawnMask[best]);
    tip.style.left = `${X(p[1]) + canvas.offsetLeft}px`; tip.style.top = `${Yg(p[3]) + canvas.offsetTop}px`; tip.style.opacity = 1;
  });
  canvas.addEventListener('pointerleave', () => { hover = -1; tip.style.opacity = 0; draw(); });
  if (reduce) { play.set('play'); playing = false; }
  setYear(0); draw();
}
