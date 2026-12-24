/**
 * Network crash — the S&P 500 correlation network, month by month, 2015-2024.
 *
 * 186 stocks placed once by how they co-move over the decade (classical MDS), so sectors form
 * neighbourhoods. Each month draws that month's network as RiskSentinel and the thesis build it
 * (60-day correlations, an edge where |rho| > 0.3): each stock's three strongest links, and the
 * whole cloud pulled inward as density rises. Below, the density of every month; drag or play.
 * Data: /data/networks.json, written by scripts/build-network-data.py (derived statistics only).
 *
 * Mount: <div data-widget="crash-network" data-src="/data/networks.json"></div>
 */
import { lang as getLang, reducedMotion, clamp, lerp, num, rgba, mix, onTheme, sharpCanvas, loop, playButton, data } from './kit.js';

const L = {
  en: { month: 'month', density: 'pairs linked', weight: 'mean |ρ| on links', play: 'Play', pause: 'Pause', replay: 'Replay',
    axis: 'share of stock pairs with |ρ| > 0.3, monthly', aria: 'Correlation network of 186 S&P 500 stocks for the selected month, and the network density by month',
    scrub: 'Month', months: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'] },
  it: { month: 'mese', density: 'coppie collegate', weight: '|ρ| medio sui legami', play: 'Avvia', pause: 'Pausa', replay: 'Ripeti',
    axis: 'quota di coppie di titoli con |ρ| > 0,3, mensile', aria: 'Rete di correlazione di 186 titoli S&P 500 nel mese scelto, e densità della rete mese per mese',
    scrub: 'Mese', months: ['gen', 'feb', 'mar', 'apr', 'mag', 'giu', 'lug', 'ago', 'set', 'ott', 'nov', 'dic'] },
};
const MONTH_MS = 260;

const hex = (s, i) => parseInt(s.substr(i, 2), 16);

export async function mount(root) {
  const lang = getLang(), T = L[lang], reduce = reducedMotion();
  const D = await data(root.dataset.src || '/data/networks.json');
  const n = D.tickers.length, M = D.snaps.length;
  const links = D.snaps.map((s) => { const out = []; for (let i = 0; i < s.top.length; i += 6) out.push([hex(s.top, i), hex(s.top, i + 2), hex(s.top, i + 4) / 100]); return out; });
  const dens = D.snaps.map((s) => s.density), dmax = Math.max(...dens);

  root.classList.add('wk', 'crash-network');
  root.innerHTML = `<div class="wk-frame">
    <div class="wk-head">
      <div><div class="wk-stat">${T.month}</div><div class="wk-big cn-m"></div></div>
      <div class="wk-stat"><b class="wk-hot cn-d"></b>${T.density}</div>
      <div class="wk-stat"><b class="cn-w"></b>${T.weight}</div>
    </div>
    <canvas class="cn-net" role="img" aria-label="${T.aria}"></canvas>
    <div class="wk-tip cn-tip"></div>
    <div class="wk-stat" style="margin:.4rem 0 .2rem">${T.axis}</div>
    <canvas class="cn-time" aria-hidden="true" style="cursor:ew-resize;touch-action:none"></canvas>
    <div class="wk-controls"><span class="cn-play"></span><input class="wk-range cn-range" type="range" min="0" max="${M - 1}" step="1" aria-label="${T.scrub}"></div>
  </div>`;
  const $ = (q) => root.querySelector(q);
  const play = playButton(T); $('.cn-play').replaceWith(play.node);
  const range = $('.cn-range'), tip = $('.cn-tip');

  let C = null, net = null, tl = null, cur = 0, shown = 0, playing = !reduce, hover = -1;
  const pos = new Float32Array(2 * n), deg = new Float32Array(n);
  let pull = 0;
  const label = (k) => { const [y, m] = D.snaps[k].d.split('-'); return `${T.months[+m - 1]} ${y}`; };

  function setMonth(k, fromUser = false) {
    cur = clamp(Math.round(k), 0, M - 1);
    range.value = cur;
    $('.cn-m').textContent = label(cur);
    $('.cn-d').textContent = `${num(dens[cur] * 100, 0)}%`;
    $('.cn-w').textContent = num(D.snaps[cur].w, 2);
    if (fromUser) { playing = false; play.set(cur === M - 1 ? 'replay' : 'play'); }
  }

  function layout() {
    if (!net) return;
    const { W, H } = net, pad = 26, s = Math.min(W - 2 * pad, (H - 2 * pad) * 1.5);
    const ox = (W - s) / 2, oy = (H - s / 1.5) / 2, cx = W / 2, cy = H / 2;
    for (let i = 0; i < n; i++) {
      const x = ox + D.xy[2 * i] * s, y = oy + D.xy[2 * i + 1] * (s / 1.5);
      pos[2 * i] = lerp(x, cx, pull); pos[2 * i + 1] = lerp(y, cy, pull);
    }
  }

  function drawNet() {
    if (!net || !C || !net.W) return;
    const { ctx, W, H } = net;
    ctx.clearRect(0, 0, W, H);
    // the month shown blends toward the one selected, so the network tightens rather than flickers
    const k = Math.round(shown), E = links[k];
    pull += ((dens[k] / dmax) * 0.32 - pull) * (reduce ? 1 : 0.08);
    layout();
    deg.fill(0);
    for (const [a, b] of E) { deg[a]++; deg[b]++; }
    ctx.lineWidth = 1;
    ctx.globalCompositeOperation = C.light ? 'source-over' : 'lighter';
    for (const [a, b, w] of E) {
      const t = clamp((w - 0.3) / 0.6, 0, 1);
      ctx.strokeStyle = rgba(mix(C.crowd, C.mark, t), (C.light ? 0.12 : 0.09) + t * (C.light ? 0.32 : 0.28));
      ctx.beginPath(); ctx.moveTo(pos[2 * a], pos[2 * a + 1]); ctx.lineTo(pos[2 * b], pos[2 * b + 1]); ctx.stroke();
    }
    ctx.globalCompositeOperation = 'source-over';
    for (let i = 0; i < n; i++) {
      const t = clamp(deg[i] / 9, 0, 1), r = 1.8 + t * 2.2;
      ctx.fillStyle = mix(C.crowd, C.mark, t);
      ctx.beginPath(); ctx.arc(pos[2 * i], pos[2 * i + 1], r, 0, 6.2832); ctx.fill();
    }
    if (hover >= 0) {
      const x = pos[2 * hover], y = pos[2 * hover + 1];
      ctx.strokeStyle = C.text; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.arc(x, y, 7, 0, 6.2832); ctx.stroke();
      ctx.strokeStyle = rgba(C.text, 0.6); ctx.lineWidth = 1.2;
      for (const [a, b] of E) if (a === hover || b === hover) { const o = a === hover ? b : a; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(pos[2 * o], pos[2 * o + 1]); ctx.stroke(); }
    }
  }

  function drawTime() {
    if (!tl || !C || !tl.W) return;
    const { ctx, W, H } = tl, pb = 16, X = (k) => 4 + (k / (M - 1)) * (W - 8), Y = (d) => H - pb - (d / dmax) * (H - pb - 6);
    ctx.clearRect(0, 0, W, H);
    ctx.strokeStyle = rgba(C.muted, 0.25); ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(0, H - pb + 0.5); ctx.lineTo(W, H - pb + 0.5); ctx.stroke();
    ctx.font = '10px "JetBrains Mono", monospace'; ctx.fillStyle = C.muted; ctx.textAlign = 'center'; ctx.textBaseline = 'top';
    for (let k = 0; k < M; k++) if (D.snaps[k].d.endsWith('-01') && +D.snaps[k].d.slice(0, 4) % 2 === 0) ctx.fillText(D.snaps[k].d.slice(0, 4), X(k), H - pb + 3);
    const bw = Math.max(1, (W - 8) / M - 1);
    for (let k = 0; k < M; k++) {
      const past = k <= cur, t = dens[k] / dmax;
      ctx.fillStyle = past ? rgba(mix(C.crowd, C.mark, t), 0.9) : rgba(C.muted, 0.22);
      ctx.fillRect(X(k) - bw / 2, Y(dens[k]), bw, H - pb - Y(dens[k]));
    }
    ctx.strokeStyle = C.text; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(X(cur), 2); ctx.lineTo(X(cur), H - pb); ctx.stroke();
  }

  net = sharpCanvas($('.cn-net'), (w) => clamp(w * 0.62, 230, 470), () => drawNet());
  tl = sharpCanvas($('.cn-time'), () => 74, () => drawTime());
  onTheme((c) => { C = c; drawNet(); drawTime(); });

  // start before the 2020 crash when animated, so the first thing seen is the network tightening
  const start = reduce ? D.snaps.findIndex((s) => s.d === '2020-03') : D.snaps.findIndex((s) => s.d === '2019-06');
  setMonth(start); shown = cur;
  if (!playing) play.set('play');
  let acc = 0;
  const anim = loop(root, (dt) => {
    if (playing) {
      acc += dt;
      if (acc > MONTH_MS) { acc = 0; if (cur >= M - 1) { playing = false; play.set('replay'); } else setMonth(cur + 1); }
    }
    shown = cur;
    drawNet(); drawTime();
    return true;
  });

  play.node.addEventListener('click', () => {
    if (playing) { playing = false; play.set('play'); return; }
    if (cur >= M - 1) setMonth(0);
    playing = true; play.set('pause'); anim.wake();
  });
  range.addEventListener('input', () => { setMonth(+range.value, true); anim.wake(); });
  const tc = $('.cn-time');
  const scrub = (e) => { const r = tc.getBoundingClientRect(); setMonth(((e.clientX - r.left - 4) / (r.width - 8)) * (M - 1), true); anim.wake(); };
  tc.addEventListener('pointerdown', (e) => { tc.setPointerCapture(e.pointerId); scrub(e); });
  tc.addEventListener('pointermove', (e) => { if (e.buttons) scrub(e); });

  const nc = $('.cn-net');
  nc.addEventListener('pointermove', (e) => {
    const r = nc.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
    let best = -1, bd = 144;
    for (let i = 0; i < n; i++) { const d = (pos[2 * i] - x) ** 2 + (pos[2 * i + 1] - y) ** 2; if (d < bd) { bd = d; best = i; } }
    hover = best;
    if (best < 0) { tip.style.opacity = 0; return; }
    tip.innerHTML = `<b>${D.tickers[best]}</b> · ${D.sectors[D.sector[best]]}`;
    tip.style.left = `${pos[2 * best] + nc.offsetLeft}px`; tip.style.top = `${pos[2 * best + 1] + nc.offsetTop - 14}px`; tip.style.opacity = 1;
    anim.wake();
  });
  nc.addEventListener('pointerleave', () => { hover = -1; tip.style.opacity = 0; anim.wake(); });
}
