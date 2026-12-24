/**
 * Multi-agent orchestration — the runtime loop, animated.
 *
 * The coordinator and its phase agents as a small network. The four phases of the operating
 * cycle run in turn; in each, messages travel along that phase's routes (demand, bids, auction
 * results, dispatch), the agents they reach light up, and the caption says what the phase does.
 * Click a phase to hold it. An architecture diagram, not a benchmark: no score is shown.
 *
 * Mount: <div data-widget="orchestration"></div>
 */
import { lang as getLang, reducedMotion, clamp, ease, rgba, onTheme, el, sharpCanvas, loop, playButton, segmented } from './kit.js';

const NODES = [
  { id: 'market', x: 0.5, y: 0.1, type: 'context', en: 'Market feed', it: 'Mercato' },
  { id: 'demand', x: 0.13, y: 0.27, type: 'context', en: 'Demand', it: 'Domanda' },
  { id: 'policy', x: 0.86, y: 0.26, type: 'agent', en: 'Policy agent', it: 'Agente di policy' },
  { id: 'coord', x: 0.5, y: 0.47, type: 'core', en: 'Coordinator', it: 'Coordinatore' },
  { id: 'auction', x: 0.87, y: 0.52, type: 'agent', en: 'Auction agent', it: "Agente d'asta" },
  { id: 'state', x: 0.15, y: 0.68, type: 'context', en: 'State ledger', it: 'Registro di stato' },
  { id: 'inventory', x: 0.84, y: 0.78, type: 'agent', en: 'Inventory agent', it: 'Agente di magazzino' },
  { id: 'serve', x: 0.5, y: 0.88, type: 'agent', en: 'Fulfilment agent', it: 'Agente di evasione' },
  { id: 'kpi', x: 0.14, y: 0.92, type: 'context', en: 'KPI replay', it: 'Replay dei KPI' },
];
const PHASES = [
  { en: 'Policy update', it: 'Aggiornamento della policy',
    cap: { en: 'Demand reaches the coordinator, which wakes the policy agent to refresh the supply menu before the cycle opens.',
      it: "La domanda arriva al coordinatore, che attiva l'agente di policy per aggiornare il menu di offerta prima che il ciclo si apra." },
    routes: [['demand', 'coord', 'demand', 'domanda'], ['coord', 'policy', 'policy', 'policy'], ['policy', 'state', 'menu', 'menu']] },
  { en: 'Procurement auction', it: "Asta d'acquisto",
    cap: { en: 'Inventory gaps and market prices send the system into auction mode: the auction agent bids for missing inputs, using recent prices and a bounded memory.',
      it: "Le mancanze di magazzino e i prezzi di mercato portano il sistema in modalità asta: l'agente d'asta offre per gli input mancanti, con prezzi recenti e una memoria limitata." },
    routes: [['state', 'coord', 'inventory gap', 'mancanze'], ['market', 'coord', 'prices', 'prezzi'], ['coord', 'auction', 'bid plan', 'piano'], ['auction', 'market', 'bid', 'offerta']] },
  { en: 'Inventory reconciliation', it: 'Riconciliazione del magazzino',
    cap: { en: 'When the auction resolves, the inventory agent narrows the feasible supply, sells surplus and writes the new state to the ledger.',
      it: "Chiusa l'asta, l'agente di magazzino restringe l'offerta fattibile, vende le eccedenze e scrive il nuovo stato nel registro." },
    routes: [['market', 'inventory', 'auction result', 'esito'], ['state', 'inventory', 'stock', 'scorte'], ['inventory', 'state', 'new menu', 'nuovo menu'], ['inventory', 'market', 'sell / buy', 'vendi / compra']] },
  { en: 'Fulfilment', it: 'Evasione',
    cap: { en: 'The fulfilment agent serves waiting demand first in, first out, prepares what the stock allows and logs latency and revenue for replay.',
      it: "L'agente di evasione serve la domanda in attesa in ordine di arrivo, prepara ciò che le scorte consentono e registra latenza e ricavi per il replay." },
    routes: [['demand', 'serve', 'queue', 'coda'], ['state', 'serve', 'stock', 'scorte'], ['coord', 'serve', 'dispatch', 'invio'], ['serve', 'kpi', 'latency, revenue', 'latenza, ricavi']] },
];
const L = {
  en: { phase: 'phase', play: 'Play', pause: 'Pause', replay: 'Play', label: 'Phases of the operating cycle', aria: 'The coordinator, its agents and the messages between them' },
  it: { phase: 'fase', play: 'Avvia', pause: 'Pausa', replay: 'Avvia', label: 'Fasi del ciclo operativo', aria: 'Il coordinatore, i suoi agenti e i messaggi tra loro' },
};
const PHASE_MS = 5200;

export async function mount(root) {
  const lang = getLang(), T = L[lang], reduce = reducedMotion();
  root.classList.add('wk', 'orch-widget');
  root.innerHTML = `<div class="wk-frame">
    <div class="wk-head"><div><div class="wk-stat">${T.phase} <span class="or-n">1</span> / 4</div><div class="wk-big or-name" style="font-size:1.9rem"></div></div></div>
    <canvas role="img" aria-label="${T.aria}"></canvas>
    <p class="wk-note or-cap" aria-live="polite" style="min-height:3.2em;font-size:.74rem;color:var(--dim)"></p>
    <div class="wk-controls"><span class="or-play"></span><span class="or-seg"></span></div>
    <div class="or-bar" style="height:2px;background:var(--line);margin-top:.7rem;position:relative;overflow:hidden"><i style="position:absolute;inset:0 auto 0 0;width:0;background:var(--wk-mark)"></i></div>
  </div>`;
  const $ = (q) => root.querySelector(q);
  const play = playButton(T); $('.or-play').replaceWith(play.node);
  const seg = segmented(PHASES.map((p, i) => ({ key: String(i), label: p[lang] })), (k) => { setPhase(+k); playing = false; play.set('play'); anim.wake(); }, { label: T.label, value: '0' });
  $('.or-seg').replaceWith(seg.node);
  const bar = $('.or-bar i');

  let C = null, cv = null, phase = 0, clock = 0, playing = !reduce;
  const glow = new Float32Array(NODES.length), byId = Object.fromEntries(NODES.map((n, i) => [n.id, i]));
  let packets = [];
  function setPhase(i) {
    phase = i; clock = 0;
    $('.or-n').textContent = i + 1; $('.or-name').textContent = PHASES[i][lang]; $('.or-cap').textContent = PHASES[i].cap[lang];
    seg.pick(String(i));
    packets = PHASES[i].routes.map((r, k) => ({ r, t: -k * 0.35 }));
  }

  const P = (n) => [24 + n.x * (cv.W - 48), 18 + n.y * (cv.H - 36)];
  function draw(dt = 16) {
    if (!cv || !C || !cv.W) return;
    const { ctx, W, H } = cv;
    ctx.clearRect(0, 0, W, H);
    const routes = PHASES[phase].routes;
    // every route of the cycle, faint: the full wiring
    ctx.lineWidth = 1;
    for (const ph of PHASES) for (const [a, b] of ph.routes) {
      const [x0, y0] = P(NODES[byId[a]]), [x1, y1] = P(NODES[byId[b]]);
      ctx.strokeStyle = rgba(C.muted, C.light ? 0.2 : 0.16); ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke();
    }
    // this phase's routes and their messages
    const active = new Set();
    for (const p of packets) {
      const [a, b, en, it] = p.r, A = NODES[byId[a]], B = NODES[byId[b]], [x0, y0] = P(A), [x1, y1] = P(B);
      ctx.strokeStyle = rgba(C.mark, 0.55); ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke();
      if (!reduce) p.t += dt / 1300;
      const u = reduce ? 0.5 : ((p.t % 1.4) + 1.4) % 1.4;
      if (p.t >= 0 && u <= 1) {
        const e = ease(u), x = x0 + (x1 - x0) * e, y = y0 + (y1 - y0) * e;
        ctx.fillStyle = rgba(C.mark, 0.25); ctx.beginPath(); ctx.arc(x, y, 7, 0, 6.2832); ctx.fill();
        ctx.fillStyle = C.mark; ctx.beginPath(); ctx.arc(x, y, 3.4, 0, 6.2832); ctx.fill();
        if (u > 0.85) active.add(byId[b]);
        if (u < 0.15) active.add(byId[a]);
      }
      // the message's name at the route's middle
      const mx = (x0 + x1) / 2, my = (y0 + y1) / 2, label = lang === 'it' ? it : en;
      ctx.font = '10px "JetBrains Mono", monospace'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      const w = ctx.measureText(label).width + 10;
      ctx.fillStyle = C.light ? rgba(C.raised, 0.92) : rgba(C.bg, 0.85); ctx.fillRect(mx - w / 2, my - 8, w, 16);
      ctx.fillStyle = C.mark; ctx.fillText(label, mx, my + 0.5);
    }
    for (const r of routes) { active.add(byId[r[0]]); active.add(byId[r[1]]); }
    // nodes
    NODES.forEach((n, i) => {
      const [x, y] = P(n), on = active.has(i);
      glow[i] += ((on ? 1 : 0) - glow[i]) * (reduce ? 1 : Math.min(1, dt / 200));
      const small = W < 640, r = (n.type === 'core' ? 30 : n.type === 'agent' ? 24 : 20) * (small ? 0.62 : 1), g = glow[i];
      if (g > 0.02) { ctx.fillStyle = rgba(C.mark, (C.light ? 0.1 : 0.14) * g); ctx.beginPath(); ctx.arc(x, y, r + 9 * g, 0, 6.2832); ctx.fill(); }
      ctx.fillStyle = C.light ? C.raised : C.bg; ctx.beginPath(); ctx.arc(x, y, r, 0, 6.2832); ctx.fill();
      ctx.strokeStyle = g > 0.5 ? C.mark : n.type === 'core' ? C.text : rgba(C.muted, 0.7); ctx.lineWidth = n.type === 'core' ? 2 : 1.4;
      ctx.beginPath(); ctx.arc(x, y, r, 0, 6.2832); ctx.stroke();
      if (n.type === 'context') { ctx.setLineDash([2, 3]); ctx.strokeStyle = rgba(C.muted, 0.5); ctx.beginPath(); ctx.arc(x, y, r + 4, 0, 6.2832); ctx.stroke(); ctx.setLineDash([]); }
      // names sit under the node; on a phone they break onto two lines
      ctx.fillStyle = g > 0.5 ? C.text : C.dim; ctx.font = `${n.type === 'core' ? 600 : 400} ${small ? 10 : 11}px "Instrument Sans", sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'top';
      const words = n[lang].split(' '), lines = small && words.length > 1 ? [words[0], words.slice(1).join(' ')] : [n[lang]];
      lines.forEach((line, k) => ctx.fillText(line, x, y + r + 5 + k * 11));
    });
  }

  cv = sharpCanvas($('canvas'), (w) => clamp(w * 0.62, 320, 480), () => draw(0));
  onTheme((c) => { C = c; draw(0); });
  setPhase(0); draw(0);
  if (!playing) play.set('play');
  const anim = loop(root, (dt) => {
    if (playing) { clock += dt; if (clock > PHASE_MS) setPhase((phase + 1) % PHASES.length); }
    bar.style.width = `${playing ? (100 * clock) / PHASE_MS : 0}%`;
    draw(dt);
    return true;
  });
  play.node.addEventListener('click', () => {
    playing = !playing; play.set(playing ? 'pause' : 'play'); if (playing) clock = 0; anim.wake();
  });
}
